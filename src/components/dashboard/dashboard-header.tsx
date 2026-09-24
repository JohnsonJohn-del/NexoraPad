'use client';

import React from 'react';
import { Menu, Database, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface DashboardHeaderProps {
  title: string;
  subtitle?: string;
  onOpenMobileSidebar: () => void;
  action?: React.ReactNode;
}

export function DashboardHeader({
  title,
  subtitle,
  onOpenMobileSidebar,
  action,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-20 w-full bg-[var(--bg-canvas)]/90 backdrop-blur-md border-b border-[var(--border-subtle)] px-4 md:px-8 py-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger Menu */}
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="md:hidden w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          aria-label="Open sidebar navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-[var(--text-muted)] mt-0.5 hidden sm:block">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] font-medium">
          <Database className="w-3.5 h-3.5 text-[var(--primary)]" />
          <span>PostgreSQL Active</span>
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] pulse-dot" />
        </div>

        {action && <div>{action}</div>}
      </div>
    </header>
  );
}
