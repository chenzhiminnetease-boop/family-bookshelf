// Zod Schemas for API Validation
import { z } from 'zod';

// Pagination Schema
export const paginationSchema = z.object({
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('20'),
});

export type PaginationInput = z.infer<typeof paginationSchema>;

// Auth Schemas
export const registerSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(6).max(100),
  nickname: z.string().max(50).optional(),
});

export const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// Family Schemas
export const createFamilySchema = z.object({
  name: z.string().min(1).max(100),
});

export const joinFamilySchema = z.object({
  invite_code: z.string().length(6),
});

export type CreateFamilyInput = z.infer<typeof createFamilySchema>;
export type JoinFamilyInput = z.infer<typeof joinFamilySchema>;

// Book Schemas
export const bookSearchSchema = z.object({
  q: z.string().min(1),
});

export const addBookSchema = z.object({
  isbn: z.string().optional(),
  title: z.string().min(1).max(255),
  author: z.string().max(255).optional(),
  publisher: z.string().max(100).optional(),
  cover: z.string().optional(),
  description: z.string().optional(),
});

export const updateBookSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  author: z.string().max(255).optional(),
  publisher: z.string().max(100).optional(),
  cover: z.string().optional(),
  description: z.string().optional(),
});

export const bookListSchema = z.object({
  family_id: z.string().transform(Number),
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('20'),
  status: z.enum(['to_read', 'reading', 'finished']).optional(),
});

export type BookSearchInput = z.infer<typeof bookSearchSchema>;
export type AddBookInput = z.infer<typeof addBookSchema>;
export type UpdateBookInput = z.infer<typeof updateBookSchema>;
export type BookListInput = z.infer<typeof bookListSchema>;

// UserBook Schemas
export const addUserBookSchema = z.object({
  book_id: z.number(),
  status: z.enum(['to_read', 'reading', 'finished']).default('to_read'),
});

export const updateUserBookSchema = z.object({
  status: z.enum(['to_read', 'reading', 'finished']).optional(),
  progress: z.number().min(0).max(100).optional(),
});

export type AddUserBookInput = z.infer<typeof addUserBookSchema>;
export type UpdateUserBookInput = z.infer<typeof updateUserBookSchema>;

// Review Schemas
export const createReviewSchema = z.object({
  content: z.string().min(1).max(5000),
  rating: z.number().min(1).max(5).optional(),
});

export const updateReviewSchema = z.object({
  content: z.string().min(1).max(5000).optional(),
  rating: z.number().min(1).max(5).optional(),
});

export const reviewListSchema = z.object({
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('20'),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
export type ReviewListInput = z.infer<typeof reviewListSchema>;

// Stats Schemas
export const statsQuerySchema = z.object({
  family_id: z.string().transform(Number),
  period: z.enum(['week', 'month', 'year']).default('month'),
});

export type StatsQueryInput = z.infer<typeof statsQuerySchema>;

// ID Param Schema
export const idParamSchema = z.object({
  id: z.string().transform(Number),
});

export const bookIdParamSchema = z.object({
  bookId: z.string().transform(Number),
});

export const reviewIdParamSchema = z.object({
  reviewId: z.string().transform(Number),
});

export type IdParam = z.infer<typeof idParamSchema>;
export type BookIdParam = z.infer<typeof bookIdParamSchema>;
export type ReviewIdParam = z.infer<typeof reviewIdParamSchema>;
