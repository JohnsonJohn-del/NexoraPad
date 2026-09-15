'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  success?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  requiredIndicator?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      helperText,
      error,
      success,
      leftIcon,
      rightIcon,
      requiredIndicator,
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <div className="flex items-center justify-between">
            <label
              htmlFor={inputId}
              className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
            >
              {label}
              {requiredIndicator && <span className="text-[var(--status-error-text)] ml-1">*</span>}
            </label>
          </div>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3 flex items-center pointer-events-none text-[var(--text-muted)]">
              {leftIcon}
            </div>
          )}

          <input
            id={inputId}
            ref={ref}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
            className={cn(
              'w-full h-10 px-3.5 text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-[var(--radius-md)] border transition-colors transition-shadow placeholder:text-[var(--text-disabled)]',
              'focus:outline-none focus:ring-2 focus:ring-[var(--primary-ring)] focus:border-[var(--primary)]',
              'disabled:bg-[var(--bg-canvas)] disabled:text-[var(--text-disabled)] disabled:cursor-not-allowed',
              error
                ? 'border-[var(--status-error-text)] focus:ring-[var(--status-error-border)] focus:border-[var(--status-error-text)] pr-10'
                : success
                ? 'border-[var(--status-success-text)] pr-10'
                : 'border-[var(--border-strong)]',
              leftIcon && 'pl-10',
              rightIcon && !error && !success && 'pr-10',
              className
            )}
            {...props}
          />

          <div className="absolute right-3 flex items-center gap-1.5 pointer-events-none">
            {error && <AlertCircle className="w-4 h-4 text-[var(--status-error-text)] shrink-0" />}
            {success && !error && <CheckCircle2 className="w-4 h-4 text-[var(--status-success-text)] shrink-0" />}
            {rightIcon && !error && !success && (
              <span className="text-[var(--text-muted)] pointer-events-auto">{rightIcon}</span>
            )}
          </div>
        </div>

        {error ? (
          <p id={`${inputId}-error`} role="alert" className="text-xs font-medium text-[var(--status-error-text)] flex items-center gap-1 mt-1">
            {error}
          </p>
        ) : helperText ? (
          <p id={`${inputId}-helper`} className="text-xs text-[var(--text-muted)] mt-1">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
