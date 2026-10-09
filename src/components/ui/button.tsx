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
  buttonInButton?: boolean;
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
      buttonInButton = false,
      children,
      disabled,
      type = 'button',
      ...props
    },
    ref
  ) => {
    // WCAG 2.2 AA compliant touch target heights (minimum 44x44px for all sizes)
    const sizeClasses = {
      sm: 'min-h-[44px] min-w-[44px] px-3.5 py-2 text-xs gap-1.5 rounded-xl',
      md: 'min-h-[44px] h-11 px-4 py-2.5 text-sm gap-2 rounded-xl',
      lg: 'min-h-[48px] h-12 px-6 py-3 text-base gap-2.5 rounded-xl',
    };

    const variantClasses = {
      primary:
        'bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] active:bg-[var(--primary-active)] shadow-sm font-semibold focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)] focus-visible:outline-none group',
      secondary:
        'bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] font-medium focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)] focus-visible:outline-none group',
      outline:
        'bg-transparent text-[var(--text-primary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-subtle)] hover:border-[var(--border-strong)] font-medium focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)] focus-visible:outline-none group',
      ghost:
        'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] font-medium focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)] focus-visible:outline-none group',
      destructive:
        'bg-[var(--status-error-text)] text-white hover:opacity-90 active:opacity-100 font-semibold focus-visible:ring-2 focus-visible:ring-[var(--status-error-border)] focus-visible:outline-none group',
    };

    return (
      <button
        ref={ref}
        type={type}
        data-slot="button"
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center transition-[background-color,border-color,box-shadow,color,transform,opacity] duration-150 ease-out active:scale-[0.98] select-none disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 cursor-pointer',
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
        {!isLoading && rightIcon && (
          buttonInButton ? (
            <span className="shrink-0 ml-1.5 w-6 h-6 rounded-full bg-black/10 dark:bg-white/15 flex items-center justify-center transition-transform duration-150 group-hover:translate-x-0.5">
              {rightIcon}
            </span>
          ) : (
            <span className="shrink-0 transition-transform duration-150 group-hover:translate-x-0.5">{rightIcon}</span>
          )
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
