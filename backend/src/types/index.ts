// Database Models
export interface User {
  id: number;
  username: string;
  password_hash: string;
  nickname: string | null;
  avatar_url: string | null;
  family_id: number | null;
  created_at: Date;
}

export interface Family {
  id: number;
  name: string;
  invite_code: string;
  created_by: number | null;
  created_at: Date;
}

export interface Book {
  id: number;
  isbn: string | null;
  title: string;
  author: string | null;
  publisher: string | null;
  cover: string | null;
  description: string | null;
  family_id: number;
  added_by: number | null;
  created_at: Date;
}

export interface UserBook {
  id: number;
  user_id: number;
  book_id: number;
  status: 'to_read' | 'reading' | 'finished';
  progress: number;
  started_at: Date | null;
  finished_at: Date | null;
  created_at: Date;
}

export interface Review {
  id: number;
  book_id: number;
  user_id: number;
  content: string;
  rating: number | null;
  created_at: Date;
  updated_at: Date;
}

// Extended types with joins
export interface BookWithReadingStatus extends Book {
  status?: 'to_read' | 'reading' | 'finished';
  progress?: number;
  reader_id?: number;
}

export interface ReviewWithUser extends Review {
  nickname: string | null;
  avatar_url: string | null;
}

export interface UserWithFamily extends User {
  family_name?: string;
}

// JWT Types
export interface JwtPayload {
  userId: number;
  username: string;
  familyId?: number;
}

// API Response Types
export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  pagination?: PaginationInfo;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// Stats Types
export interface ReadingStats {
  totalBooks: number;
  booksByStatus: {
    to_read: number;
    reading: number;
    finished: number;
  };
  recentActivity: ActivityItem[];
  topReaders: ReaderStat[];
  monthlyProgress: MonthlyProgressItem[];
}

export interface ActivityItem {
  id: number;
  type: 'book_added' | 'status_changed' | 'review_added' | 'progress_updated';
  user: {
    id: number;
    nickname: string | null;
    avatar_url: string | null;
  };
  book: {
    id: number;
    title: string;
  };
  details: string;
  created_at: Date;
}

export interface ReaderStat {
  user_id: number;
  nickname: string | null;
  avatar_url: string | null;
  books_read: number;
  total_pages?: number;
}

export interface MonthlyProgressItem {
  month: string;
  books_added: number;
  books_finished: number;
  reviews_added: number;
}

// Request Context
export interface AuthenticatedRequest {
  user: JwtPayload;
}

// Cache Types
export interface CacheConfig {
  ttl: number;
  key: string;
}
