import type { FastifyInstance, FastifyError, FastifyRequest, FastifyReply } from 'fastify';
import fp from 'fastify-plugin';
import type { FastifyPluginAsync } from 'fastify';

export const errorHandler: FastifyPluginAsync = fp(async (fastify: FastifyInstance) => {
  fastify.setErrorHandler((
    error: FastifyError,
    request: FastifyRequest,
    reply: FastifyReply
  ) => {
    // Log error
    request.log.error(error);

    // Handle specific error types
    if (error.code === 'FST_JWT_NO_AUTHORIZATION_IN_COOKIE' || 
        error.code === 'FST_JWT_NO_AUTHORIZATION_IN_HEADER') {
      return reply.code(401).send({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        },
      });
    }

    if (error.code === 'FST_JWT_INVALID_TOKEN') {
      return reply.code(401).send({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid or expired token',
        },
      });
    }

    // Database unique constraint violation
    if (error.code === '23505') {
      return reply.code(409).send({
        success: false,
        error: {
          code: 'DUPLICATE_ERROR',
          message: 'Resource already exists',
        },
      });
    }

    // Database foreign key constraint
    if (error.code === '23503') {
      return reply.code(400).send({
        success: false,
        error: {
          code: 'REFERENCE_ERROR',
          message: 'Referenced resource does not exist',
        },
      });
    }

    // Not found
    if (error.code === 'NOT_FOUND') {
      return reply.code(404).send({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: error.message || 'Resource not found',
        },
      });
    }

    // Forbidden
    if (error.code === 'FORBIDDEN') {
      return reply.code(403).send({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: error.message || 'Access denied',
        },
      });
    }

    // Default error
    const isDev = process.env.NODE_ENV === 'development';
    
    return reply.code(500).send({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: isDev ? error.message : 'Internal server error',
        ...(isDev && { stack: error.stack }),
      },
    });
  });

  // Handle 404s
  fastify.setNotFoundHandler((request: FastifyRequest, reply: FastifyReply) => {
    reply.code(404).send({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: `Route ${request.method} ${request.url} not found`,
      },
    });
  });
});

// Helper to throw not found error
export function throwNotFound(message: string): never {
  const error: any = new Error(message);
  error.code = 'NOT_FOUND';
  throw error;
}

// Helper to throw forbidden error
export function throwForbidden(message: string): never {
  const error: any = new Error(message);
  error.code = 'FORBIDDEN';
  throw error;
}
