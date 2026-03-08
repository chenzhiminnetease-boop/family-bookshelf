import type { FastifyReply } from 'fastify';
import type { PaginationInfo } from '../types/index.js';

export function successResponse<T>(
  reply: FastifyReply,
  data: T,
  pagination?: PaginationInfo,
  statusCode: number = 200
) {
  const response: any = {
    success: true,
    data,
  };
  
  if (pagination) {
    response.pagination = pagination;
  }
  
  return reply.code(statusCode).send(response);
}

export function errorResponse(
  reply: FastifyReply,
  message: string,
  code: string = 'INTERNAL_ERROR',
  statusCode: number = 500,
  details?: Record<string, string[]>
) {
  return reply.code(statusCode).send({
    success: false,
    error: {
      code,
      message,
      ...(details && { details }),
    },
  });
}

export function createPaginationInfo(
  page: number,
  limit: number,
  total: number
): PaginationInfo {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}
