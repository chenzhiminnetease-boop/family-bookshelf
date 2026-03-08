import React from 'react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmText = '确认',
  cancelText = '取消',
  type = 'warning',
  onConfirm,
  onCancel
}) => {
  if (!isOpen) return null;

  const typeStyles = {
    danger: 'text-error',
    warning: 'text-warning',
    info: 'text-wood-dark',
  };

  const confirmStyles = {
    danger: 'bg-error hover:bg-error/90',
    warning: 'bg-warning hover:bg-warning/90',
    info: 'bg-wood-dark hover:bg-wood-dark/90',
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm mx-4 animate-scale-in">
        <h3 className={`text-h4 mb-2 ${typeStyles[type]}`}>{title}</h3>
        {message && (
          <p className="text-body text-ink-secondary mb-6">{message}</p>
        )}
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="btn-secondary h-10 px-4 text-small"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`h-10 px-4 rounded-md text-white text-small font-medium transition-all ${confirmStyles[type]}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

// Hook for easy usage
export const useConfirm = () => {
  const [state, setState] = React.useState<{
    isOpen: boolean;
    title: string;
    message?: string;
    type?: 'danger' | 'warning' | 'info';
    resolve: ((value: boolean) => void) | null;
  }>({
    isOpen: false,
    title: '',
    resolve: null,
  });

  const confirm = (options: {
    title: string;
    message?: string;
    type?: 'danger' | 'warning' | 'info';
  }): Promise<boolean> => {
    return new Promise((resolve) => {
      setState({
        isOpen: true,
        title: options.title,
        message: options.message,
        type: options.type || 'warning',
        resolve,
      });
    });
  };

  const handleConfirm = () => {
    state.resolve?.(true);
    setState(prev => ({ ...prev, isOpen: false }));
  };

  const handleCancel = () => {
    state.resolve?.(false);
    setState(prev => ({ ...prev, isOpen: false }));
  };

  const ConfirmDialogComponent = (
    <ConfirmDialog
      isOpen={state.isOpen}
      title={state.title}
      message={state.message}
      type={state.type}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
    />
  );

  return { confirm, ConfirmDialogComponent };
};