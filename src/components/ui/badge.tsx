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
    success: 'bg-[var(--primary-tint)] text-[var(--primary)] border-[var(--status-success-border)]',
    warning: 'bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] border-[var(--status-warning-border)]',
    error: 'bg-[var(--status-error-bg)] text-[var(--status-error-text)] border-[var(--status-error-border)]',
    neutral: 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
    info: 'bg-[var(--primary-tint)] text-[var(--primary)] border-[var(--status-success-border)]',
  };

  const dotStyles = {
    success: 'bg-[var(--primary)]',
    warning: 'bg-[var(--status-warning-text)]',
    error: 'bg-[var(--status-error-text)]',
    neutral: 'bg-[var(--text-muted)]',
    info: 'bg-[var(--primary)]',
  };

  const sizeStyles = {
    sm: 'text-[10px] font-mono px-2 py-0.5 rounded-md font-semibold tracking-tight',
    md: 'text-[11px] font-mono px-2.5 py-0.5 rounded-md font-semibold tracking-tight',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border select-none',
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
