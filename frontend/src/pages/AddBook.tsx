import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Header, BottomNav } from '../components/Header';
import { BookSearchItem } from '../components/BookCard';
import { EmptyState } from '../components/EmptyState';
import { toast } from '../components/Toast';
import BatchAddModal, { BatchMatchResult } from '../components/BatchAddModal';

type TabType = 'single' | 'batch';

const AddBook: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('single');
  
  // Single add state
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Batch add state
  const [batchText, setBatchText] = useState('');
  const [batchMatching, setBatchMatching] = useState(false);
  const [batchResults, setBatchResults] = useState<BatchMatchResult[]>([]);
  const [showBatchModal, setShowBatchModal] = useState(false);

  // Single add functions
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
    } catch (err) {
      toast.error('添加失败，请重试');
    } finally {
      setAddingId(null);
    }
  };

  // Batch add functions
  const handleBatchMatch = async () => {
    const titles = batchText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    if (titles.length === 0) {
      toast.warning('请输入至少一本书名');
      return;
    }

    if (titles.length > 20) {
      toast.warning('一次最多添加20本书');
      return;
    }

    setBatchMatching(true);
    
    try {
      // Call real API
      const res = await axios.post('/api/books/batch-search', { titles });
      console.log('API response:', res.data);
      const results = res.data.data?.results || [];
      console.log('Setting batch results:', results);
      setBatchResults(results);
      setShowBatchModal(true);
    } catch (err) {
      console.error('Batch match error:', err);
      toast.error('批量匹配失败，请重试');
    } finally {
      setBatchMatching(false);
    }
  };

  const handleBatchConfirm = async (selectedBooks: any[]) => {
    setShowBatchModal(false);
    
    if (selectedBooks.length === 0) {
      toast.info('没有选择任何图书');
      return;
    }

    try {
      await axios.post('/api/books/batch-create', { books: selectedBooks });
      toast.success(`成功添加 ${selectedBooks.length} 本图书到书架`);
      setBatchText('');
      setBatchResults([]);
    } catch (err) {
      toast.error('批量添加失败，请重试');
    }
  };

  const quickCategories = ['小说', '历史', '科技', '文学', '经济', '传记'];

  return (
    <div className="min-h-screen bg-paper-texture pb-20 md:pb-0">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 bg-white p-1 rounded-xl shadow-card">
          <button
            onClick={() => setActiveTab('single')}
            className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all ${
              activeTab === 'single'
                ? 'bg-wood-dark text-white shadow-md'
                : 'text-ink-secondary hover:bg-wood-pale/50'
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              单本添加
            </span>
          </button>
          <button
            onClick={() => setActiveTab('batch')}
            className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all ${
              activeTab === 'batch'
                ? 'bg-wood-dark text-white shadow-md'
                : 'text-ink-secondary hover:bg-wood-pale/50'
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              批量添加
            </span>
          </button>
        </div>

        {/* Single Add Tab */}
        {activeTab === 'single' && (
          <>
            <div className="mb-6">
              <h1 className="section-title mb-2">添加图书</h1>
              <p className="text-body text-ink-secondary">搜索书名或ISBN，将喜欢的图书添加到家庭书架</p>
            </div>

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
                    onKeyPress={(e) => e.key === 'Enter' && searchBooks()}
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
                  className="btn-primary px-8 h-14 disabled:opacity-50"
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
          </>
        )}

        {/* Batch Add Tab */}
        {activeTab === 'batch' && (
          <>
            <div className="mb-6">
              <h1 className="section-title mb-2">批量添加图书</h1>
              <p className="text-body text-ink-secondary">输入书名列表，每行一本书，系统自动匹配图书信息</p>
            </div>

            <div className="bg-white rounded-xl shadow-card p-6">
              <textarea
                value={batchText}
                onChange={(e) => setBatchText(e.target.value)}
                placeholder={`输入书名列表，每行一本，例如：
三体
活着
百年孤独
人类简史
...`}
                className="w-full h-64 p-4 border border-wood-pale rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-wood-medium/20 focus:border-wood-medium text-body"
              />

              <div className="mt-4 flex items-center justify-between">
                <div className="text-small text-ink-muted">
                  {batchText.split('\n').filter(line => line.trim()).length} 本书
                  {batchText.split('\n').filter(line => line.trim()).length > 20 && (
                    <span className="text-red-500 ml-2">（最多20本）</span>
                  )}
                </div>
                <button
                  onClick={handleBatchMatch}
                  disabled={batchMatching || batchText.split('\n').filter(line => line.trim()).length === 0}
                  className="btn-primary h-12 px-8 disabled:opacity-50"
                >
                  {batchMatching ? (
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      匹配中
                    </span>
                  ) : (
                    '开始匹配'
                  )}
                </button>
              </div>

              <div className="mt-6 p-4 bg-wood-pale/30 rounded-lg">
                <h4 className="text-small font-medium text-ink-secondary mb-2">💡 使用提示</h4>
                <ul className="text-small text-ink-muted space-y-1">
                  <li>• 每行输入一本书的书名</li>
                  <li>• 系统会自动搜索并匹配最相关的结果</li>
                  <li>• 匹配完成后会弹出确认窗口，您可以逐一确认或调整</li>
                  <li>• 一次最多支持20本书</li>
                </ul>
              </div>
            </div>
          </>
        )}
      </main>

      <BottomNav />

      {/* Batch Add Modal */}
      {showBatchModal && (
        <BatchAddModal
          isOpen={showBatchModal}
          onClose={() => setShowBatchModal(false)}
          results={batchResults}
          onConfirm={handleBatchConfirm}
        />
      )}
    </div>
  );
};

export default AddBook;
