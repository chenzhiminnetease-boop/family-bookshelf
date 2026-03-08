import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Header } from '../components/Header';
import { StarRating } from '../components/StarRating';
import { EmptyState } from '../components/EmptyState';
import { Loading } from '../components/Loading';
import { toast } from '../components/Toast';
import { useConfirm } from '../components/ConfirmDialog';

interface Review {
  id: number;
  nickname: string;
  avatar?: string;
  content: string;
  rating: number;
  created_at: string;
}

interface Book {
  id: number;
  title: string;
  author?: string;
  publisher?: string;
  publish_date?: string;
  cover?: string;
  description?: string;
  isbn?: string;
  status?: 'to_read' | 'reading' | 'finished';
  rating?: number;
}

const BookDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { confirm, ConfirmDialogComponent } = useConfirm();
  
  const [book, setBook] = useState<Book | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [newReview, setNewReview] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [user] = useState(() => {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  });

  useEffect(() => {
    if (id) {
      fetchBook();
      fetchReviews();
    }
  }, [id]);

  const fetchBook = async () => {
    try {
      const res = await axios.get(`/api/books/${id}`);
      setBook(res.data.book);
    } catch (err) {
      toast.error('获取图书信息失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await axios.get(`/api/books/${id}/reviews`);
      setReviews(res.data.reviews || []);
    } catch (err) {
      console.error(err);
    }
  };

  const updateStatus = async (status: string) => {
    try {
      await axios.patch(`/api/books/${id}/status`, { status });
      setBook(prev => prev ? { ...prev, status: status as any } : null);
      const statusText = { to_read: '想读', reading: '在读', finished: '已读' }[status];
      toast.success(`已标记为"${statusText}"`);
    } catch (err) {
      toast.error('更新状态失败');
    }
  };

  const deleteBook = async () => {
    const confirmed = await confirm({
      title: '删除图书',
      message: `确定要将《${book?.title}》从书架移除吗？`,
      type: 'danger',
    });
    
    if (confirmed) {
      try {
        await axios.delete(`/api/books/${id}`);
        toast.success('图书已删除');
        navigate('/');
      } catch (err) {
        toast.error('删除失败');
      }
    }
  };

  const submitReview = async () => {
    if (!newReview.trim()) {
      toast.warning('请输入书评内容');
      return;
    }
    
    setSubmitting(true);
    try {
      await axios.post(`/api/books/${id}/reviews`, {
        user_id: user?.id,
        content: newReview,
        rating: newRating
      });
      toast.success('书评发布成功');
      setNewReview('');
      setNewRating(5);
      fetchReviews();
    } catch (err) {
      toast.error('发布失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-paper-texture">
        <Header />
        <div className="flex items-center justify-center h-[60vh]">
          <Loading size="lg" />
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-paper-texture">
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-12">
          <EmptyState
            title="图书不存在"
            description="该图书可能已被删除"
            action={
              <button
                onClick={() => navigate('/')}
                className="btn-primary h-10 px-6"
              >
                返回书架
              </button>
            }
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper-texture">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* 返回按钮 */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1 text-ink-secondary hover:text-wood-dark transition-colors mb-6 group"
        >
          <svg 
            className="w-5 h-5 transition-transform group-hover:-translate-x-1" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回书架
        </button>

        {/* 图书信息卡片 */}
        <div className="bg-white rounded-2xl shadow-card p-6 md:p-8 mb-6">
          <div className="flex flex-col md:flex-row gap-6 md:gap-8">
            {/* 封面 */}
            <div className="flex-shrink-0 mx-auto md:mx-0">
              <div className="w-40 md:w-48 aspect-[2/3] rounded-lg overflow-hidden shadow-lg bg-wood-pale/30">
                <img
                  src={book.cover || '/placeholder-book.png'}
                  alt={book.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/placeholder-book.png';
                  }}
                />
              </div>
            </div>

            {/* 信息 */}
            <div className="flex-1 min-w-0">
              <h1 className="font-serif text-h2 text-ink-primary mb-2 text-center md:text-left">
                {book.title}
              </h1>

              {book.author && (
                <p className="text-body-lg text-ink-secondary mb-2 text-center md:text-left">
                  {book.author}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-4 text-small text-ink-muted">
                {book.publisher && <span>{book.publisher}</span>}
                {book.publish_date && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-ink-muted/50" />
                    <span>{book.publish_date}</span>
                  </>
                )}
                {book.isbn && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-ink-muted/50" />
                    <span>ISBN: {book.isbn}</span>
                  </>
                )}
              </div>

              {book.rating && (
                <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
                  <StarRating rating={book.rating} size="lg" />
                  <span className="text-body text-ink-secondary">{book.rating.toFixed(1)}</span>
                </div>
              )}

              {book.description && (
                <div className="bg-wood-pale/30 rounded-lg p-4 mb-6">
                  <p className="text-body text-ink-secondary leading-relaxed">{book.description}</p>
                </div>
              )}

              {/* 操作按钮 */}
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <div className="flex gap-2">
                  {(['to_read', 'reading', 'finished'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => updateStatus(status)}
                      className={`px-4 py-2 rounded-lg text-small font-medium transition-all ${
                        book.status === status
                          ? status === 'to_read'
                            ? 'bg-status-want/15 text-status-want border border-status-want/30'
                            : status === 'reading'
                            ? 'bg-status-reading/15 text-status-reading border border-status-reading/30'
                            : 'bg-status-read/15 text-status-read border border-status-read/30'
                          : 'bg-wood-pale/50 text-ink-secondary hover:bg-wood-pale'
                      }`}
                    >
                      {status === 'to_read' && '📖 想读'}
                      {status === 'reading' && '📗 在读'}
                      {status === 'finished' && '📘 已读'}
                    </button>
                  ))}
                </div>

                <button
                  onClick={deleteBook}
                  className="px-4 py-2 rounded-lg text-small font-medium text-error hover:bg-error/10 transition-colors ml-auto"
                >
                  删除
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 书评区域 */}
        <div className="bg-white rounded-2xl shadow-card p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-h3 font-serif text-ink-primary">书评 ({reviews.length})</h2>
          </div>

          {/* 添加书评 */}
          <div className="bg-wood-pale/20 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-small text-ink-secondary">我的评分：</span>
              <StarRating rating={newRating} interactive onChange={setNewRating} />
            </div>
            <textarea
              value={newReview}
              onChange={(e) => setNewReview(e.target.value)}
              placeholder="分享你的阅读感受..."
              className="textarea w-full bg-white"
              rows={3}
            />
            <div className="flex justify-end mt-3">
              <button
                onClick={submitReview}
                disabled={submitting || !newReview.trim()}
                className="btn-primary h-10 px-6"
              >
                {submitting ? '发布中...' : '发布书评'}
              </button>
            </div>
          </div>

          {/* 书评列表 */}
          <div className="space-y-4">
            {reviews.length > 0 ? (
              reviews.map((review) => (
                <div 
                  key={review.id} 
                  className="border-b border-wood-pale/50 last:border-0 pb-4 last:pb-0"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-wood-medium text-white flex items-center justify-center font-medium">
                        {review.nickname?.[0] || '👤'}
                      </div>
                      <div>
                        <p className="font-medium text-ink-primary">{review.nickname}</p>
                        <StarRating rating={review.rating} size="sm" />
                      </div>
                    </div>
                    <span className="text-tiny text-ink-muted">
                      {formatDate(review.created_at)}
                    </span>
                  </div>
                  <p className="text-body text-ink-secondary pl-13">
                    {review.content}
                  </p>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-ink-muted">
                <p>还没有书评，来写第一条吧~ </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {ConfirmDialogComponent}
    </div>
  );
};

export default BookDetail;