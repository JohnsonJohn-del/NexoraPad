'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  success?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  requiredIndicator?: boolean;
  showPasswordToggle?: boolean;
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
      type = 'text',
      showPasswordToggle,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    const isPasswordField = type === 'password';
    const enablePasswordToggle = showPasswordToggle !== undefined ? showPasswordToggle : isPasswordField;
    const [showPassword, setShowPassword] = useState(false);

    const effectiveType = isPasswordField ? (showPassword ? 'text' : 'password') : type;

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
            <div className="absolute left-3.5 flex items-center pointer-events-none text-[var(--text-muted)]">
              {leftIcon}
            </div>
          )}

          <input
            id={inputId}
            ref={ref}
            type={effectiveType}
            data-slot="input"
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
            className={cn(
              'w-full h-11 px-3.5 text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-xl border transition-[border-color,box-shadow,background-color] duration-150 placeholder:text-[var(--text-disabled)]',
              'focus:outline-none focus:ring-2 focus:ring-[var(--primary-ring)] focus:border-[var(--primary)]',
              'disabled:bg-[var(--bg-canvas)] disabled:text-[var(--text-disabled)] disabled:cursor-not-allowed',
              error
                ? 'border-[var(--status-error-text)] focus:ring-[rgba(215,44,13,0.15)] focus:border-[var(--status-error-text)]'
                : success
                ? 'border-[var(--status-success-text)] focus:ring-[var(--primary-ring)]'
                : 'border-[var(--border-strong)] hover:border-[var(--border-input)]',
              leftIcon ? 'pl-10' : '',
              (rightIcon || enablePasswordToggle || error || success) ? 'pr-14' : '',
              className
            )}
            {...props}
          />

          <div className="absolute right-1 flex items-center gap-1">
            {enablePasswordToggle && (
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)] transition-colors cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                tabIndex={0}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            )}

            {error && <AlertCircle className="w-4 h-4 text-[var(--status-error-text)] shrink-0 pointer-events-none mr-1" />}
            {success && !error && <CheckCircle2 className="w-4 h-4 text-[var(--status-success-text)] shrink-0 pointer-events-none mr-1" />}
            {rightIcon && !error && !success && !enablePasswordToggle && (
              <span className="text-[var(--text-muted)] pointer-events-auto mr-1">{rightIcon}</span>
            )}
          </div>
        </div>

        {error ? (
          <p id={`${inputId}-error`} role="alert" aria-live="polite" className="text-xs font-medium text-[var(--status-error-text)] flex items-center gap-1 mt-1">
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
