import type { FastifyInstance } from 'fastify';
import type { ReadingStats, ActivityItem, ReaderStat, MonthlyProgressItem } from '../types/index.js';
import { cache } from '../utils/cache.js';

export class StatsService {
  constructor(private fastify: FastifyInstance) {}

  async getFamilyStats(familyId: number, period: string = 'month'): Promise<ReadingStats> {
    // Check cache
    const cacheKey = cache.familyStatsKey(familyId, period);
    const cached = await cache.get<ReadingStats>(cacheKey);
    if (cached) return cached;
    
    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    
    switch (period) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
    }
    
    const [
      totalBooks,
      booksByStatus,
      recentActivity,
      topReaders,
      monthlyProgress,
    ] = await Promise.all([
      this.getTotalBooks(familyId),
      this.getBooksByStatus(familyId),
      this.getRecentActivity(familyId, 10),
      this.getTopReaders(familyId, period, 5),
      this.getMonthlyProgress(familyId, 6),
    ]);
    
    const result: ReadingStats = {
      totalBooks,
      booksByStatus,
      recentActivity,
      topReaders,
      monthlyProgress,
    };
    
    // Cache result
    await cache.set(cacheKey, result, 60);
    
    return result;
  }

  private async getTotalBooks(familyId: number): Promise<number> {
    const result = await this.fastify.pg.query(
      'SELECT COUNT(*) FROM books WHERE family_id = $1',
      [familyId]
    );
    return parseInt(result.rows[0].count);
  }

  private async getBooksByStatus(familyId: number): Promise<{ to_read: number; reading: number; finished: number }> {
    const result = await this.fastify.pg.query(
      `SELECT ub.status, COUNT(*) as count
       FROM user_books ub
       JOIN books b ON ub.book_id = b.id
       WHERE b.family_id = $1
       GROUP BY ub.status`,
      [familyId]
    );
    
    const counts = { to_read: 0, reading: 0, finished: 0 };
    
    for (const row of result.rows) {
      counts[row.status as keyof typeof counts] = parseInt(row.count);
    }
    
    return counts;
  }

  private async getRecentActivity(familyId: number, limit: number): Promise<ActivityItem[]> {
    // Combine different activity types
    const [newBooks, statusChanges, reviews, progressUpdates] = await Promise.all([
      // New books added
      this.fastify.pg.query(
        `SELECT 
          b.id,
          'book_added' as type,
          u.id as user_id,
          u.nickname,
          u.avatar_url,
          b.id as book_id,
          b.title,
          '添加了新书' as details,
          b.created_at
         FROM books b
         JOIN users u ON b.added_by = u.id
         WHERE b.family_id = $1
         ORDER BY b.created_at DESC
         LIMIT $2`,
        [familyId, limit]
      ),
      
      // Status changes
      this.fastify.pg.query(
        `SELECT 
          ub.id,
          CASE 
            WHEN ub.status = 'reading' THEN 'status_changed'
            WHEN ub.status = 'finished' THEN 'status_changed'
            ELSE 'status_changed'
          END as type,
          u.id as user_id,
          u.nickname,
          u.avatar_url,
          b.id as book_id,
          b.title,
          CASE 
            WHEN ub.status = 'reading' THEN '开始阅读'
            WHEN ub.status = 'finished' THEN '完成阅读'
            ELSE '更新状态'
          END as details,
          COALESCE(ub.started_at, ub.finished_at, ub.created_at) as created_at
         FROM user_books ub
         JOIN users u ON ub.user_id = u.id
         JOIN books b ON ub.book_id = b.id
         WHERE b.family_id = $1 AND (ub.started_at IS NOT NULL OR ub.finished_at IS NOT NULL)
         ORDER BY COALESCE(ub.started_at, ub.finished_at, ub.created_at) DESC
         LIMIT $2`,
        [familyId, limit]
      ),
      
      // Reviews added
      this.fastify.pg.query(
        `SELECT 
          r.id,
          'review_added' as type,
          u.id as user_id,
          u.nickname,
          u.avatar_url,
          b.id as book_id,
          b.title,
          '添加了书评' || CASE WHEN r.rating IS NOT NULL THEN ' (' || r.rating || '⭐)' ELSE '' END as details,
          r.created_at
         FROM reviews r
         JOIN users u ON r.user_id = u.id
         JOIN books b ON r.book_id = b.id
         WHERE b.family_id = $1
         ORDER BY r.created_at DESC
         LIMIT $2`,
        [familyId, limit]
      ),
      
      // Progress updates
      this.fastify.pg.query(
        `SELECT 
          ub.id,
          'progress_updated' as type,
          u.id as user_id,
          u.nickname,
          u.avatar_url,
          b.id as book_id,
          b.title,
          '阅读进度: ' || ub.progress || '%' as details,
          ub.created_at
         FROM user_books ub
         JOIN users u ON ub.user_id = u.id
         JOIN books b ON ub.book_id = b.id
         WHERE b.family_id = $1 AND ub.progress > 0 AND ub.status = 'reading'
         ORDER BY ub.updated_at DESC
         LIMIT $2`,
        [familyId, limit]
      ),
    ]);
    
    // Combine and sort by date
    const allActivities: ActivityItem[] = [
      ...newBooks.rows.map((r: any) => this.mapActivityRow(r)),
      ...statusChanges.rows.map((r: any) => this.mapActivityRow(r)),
      ...reviews.rows.map((r: any) => this.mapActivityRow(r)),
      ...progressUpdates.rows.map((r: any) => this.mapActivityRow(r)),
    ];
    
    return allActivities
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, limit);
  }

  private mapActivityRow(row: any): ActivityItem {
    return {
      id: row.id,
      type: row.type,
      user: {
        id: row.user_id,
        nickname: row.nickname,
        avatar_url: row.avatar_url,
      },
      book: {
        id: row.book_id,
        title: row.title,
      },
      details: row.details,
      created_at: row.created_at,
    };
  }

  private async getTopReaders(
    familyId: number,
    period: string,
    limit: number
  ): Promise<ReaderStat[]> {
    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    
    switch (period) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
    }
    
    const result = await this.fastify.pg.query(
      `SELECT 
        u.id as user_id,
        u.nickname,
        u.avatar_url,
        COUNT(*) as books_read
       FROM user_books ub
       JOIN users u ON ub.user_id = u.id
       JOIN books b ON ub.book_id = b.id
       WHERE b.family_id = $1 
         AND ub.status = 'finished'
         AND ub.finished_at >= $2
       GROUP BY u.id, u.nickname, u.avatar_url
       ORDER BY books_read DESC
       LIMIT $3`,
      [familyId, startDate, limit]
    );
    
    return result.rows;
  }

  private async getMonthlyProgress(
    familyId: number,
    months: number
  ): Promise<MonthlyProgressItem[]> {
    const result = await this.fastify.pg.query(
      `WITH months AS (
        SELECT generate_series(
          DATE_TRUNC('month', NOW() - INTERVAL '${months - 1} months'),
          DATE_TRUNC('month', NOW()),
          '1 month'::interval
        ) as month
      ),
      books_added AS (
        SELECT DATE_TRUNC('month', created_at) as month, COUNT(*) as count
        FROM books
        WHERE family_id = $1 AND created_at >= NOW() - INTERVAL '${months} months'
        GROUP BY DATE_TRUNC('month', created_at)
      ),
      books_finished AS (
        SELECT DATE_TRUNC('month', finished_at) as month, COUNT(*) as count
        FROM user_books ub
        JOIN books b ON ub.book_id = b.id
        WHERE b.family_id = $1 AND ub.finished_at IS NOT NULL
          AND ub.finished_at >= NOW() - INTERVAL '${months} months'
        GROUP BY DATE_TRUNC('month', finished_at)
      ),
      reviews_added AS (
        SELECT DATE_TRUNC('month', r.created_at) as month, COUNT(*) as count
        FROM reviews r
        JOIN books b ON r.book_id = b.id
        WHERE b.family_id = $1 AND r.created_at >= NOW() - INTERVAL '${months} months'
        GROUP BY DATE_TRUNC('month', r.created_at)
      )
      SELECT 
        TO_CHAR(m.month, 'YYYY-MM') as month,
        COALESCE(ba.count, 0) as books_added,
        COALESCE(bf.count, 0) as books_finished,
        COALESCE(ra.count, 0) as reviews_added
      FROM months m
      LEFT JOIN books_added ba ON m.month = ba.month
      LEFT JOIN books_finished bf ON m.month = bf.month
      LEFT JOIN reviews_added ra ON m.month = ra.month
      ORDER BY m.month`,
      [familyId]
    );
    
    return result.rows;
  }

  // Get user personal stats
  async getUserStats(userId: number): Promise<{
    totalBooks: number;
    booksByStatus: { to_read: number; reading: number; finished: number };
    reviewsWritten: number;
    averageRating: string | null;
  }> {
    const [booksResult, reviewsResult] = await Promise.all([
      this.fastify.pg.query(
        `SELECT status, COUNT(*) as count
         FROM user_books
         WHERE user_id = $1
         GROUP BY status`,
        [userId]
      ),
      this.fastify.pg.query(
        `SELECT COUNT(*) as count, AVG(rating) as avg_rating
         FROM reviews
         WHERE user_id = $1`,
        [userId]
      ),
    ]);
    
    const booksByStatus = { to_read: 0, reading: 0, finished: 0 };
    let totalBooks = 0;
    
    for (const row of booksResult.rows) {
      booksByStatus[row.status as keyof typeof booksByStatus] = parseInt(row.count);
      totalBooks += parseInt(row.count);
    }
    
    const avgRating = reviewsResult.rows[0].avg_rating;
    
    return {
      totalBooks,
      booksByStatus,
      reviewsWritten: parseInt(reviewsResult.rows[0].count),
      averageRating: avgRating 
        ? parseFloat(avgRating).toFixed(1)
        : null,
    };
  }
}
