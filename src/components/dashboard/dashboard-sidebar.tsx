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
  Blocks,
  X,
  User,
  ChevronRight,
} from 'lucide-react';

export interface DashboardSidebarProps {
  brandName: string;
  userEmail: string;
  planName?: string;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onSignOut?: () => void;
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
    {
      title: 'Integrations & Platforms',
      href: '/dashboard/integrations',
      icon: Blocks,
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
            className="md:hidden w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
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
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-[background-color,color] duration-150 min-h-[44px]',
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

      {/* Merchant Profile & Settings at Bottom */}
      <div className="pt-3 border-t border-[var(--border-subtle)]">
        <Link
          href="/dashboard/profile"
          onClick={onCloseMobile}
          className={cn(
            'flex items-center gap-3 p-2.5 rounded-xl transition-[background-color,border-color,color,box-shadow] duration-150 min-h-[48px] group border outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)]',
            pathname === '/dashboard/profile'
              ? 'bg-[var(--primary-tint)] border-[var(--primary)] text-[var(--primary)] shadow-xs'
              : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)]'
          )}
        >
          <div className="w-9 h-9 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] font-bold text-sm flex items-center justify-center shrink-0 border border-[var(--primary)]/20 group-hover:scale-105 transition-transform duration-150">
            {brandName ? brandName.charAt(0).toUpperCase() : 'M'}
          </div>
          <div className="truncate flex-1 min-w-0 text-left">
            <p className="text-xs font-bold truncate text-[var(--text-primary)]">
              {brandName || 'My D2C Brand'}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] truncate flex items-center gap-1">
              <User className="w-3 h-3 text-[var(--primary)] shrink-0" />
              <span>Profile & Settings</span>
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--primary)] group-hover:translate-x-0.5 transition-[color,transform] duration-150 shrink-0" />
        </Link>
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
          <div className="relative z-10 w-64 max-w-[80vw] h-full shadow-2xl animate-slide-in-left">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
