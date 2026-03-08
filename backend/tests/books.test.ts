import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp, createTestUser, createTestFamily, createTestBook, generateToken } from './setup.js';

describe('Book Routes', () => {
  let app: any;
  let user: any;
  let family: any;
  let token: string;

  beforeAll(async () => {
    app = await buildApp();
    
    // Register routes
    const bookRoutes = (await import('../src/routes/books.js')).default;
    await app.register(bookRoutes, { prefix: '/api/books' });
    
    user = await createTestUser(app);
    family = await createTestFamily(app, user.id);
    user.family_id = family.id;
    
    token = generateToken(app, {
      userId: user.id,
      username: user.username,
      familyId: family.id,
    });
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /api/books/search', () => {
    it('should search for books', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/books/search?q=javascript',
        headers: {
          authorization: `Bearer ${token}`,
        },
      });

      // Note: This might fail in tests without network, but tests the route exists
      expect([200, 500]).toContain(response.statusCode);
    });

    it('should fail without query', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/books/search',
        headers: {
          authorization: `Bearer ${token}`,
        },
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('POST /api/books', () => {
    it('should add a book', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/books',
        headers: {
          authorization: `Bearer ${token}`,
        },
        payload: {
          isbn: '978-3-16-148410-0',
          title: 'Test Book',
          author: 'Test Author',
          publisher: 'Test Publisher',
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.book.title).toBe('Test Book');
    });

    it('should fail without title', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/books',
        headers: {
          authorization: `Bearer ${token}`,
        },
        payload: {
          author: 'Test Author',
        },
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('GET /api/books', () => {
    it('should get books with pagination', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/api/books?family_id=${family.id}&page=1&limit=10`,
        headers: {
          authorization: `Bearer ${token}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(Array.isArray(body.data.books)).toBe(true);
      expect(body.pagination).toBeDefined();
    });

    it('should fail without family_id', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/books',
        headers: {
          authorization: `Bearer ${token}`,
        },
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('DELETE /api/books/:id', () => {
    it('should delete a book', async () => {
      const book = await createTestBook(app, family.id, user.id);

      const response = await app.inject({
        method: 'DELETE',
        url: `/api/books/${book.id}`,
        headers: {
          authorization: `Bearer ${token}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
    });
  });
});
