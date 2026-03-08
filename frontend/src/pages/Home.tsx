import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Header, BottomNav } from '../components/Header';
import { BookCard, BookCardSkeleton } from '../components/BookCard';
import { EmptyState } from '../components/EmptyState';
import { Loading } from '../components/Loading';
import { toast } from '../components/Toast';

interface Book {
  id: number;
  title: string;
  author?: string;
  cover?: string;
  status?: 'to_read' | 'reading' | 'finished';
  rating?: number;
}

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'to_read' | 'reading' | 'finished'>('all');
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({ total: 0, to_read: 0, reading: 0, finished: 0 });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }
    setUser(JSON.parse(userData));
    fetchBooks();
  }, [navigate]);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/books?family_id=1');
      const bookList = res.data.books || [];
      setBooks(bookList);
      
      // 计算统计
      setStats({
        total: bookList.length,
        to_read: bookList.filter((b: Book) => b.status === 'to_read').length,
        reading: bookList.filter((b: Book) => b.status === 'reading').length,
        finished: bookList.filter((b: Book) => b.status === 'finished').length,
      });
    } catch (err) {
      toast.error('获取书架失败');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/login');
  };

  const filteredBooks = books.filter((book) => {
    if (filter !== 'all' && book.status !== filter) return false;
    if (search) {
      const searchLower = search.toLowerCase();
      return (
        book.title?.toLowerCase().includes(searchLower) ||
        book.author?.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  const filterButtons = [
    { key: 'all', label: '全部', count: stats.total },
    { key: 'to_read', label: '想读', count: stats.to_read, color: 'status-want' },
    { key: 'reading', label: '在读', count: stats.reading, color: 'status-reading' },
    { key: 'finished', label: '已读', count: stats.finished, color: 'status-read' },
  ];

  return (
    <div className="min-h-screen bg-paper-texture pb-20 md:pb-0">
      <Header user={user} onLogout={handleLogout} />

      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* 欢迎区域 */}
        <div className="bg-gradient-to-r from-wood-dark to-wood-medium rounded-2xl p-6 mb-6 text-white shadow-card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-small opacity-90 mb-1">欢迎回来</p>
              <h2 className="font-serif text-h3 mb-2">{user?.nickname || '书友'}的书架</h2>
              <p className="text-small opacity-80">共收藏 {stats.total} 本书，正在读 {stats.reading} 本</p>
            </div>
            <div className="hidden sm:flex items-center gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold">{stats.to_read}</div>
                <div className="text-tiny opacity-80">想读</div>
              </div>
              <div className="w-px h-10 bg-white/30" />
              <div className="text-center">
                <div className="text-3xl font-bold">{stats.reading}</div>
                <div className="text-tiny opacity-80">在读</div>
              </div>
              <div className="w-px h-10 bg-white/30" />
              <div className="text-center">
                <div className="text-3xl font-bold">{stats.finished}</div>
                <div className="text-tiny opacity-80">已读</div>
              </div>
            </div>
          </div>
        </div>

        {/* 搜索和筛选 */}
        <div className="bg-white rounded-xl shadow-card p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <svg 
                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-muted" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="搜索书名或作者..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input w-full pl-10"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* 筛选标签 */}
          <div className="flex gap-2 mt-4 flex-wrap">
            {filterButtons.map((btn) => (
              <button
                key={btn.key}
                onClick={() => setFilter(btn.key as any)}
                className={`px-4 py-2 rounded-lg text-small font-medium transition-all ${
                  filter === btn.key
                    ? btn.key === 'all' 
                      ? 'bg-wood-dark text-white shadow-button'
                      : `bg-${btn.color}/15 text-${btn.color} border border-${btn.color}/30`
                    : 'bg-wood-pale/50 text-ink-secondary hover:bg-wood-pale'
                }`}
              >
                {btn.label}
                <span className={`ml-1.5 px-1.5 py-0.5 rounded text-tiny ${
                  filter === btn.key ? 'bg-white/20' : 'bg-white/50'
                }`}>
                  {btn.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 图书网格 */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <BookCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredBooks.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onClick={(b) => navigate(`/book/${b.id}`)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={
              <svg className="w-12 h-12 text-wood-medium" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            }
            title={search ? '没有找到匹配的图书' : '书架还是空的'}
            description={search ? '换个关键词试试' : '开始添加你的第一本书吧'}
            action={
              search ? (
                <button
                  onClick={() => { setSearch(''); setFilter('all'); }}
                  className="btn-secondary h-10 px-6"
                >
                  清除筛选
                </button>
              ) : (
                <button
                  onClick={() => navigate('/add')}
                  className="btn-primary h-10 px-6"
                >
                  添加图书
                </button>
              )
            }
          />
        )}
      </main>

      <BottomNav />
      {loading && <Loading fullScreen />}
    </div>
  );
};

export default Home;