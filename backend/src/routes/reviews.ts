import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ReviewService } from '../services/review.js';
import { BookService } from '../services/book.js';
import { validate } from '../plugins/validate.js';
import {
  createReviewSchema,
  updateReviewSchema,
  reviewListSchema,
  bookIdParamSchema,
  idParamSchema,
} from '../types/schemas.js';
import { successResponse, createPaginationInfo } from '../utils/response.js';
import { requireFamily } from '../plugins/auth.js';

export default async function reviewRoutes(fastify: FastifyInstance) {
  const reviewService = new ReviewService(fastify);
  const bookService = new BookService(fastify);

  // Get reviews for a book
  fastify.get(
    '/books/:bookId/reviews',
    { preHandler: validate({ params: bookIdParamSchema, query: reviewListSchema }) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      // @ts-ignore
      if (!request.user) {
        return reply.code(401).send({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }
      
      const { bookId } = request.params as { bookId: number };
      const { page, limit } = request.query as { page: number; limit: number };
      
      const hasFamily = await requireFamily(request, reply);
      if (!hasFamily) return;
      
      // @ts-ignore
      // Verify book belongs to user's family
      await bookService.getBook(bookId, request.user.familyId);
      
      const { reviews, total } = await reviewService.getReviews({ bookId, page, limit });
      
      return successResponse(
        reply,
        { reviews },
        createPaginationInfo(page, limit, total)
      );
    }
  );

  // Create review for a book
  fastify.post(
    '/books/:bookId/reviews',
    { preHandler: validate({ params: bookIdParamSchema, body: createReviewSchema }) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      // @ts-ignore
      if (!request.user) {
        return reply.code(401).send({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }
      
      const { bookId } = request.params as { bookId: number };
      const { content, rating } = request.body as any;
      
      const hasFamily = await requireFamily(request, reply);
      if (!hasFamily) return;
      
      // @ts-ignore
      // Verify book belongs to user's family
      await bookService.getBook(bookId, request.user.familyId);
      
      // @ts-ignore
      const review = await reviewService.createReview({
        bookId,
        // @ts-ignore
        userId: request.user.userId,
        content,
        rating,
      });
      
      return successResponse(reply, { review }, undefined, 201);
    }
  );

  // Update review
  fastify.put(
    '/reviews/:id',
    { preHandler: validate({ params: idParamSchema, body: updateReviewSchema }) },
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
      const review = await reviewService.updateReview(id, request.user.userId, updates);
      
      return successResponse(reply, { review });
    }
  );

  // Delete review
  fastify.delete('/reviews/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    // @ts-ignore
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }
    
    const { id } = request.params as { id: string };
    const reviewId = parseInt(id);
    
    // @ts-ignore
    await reviewService.deleteReview(reviewId, request.user.userId);
    
    return successResponse(reply, { message: 'Review deleted successfully' });
  });

  // Get my review for a specific book
  fastify.get('/books/:bookId/my-review', async (request: FastifyRequest, reply: FastifyReply) => {
    // @ts-ignore
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }
    
    const { bookId } = request.params as { bookId: string };
    
    // @ts-ignore
    const review = await reviewService.getUserReview(parseInt(bookId), request.user.userId);
    
    return successResponse(reply, { review });
  });
}
