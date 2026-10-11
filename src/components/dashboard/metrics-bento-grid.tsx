'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { DashboardMetrics } from '@/types/commerce';
import {
  TrendingUp,
  TrendingDown,
  CreditCard,
  Truck,
  Package,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';

export interface MetricsBentoGridProps {
  metrics: DashboardMetrics;
}

export function MetricsBentoGrid({ metrics }: MetricsBentoGridProps) {
  const formatCurrency = (amount: number) => {
    return `₹${Math.round(amount).toLocaleString('en-IN')}`;
  };

  const logisticsAndFees = metrics.shippingFees + (metrics.gatewayFees || 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* Hero Bento Card: True Net Profit (Col-Span 2 on Tablet & Desktop) */}
      <div className="col-span-1 md:col-span-2 xl:col-span-2 double-bezel hover-lift flex flex-col">
        <div className="double-bezel-inner p-5 sm:p-6 flex flex-col justify-between flex-1 gap-5">
          {/* Header Row: Indicator, Label, Margin Pill */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <div className="relative flex h-2.5 w-2.5 items-center justify-center shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
                True Net Profit
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white dark:bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] shadow-2xs">
                Calibrated
              </span>
            </div>

            <div className="flex items-center gap-2">
              {metrics.netMarginPercentage > 0 ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white dark:bg-[var(--bg-surface)] text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700 shadow-2xs">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  +{metrics.netMarginPercentage.toFixed(1)}% Margin
                </span>
              ) : metrics.netMarginPercentage < 0 ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white dark:bg-[var(--bg-surface)] text-rose-700 dark:text-rose-400 border border-rose-300 dark:border-rose-700 shadow-2xs">
                  <TrendingDown className="w-3.5 h-3.5 text-rose-600" />
                  {metrics.netMarginPercentage.toFixed(1)}% Margin
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-white dark:bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-subtle)] shadow-2xs">
                  0.0% Margin
                </span>
              )}
            </div>
          </div>

          {/* Primary Metric Section */}
          <div className="space-y-1.5">
            <div className="flex items-baseline gap-1" aria-live="polite" aria-atomic="true">
              <span className="text-2xl sm:text-3xl font-semibold text-[var(--text-muted)] select-none">
                ₹
              </span>
              <span
                className={`text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight tabular-nums leading-none ${
                  metrics.trueNetProfit >= 0
                    ? 'text-[var(--text-primary)]'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {Math.abs(Math.round(metrics.trueNetProfit)).toLocaleString('en-IN')}
              </span>
              {metrics.trueNetProfit < 0 && (
                <span className="text-xs font-bold text-rose-600 uppercase ml-1.5 self-center">
                  (Loss)
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--text-secondary)] font-medium">
              {metrics.grossRevenue > 0
                ? 'Reconciled net earnings after COGS, ad spend, shipping & gateway fees'
                : 'Real-time profit reconciliation from database transactions'}
            </p>
          </div>

          {/* Capital Allocation Bar (Visual Progress Breakdown) */}
          {metrics.grossRevenue > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] font-medium">
                <span>Revenue Allocation</span>
                <span>{metrics.netMarginPercentage.toFixed(1)}% Net Retained</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[var(--bg-surface-subtle)] overflow-hidden flex border border-[var(--border-subtle)]">
                {metrics.trueNetProfit > 0 && (
                  <div
                    style={{
                      width: `${Math.min(100, Math.max(3, (metrics.trueNetProfit / metrics.grossRevenue) * 100))}%`,
                    }}
                    className="bg-emerald-500 h-full transition-all duration-500"
                    title={`Net Profit: ${metrics.netMarginPercentage.toFixed(1)}%`}
                  />
                )}
                {metrics.cogs > 0 && (
                  <div
                    style={{
                      width: `${Math.min(100, Math.max(3, (metrics.cogs / metrics.grossRevenue) * 100))}%`,
                    }}
                    className="bg-slate-400 dark:bg-slate-500 h-full transition-all duration-500"
                    title={`COGS: ${((metrics.cogs / metrics.grossRevenue) * 100).toFixed(1)}%`}
                  />
                )}
                {metrics.marketingSpend > 0 && (
                  <div
                    style={{
                      width: `${Math.min(100, Math.max(3, (metrics.marketingSpend / metrics.grossRevenue) * 100))}%`,
                    }}
                    className="bg-indigo-500 h-full transition-all duration-500"
                    title={`Ads: ${((metrics.marketingSpend / metrics.grossRevenue) * 100).toFixed(1)}%`}
                  />
                )}
                {logisticsAndFees > 0 && (
                  <div
                    style={{
                      width: `${Math.min(100, Math.max(3, (logisticsAndFees / metrics.grossRevenue) * 100))}%`,
                    }}
                    className="bg-amber-500 h-full transition-all duration-500"
                    title={`Logistics & Fees: ${((logisticsAndFees / metrics.grossRevenue) * 100).toFixed(1)}%`}
                  />
                )}
              </div>
            </div>
          )}

          {/* Structured Deduction Pods Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
            <div className="space-y-0.5 min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate">
                Gross Sales
              </div>
              <div className="text-xs font-bold text-[var(--text-primary)] tabular-nums truncate">
                {formatCurrency(metrics.grossRevenue)}
              </div>
            </div>

            <div className="space-y-0.5 min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate">
                − COGS
              </div>
              <div className="text-xs font-semibold text-[var(--text-secondary)] tabular-nums truncate">
                {metrics.cogs > 0 ? `−${formatCurrency(metrics.cogs)}` : '₹0'}
              </div>
            </div>

            <div className="space-y-0.5 min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate">
                − Ad Spend
              </div>
              <div className="text-xs font-semibold text-[var(--text-secondary)] tabular-nums truncate">
                {metrics.marketingSpend > 0 ? `−${formatCurrency(metrics.marketingSpend)}` : '₹0'}
              </div>
            </div>

            <div className="space-y-0.5 min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate">
                − 3PL & Fees
              </div>
              <div className="text-xs font-semibold text-[var(--text-secondary)] tabular-nums truncate">
                {logisticsAndFees > 0 ? `−${formatCurrency(logisticsAndFees)}` : '₹0'}
              </div>
            </div>
          </div>

          {/* Footer Ledger Verification */}
          <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
            <div className="flex items-center gap-1.5 min-w-0">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate">Gross Sales − COGS − Ad Spend − Logistics</span>
            </div>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400 shrink-0 text-[10px] sm:text-[11px]">
              100% Normalized
            </span>
          </div>
        </div>
      </div>

      {/* Card 2: Gross Revenue */}
      <Card className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] transition-all duration-200 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Gross Revenue
          </span>
          <div className="w-7 h-7 rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center justify-center">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-medium text-[var(--text-muted)] select-none">₹</span>
            <span className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
              {Math.round(metrics.grossRevenue).toLocaleString('en-IN')}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Top-line GMV across all channels
          </p>
        </div>

        <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span className="font-medium text-[var(--text-secondary)]">
            {metrics.totalOrders} {metrics.totalOrders === 1 ? 'Customer Order' : 'Customer Orders'}
          </span>
          <span>
            AOV: {metrics.totalOrders > 0 ? formatCurrency(metrics.grossRevenue / metrics.totalOrders) : '₹0'}
          </span>
        </div>
      </Card>

      {/* Card 3: Blended ROAS */}
      <Card className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] transition-all duration-200 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Blended ROAS
          </span>
          <div className="w-7 h-7 rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center justify-center">
            <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
              {metrics.blendedRoas > 0 ? `${metrics.blendedRoas.toFixed(2)}x` : '—'}
            </span>
            {metrics.blendedRoas > 0 && (
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white dark:bg-[var(--bg-surface)] shadow-2xs ${
                  metrics.blendedRoas >= metrics.breakEvenRoas
                    ? 'text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700'
                    : 'text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700'
                }`}
              >
                {metrics.blendedRoas >= metrics.breakEvenRoas ? 'Profitable' : 'Below Target'}
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            {metrics.marketingSpend > 0
              ? `Ad Spend: ${formatCurrency(metrics.marketingSpend)}`
              : 'Zero marketing spend recorded'}
          </p>
        </div>

        <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Target: {metrics.breakEvenRoas > 0 ? `${metrics.breakEvenRoas}x` : '1.50x'}</span>
          <span className="text-[11px] text-[var(--text-secondary)] font-medium">Meta & Google</span>
        </div>
      </Card>

      {/* Card 4: Shipping & Logistics Cost (Col-Span 2 on Desktop) */}
      <Card className="col-span-1 md:col-span-1 xl:col-span-2 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] transition-all duration-200 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center justify-center">
              <Truck className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Logistics & Delivery Bleed
            </span>
          </div>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white dark:bg-[var(--bg-surface)] shadow-2xs ${
              metrics.rtoBleedRate > 15
                ? 'text-rose-700 dark:text-rose-400 border border-rose-300 dark:border-rose-700'
                : metrics.rtoBleedRate > 0
                ? 'text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700'
                : 'text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700'
            }`}
          >
            {metrics.rtoBleedRate > 15
              ? 'High Bleed Alert'
              : metrics.rtoBleedRate > 0
              ? `${metrics.rtoBleedRate.toFixed(1)}% RTO Rate`
              : 'Optimal Delivery Rate'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-medium text-[var(--text-muted)] select-none">₹</span>
              <span className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
                {Math.round(metrics.shippingFees).toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)]">Total Courier & Freight Expenses</p>
          </div>

          <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex flex-col justify-center">
            <div className="text-[11px] font-medium text-[var(--text-secondary)]">
              RTO Capital Bleed
            </div>
            <div className="text-sm font-bold text-[var(--text-primary)] tabular-nums mt-0.5">
              {metrics.rtoRevenueBleed > 0 ? formatCurrency(metrics.rtoRevenueBleed) : '₹0 lost'}
            </div>
            <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
              Failed delivery cost & return logistics
            </div>
          </div>
        </div>

        <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Delivered GMV: {formatCurrency(metrics.netDeliveredRevenue)}</span>
          <span className="text-emerald-600 font-medium">3PL Integrated</span>
        </div>
      </Card>

      {/* Card 5: Inventory Health & SKUs (Col-Span 2 on Desktop) */}
      <Card className="col-span-1 md:col-span-1 xl:col-span-2 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] transition-all duration-200 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center justify-center">
              <Package className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Inventory Health & SKUs
            </span>
          </div>
          {metrics.criticalStockoutsCount > 0 ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white dark:bg-[var(--bg-surface)] text-rose-700 dark:text-rose-400 border border-rose-300 dark:border-rose-700 shadow-2xs">
              <AlertTriangle className="w-3 h-3 text-rose-600" />
              {metrics.criticalStockoutsCount} Critical Stockout{metrics.criticalStockoutsCount > 1 ? 's' : ''}
            </span>
          ) : metrics.lowStockCount > 0 ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white dark:bg-[var(--bg-surface)] text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700 shadow-2xs">
              <AlertTriangle className="w-3 h-3 text-amber-600" />
              {metrics.lowStockCount} Low Stock
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white dark:bg-[var(--bg-surface)] text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700 shadow-2xs">
              Stock Levels Optimal
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
                {metrics.activeSkus}
              </span>
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Active SKUs
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              {metrics.totalStockUnits.toLocaleString()} Total Units in Warehouses
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex flex-col justify-center">
            <div className="text-[11px] font-medium text-[var(--text-secondary)]">
              Reorder Velocity Status
            </div>
            <div className="text-sm font-bold text-[var(--text-primary)] tabular-nums mt-0.5">
              {metrics.skuVelocity.length > 0
                ? `${metrics.skuVelocity.filter((s) => s.stockoutRisk === 'HEALTHY').length} / ${metrics.skuVelocity.length} Healthy`
                : 'No catalog logged'}
            </div>
            <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
              Run-rate buffer & predictive lead times
            </div>
          </div>
        </div>

        <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Safety Stock Threshold: 30 Days</span>
          <span className="text-emerald-600 font-medium">Real-Time Sync</span>
        </div>
      </Card>
    </div>
  );
}
