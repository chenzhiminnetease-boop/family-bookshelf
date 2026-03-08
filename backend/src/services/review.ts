import type { FastifyInstance } from 'fastify';
import type { Review, ReviewWithUser } from '../types/index.js';
import { cache } from '../utils/cache.js';
import { throwNotFound, throwForbidden } from '../plugins/error-handler.js';

export class ReviewService {
  constructor(private fastify: FastifyInstance) {}

  // Get reviews for a book with pagination
  async getReviews(params: {
    bookId: number;
    page: number;
    limit: number;
  }): Promise<{ reviews: ReviewWithUser[]; total: number }> {
    const { bookId, page, limit } = params;
    const offset = (page - 1) * limit;
    
    // Check cache
    const cacheKey = cache.bookReviewsKey(bookId, page, limit);
    const cached = await cache.get<{ reviews: ReviewWithUser[]; total: number }>(cacheKey);
    if (cached) return cached;
    
    const [reviewsResult, countResult] = await Promise.all([
      this.fastify.pg.query(
        `SELECT r.*, u.nickname, u.avatar_url
         FROM reviews r
         JOIN users u ON r.user_id = u.id
         WHERE r.book_id = $1
         ORDER BY r.created_at DESC
         LIMIT $2 OFFSET $3`,
        [bookId, limit, offset]
      ),
      this.fastify.pg.query(
        'SELECT COUNT(*) FROM reviews WHERE book_id = $1',
        [bookId]
      ),
    ]);
    
    const result = {
      reviews: reviewsResult.rows,
      total: parseInt(countResult.rows[0].count),
    };
    
    // Cache result
    await cache.set(cacheKey, result, 120);
    
    return result;
  }

  // Create review
  async createReview(data: {
    bookId: number;
    userId: number;
    content: string;
    rating?: number;
  }): Promise<Review> {
    const { bookId, userId, content, rating } = data;
    
    // Check if user already reviewed this book
    const existing = await this.fastify.pg.query(
      'SELECT id FROM reviews WHERE book_id = $1 AND user_id = $2',
      [bookId, userId]
    );
    
    if (existing.rows.length > 0) {
      const error: any = new Error('You have already reviewed this book');
      error.code = 'DUPLICATE_ERROR';
      throw error;
    }
    
    const result = await this.fastify.pg.query(
      `INSERT INTO reviews (book_id, user_id, content, rating) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [bookId, userId, content, rating || null]
    );
    
    // Invalidate cache
    await cache.delPattern(`book:${bookId}:reviews:*`);
    
    return result.rows[0];
  }

  // Update review
  async updateReview(
    reviewId: number,
    userId: number,
    updates: { content?: string; rating?: number }
  ): Promise<Review> {
    const review = await this.fastify.pg.query(
      'SELECT * FROM reviews WHERE id = $1',
      [reviewId]
    );
    
    if (review.rows.length === 0) {
      throwNotFound('Review not found');
    }
    
    if (review.rows[0].user_id !== userId) {
      throwForbidden('You can only edit your own reviews');
    }
    
    const setClauses: string[] = ['updated_at = NOW()'];
    const params: any[] = [];
    let idx = 1;
    
    if (updates.content !== undefined) {
      setClauses.push(`content = $${idx}`);
      params.push(updates.content);
      idx++;
    }
    
    if (updates.rating !== undefined) {
      setClauses.push(`rating = $${idx}`);
      params.push(updates.rating);
      idx++;
    }
    
    if (params.length === 0) {
      throwNotFound('No valid fields to update');
    }
    
    params.push(reviewId);
    
    const result = await this.fastify.pg.query(
      `UPDATE reviews SET ${setClauses.join(', ')} WHERE id = $${idx} RETURNING *`,
      params
    );
    
    // Invalidate cache
    await cache.delPattern(`book:${review.rows[0].book_id}:reviews:*`);
    
    return result.rows[0];
  }

  // Delete review
  async deleteReview(reviewId: number, userId: number, isAdmin: boolean = false): Promise<void> {
    const review = await this.fastify.pg.query(
      'SELECT * FROM reviews WHERE id = $1',
      [reviewId]
    );
    
    if (review.rows.length === 0) {
      throwNotFound('Review not found');
    }
    
    if (review.rows[0].user_id !== userId && !isAdmin) {
      throwForbidden('You can only delete your own reviews');
    }
    
    await this.fastify.pg.query('DELETE FROM reviews WHERE id = $1', [reviewId]);
    
    // Invalidate cache
    await cache.delPattern(`book:${review.rows[0].book_id}:reviews:*`);
  }

  // Get user's review for a specific book
  async getUserReview(bookId: number, userId: number): Promise<Review | null> {
    const result = await this.fastify.pg.query(
      'SELECT * FROM reviews WHERE book_id = $1 AND user_id = $2',
      [bookId, userId]
    );
    
    return result.rows[0] || null;
  }
}
