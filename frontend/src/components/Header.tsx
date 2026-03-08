import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface HeaderProps {
  user?: { nickname?: string; avatar?: string } | null;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  const location = useLocation();
  
  const navItems = [
    { path: '/', label: '书架', icon: '📚' },
    { path: '/add', label: '添加', icon: '➕' },
    { path: '/profile', label: '我的', icon: '👤' },
  ];

  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-wood-pale">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-lg bg-wood-dark flex items-center justify-center text-white text-xl shadow-button transition-transform group-hover:scale-105">
            📖
          </div>
          <span className="font-serif text-xl font-semibold text-ink-primary hidden sm:block">
            家庭书架
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-4 py-2 rounded-lg text-body transition-all ${
                location.pathname === item.path
                  ? 'text-wood-dark bg-wood-pale/50 font-medium'
                  : 'text-ink-secondary hover:text-wood-dark hover:bg-wood-pale/30'
              }`}
            >
              <span className="mr-2">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* User */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-small text-ink-secondary">
                <div className="w-8 h-8 rounded-full bg-wood-medium text-white flex items-center justify-center font-medium"
                >
                  {user.nickname?.[0] || user.username?.[0] || '👤'}
                </div>
                <span className="hidden sm:inline">{user.nickname || user.username}</span>
              </div>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="text-small text-ink-muted hover:text-error transition-colors"
                >
                  退出
                </button>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="btn-primary h-9 px-4 text-small"
            >
              登录
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

// 移动端底部导航
export const BottomNav: React.FC = () => {
  const location = useLocation();
  
  const items = [
    { path: '/', label: '书架', icon: HomeIcon },
    { path: '/add', label: '添加', icon: PlusIcon, highlight: true },
    { path: '/profile', label: '我的', icon: UserIcon },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-wood-pale z-40 safe-area-bottom">
      <div className="flex items-center justify-around h-16">
        {items.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                isActive ? 'text-wood-dark' : 'text-ink-muted'
              }`}
            >
              {item.highlight ? (
                <div className="w-12 h-12 rounded-full bg-wood-dark text-white flex items-center justify-center shadow-button -mt-4">
                  <item.icon className="w-6 h-6" />
                </div>
              ) : (
                <>
                  <item.icon className={`w-6 h-6 mb-1 ${isActive ? 'text-wood-dark' : 'text-ink-muted'}`} />
                  <span className="text-tiny">{item.label}</span>
                </>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

// 图标组件
function HomeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  );
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  );
}

function UserIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );
}