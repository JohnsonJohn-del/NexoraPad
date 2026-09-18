'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  TrendingUp,
  CreditCard,
  Truck,
  Layers,
  Store,
  Sparkles,
  ArrowUpRight,
  LogOut,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

export interface TemporaryDashboardProps {
  userEmail: string;
  brandName: string;
  planName: string;
  storesAllowed: number;
  aiCredits: number;
  onSignOut: () => void;
}

/**
 * TEMPORARY SAMPLE DASHBOARD VIEW
 * 
 * ISOLATION NOTICE:
 * This component is an isolated, plug-and-play placeholder designed specifically
 * to complete and test the Onboarding -> Subscription -> Payment -> Dashboard flow.
 * When the real analytics engine is ready, this folder (/temporary-dashboard) can be
 * cleanly removed or replaced without affecting the subscription or auth systems.
 */
export function TemporaryDashboardView({
  userEmail,
  brandName,
  planName,
  storesAllowed,
  aiCredits,
  onSignOut,
}: TemporaryDashboardProps) {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8">
      {/* Top Header */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between pb-6 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white font-bold text-base shadow-sm">
            N
          </div>
          <div>
            <span className="font-bold tracking-tight text-lg text-[var(--text-primary)]">
              Nexora<span className="text-[var(--primary)]">Pad</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-xs font-bold text-[var(--text-primary)]">{brandName}</span>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">{userEmail}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onSignOut}
            leftIcon={<LogOut className="w-3.5 h-3.5" />}
          >
            Sign Out
          </Button>
        </div>
      </header>

      {/* Main Dashboard Body */}
      <main id="main-content" className="w-full max-w-6xl mx-auto my-auto space-y-6 py-6">
        {/* Plug-and-Play Placeholder Banner */}
        <div className="p-3.5 rounded-[var(--radius-md)] bg-[var(--primary-tint)] border border-[var(--status-success-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[var(--primary)] shrink-0" />
            <span>
              <strong>Temporary Sample Dashboard:</strong> Connected to validate the subscription and payment flow. Plug-and-play isolated for future analytics engine swap.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-white text-[var(--primary)] border border-[var(--status-success-border)]">
              {planName} Plan Active
            </span>
          </div>
        </div>

        {/* Welcome & Plan Summary Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              {brandName} Commerce Overview
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Live intelligence sandbox • Single Source of Truth on Commerce Rail
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/subscription">
              <Button variant="outline" size="sm" className="text-xs font-semibold">
                Manage Plan
              </Button>
            </Link>
          </div>
        </div>

        {/* 4 Sample High-Density Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)] font-medium">
              <span>Gross Sales (30d)</span>
              <TrendingUp className="w-4 h-4 text-[var(--primary)]" />
            </div>
            <div className="text-2xl font-extrabold text-[var(--text-primary)] font-mono">
              ₹14,82,450
            </div>
            <div className="text-[11px] text-[var(--status-success-text)] font-semibold flex items-center gap-1">
              <span>+18.4% vs last period</span>
            </div>
          </Card>

          <Card className="p-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)] font-medium">
              <span>True Net Profit</span>
              <Layers className="w-4 h-4 text-[var(--primary)]" />
            </div>
            <div className="text-2xl font-extrabold text-[var(--text-primary)] font-mono">
              ₹3,41,890
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              23.1% Net Margin after COGS & Ads
            </div>
          </Card>

          <Card className="p-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)] font-medium">
              <span>Blended ROAS</span>
              <CreditCard className="w-4 h-4 text-[var(--primary)]" />
            </div>
            <div className="text-2xl font-extrabold text-[var(--text-primary)] font-mono">
              3.42x
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              ₹4,33,400 Total Ad Spend
            </div>
          </Card>

          <Card className="p-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)] font-medium">
              <span>RTO Bleed Rate</span>
              <Truck className="w-4 h-4 text-[var(--status-warning-text)]" />
            </div>
            <div className="text-2xl font-extrabold text-[var(--status-warning-text)] font-mono">
              11.8%
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              Industry benchmark: 22.0%
            </div>
          </Card>
        </div>

        {/* Store Slots & AI Credits Allocation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Store Connections Slot Card */}
          <Card className="p-5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4 md:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  Storefront Ingestion Slots
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Allocated under your {planName} subscription ({storesAllowed} {storesAllowed === 1 ? 'store slot' : 'store slots'})
                </p>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                1 / {storesAllowed} Active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-[var(--radius-md)] border border-[var(--status-success-border)] bg-[var(--primary-tint)]/40 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[var(--primary)] uppercase">Slot 1 • Connected</span>
                  <div className="w-2 h-2 rounded-full bg-[var(--primary)]" />
                </div>
                <p className="text-xs font-bold text-[var(--text-primary)] truncate">{brandName} Store</p>
                <p className="text-[10px] text-[var(--text-muted)]">Shopify Admin Synced</p>
              </div>

              {storesAllowed > 1 && (
                <div className="p-3.5 rounded-[var(--radius-md)] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] space-y-1 flex flex-col justify-between">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">Slot 2 • Available</span>
                  <p className="text-xs text-[var(--text-secondary)]">Connect secondary store</p>
                  <span className="text-[10px] text-[var(--primary)] font-semibold cursor-pointer hover:underline">
                    + Connect Shopify
                  </span>
                </div>
              )}

              {storesAllowed >= 3 && (
                <div className="p-3.5 rounded-[var(--radius-md)] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] space-y-1 flex flex-col justify-between">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">Slot 3 • Available</span>
                  <p className="text-xs text-[var(--text-secondary)]">Connect regional storefront</p>
                  <span className="text-[10px] text-[var(--primary)] font-semibold cursor-pointer hover:underline">
                    + Connect Shopify
                  </span>
                </div>
              )}
            </div>
          </Card>

          {/* AI Intelligence Allowance Card */}
          <Card className="p-5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                AI Intelligence Quota
              </h2>
              <Sparkles className="w-4 h-4 text-[var(--primary)]" />
            </div>

            <div className="space-y-1">
              <div className="text-3xl font-extrabold text-[var(--text-primary)] font-mono">
                {aiCredits.toLocaleString('en-IN')}
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Monthly leak & anomaly detection credits
              </p>
            </div>

            <div className="w-full bg-[var(--border-subtle)] h-2 rounded-full overflow-hidden">
              <div className="bg-[var(--primary)] h-full w-[12%]" />
            </div>

            <p className="text-[11px] text-[var(--text-secondary)] leading-tight">
              12 credits used for automated Indian GST & SKU COGS audit this billing cycle.
            </p>
          </Card>
        </div>

        {/* Sample Normalized Transactions Table */}
        <Card className="p-5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Sample Normalized Order Stream
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Demonstrates real-time COGS, ad spend attribution, and courier delivery states
              </p>
            </div>
            <span className="text-[11px] text-[var(--text-muted)] font-mono">
              Live Mock Stream
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] uppercase tracking-wider font-mono text-[10px]">
                  <th className="pb-2">Order ID</th>
                  <th className="pb-2">Channel</th>
                  <th className="pb-2">Gross Value</th>
                  <th className="pb-2">COGS</th>
                  <th className="pb-2">Ad Spend</th>
                  <th className="pb-2">Net Profit</th>
                  <th className="pb-2">Logistics State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                <tr>
                  <td className="py-2.5 font-mono font-medium text-[var(--text-primary)]">#NX-10492</td>
                  <td className="py-2.5">Shopify Direct</td>
                  <td className="py-2.5 font-mono">₹2,499</td>
                  <td className="py-2.5 font-mono text-[var(--text-muted)]">₹680</td>
                  <td className="py-2.5 font-mono text-[var(--text-muted)]">₹510</td>
                  <td className="py-2.5 font-mono font-bold text-[var(--status-success-text)]">+₹1,309</td>
                  <td className="py-2.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--primary-tint)] text-[var(--primary)]">
                      Delivered
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 font-mono font-medium text-[var(--text-primary)]">#NX-10491</td>
                  <td className="py-2.5">Shopify COD</td>
                  <td className="py-2.5 font-mono">₹1,850</td>
                  <td className="py-2.5 font-mono text-[var(--text-muted)]">₹420</td>
                  <td className="py-2.5 font-mono text-[var(--text-muted)]">₹390</td>
                  <td className="py-2.5 font-mono font-bold text-[var(--status-success-text)]">+₹1,040</td>
                  <td className="py-2.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                      In Transit
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 font-mono font-medium text-[var(--text-primary)]">#NX-10490</td>
                  <td className="py-2.5">Meta Campaign X</td>
                  <td className="py-2.5 font-mono">₹3,200</td>
                  <td className="py-2.5 font-mono text-[var(--text-muted)]">₹900</td>
                  <td className="py-2.5 font-mono text-[var(--text-muted)]">₹1,450</td>
                  <td className="py-2.5 font-mono font-bold text-[var(--status-warning-text)]">+₹850</td>
                  <td className="py-2.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                      NDR Flagged
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--text-muted)] gap-2">
        <span>NexoraPad • Unified Commerce Intelligence OS</span>
        <span>Isolated Dashboard Layer • Ready for Analytics Integration</span>
      </footer>
    </div>
  );
}
