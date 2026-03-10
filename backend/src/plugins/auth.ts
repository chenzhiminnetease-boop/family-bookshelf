import type { FastifyInstance, FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify';
import fp from 'fastify-plugin';
import type { JwtPayload } from '../types/index.js';

// JWT Authentication middleware
export const authenticate: FastifyPluginAsync = fp(async (fastify: FastifyInstance) => {
  // Add authentication hook
  fastify.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
    // Skip auth for public routes
    const publicRoutes = [
      '/api/auth/login',
      '/api/auth/register',
      '/api/health',
      '/health',
      '/api/books/search',
      '/api/books/batch-search',
      '/api/books/batch-create',
      '/',
      '/documentation',
      '/docs',
    ];
    
    const isPublic = publicRoutes.some(route => {
      const matches = request.url === route || request.url.startsWith(route + '?') || request.url.startsWith(route + '/');
      if (matches) {
        console.log(`Route ${request.url} matches public route ${route}`);
      }
      return matches;
    });
    
    if (isPublic) {
      return;
    }

    try {
      const authHeader = request.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return reply.code(401).send({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
      }

      // Verify JWT token
      const decoded = await request.jwtVerify<JwtPayload>();
      
      // @ts-ignore - Extend request with user
      request.user = decoded;
    } catch (err) {
      console.error('JWT verification error:', err);
      return reply.code(401).send({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid or expired token',
        },
      });
    }
  });
});

// Family permission check middleware
export async function requireFamily(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<boolean> {
  // @ts-ignore
  if (!request.user?.familyId) {
    reply.code(403).send({
      success: false,
      error: {
        code: 'NO_FAMILY',
        message: 'User must belong to a family to perform this action',
      },
    });
    return false;
  }
  return true;
}

// Ownership check helper
export async function checkBookOwnership(
  fastify: FastifyInstance,
  bookId: number,
  familyId: number
): Promise<boolean> {
  const result = await fastify.pg.query(
    'SELECT 1 FROM books WHERE id = $1 AND family_id = $2',
    [bookId, familyId]
  );
  return result.rows.length > 0;
}

export async function checkReviewOwnership(
  fastify: FastifyInstance,
  reviewId: number,
  userId: number
): Promise<boolean> {
  const result = await fastify.pg.query(
    'SELECT 1 FROM reviews WHERE id = $1 AND user_id = $2',
    [reviewId, userId]
  );
  return result.rows.length > 0;
}
