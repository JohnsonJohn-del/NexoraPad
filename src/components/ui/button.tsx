'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      sm: 'h-8 px-3 text-xs gap-1.5 rounded-[var(--radius-sm)]',
      md: 'h-10 px-4 text-sm gap-2 rounded-[var(--radius-md)]',
      lg: 'h-11 px-5 text-base gap-2.5 rounded-[var(--radius-md)]',
    };

    const variantClasses = {
      primary:
        'bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] active:bg-[var(--primary-active)] shadow-sm font-medium focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)] focus-visible:outline-none',
      secondary:
        'bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] font-medium focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)] focus-visible:outline-none',
      outline:
        'bg-transparent text-[var(--text-primary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-subtle)] hover:border-[var(--border-strong)] font-medium focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)] focus-visible:outline-none',
      ghost:
        'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] font-medium focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)] focus-visible:outline-none',
      destructive:
        'bg-[var(--status-error-text)] text-white hover:opacity-90 active:opacity-100 font-medium focus-visible:ring-2 focus-visible:ring-[var(--status-error-border)] focus-visible:outline-none',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center transition-colors transition-shadow active:scale-[0.98] select-none disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 cursor-pointer',
          sizeClasses[size],
          variantClasses[variant],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" role="status" aria-label="Loading" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
