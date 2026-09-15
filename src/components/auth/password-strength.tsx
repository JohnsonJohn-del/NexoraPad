'use client';

import React from 'react';
import { evaluatePasswordStrength } from '@/lib/validation/auth';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PasswordStrengthMeter({ password }: { password: string }) {
  if (!password) return null;

  const strength = evaluatePasswordStrength(password);

  const getBarColor = (index: number) => {
    if (index > strength.score) return 'bg-[var(--border-subtle)]';
    if (strength.score === 1) return 'bg-[var(--status-error-text)]';
    if (strength.score === 2) return 'bg-[var(--status-warning-text)]';
    if (strength.score === 3) return 'bg-[var(--primary)]';
    return 'bg-[var(--status-success-text)]';
  };

  const getLabelColor = () => {
    if (strength.score <= 1) return 'text-[var(--status-error-text)]';
    if (strength.score === 2) return 'text-[var(--status-warning-text)]';
    if (strength.score === 3) return 'text-[var(--primary)]';
    return 'text-[var(--status-success-text)]';
  };

  return (
    <div className="space-y-2 mt-2" aria-live="polite">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--text-muted)]">Password Strength:</span>
        <span className={cn('font-semibold', getLabelColor())}>{strength.label}</span>
      </div>

      <div className="grid grid-cols-4 gap-1.5 h-1.5" role="progressbar" aria-valuenow={strength.score} aria-valuemin={0} aria-valuemax={4} aria-label="Password strength score">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={cn('h-full rounded-full transition-colors duration-300', getBarColor(step))}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-[var(--text-muted)] pt-1">
        <div className="flex items-center gap-1.5">
          {strength.hasMinLength ? (
            <Check className="w-3 h-3 text-[var(--status-success-text)] shrink-0" />
          ) : (
            <X className="w-3 h-3 text-[var(--text-disabled)] shrink-0" />
          )}
          <span>8+ characters</span>
        </div>
        <div className="flex items-center gap-1.5">
          {strength.hasUppercase && strength.hasLowercase ? (
            <Check className="w-3 h-3 text-[var(--status-success-text)] shrink-0" />
          ) : (
            <X className="w-3 h-3 text-[var(--text-disabled)] shrink-0" />
          )}
          <span>Upper & lowercase</span>
        </div>
        <div className="flex items-center gap-1.5">
          {strength.hasNumber ? (
            <Check className="w-3 h-3 text-[var(--status-success-text)] shrink-0" />
          ) : (
            <X className="w-3 h-3 text-[var(--text-disabled)] shrink-0" />
          )}
          <span>At least 1 number</span>
        </div>
        <div className="flex items-center gap-1.5">
          {strength.hasSpecialChar ? (
            <Check className="w-3 h-3 text-[var(--status-success-text)] shrink-0" />
          ) : (
            <X className="w-3 h-3 text-[var(--text-disabled)] shrink-0" />
          )}
          <span>Special character</span>
        </div>
      </div>
    </div>
  );
}
