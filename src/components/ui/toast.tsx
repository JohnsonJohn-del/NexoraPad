'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ToastItem {
  id: string;
  type?: 'success' | 'error' | 'info';
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  duration?: number;
}

interface ToastContextType {
  toast: (item: Omit<ToastItem, 'id'>) => void;
  showToast: (title: string, type?: 'success' | 'error' | 'info', description?: string) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    ({ type = 'success', title, description, action, duration = 4000 }: Omit<ToastItem, 'id'>) => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, type, title, description, action, duration }]);

      setTimeout(() => {
        removeToast(id);
      }, duration);
    },
    [removeToast]
  );

  const showToast = useCallback(
    (title: string, type: 'success' | 'error' | 'info' = 'success', description?: string) => {
      toast({ title, type, description });
    },
    [toast]
  );

  return (
    <ToastContext.Provider value={{ toast, showToast, removeToast }}>
      {children}
      <div
        aria-live="polite"
        role="region"
        aria-label="Notifications"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-md w-full pointer-events-none px-4"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            data-slot="toast"
            role="status"
            className={cn(
              'pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-[var(--shadow-popover)] border animate-slide-in-bottom transition-[transform,opacity] duration-200',
              t.type === 'success' && 'bg-[var(--bg-surface)] border-[var(--status-success-border)] text-[var(--text-primary)]',
              t.type === 'error' && 'bg-[var(--status-error-bg)] border-[var(--status-error-border)] text-[var(--status-error-text)]',
              t.type === 'info' && 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)]'
            )}
          >
            <span className="shrink-0 mt-0.5">
              {t.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[var(--primary)]" />}
              {t.type === 'error' && <AlertCircle className="w-5 h-5 text-[var(--status-error-text)]" />}
              {t.type === 'info' && <Info className="w-5 h-5 text-[var(--primary)]" />}
            </span>

            <div className="flex-1 space-y-0.5 text-left">
              <p className="text-xs font-bold leading-snug">{t.title}</p>
              {t.description && <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{t.description}</p>}
            </div>

            {t.action && (
              <button
                type="button"
                onClick={() => {
                  t.action?.onClick();
                  removeToast(t.id);
                }}
                className="shrink-0 min-h-[44px] px-2 text-xs font-bold text-[var(--primary)] hover:underline ml-1 cursor-pointer flex items-center"
              >
                {t.action.label}
              </button>
            )}

            <button
              type="button"
              onClick={() => removeToast(t.id)}
              className="shrink-0 w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center -mr-2 -mt-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] rounded-xl cursor-pointer"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    return {
      toast: () => {},
      showToast: () => {},
      removeToast: () => {},
    };
  }
  return context;
}
