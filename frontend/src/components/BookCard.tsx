import React from 'react';

interface Book {
  id: number | string;
  title: string;
  author?: string;
  cover?: string;
  status?: 'to_read' | 'reading' | 'finished';
  rating?: number;
}

interface BookCardProps {
  book: Book;
  onClick?: (book: Book) => void;
}

const StatusTag: React.FC<{ status?: string }> = ({ status }) => {
  switch (status) {
    case 'to_read':
      return <span className="tag-want">想读</span>;
    case 'reading':
      return <span className="tag-reading">在读</span>;
    case 'finished':
      return <span className="tag-read">已读</span>;
    default:
      return null;
  }
};

export const BookCard: React.FC<BookCardProps> = ({ book, onClick }) => {
  return (
    <div
      onClick={() => onClick?.(book)}
      className="book-card group animate-fade-in"
    >
      <div className="relative w-full aspect-[2/3] mb-3 overflow-hidden rounded-md bg-wood-pale/30">
        <img
          src={book.cover || '/placeholder-book.png'}
          alt={book.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/placeholder-book.png';
          }}
        />
        {book.status && (
          <div className="absolute top-2 right-2">
            <StatusTag status={book.status} />
          </div>
        )}
      </div>
      
      <h3 className="font-medium text-ink-primary line-clamp-1 mb-1 group-hover:text-wood-dark transition-colors">
        {book.title}
      </h3>
      
      {book.author && (
        <p className="text-small text-ink-secondary line-clamp-1 mb-2">
          {book.author}
        </p>
      )}
      
      {book.rating && (
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <svg
              key={i}
              className={`w-3.5 h-3.5 ${i < Math.floor(book.rating || 0) ? 'text-status-reading' : 'text-wood-pale'}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
          <span className="text-tiny text-ink-muted ml-1">{book.rating.toFixed(1)}</span>
        </div>
      )}
    </div>
  );
};

// 搜索结果中的图书项
interface BookSearchItemProps {
  book: Book & { publisher?: string; isbn?: string; description?: string };
  onAdd: (book: any) => void;
  isAdding?: boolean;
}

export const BookSearchItem: React.FC<BookSearchItemProps> = ({ 
  book, 
  onAdd,
  isAdding = false
}) => {
  return (
    <div className="bg-white rounded-lg shadow-card p-4 flex gap-4 animate-fade-in">
      <div className="flex-shrink-0">
        <img
          src={book.cover || '/placeholder-book.png'}
          alt={book.title}
          className="w-24 h-32 object-cover rounded shadow-sm"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/placeholder-book.png';
          }}
        />
      </div>
      
      <div className="flex-1 min-w-0">
        <h3 className="text-h4 text-ink-primary line-clamp-1 mb-1">{book.title}</h3>
        
        {book.author && (
          <p className="text-body text-ink-secondary mb-1">{book.author}</p>
        )}
        
        {book.publisher && (
          <p className="text-small text-ink-muted mb-2">{book.publisher}</p>
        )}
        
        {book.description && (
          <p className="text-small text-ink-secondary line-clamp-2 mb-3">{book.description}</p>
        )}
        
        <div className="flex items-center gap-3">
          {book.rating && (
            <div className="flex items-center gap-1 text-status-reading">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="text-small font-medium">{book.rating.toFixed(1)}</span>
            </div>
          )}
          
          <button
            onClick={() => onAdd(book)}
            disabled={isAdding}
            className="btn-primary h-9 px-4 text-small ml-auto"
          >
            {isAdding ? '添加中...' : '添加到书架'}
          </button>
        </div>
      </div>
    </div>
  );
};

// 骨架屏组件
export const BookCardSkeleton: React.FC = () => {
  return (
    <div className="book-card animate-pulse">
      <div className="relative w-full aspect-[2/3] mb-3 overflow-hidden rounded-md bg-wood-pale/50">
        <div className="w-full h-full bg-wood-pale/50" />
      </div>
      <div className="h-5 bg-wood-pale/50 rounded mb-2 w-3/4" />
      <div className="h-4 bg-wood-pale/50 rounded w-1/2" />
    </div>
  );
};