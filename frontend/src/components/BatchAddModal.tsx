import React, { useState } from 'react';
import axios from 'axios';
import { toast } from './Toast';

interface BatchMatchResult {
  title: string;
  matched: boolean;
  book?: {
    title: string;
    author: string;
    cover?: string;
    isbn: string;
    publisher?: string;
    description?: string;
  };
  error?: string;
}

interface BatchAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  results: BatchMatchResult[];
  onConfirm: (selectedBooks: any[]) => void;
}

const BatchAddModal: React.FC<BatchAddModalProps> = ({ isOpen, onClose, results, onConfirm }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedBooks, setSelectedBooks] = useState<any[]>([]);
  const [skipped, setSkipped] = useState<number[]>([]);

  if (!isOpen) return null;

  const currentResult = results[currentIndex];
  const total = results.length;
  const confirmed = selectedBooks.length;
  const skippedCount = skipped.length;

  const handleConfirm = () => {
    if (currentResult?.matched && currentResult.book) {
      setSelectedBooks([...selectedBooks, currentResult.book]);
    }
    
    if (currentIndex < total - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // All done
      onConfirm(selectedBooks);
    }
  };

  const handleSkip = () => {
    setSkipped([...skipped, currentIndex]);
    if (currentIndex < total - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onConfirm(selectedBooks);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleConfirmAll = () => {
    const allMatched = results
      .filter((r, i) => r.matched && !skipped.includes(i))
      .map(r => r.book);
    onConfirm([...selectedBooks, ...allMatched]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-wood-gradient px-6 py-4 flex items-center justify-between">
          <h2 className="text-h4 text-white">确认图书信息</h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Progress */}
        <div className="px-6 py-3 bg-wood-pale/30 border-b border-wood-pale">
          <div className="flex items-center justify-between text-small">
            <span className="text-ink-secondary">第 {currentIndex + 1}/{total} 本</span>
            <div className="flex gap-4">
              <span className="text-green-600">已确认: {confirmed}</span>
              <span className="text-amber-600">已跳过: {skippedCount}</span>
            </div>
          </div>
          <div className="mt-2 h-2 bg-wood-pale rounded-full overflow-hidden">
            <div 
              className="h-full bg-wood-dark transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[50vh]">
          {currentResult?.matched ? (
            <div className="flex gap-6">
              {/* Cover */}
              <div className="w-32 h-44 bg-wood-pale rounded-lg flex-shrink-0 overflow-hidden shadow-md">
                {currentResult.book?.cover ? (
                  <img 
                    src={currentResult.book.cover} 
                    alt={currentResult.book.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-wood-medium">
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1">
                <h3 className="text-h3 text-ink-primary mb-2">{currentResult.book?.title}</h3>
                <p className="text-body text-ink-secondary mb-4">{currentResult.book?.author}</p>
                
                {currentResult.book?.publisher && (
                  <p className="text-small text-ink-muted mb-2">
                    <span className="text-ink-secondary">出版社：</span>
                    {currentResult.book.publisher}
                  </p>
                )}
                
                {currentResult.book?.isbn && (
                  <p className="text-small text-ink-muted mb-4">
                    <span className="text-ink-secondary">ISBN：</span>
                    {currentResult.book.isbn}
                  </p>
                )}
                
                {currentResult.book?.description && (
                  <p className="text-small text-ink-secondary line-clamp-3">
                    {currentResult.book.description}
                  </p>
                )}

                <div className="mt-4 flex items-center gap-2">
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                    ✓ 匹配成功
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
                <svg className="w-10 h-10 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-h4 text-ink-primary mb-2">未找到匹配的图书</h3>
              <p className="text-body text-ink-secondary">"{currentResult?.title}"</p>
              <p className="text-small text-ink-muted mt-2">建议检查书名拼写或尝试其他关键词</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-wood-pale bg-wood-pale/20 flex items-center justify-between">
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="btn-secondary h-10 px-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← 上一本
          </button>

          <div className="flex gap-3">
            <button
              onClick={handleSkip}
              className="btn-secondary h-10 px-6"
            >
              跳过这本
            </button>
            
            {currentResult?.matched && (
              <button
                onClick={handleConfirm}
                className="btn-primary h-10 px-6"
              >
                确认并继续 →
              </button>
            )}
          </div>
        </div>

        {/* Confirm All */}
        <div className="px-6 py-3 border-t border-wood-pale bg-white flex items-center justify-between">
          <span className="text-small text-ink-muted">
            还可以一键确认所有已匹配的图书
          </span>
          <button
            onClick={handleConfirmAll}
            className="text-wood-dark hover:text-wood-darker font-medium text-small underline"
          >
            全部确认添加 ({results.filter(r => r.matched).length}本)
          </button>
        </div>
      </div>
    </div>
  );
};

export default BatchAddModal;
export type { BatchMatchResult };
