'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Truck,
  Megaphone,
  LogOut,
  X,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';

export interface DashboardSidebarProps {
  brandName: string;
  userEmail: string;
  planName: string;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onSignOut: () => void;
}

export function DashboardSidebar({
  brandName,
  userEmail,
  planName,
  isOpenMobile,
  onCloseMobile,
  onSignOut,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      title: 'Overview',
      href: '/dashboard',
      icon: LayoutDashboard,
      exact: true,
    },
    {
      title: 'Products & Inventory',
      href: '/dashboard/products',
      icon: Package,
    },
    {
      title: 'Customer Orders',
      href: '/dashboard/orders',
      icon: ShoppingBag,
    },
    {
      title: 'Logistics & Shipments',
      href: '/dashboard/logistics',
      icon: Truck,
    },
    {
      title: 'Marketing Ad Spend',
      href: '/dashboard/marketing',
      icon: Megaphone,
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] w-64 p-4">
      {/* Brand & Rail Header */}
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[var(--primary)] flex items-center justify-center text-white font-bold text-base shadow-sm">
              N
            </div>
            <div>
              <span className="font-bold tracking-tight text-base text-[var(--text-primary)]">
                Nexora<span className="text-[var(--primary)]">Pad</span>
              </span>
            </div>
          </div>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)]"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Brand Profile Card */}
        <div className="p-3 rounded-xl bg-[var(--primary-tint)]/40 border border-[var(--status-success-border)] flex items-center justify-between">
          <div className="truncate pr-2">
            <p className="text-xs font-bold text-[var(--text-primary)] truncate">{brandName}</p>
            <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">
              {planName} Workspace
            </p>
          </div>
          <div className="w-2 h-2 rounded-full bg-[var(--primary)] pulse-dot shrink-0" />
        </div>

        {/* Navigation Links */}
        <nav aria-label="Dashboard Navigation" className="space-y-1">
          {navItems.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all min-h-[44px]',
                  isActive
                    ? 'bg-[var(--primary)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]'
                )}
              >
                <Icon className={cn('w-4 h-4 shrink-0', isActive ? 'text-white' : 'text-[var(--text-muted)]')} />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Account & Sign Out */}
      <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
        <div className="text-xs truncate">
          <span className="block text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">
            Merchant Account
          </span>
          <span className="font-mono text-[11px] text-[var(--text-secondary)] truncate block">
            {userEmail}
          </span>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)] border border-[var(--border-subtle)] hover:border-[var(--status-error-border)] transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Rail */}
      <aside className="hidden md:block shrink-0 sticky top-0 h-[100dvh]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div
          role="dialog"
          aria-modal="true"
          className="md:hidden fixed inset-0 z-50 flex"
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full shadow-2xl animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
