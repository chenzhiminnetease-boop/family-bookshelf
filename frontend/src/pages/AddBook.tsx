import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Header, BottomNav } from '../components/Header';
import { BookSearchItem } from '../components/BookCard';
import { EmptyState } from '../components/EmptyState';
import { Loading } from '../components/Loading';
import { toast } from '../components/Toast';

const AddBook: React.FC = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const searchBooks = async () => {
    if (!query.trim()) {
      toast.warning('请输入搜索关键词');
      return;
    }
    
    setSearching(true);
    setHasSearched(true);
    setResults([]);
    
    try {
      const res = await axios.get(`/api/books/search?q=${encodeURIComponent(query)}`);
      setResults(res.data.books || []);
      if ((res.data.books || []).length === 0) {
        toast.info('未找到相关图书');
      }
    } catch (err) {
      toast.error('搜索失败，请重试');
    } finally {
      setSearching(false);
    }
  };

  const addBook = async (book: any) => {
    setAddingId(book.isbn || book.title);
    
    try {
      await axios.post('/api/books', {
        ...book,
        family_id: 1
      });
      toast.success(`《${book.title}》已添加到书架`);
      // 可选：搜索成功后是否跳转到首页
      // navigate('/');
    } catch (err) {
      toast.error('添加失败，请重试');
    } finally {
      setAddingId(null);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      searchBooks();
    }
  };

  // 快速分类
  const quickCategories = ['小说', '历史', '科技', '文学', '经济', '传记'];

  return (
    <div className="min-h-screen bg-paper-texture pb-20 md:pb-0">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* 页面标题 */}
        <div className="mb-6">
          <h1 className="section-title mb-2">添加图书</h1>
          <p className="text-body text-ink-secondary">搜索书名或ISBN，将喜欢的图书添加到家庭书架</p>
        </div>

        {/* 搜索框 */}
        <div className="bg-white rounded-xl shadow-card p-6 mb-6">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <svg 
                className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-muted"
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="输入书名、作者或ISBN..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                className="input w-full pl-12 pr-4 h-14 text-body-lg"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-wood-pale/50 flex items-center justify-center text-ink-muted hover:text-ink-primary transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
            <button
              onClick={searchBooks}
              disabled={searching || !query.trim()}
              className="btn-primary px-8 h-14"
            >
              {searching ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  搜索中
                </span>
              ) : (
                '搜索'
              )}
            </button>
          </div>

          {/* 快速分类 */}
          <div className="mt-4 flex items-center gap-2 flex-wrap">
            <span className="text-small text-ink-muted">热门分类：</span>
            {quickCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => { setQuery(cat); searchBooks(); }}
                className="tag-category hover:bg-wood-light transition-colors"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 搜索结果 */}
        <div className="space-y-4">
          {searching ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow-card p-4 flex gap-4 animate-pulse">
                  <div className="w-24 h-32 bg-wood-pale rounded flex-shrink-0" />
                  <div className="flex-1 space-y-3">
                    <div className="h-5 bg-wood-pale rounded w-2/3" />
                    <div className="h-4 bg-wood-pale rounded w-1/3" />
                    <div className="h-4 bg-wood-pale rounded w-1/2" />
                    <div className="h-20 bg-wood-pale rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : results.length > 0 ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-h4 text-ink-primary">找到 {results.length} 本相关图书</h2>
              </div>
              <div className="space-y-4">
                {results.map((book) => (
                  <BookSearchItem
                    key={book.isbn || book.title}
                    book={book}
                    onAdd={addBook}
                    isAdding={addingId === (book.isbn || book.title)}
                  />
                ))}
              </div>
            </>
          ) : hasSearched ? (
            <EmptyState
              icon={
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              }
              title="未找到相关图书"
              description="换个关键词试试，或者尝试搜索ISBN"
              action={
                <button
                  onClick={() => { setQuery(''); setHasSearched(false); }}
                  className="btn-secondary h-10 px-6"
                >
                  重新搜索
                </button>
              }
            />
          ) : (
            <div className="bg-white rounded-xl shadow-card p-8 text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-wood-pale/30 flex items-center justify-center">
                <svg className="w-10 h-10 text-wood-medium" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-h4 text-ink-primary mb-2">开始搜索</h3>
              <p className="text-body text-ink-secondary">输入书名、作者或ISBN查找图书</p>
              
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <span className="text-small text-ink-muted">试试搜索：</span>
                {['三体', '活着', '百年孤独'].map((term) => (
                  <button
                    key={term}
                    onClick={() => { setQuery(term); searchBooks(); }}
                    className="text-small text-wood-dark hover:underline"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default AddBook;