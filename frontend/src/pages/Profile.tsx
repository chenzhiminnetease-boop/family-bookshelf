import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Header, BottomNav } from '../components/Header';
import { BookCard } from '../components/BookCard';
import { EmptyState } from '../components/EmptyState';
import { Loading } from '../components/Loading';
import { toast } from '../components/Toast';

interface ReadingStats {
  total_books: number;
  finished_books: number;
  reading_books: number;
  to_read_books: number;
  total_reviews: number;
}

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<ReadingStats | null>(null);
  const [recentBooks, setRecentBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'books' | 'reviews'>('overview');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }
    setUser(JSON.parse(userData));
    fetchStats();
    fetchRecentBooks();
  }, [navigate]);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/users/stats');
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRecentBooks = async () => {
    try {
      const res = await axios.get('/api/users/recent-books');
      setRecentBooks(res.data.books || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    toast.success('已退出登录');
    navigate('/login');
  };

  const statCards = [
    { 
      label: '已读书籍', 
      value: stats?.finished_books || 0, 
      icon: '📘', 
      color: 'bg-status-read/10 text-status-read',
      desc: '完成的阅读'
    },
    { 
      label: '正在阅读', 
      value: stats?.reading_books || 0, 
      icon: '📗', 
      color: 'bg-status-reading/10 text-status-reading',
      desc: '进行中的书'
    },
    { 
      label: '想读清单', 
      value: stats?.to_read_books || 0, 
      icon: '📖', 
      color: 'bg-status-want/10 text-status-want',
      desc: '待读计划'
    },
    { 
      label: '我的书评', 
      value: stats?.total_reviews || 0, 
      icon: '✍️', 
      color: 'bg-wood-medium/10 text-wood-medium',
      desc: '发表的评论'
    },
  ];

  const menuItems = [
    { label: '家庭管理', icon: '👥', path: '/family', desc: '管理家庭成员' },
    { label: '阅读统计', icon: '📊', onClick: () => setActiveTab('overview'), desc: '查看详细数据' },
    { label: '我的书评', icon: '💬', onClick: () => setActiveTab('reviews'), desc: '管理书评' },
    { label: '设置', icon: '⚙️', path: '#', desc: '账户设置' },
  ];

  return (
    <div className="min-h-screen bg-paper-texture pb-20 md:pb-0">
      <Header user={user} />

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* 用户信息卡片 */}
        <div className="bg-gradient-to-br from-wood-dark to-wood-medium rounded-2xl p-6 mb-6 text-white shadow-card-hover">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl border-2 border-white/30">
              {user?.nickname?.[0] || user?.username?.[0] || '👤'}
            </div>
            <div className="flex-1">
              <h1 className="font-serif text-h2 mb-1">{user?.nickname || user?.username || '书友'}</h1>
              <p className="text-small opacity-80">@{user?.username || 'user'}</p>
              <div className="flex items-center gap-4 mt-2 text-tiny opacity-70">
                <span>加入于 {new Date(user?.created_at || Date.now()).toLocaleDateString('zh-CN')}</span>
                <span className="w-1 h-1 rounded-full bg-white/50" />
                <span>共收藏 {stats?.total_books || 0} 本书</span>
              </div>
            </div>
          </div>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {statCards.map((card) => (
            <div 
              key={card.label}
              className="bg-white rounded-xl shadow-card p-4 hover:shadow-card-hover transition-shadow"
            >
              <div className={`w-10 h-10 rounded-lg ${card.color} flex items-center justify-center text-xl mb-3`}>
                {card.icon}
              </div>
              <div className="text-3xl font-bold text-ink-primary mb-1">{card.value}</div>
              <div className="text-small text-ink-secondary">{card.label}</div>
              <div className="text-tiny text-ink-muted mt-1">{card.desc}</div>
            </div>
          ))}
        </div>

        {/* 功能菜单 */}
        <div className="bg-white rounded-xl shadow-card p-4 mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {menuItems.map((item) => (
              <button
                key={item.label}
                onClick={() => item.onClick ? item.onClick() : item.path && navigate(item.path)}
                className="flex flex-col items-center p-4 rounded-lg hover:bg-wood-pale/30 transition-colors text-center"
              >
                <span className="text-2xl mb-2">{item.icon}</span>
                <span className="text-small font-medium text-ink-primary">{item.label}</span>
                <span className="text-tiny text-ink-muted mt-0.5">{item.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 最近添加 */}
        <div className="bg-white rounded-xl shadow-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-h4 text-ink-primary">最近添加</h2>
            <button
              onClick={() => navigate('/')}
              className="text-small text-wood-dark hover:underline"
            >
              查看全部 →
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[2/3] bg-wood-pale rounded mb-2" />
                  <div className="h-4 bg-wood-pale rounded w-3/4" />
                </div>
              ))}
            </div>
          ) : recentBooks.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {recentBooks.slice(0, 4).map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  onClick={(b) => navigate(`/book/${b.id}`)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="还没有图书"
              description="去添加几本喜欢的书吧"
              action={
                <button
                  onClick={() => navigate('/add')}
                  className="btn-primary h-10 px-6"
                >
                  添加图书
                </button>
              }
            />
          )}
        </div>

        {/* 退出登录 */}
        <div className="mt-6 text-center">
          <button
            onClick={handleLogout}
            className="text-error hover:underline text-small"
          >
            退出登录
          </button>
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default Profile;