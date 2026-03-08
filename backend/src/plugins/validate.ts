import type { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';

export type ValidationSchema = {
  body?: z.ZodSchema;
  query?: z.ZodSchema;
  params?: z.ZodSchema;
};

export function validate(schema: ValidationSchema) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const errors: Record<string, string[]> = {};

    if (schema.body) {
      const result = schema.body.safeParse(request.body);
      if (!result.success) {
        errors.body = result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
      } else {
        // Replace with parsed data
        request.body = result.data;
      }
    }

    if (schema.query) {
      const result = schema.query.safeParse(request.query);
      if (!result.success) {
        errors.query = result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
      } else {
        request.query = result.data;
      }
    }

    if (schema.params) {
      const result = schema.params.safeParse(request.params);
      if (!result.success) {
        errors.params = result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
      } else {
        request.params = result.data;
      }
    }

    if (Object.keys(errors).length > 0) {
      return reply.code(400).send({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          details: errors,
        },
      });
    }
  };
}
