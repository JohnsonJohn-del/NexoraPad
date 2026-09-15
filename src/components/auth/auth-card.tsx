'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { ThemeSwitcher } from '@/components/ui/theme-switcher';
import { ShieldCheck } from 'lucide-react';
import { useTheme } from '@/components/providers/theme-provider';

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const { theme } = useTheme();

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8 transition-colors">
      {/* Top Header Bar */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between pb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white font-bold text-base shadow-sm">
            N
          </div>
          <div>
            <span className="font-bold tracking-tight text-base text-[var(--text-primary)]">
              Nexora<span className="text-[var(--primary)]">Pad</span>
            </span>
            <span className="hidden sm:inline-block ml-2 text-xs font-mono px-2 py-0.5 rounded-full bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
              {theme === 'commerce-rail' ? 'Commerce Rail' : 'Executive Precision'}
            </span>
          </div>
        </div>

        <ThemeSwitcher />
      </header>

      {/* Main Form Center */}
      <main id="main-content" className="w-full max-w-md mx-auto my-auto py-6">
        <Card className="w-full border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="space-y-1.5 mb-6 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {title}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              {subtitle}
            </p>
          </div>

          {children}
        </Card>
      </main>

      {/* Trust & Security Footer */}
      <footer className="w-full max-w-md mx-auto pt-6 text-center">
        <div className="flex items-center justify-center gap-1.5 text-xs text-[var(--text-muted)]">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--status-success-text)] shrink-0" />
          <span>256-bit encrypted • Supabase Auth & RLS isolated</span>
        </div>
      </footer>
    </div>
  );
}
