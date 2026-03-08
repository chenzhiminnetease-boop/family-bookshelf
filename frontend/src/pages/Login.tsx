import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Loading } from '../components/Loading';
import { toast } from '../components/Toast';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ 
    username: '', 
    password: '', 
    nickname: '',
    familyCode: ''
  });

  useEffect(() => {
    // 检查是否已登录
    const user = localStorage.getItem('user');
    if (user) {
      navigate('/');
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.username || !form.password) {
      toast.warning('请填写完整信息');
      return;
    }
    
    setLoading(true);
    
    try {
      if (isRegister) {
        await axios.post('/api/auth/register', form);
        toast.success('注册成功，请登录');
        setIsRegister(false);
        setForm(prev => ({ ...prev, password: '' }));
      } else {
        const res = await axios.post('/api/auth/login', {
          username: form.username,
          password: form.password
        });
        localStorage.setItem('user', JSON.stringify(res.data.user));
        localStorage.setItem('token', res.data.token);
        toast.success('登录成功');
        navigate('/');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || '操作失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper-texture flex items-center justify-center p-4 relative overflow-hidden">
      {/* 装饰背景 */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 bg-wood-pale/30 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-wood-light/20 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-24 h-24 bg-status-want/10 rounded-full blur-2xl" />
      </div>

      {/* 装饰书籍元素 */}
      <div className="absolute top-20 left-10 hidden lg:block opacity-20">
        <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="#8B5A2B" strokeWidth="1">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      </div>

      <div className="absolute bottom-32 right-16 hidden lg:block opacity-20">
        <svg width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="#A67B5B" strokeWidth="1">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      </div>

      {/* 登录卡片 */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-card-hover p-8 w-full max-w-md relative animate-fade-in-up">
        {/* 顶部装饰 */}
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-20 h-1 bg-gradient-to-r from-transparent via-wood-dark to-transparent rounded-full" />

        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-wood-dark flex items-center justify-center text-white text-3xl shadow-button animate-bounce-slight">
            📚
          </div>
          <h1 className="font-serif text-h2 text-ink-primary mb-2">
            {isRegister ? '创建账户' : '欢迎回来'}
          </h1>
          <p className="text-body text-ink-secondary">
            {isRegister ? '加入家庭书架，开启阅读之旅' : '登录你的家庭书架账户'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-small text-ink-secondary ml-1">用户名</label>
            <input
              type="text"
              placeholder="请输入用户名"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="input w-full"
              disabled={loading}
            />
          </div>

          {isRegister && (
            <div className="space-y-1 animate-fade-in">
              <label className="text-small text-ink-secondary ml-1">昵称</label>
              <input
                type="text"
                placeholder="怎么称呼你"
                value={form.nickname}
                onChange={(e) => setForm({ ...form, nickname: e.target.value })}
                className="input w-full"
                disabled={loading}
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-small text-ink-secondary ml-1">密码</label>
            <input
              type="password"
              placeholder="请输入密码"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input w-full"
              disabled={loading}
            />
          </div>

          {isRegister && (
            <div className="space-y-1 animate-fade-in">
              <label className="text-small text-ink-secondary ml-1">家庭邀请码（可选）</label>
              <input
                type="text"
                placeholder="有邀请码？输入加入家庭"
                value={form.familyCode}
                onChange={(e) => setForm({ ...form, familyCode: e.target.value })}
                className="input w-full"
                disabled={loading}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full mt-6"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {isRegister ? '注册中...' : '登录中...'}
              </span>
            ) : (
              isRegister ? '注册' : '登录'
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-small text-ink-secondary">
            {isRegister ? '已有账号？' : '还没有账号？'}
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setForm({ username: '', password: '', nickname: '', familyCode: '' });
              }}
              className="text-wood-dark font-medium hover:underline ml-1 transition-colors"
            >
              {isRegister ? '去登录' : '去注册'}
            </button>
          </p>
        </div>

        {/* 底部装饰线 */}
        <div className="mt-6 pt-4 border-t border-wood-pale/50 flex items-center justify-center gap-4 text-tiny text-ink-muted">
          <span>让阅读成为家庭的温暖记忆</span>
        </div>
      </div>

      {loading && <Loading fullScreen text="正在处理..." />}
    </div>
  );
};

export default Login;