'use client';

import React from 'react';
import { useTheme, DesignTheme } from '@/components/providers/theme-provider';
import { Layers, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ThemeSwitcher({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  return (
    <div
      className={cn(
        'inline-flex items-center p-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[var(--radius-full)] shadow-sm backdrop-blur-md',
        className
      )}
      role="group"
      aria-label="Design Theme Selection"
    >
      <button
        type="button"
        onClick={() => setTheme('commerce-rail')}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-full)] text-xs font-medium transition-all cursor-pointer',
          theme === 'commerce-rail'
            ? 'bg-[#008060] text-white shadow-xs'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        )}
        aria-pressed={theme === 'commerce-rail'}
      >
        <Layers className="w-3.5 h-3.5" />
        <span>Commerce Rail</span>
      </button>

      <button
        type="button"
        onClick={() => setTheme('executive-precision')}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-full)] text-xs font-medium transition-all cursor-pointer',
          theme === 'executive-precision'
            ? 'bg-[#4F46E5] text-white shadow-xs'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        )}
        aria-pressed={theme === 'executive-precision'}
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Executive Precision</span>
      </button>
    </div>
  );
}
