import React from 'react';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  fullScreen?: boolean;
}

export const Loading: React.FC<LoadingProps> = ({ 
  size = 'md', 
  text = '加载中...',
  fullScreen = false 
}) => {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  const content = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div 
        className={`${sizeClasses[size]} border-wood-pale border-t-wood-dark rounded-full animate-spin`}
        style={{ borderTopWidth: 'inherit' }}
      />
      {text && (
        <span className="text-ink-secondary text-small animate-pulse">{text}</span>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-paper/90 flex items-center justify-center z-50 animate-fade-in">
        {content}
      </div>
    );
  }

  return content;
};

// 骨架屏组件
export const Skeleton: React.FC<{ className?: string; lines?: number }> = ({ 
  className = '', 
  lines = 1 
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="skeleton h-4 w-full" />
      ))}
    </div>
  );
};

// 图书卡片骨架屏
export const BookCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-lg p-4 animate-pulse">
      <div className="skeleton w-full aspect-[2/3] rounded mb-3" />
      <div className="skeleton h-4 w-3/4 mb-2" />
      <div className="skeleton h-3 w-1/2" />
    </div>
  );
};