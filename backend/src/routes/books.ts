import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { BookService } from '../services/book.js';
import { validate } from '../plugins/validate.js';
import {
  bookSearchSchema,
  addBookSchema,
  updateBookSchema,
  bookListSchema,
  addUserBookSchema,
  updateUserBookSchema,
  idParamSchema,
} from '../types/schemas.js';
import { successResponse, createPaginationInfo } from '../utils/response.js';
import { requireFamily } from '../plugins/auth.js';

export default async function bookRoutes(fastify: FastifyInstance) {
  const bookService = new BookService(fastify);

  // Search external books
  fastify.get(
    '/search',
    { preHandler: validate({ query: bookSearchSchema }) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { q } = request.query as { q: string };
      
      const books = await bookService.searchExternalBooks(q);
      
      return successResponse(reply, { books });
    }
  );

  // Get family books (with pagination)
  fastify.get(
    '/',
    { preHandler: validate({ query: bookListSchema }) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      // @ts-ignore
      if (!request.user) {
        return reply.code(401).send({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }
      
      const { family_id, page, limit, status } = request.query as any;
      
      // @ts-ignore
      // Check if user belongs to the requested family
      if (request.user.familyId !== family_id) {
        return reply.code(403).send({
          success: false,
          error: { code: 'FORBIDDEN', message: 'Access denied' },
        });
      }
      
      const { books, total } = await bookService.getBooks({
        familyId: family_id,
        page,
        limit,
        status,
        // @ts-ignore
        userId: request.user.userId,
      });
      
      return successResponse(
        reply,
        { books },
        createPaginationInfo(page, limit, total)
      );
    }
  );

  // Add book to family
  fastify.post(
    '/',
    { preHandler: validate({ body: addBookSchema }) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      // @ts-ignore
      if (!request.user) {
        return reply.code(401).send({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }
      
      const hasFamily = await requireFamily(request, reply);
      if (!hasFamily) return;
      
      const bookData = request.body as any;
      // @ts-ignore
      const book = await bookService.addBook({
        ...bookData,
        // @ts-ignore
        familyId: request.user.familyId,
        // @ts-ignore
        addedBy: request.user.userId,
      });
      
      return successResponse(reply, { book }, undefined, 201);
    }
  );

  // Get single book
  fastify.get('/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    // @ts-ignore
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }
    
    const { id } = request.params as { id: string };
    const bookId = parseInt(id);
    
    const hasFamily = await requireFamily(request, reply);
    if (!hasFamily) return;
    
    // @ts-ignore
    const book = await bookService.getBook(bookId, request.user.familyId);
    
    return successResponse(reply, { book });
  });

  // Update book
  fastify.put(
    '/:id',
    { preHandler: validate({ params: idParamSchema, body: updateBookSchema }) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      // @ts-ignore
      if (!request.user) {
        return reply.code(401).send({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }
      
      const { id } = request.params as { id: number };
      const updates = request.body as any;
      
      const hasFamily = await requireFamily(request, reply);
      if (!hasFamily) return;
      
      // @ts-ignore
      const book = await bookService.updateBook(id, request.user.familyId, updates);
      
      return successResponse(reply, { book });
    }
  );

  // Delete book
  fastify.delete('/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    // @ts-ignore
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }
    
    const { id } = request.params as { id: string };
    const bookId = parseInt(id);
    
    const hasFamily = await requireFamily(request, reply);
    if (!hasFamily) return;
    
    // @ts-ignore
    await bookService.deleteBook(bookId, request.user.familyId, request.user.userId);
    
    return successResponse(reply, { message: 'Book deleted successfully' });
  });

  // ===== User Books (My Reading List) =====

  // Add book to my reading list
  fastify.post(
    '/my-books',
    { preHandler: validate({ body: addUserBookSchema }) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      // @ts-ignore
      if (!request.user) {
        return reply.code(401).send({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }
      
      const { book_id, status } = request.body as any;
      
      const hasFamily = await requireFamily(request, reply);
      if (!hasFamily) return;
      
      // @ts-ignore
      // Verify book belongs to user's family
      await bookService.getBook(book_id, request.user.familyId);
      
      // @ts-ignore
      const userBook = await bookService.addToUserBooks({
        // @ts-ignore
        userId: request.user.userId,
        bookId: book_id,
        status,
      });
      
      return successResponse(reply, { userBook }, undefined, 201);
    }
  );

  // Update reading progress
  fastify.put(
    '/my-books/:id',
    { preHandler: validate({ params: idParamSchema, body: updateUserBookSchema }) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      // @ts-ignore
      if (!request.user) {
        return reply.code(401).send({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }
      
      const { id } = request.params as { id: number };
      const updates = request.body as any;
      
      // @ts-ignore
      const userBook = await bookService.updateUserBook(id, request.user.userId, updates);
      
      return successResponse(reply, { userBook });
    }
  );

  // Get my reading list
  fastify.get('/my-books/list', async (request: FastifyRequest, reply: FastifyReply) => {
    // @ts-ignore
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }
    
    const result = await fastify.pg.query(
      `SELECT ub.*, b.title, b.author, b.cover
       FROM user_books ub
       JOIN books b ON ub.book_id = b.id
       WHERE ub.user_id = $1
       ORDER BY ub.updated_at DESC`,
      // @ts-ignore
      [request.user.userId]
    );
    
    return successResponse(reply, { books: result.rows });
  });

  // ===== Batch Operations =====

  // Batch search books (no auth required - public route)
  fastify.post('/batch-search', async (request: FastifyRequest, reply: FastifyReply) => {
    const { titles } = request.body as { titles: string[] };
    
    if (!titles || !Array.isArray(titles) || titles.length === 0) {
      return reply.code(400).send({
        success: false,
        error: { code: 'BAD_REQUEST', message: 'titles array is required' },
      });
    }
    
    // Limit to 20 books at a time
    const limitedTitles = titles.slice(0, 20);
    
    const results = await Promise.all(
      limitedTitles.map(async (title) => {
        try {
          const books = await bookService.searchExternalBooks(title);
          if (books && books.length > 0) {
            // Return the first (best) match
            return {
              title,
              matched: true,
              book: books[0],
            };
          }
          return {
            title,
            matched: false,
            error: '未找到匹配的图书',
          };
        } catch (err) {
          return {
            title,
            matched: false,
            error: '搜索失败',
          };
        }
      })
    );
    
    return successResponse(reply, { results });
  });

  // Batch create books
  fastify.post('/batch-create', async (request: FastifyRequest, reply: FastifyReply) => {
    // @ts-ignore
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }
    
    const hasFamily = await requireFamily(request, reply);
    if (!hasFamily) return;
    
    const { books } = request.body as { books: any[] };
    
    if (!books || !Array.isArray(books) || books.length === 0) {
      return reply.code(400).send({
        success: false,
        error: { code: 'BAD_REQUEST', message: 'books array is required' },
      });
    }
    
    const added: any[] = [];
    const failed: any[] = [];
    
    for (const bookData of books) {
      try {
        // @ts-ignore
        const book = await bookService.addBook({
          ...bookData,
          // @ts-ignore
          familyId: request.user.familyId,
          // @ts-ignore
          addedBy: request.user.userId,
        });
        added.push(book);
      } catch (err) {
        failed.push({ book: bookData, error: (err as Error).message });
      }
    }
    
    return successResponse(reply, { 
      added, 
      failed,
      summary: {
        total: books.length,
        success: added.length,
        failed: failed.length,
      }
    }, undefined, 201);
  });
}
