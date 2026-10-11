'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'success' | 'warning' | 'error' | 'neutral' | 'info';
  size?: 'sm' | 'md';
  hasDot?: boolean;
}

export function Badge({
  className,
  variant = 'neutral',
  size = 'md',
  hasDot = true,
  children,
  ...props
}: BadgeProps) {
  const variantStyles = {
    success: 'bg-white dark:bg-[var(--bg-surface)] text-[var(--status-success-text)] border-[var(--status-success-border)]',
    warning: 'bg-white dark:bg-[var(--bg-surface)] text-[var(--status-warning-text)] border-[var(--status-warning-border)]',
    error: 'bg-white dark:bg-[var(--bg-surface)] text-[var(--status-error-text)] border-[var(--status-error-border)]',
    neutral: 'bg-white dark:bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
    info: 'bg-white dark:bg-[var(--bg-surface)] text-[var(--primary)] border-[var(--border-subtle)]',
  };

  const dotStyles = {
    success: 'bg-[var(--status-success-text)]',
    warning: 'bg-[var(--status-warning-text)]',
    error: 'bg-[var(--status-error-text)]',
    neutral: 'bg-[var(--text-muted)]',
    info: 'bg-[var(--primary)]',
  };

  const sizeStyles = {
    sm: 'text-[11px] px-2 py-0.5 font-semibold tracking-wide',
    md: 'text-xs px-2.5 py-1 font-medium',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[var(--radius-full)] border select-none',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {hasDot && <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', dotStyles[variant])} />}
      <span>{children}</span>
    </div>
  );
}
