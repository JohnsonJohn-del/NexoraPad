'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { ShieldCheck, ArrowUpRight } from 'lucide-react';

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8 transition-colors">
      {/* Top Header Bar */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between pb-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)] rounded-lg"
        >
          <div className="w-8 h-8 rounded-lg bg-[var(--primary)] group-hover:bg-[var(--primary-hover)] flex items-center justify-center text-white font-bold text-base shadow-sm transition-colors">
            N
          </div>
          <div className="flex items-center">
            <span className="font-bold tracking-tight text-base text-[var(--text-primary)]">
              Nexora<span className="text-[var(--primary)]">Pad</span>
            </span>
            <span className="ml-2.5 text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full bg-[var(--primary-tint)] text-[var(--primary)] border border-[var(--status-success-border)]">
              D2C OS
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-4 text-xs font-medium text-[var(--text-secondary)]">
          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors"
          >
            <span>Platform Overview</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </header>

      {/* Main Form Center */}
      <main id="main-content" className="w-full max-w-md mx-auto my-auto py-4">
        <Card className="w-full border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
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
        <div className="flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
          <ShieldCheck className="w-4 h-4 text-[var(--status-success-text)] shrink-0" />
          <span>256-bit encrypted • Supabase Auth & RLS isolated</span>
        </div>
      </footer>
    </div>
  );
}
