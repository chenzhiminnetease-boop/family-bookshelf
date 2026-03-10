import type { FastifyInstance } from 'fastify';
import type { Book, BookWithReadingStatus, UserBook } from '../types/index.js';
import { cache } from '../utils/cache.js';
import { throwNotFound, throwForbidden } from '../plugins/error-handler.js';

export class BookService {
  constructor(private fastify: FastifyInstance) {}

  // External book search
  async searchExternalBooks(query: string): Promise<any[]> {
    // Mock mode for demo (no API key needed)
    if (!process.env.GOOGLE_BOOKS_API_KEY) {
      console.log('Using mock books (no API key)');
      return this.getMockBooks(query);
    }
    
    try {
      // Try Google Books API first
      const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
      let url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=10`;
      if (apiKey) url += `&key=${apiKey}`;
      
      console.log('Fetching Google Books API:', url);
      const response = await fetch(url);
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        console.error('Google Books API error:', response.status, response.statusText);
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Got data with items:', data.items?.length || 0);
      
      if (data.items && data.items.length > 0) {
        return data.items.map((item: any) => ({
          isbn: item.volumeInfo.industryIdentifiers?.find((id: any) => id.type === 'ISBN_13')?.identifier ||
                item.volumeInfo.industryIdentifiers?.find((id: any) => id.type === 'ISBN_10')?.identifier,
          title: item.volumeInfo.title,
          author: item.volumeInfo.authors?.join(', '),
          publisher: item.volumeInfo.publisher,
          cover: item.volumeInfo.imageLinks?.thumbnail?.replace('http:', 'https:'),
          description: item.volumeInfo.description,
          rating: item.volumeInfo.averageRating,
          pageCount: item.volumeInfo.pageCount,
        }));
      }
      
      console.log('No items found, falling back to Douban');
      // Fallback to Douban API
      return this.searchDouban(query);
    } catch (err) {
      console.error('Error searching external books:', err);
      return this.searchDouban(query);
    }
  }
  
  // Mock books for demo
  private getMockBooks(query: string): any[] {
    const mockDatabase: Record<string, any[]> = {
      '三体': [{
        isbn: '9787536692930',
        title: '三体',
        author: '刘慈欣',
        publisher: '重庆出版社',
        cover: 'https://img1.doubanio.com/view/subject/l/public/s2768378.jpg',
        description: '文化大革命如火如荼进行的同时，军方探寻外星文明的绝秘计划"红岸工程"取得了突破性进展...',
        rating: 8.9,
        pageCount: 302
      }],
      '活着': [{
        isbn: '9787506365437',
        title: '活着',
        author: '余华',
        publisher: '作家出版社',
        cover: 'https://img1.doubanio.com/view/subject/l/public/s2383680.jpg',
        description: '《活着》讲述了农村人福贵悲惨的人生遭遇。',
        rating: 9.4,
        pageCount: 195
      }],
      '百年孤独': [{
        isbn: '9787544253994',
        title: '百年孤独',
        author: '加西亚·马尔克斯',
        publisher: '南海出版公司',
        cover: 'https://img1.doubanio.com/view/subject/l/public/s6384944.jpg',
        description: '《百年孤独》是魔幻现实主义文学的代表作...',
        rating: 9.3,
        pageCount: 360
      }],
      '人类简史': [{
        isbn: '9787508647357',
        title: '人类简史',
        author: '尤瓦尔·赫拉利',
        publisher: '中信出版社',
        cover: 'https://img1.doubanio.com/view/subject/l/public/s27814883.jpg',
        description: '十万年前，地球上至少有六种不同的人...',
        rating: 9.1,
        pageCount: 440
      }],
    };
    
    // Return mock data if exact match found, otherwise return generic mock
    if (mockDatabase[query]) {
      return mockDatabase[query];
    }
    
    // Return a generic mock book for unknown titles
    return [{
      isbn: '9780000000000',
      title: query,
      author: '未知作者',
      publisher: '未知出版社',
      cover: '',
      description: `关于《${query}》的图书信息`,
      rating: 0,
      pageCount: 0
    }];
  }

  private async searchDouban(query: string): Promise<any[]> {
    try {
      const response = await fetch(
        `https://api.douban.com/v2/book/search?q=${encodeURIComponent(query)}&count=10`
      );
      const data = await response.json();
      
      return data.books?.map((book: any) => ({
        isbn: book.isbn13 || book.isbn10,
        title: book.title,
        author: book.author?.join(', '),
        publisher: book.publisher,
        cover: book.images?.large || book.image,
        description: book.summary,
        rating: book.rating?.average,
      })) || [];
    } catch (err) {
      this.fastify.log.error(err);
      return [];
    }
  }

  // Add book to family library
  async addBook(bookData: {
    isbn?: string;
    title: string;
    author?: string;
    publisher?: string;
    cover?: string;
    description?: string;
    familyId: number;
    addedBy: number;
  }): Promise<Book> {
    const result = await this.fastify.pg.query(
      `INSERT INTO books (isbn, title, author, publisher, cover, description, family_id, added_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [
        bookData.isbn || null,
        bookData.title,
        bookData.author || null,
        bookData.publisher || null,
        bookData.cover || null,
        bookData.description || null,
        bookData.familyId,
        bookData.addedBy,
      ]
    );
    
    // Invalidate cache
    await cache.delPattern(`family:${bookData.familyId}:books:*`);
    
    return result.rows[0];
  }

  // Get books with pagination and filtering
  async getBooks(params: {
    familyId: number;
    page: number;
    limit: number;
    status?: string;
    userId?: number;
  }): Promise<{ books: BookWithReadingStatus[]; total: number }> {
    const { familyId, page, limit, status, userId } = params;
    const offset = (page - 1) * limit;
    
    // Check cache
    const cacheKey = cache.familyBooksKey(familyId, page, limit, status);
    const cached = await cache.get<{ books: BookWithReadingStatus[]; total: number }>(cacheKey);
    if (cached) return cached;
    
    // Build query
    let query = `
      SELECT b.*, ub.status, ub.progress, ub.user_id as reader_id
      FROM books b
      LEFT JOIN user_books ub ON b.id = ub.book_id
    `;
    let countQuery = 'SELECT COUNT(DISTINCT b.id) FROM books b';
    const queryParams: any[] = [familyId];
    const whereConditions = ['b.family_id = $1'];
    
    if (status && userId) {
      query += ` AND ub.user_id = $${queryParams.length + 1}`;
      whereConditions.push(`EXISTS (SELECT 1 FROM user_books ub2 WHERE ub2.book_id = b.id AND ub2.user_id = $${queryParams.length} AND ub2.status = $${queryParams.length + 1})`);
      queryParams.push(userId);
      queryParams.push(status);
    }
    
    query = query.replace('WHERE b.family_id = $1', `WHERE ${whereConditions.join(' AND ')}`);
    countQuery += ` WHERE ${whereConditions.join(' AND ')}`;
    
    query += ` ORDER BY b.created_at DESC LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}`;
    queryParams.push(limit, offset);
    
    const [booksResult, countResult] = await Promise.all([
      this.fastify.pg.query(query, queryParams),
      this.fastify.pg.query(countQuery, queryParams.slice(0, -2)),
    ]);
    
    const result = {
      books: booksResult.rows,
      total: parseInt(countResult.rows[0].count),
    };
    
    // Cache result
    await cache.set(cacheKey, result, 120);
    
    return result;
  }

  // Get single book
  async getBook(bookId: number, familyId: number): Promise<BookWithReadingStatus> {
    const result = await this.fastify.pg.query(
      `SELECT b.*, ub.status, ub.progress, ub.user_id as reader_id
       FROM books b
       LEFT JOIN user_books ub ON b.id = ub.book_id
       WHERE b.id = $1 AND b.family_id = $2`,
      [bookId, familyId]
    );
    
    if (result.rows.length === 0) {
      throwNotFound('Book not found');
    }
    
    return result.rows[0];
  }

  // Update book
  async updateBook(
    bookId: number,
    familyId: number,
    updates: Partial<Book>
  ): Promise<Book> {
    await this.getBook(bookId, familyId); // Verify ownership
    
    const allowedFields = ['title', 'author', 'publisher', 'cover', 'description'];
    const setClauses: string[] = [];
    const params: any[] = [];
    let idx = 1;
    
    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key) && value !== undefined) {
        setClauses.push(`${key} = $${idx}`);
        params.push(value);
        idx++;
      }
    }
    
    if (setClauses.length === 0) {
      throwNotFound('No valid fields to update');
    }
    
    params.push(bookId);
    
    const result = await this.fastify.pg.query(
      `UPDATE books SET ${setClauses.join(', ')} WHERE id = $${idx} RETURNING *`,
      params
    );
    
    // Invalidate cache
    await cache.delPattern(`family:${familyId}:books:*`);
    
    return result.rows[0];
  }

  // Delete book
  async deleteBook(bookId: number, familyId: number, userId: number): Promise<void> {
    const book = await this.getBook(bookId, familyId);
    
    // Only book adder or family admin can delete
    if (book.added_by !== userId) {
      // Check if user is family creator
      const familyResult = await this.fastify.pg.query(
        'SELECT created_by FROM families WHERE id = $1',
        [familyId]
      );
      if (familyResult.rows[0]?.created_by !== userId) {
        throwForbidden('Only book owner or family admin can delete this book');
      }
    }
    
    await this.fastify.pg.query('DELETE FROM books WHERE id = $1', [bookId]);
    
    // Invalidate cache
    await cache.delPattern(`family:${familyId}:books:*`);
    await cache.delPattern(`book:${bookId}:*`);
  }

  // Add book to user's reading list
  async addToUserBooks(data: {
    userId: number;
    bookId: number;
    status: 'to_read' | 'reading' | 'finished';
  }): Promise<UserBook> {
    const { userId, bookId, status } = data;
    
    let startedAt = null;
    let finishedAt = null;
    
    if (status === 'reading') startedAt = new Date();
    if (status === 'finished') finishedAt = new Date();
    
    const result = await this.fastify.pg.query(
      `INSERT INTO user_books (user_id, book_id, status, started_at, finished_at) 
       VALUES ($1, $2, $3, $4, $5) 
       ON CONFLICT (user_id, book_id) DO UPDATE SET 
         status = EXCLUDED.status,
         started_at = COALESCE(user_books.started_at, EXCLUDED.started_at),
         finished_at = COALESCE(user_books.finished_at, EXCLUDED.finished_at)
       RETURNING *`,
      [userId, bookId, status, startedAt, finishedAt]
    );
    
    return result.rows[0];
  }

  // Update reading progress
  async updateUserBook(
    id: number,
    userId: number,
    updates: { status?: 'to_read' | 'reading' | 'finished'; progress?: number }
  ): Promise<UserBook> {
    const { status, progress } = updates;
    
    const existing = await this.fastify.pg.query(
      'SELECT * FROM user_books WHERE id = $1',
      [id]
    );
    
    if (existing.rows.length === 0) {
      throwNotFound('Reading record not found');
    }
    
    if (existing.rows[0].user_id !== userId) {
      throwForbidden('You can only update your own reading progress');
    }
    
    const setClauses: string[] = [];
    const params: any[] = [];
    let idx = 1;
    
    if (status) {
      setClauses.push(`status = $${idx}`);
      params.push(status);
      idx++;
      
      if (status === 'reading') {
        setClauses.push(`started_at = COALESCE(started_at, NOW())`);
      } else if (status === 'finished') {
        setClauses.push(`finished_at = COALESCE(finished_at, NOW())`);
      }
    }
    
    if (progress !== undefined) {
      setClauses.push(`progress = $${idx}`);
      params.push(progress);
      idx++;
    }
    
    params.push(id);
    
    const result = await this.fastify.pg.query(
      `UPDATE user_books SET ${setClauses.join(', ')} WHERE id = $${idx} RETURNING *`,
      params
    );
    
    return result.rows[0];
  }
}
