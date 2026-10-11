'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { DashboardMetrics } from '@/types/commerce';
import {
  TrendingUp,
  CreditCard,
  Truck,
  Layers,
  Package,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';

export interface MetricsBentoGridProps {
  metrics: DashboardMetrics;
}

export function MetricsBentoGrid({ metrics }: MetricsBentoGridProps) {
  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN', {
      maximumFractionDigits: 0,
    })}`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* Hero Bento Card: True Net Profit (Col-Span 2) */}
      <div className="md:col-span-2 double-bezel hover-lift">
        <div className="double-bezel-inner space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--primary)] pulse-dot" />
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
                True Net Profit (Calibrated)
              </span>
            </div>
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[var(--primary-tint)] text-[var(--primary)] border border-[var(--status-success-border)]">
              {metrics.netMarginPercentage.toFixed(1)}% Margin
            </span>
          </div>

          <div className="flex items-baseline justify-between pt-1">
            <div aria-live="polite" aria-atomic="true">
              <div
                className={`text-3xl sm:text-4xl font-extrabold font-mono tabular-nums tracking-tight ${
                  metrics.trueNetProfit >= 0
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--status-error-text)]'
                }`}
              >
                {formatCurrency(metrics.trueNetProfit)}
              </div>
              <div className="text-xs font-semibold text-[var(--text-secondary)] mt-1 flex items-center gap-1.5">
                <span>Real-time profit reconciliation from database transactions</span>
              </div>
            </div>

            <div className="hidden sm:flex flex-col text-right text-xs font-mono tabular-nums text-[var(--text-muted)] space-y-0.5">
              <span>Gross: {formatCurrency(metrics.grossRevenue)}</span>
              <span>- COGS: {formatCurrency(metrics.cogs)}</span>
              <span>- Ads: {formatCurrency(metrics.marketingSpend)}</span>
              <span>- Logistics: {formatCurrency(metrics.shippingFees)}</span>
              {metrics.gatewayFees > 0 && <span>- Gateway: {formatCurrency(metrics.gatewayFees)}</span>}
            </div>
          </div>

          {/* Formula Line */}
          <div className="pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="font-mono text-[var(--text-muted)]">
              Formula: Gross Sales − COGS − Ad Spend − Logistics Bleed{metrics.gatewayFees > 0 ? ' − Gateway Fees' : ''}
            </span>
            <span className="text-[var(--primary)] font-bold">
              100% Normalized Source of Truth
            </span>
          </div>
        </div>
      </div>

      {/* Card 2: Gross Sales */}
      <Card className="p-4 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-2 hover-lift flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)] font-medium">
          <span>Gross Revenue</span>
          <TrendingUp className="w-4 h-4 text-[var(--primary)]" />
        </div>
        <div className="text-2xl font-extrabold text-[var(--text-primary)] font-mono">
          {formatCurrency(metrics.grossRevenue)}
        </div>
        <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
          <span>{metrics.totalOrders} {metrics.totalOrders === 1 ? 'Customer Order' : 'Customer Orders'}</span>
        </div>
      </Card>

      {/* Card 3: Blended ROAS */}
      <Card className="p-4 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-2 hover-lift flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)] font-medium">
          <span>Blended ROAS</span>
          <CreditCard className="w-4 h-4 text-[var(--primary)]" />
        </div>
        <div className="text-2xl font-extrabold text-[var(--text-primary)] font-mono">
          {metrics.blendedRoas > 0 ? `${metrics.blendedRoas.toFixed(2)}x` : '—'}
        </div>
        <div className="text-[11px] text-[var(--text-muted)] flex items-center justify-between">
          <span>Ads: {formatCurrency(metrics.marketingSpend)}</span>
          {metrics.breakEvenRoas > 0 && (
            <span className="font-mono text-[10px]">Target: {metrics.breakEvenRoas}x</span>
          )}
        </div>
      </Card>

      {/* Card 4: Logistics & RTO Bleed */}
      <Card className="md:col-span-2 p-4 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-2 hover-lift flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)] font-medium">
          <span>Shipping & Logistics Cost</span>
          <Truck className="w-4 h-4 text-[var(--status-warning-text)]" />
        </div>
        <div className="text-2xl font-extrabold text-[var(--text-primary)] font-mono">
          {formatCurrency(metrics.shippingFees)}
        </div>
        <div className="text-[11px] text-[var(--text-muted)] flex items-center justify-between">
          <span>RTO Bleed: {metrics.rtoBleedRate.toFixed(1)}% {metrics.rtoRevenueBleed > 0 ? `(${formatCurrency(metrics.rtoRevenueBleed)} lost)` : ''}</span>
          {metrics.rtoBleedRate > 15 ? (
            <span className="text-[var(--status-error-text)] font-semibold flex items-center gap-0.5">
              <AlertTriangle className="w-3 h-3" /> High RTO Bleed
            </span>
          ) : (
            <span className="text-[var(--status-success-text)] font-semibold">Low Return Bleed</span>
          )}
        </div>
      </Card>

      {/* Card 5: Inventory Health & Active SKUs */}
      <Card className="md:col-span-2 p-4 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-2 hover-lift flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)] font-medium">
          <span>Inventory Health</span>
          <Package className="w-4 h-4 text-[var(--primary)]" />
        </div>
        <div className="text-2xl font-extrabold text-[var(--text-primary)] font-mono">
          {metrics.activeSkus} <span className="text-xs font-normal text-[var(--text-muted)]">Active SKUs</span>
        </div>
        <div className="text-[11px] text-[var(--text-muted)] flex items-center justify-between">
          <span>{metrics.totalStockUnits} Total Units</span>
          {metrics.criticalStockoutsCount > 0 ? (
            <span className="text-[var(--status-error-text)] font-semibold flex items-center gap-0.5">
              <AlertTriangle className="w-3 h-3" /> {metrics.criticalStockoutsCount} Critical Stockouts
            </span>
          ) : metrics.lowStockCount > 0 ? (
            <span className="text-amber-600 font-semibold flex items-center gap-0.5">
              <AlertTriangle className="w-3 h-3" /> {metrics.lowStockCount} Low Stock
            </span>
          ) : (
            <span className="text-[var(--status-success-text)] font-semibold">Stock Optimal</span>
          )}
        </div>
      </Card>
    </div>
  );
}
