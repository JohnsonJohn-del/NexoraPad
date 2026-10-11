'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DashboardMetrics, SkuInventoryVelocity } from '@/types/commerce';
import {
  TrendingUp,
  CreditCard,
  Truck,
  Package,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  Zap,
  Info,
  Layers,
  Calendar,
  DollarSign,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import Link from 'next/link';

export interface GrowthIntelligenceHubProps {
  metrics: DashboardMetrics;
  onOpenAddProduct?: () => void;
  onOpenCreateOrder?: () => void;
}

type TabType = 'profit-waterfall' | 'blended-roas' | 'rto-bleed' | 'inventory-velocity';

export function GrowthIntelligenceHub({
  metrics,
  onOpenAddProduct,
  onOpenCreateOrder,
}: GrowthIntelligenceHubProps) {
  const [activeTab, setActiveTab] = useState<TabType>('profit-waterfall');

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN', {
      maximumFractionDigits: 0,
    })}`;
  };

  const cogsPct = metrics.grossRevenue > 0 ? (metrics.cogs / metrics.grossRevenue) * 100 : 0;
  const adsPct = metrics.grossRevenue > 0 ? (metrics.marketingSpend / metrics.grossRevenue) * 100 : 0;
  const logisticsPct = metrics.grossRevenue > 0 ? (metrics.shippingFees / metrics.grossRevenue) * 100 : 0;
  const gatewayPct = metrics.grossRevenue > 0 ? (metrics.gatewayFees / metrics.grossRevenue) * 100 : 0;

  const topCriticalSkus = (metrics.skuVelocity || []).filter(
    (s) => s.stockoutRisk === 'CRITICAL' || s.stockoutRisk === 'WARNING'
  );

  return (
    <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
      {/* Header & Tabs */}
      <div className="p-4 md:p-5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary-tint)] border border-[var(--status-success-border)] flex items-center justify-center text-[var(--primary)] font-bold">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                <span>Unified Commerce Intelligence Engine</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--primary-tint)] text-[var(--primary)] font-semibold border border-[var(--status-success-border)]">
                  Live Normalization
                </span>
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Cross-platform reconciliation across Shopify, Meta/Google Ads, Payment Gateways & Logistics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              Source: PostgreSQL Multi-Tenant Schema
            </span>
          </div>
        </div>

        {/* Tab Controls (44px min hit targets for accessibility) */}
        <div
          role="tablist"
          aria-label="Intelligence Dimensions"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'profit-waterfall'}
            onClick={() => setActiveTab('profit-waterfall')}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'profit-waterfall'
                ? 'bg-[var(--primary)] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>True Net Profit Waterfall</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'blended-roas'}
            onClick={() => setActiveTab('blended-roas')}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'blended-roas'
                ? 'bg-[var(--primary)] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Blended ROAS & Ad Efficiency</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'rto-bleed'}
            onClick={() => setActiveTab('rto-bleed')}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'rto-bleed'
                ? 'bg-[var(--primary)] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Courier & RTO Bleed Monitor</span>
            {metrics.rtoBleedRate > 15 && (
              <span className="w-2 h-2 rounded-full bg-[var(--status-error-text)] animate-ping" />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'inventory-velocity'}
            onClick={() => setActiveTab('inventory-velocity')}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'inventory-velocity'
                ? 'bg-[var(--primary)] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Stockout Alerts & Velocity</span>
            {metrics.criticalStockoutsCount > 0 && (
              <Badge variant="error" size="sm" hasDot={false}>
                {metrics.criticalStockoutsCount}
              </Badge>
            )}
          </button>
        </div>
      </div>

      {/* Tab 1: True Net Profit Waterfall */}
      {activeTab === 'profit-waterfall' && (
        <div className="p-5 md:p-6 space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Shopify Reported Top-Line
              </span>
              <div className="text-2xl font-black font-mono text-[var(--text-primary)] mt-1">
                {formatCurrency(metrics.grossRevenue)}
              </div>
              <span className="text-[11px] text-[var(--text-muted)] mt-1 block">
                Total customer cart checkout value
              </span>
            </div>

            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--status-error-text)]">
                Operational Deductions
              </span>
              <div className="text-2xl font-black font-mono text-[var(--status-error-text)] mt-1">
                −{formatCurrency(metrics.cogs + metrics.marketingSpend + metrics.shippingFees + metrics.gatewayFees)}
              </div>
              <span className="text-[11px] text-[var(--text-muted)] mt-1 block">
                COGS + Ads + Couriers + Gateways
              </span>
            </div>

            <div className="p-4 rounded-xl border border-[var(--status-success-border)] bg-[var(--primary-tint)]/30">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--primary)]">
                Bankable True Net Profit
              </span>
              <div className={`text-2xl font-black font-mono mt-1 ${metrics.trueNetProfit >= 0 ? 'text-[var(--primary)]' : 'text-[var(--status-error-text)]'}`}>
                {formatCurrency(metrics.trueNetProfit)}
              </div>
              <span className="text-[11px] font-semibold text-[var(--text-secondary)] mt-1 block">
                Actual retained margin: {metrics.netMarginPercentage.toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Detailed Waterfall Breakdown */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Profit Waterfall Reconciliation (Normalized)
            </h3>

            <div className="space-y-2 font-mono text-xs">
              {/* Gross Sales */}
              <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--text-primary)]" />
                  <span className="font-semibold text-[var(--text-primary)]">1. Gross Order Revenue</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[var(--text-muted)]">100.0%</span>
                  <span className="font-bold text-[var(--text-primary)]">{formatCurrency(metrics.grossRevenue)}</span>
                </div>
              </div>

              {/* COGS */}
              <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-[var(--text-secondary)]">2. Less: Cost of Goods Sold (COGS)</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[var(--text-muted)]">−{cogsPct.toFixed(1)}%</span>
                  <span className="font-bold text-amber-600">−{formatCurrency(metrics.cogs)}</span>
                </div>
              </div>

              {/* Marketing Spend */}
              <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span className="text-[var(--text-secondary)]">3. Less: Advertising Spend (Meta & Google)</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[var(--text-muted)]">−{adsPct.toFixed(1)}%</span>
                  <span className="font-bold text-blue-600">−{formatCurrency(metrics.marketingSpend)}</span>
                </div>
              </div>

              {/* Logistics Fees */}
              <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                  <span className="text-[var(--text-secondary)]">4. Less: Shipping & Courier Delivery Fees</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[var(--text-muted)]">−{logisticsPct.toFixed(1)}%</span>
                  <span className="font-bold text-purple-600">−{formatCurrency(metrics.shippingFees)}</span>
                </div>
              </div>

              {/* Payment Gateway Fees */}
              <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="text-[var(--text-secondary)]">5. Less: Payment Gateway Deductions (Razorpay/Stripe 2%)</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[var(--text-muted)]">−{gatewayPct.toFixed(1)}%</span>
                  <span className="font-bold text-rose-600">−{formatCurrency(metrics.gatewayFees)}</span>
                </div>
              </div>

              {/* True Net Profit Final */}
              <div className="p-3.5 rounded-lg border border-[var(--status-success-border)] bg-[var(--primary-tint)]/40 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[var(--primary)] pulse-dot" />
                  <span className="font-black text-[var(--primary)]">6. = TRUE NET PROFIT (Calibrated Baseline)</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-bold text-[var(--primary)]">{metrics.netMarginPercentage.toFixed(1)}% Margin</span>
                  <span className="text-base font-black font-mono text-[var(--primary)]">{formatCurrency(metrics.trueNetProfit)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Blended ROAS & Ad Efficiency */}
      {activeTab === 'blended-roas' && (
        <div className="p-5 md:p-6 space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Blended ROAS
              </span>
              <div className="text-3xl font-black font-mono text-[var(--text-primary)] mt-1">
                {metrics.blendedRoas > 0 ? `${metrics.blendedRoas.toFixed(2)}x` : '0.00x'}
              </div>
              <span className="text-[11px] text-[var(--text-muted)] mt-1 block">
                Total Revenue ÷ Total Ad Spend
              </span>
            </div>

            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Break-Even Benchmark
              </span>
              <div className="text-3xl font-black font-mono text-amber-600 mt-1">
                {metrics.breakEvenRoas > 0 ? `${metrics.breakEvenRoas}x` : '1.50x'}
              </div>
              <span className="text-[11px] text-[var(--text-muted)] mt-1 block">
                Minimum ROAS to break even on COGS
              </span>
            </div>

            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Marketing Efficiency (MER)
              </span>
              <div className="text-3xl font-black font-mono text-[var(--text-primary)] mt-1">
                {metrics.marketingSpend > 0 ? `${((metrics.marketingSpend / metrics.grossRevenue) * 100).toFixed(1)}%` : '0.0%'}
              </div>
              <span className="text-[11px] text-[var(--text-muted)] mt-1 block">
                Ad Spend as % of Top-Line Revenue
              </span>
            </div>

            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Scaling Verdict
              </span>
              <div className="mt-1">
                {metrics.blendedRoas >= metrics.breakEvenRoas && metrics.blendedRoas > 0 ? (
                  <Badge variant="success" size="md">
                    Profitable Scaling
                  </Badge>
                ) : metrics.blendedRoas > 0 ? (
                  <Badge variant="warning" size="md">
                    Ad Bleed Alert
                  </Badge>
                ) : (
                  <Badge variant="neutral" size="md">
                    No Ad Spend Logged
                  </Badge>
                )}
              </div>
              <span className="text-[11px] text-[var(--text-muted)] mt-1 block">
                {metrics.blendedRoas >= metrics.breakEvenRoas
                  ? 'ROAS exceeds product break-even threshold'
                  : 'Ads burning cash after factoring in COGS'}
              </span>
            </div>
          </div>

          {/* Ad Networks Spend Distribution */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Cross-Network Ad Spend Distribution (Meta vs. Google)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <span className="text-xs font-bold text-blue-600 block">Meta Ads & Instagram</span>
                <span className="text-lg font-mono font-bold text-[var(--text-primary)] mt-1 block">
                  {formatCurrency(metrics.adSpendByPlatform?.meta || 0)}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {metrics.marketingSpend > 0
                    ? `${(((metrics.adSpendByPlatform?.meta || 0) / metrics.marketingSpend) * 100).toFixed(0)}% of total spend`
                    : '0%'}
                </span>
              </div>

              <div className="p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <span className="text-xs font-bold text-emerald-600 block">Google Ads & PMax</span>
                <span className="text-lg font-mono font-bold text-[var(--text-primary)] mt-1 block">
                  {formatCurrency(metrics.adSpendByPlatform?.google || 0)}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {metrics.marketingSpend > 0
                    ? `${(((metrics.adSpendByPlatform?.google || 0) / metrics.marketingSpend) * 100).toFixed(0)}% of total spend`
                    : '0%'}
                </span>
              </div>

              <div className="p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <span className="text-xs font-bold text-purple-600 block">Influencer Collaborations</span>
                <span className="text-lg font-mono font-bold text-[var(--text-primary)] mt-1 block">
                  {formatCurrency(metrics.adSpendByPlatform?.influencer || 0)}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {metrics.marketingSpend > 0
                    ? `${(((metrics.adSpendByPlatform?.influencer || 0) / metrics.marketingSpend) * 100).toFixed(0)}% of total spend`
                    : '0%'}
                </span>
              </div>

              <div className="p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <span className="text-xs font-bold text-[var(--text-secondary)] block">Other Channels</span>
                <span className="text-lg font-mono font-bold text-[var(--text-primary)] mt-1 block">
                  {formatCurrency(metrics.adSpendByPlatform?.other || 0)}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {metrics.marketingSpend > 0
                    ? `${(((metrics.adSpendByPlatform?.other || 0) / metrics.marketingSpend) * 100).toFixed(0)}% of total spend`
                    : '0%'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Courier & RTO Bleed Monitor */}
      {activeTab === 'rto-bleed' && (
        <div className="p-5 md:p-6 space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--status-error-text)]">
                RTO Bleed Rate
              </span>
              <div className="text-3xl font-black font-mono text-[var(--status-error-text)] mt-1">
                {metrics.rtoBleedRate.toFixed(1)}%
              </div>
              <span className="text-[11px] text-[var(--text-muted)] mt-1 block">
                Failed delivery share of customer orders
              </span>
            </div>

            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Trapped Revenue in RTO
              </span>
              <div className="text-2xl font-black font-mono text-[var(--status-error-text)] mt-1">
                {formatCurrency(metrics.rtoRevenueBleed || 0)}
              </div>
              <span className="text-[11px] text-[var(--text-muted)] mt-1 block">
                Revenue locked in failed COD deliveries
              </span>
            </div>

            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Dead Freight Loss
              </span>
              <div className="text-2xl font-black font-mono text-purple-600 mt-1">
                {formatCurrency(metrics.rtoShippingBleed || 0)}
              </div>
              <span className="text-[11px] text-[var(--text-muted)] mt-1 block">
                Two-way courier shipping wasted
              </span>
            </div>

            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--primary)]">
                Net Delivered Revenue
              </span>
              <div className="text-2xl font-black font-mono text-[var(--primary)] mt-1">
                {formatCurrency(metrics.netDeliveredRevenue || metrics.grossRevenue)}
              </div>
              <span className="text-[11px] text-[var(--text-muted)] mt-1 block">
                Actual retained customer cash
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-amber-900 dark:text-amber-200">
                Logistics Action Recommendation:
              </h4>
              <p className="text-xs text-amber-800 dark:text-amber-300">
                {metrics.rtoBleedRate > 15
                  ? `Your RTO Bleed Rate (${metrics.rtoBleedRate.toFixed(1)}%) is eroding ${formatCurrency(metrics.rtoRevenueBleed || 0)} in top-line sales. Enable automated WhatsApp order confirmation for COD orders before courier dispatch.`
                  : 'Your RTO Bleed is within healthy thresholds (<15%). Continue monitoring Shiprocket/courier NDR re-attempts to prevent return spikes.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Stockout Alerts & Velocity Engine */}
      {activeTab === 'inventory-velocity' && (
        <div className="p-5 md:p-6 space-y-6 animate-fadeIn">
          {/* Critical Alert Banner if needed */}
          {topCriticalSkus.length > 0 && (
            <div className="p-4 rounded-xl border border-[var(--status-error-border)] bg-[var(--status-error-bg)]/20 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-5 h-5 text-[var(--status-error-text)] shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-[var(--status-error-text)]">
                    {topCriticalSkus.length} SKU{topCriticalSkus.length > 1 ? 's' : ''} Approaching Stockout
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Fastest-moving items have 7 days or less of inventory remaining at current sales run-rates.
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/products"
                className="text-xs font-bold text-[var(--primary)] hover:underline whitespace-nowrap min-h-[44px] inline-flex items-center"
              >
                Manage Inventory &rarr;
              </Link>
            </div>
          )}

          {/* Predictive SKU Velocity Ledger */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                SKU Velocity & Predictive Reorder Engine
              </h3>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                {metrics.skuVelocity?.length || 0} Products Analyzed
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left" aria-label="SKU Inventory Velocity Table">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] uppercase tracking-wider font-mono text-[10px]">
                    <th scope="col" className="pb-2.5">SKU / Code</th>
                    <th scope="col" className="pb-2.5">Product Title</th>
                    <th scope="col" className="pb-2.5">Live Stock</th>
                    <th scope="col" className="pb-2.5">Velocity (Run-Rate)</th>
                    <th scope="col" className="pb-2.5">Days Remaining (DIR)</th>
                    <th scope="col" className="pb-2.5">Risk Level</th>
                    <th scope="col" className="pb-2.5 text-right">Recommended Reorder</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {(metrics.skuVelocity || []).slice(0, 6).map((sku) => (
                    <tr key={sku.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                      <td className="py-3 font-mono tabular-nums font-bold text-[var(--text-primary)]">
                        {sku.sku}
                      </td>
                      <td className="py-3 font-medium text-[var(--text-primary)]">
                        {sku.title}
                      </td>
                      <td className="py-3 font-mono tabular-nums font-bold text-[var(--text-primary)]">
                        {sku.currentStock} units
                      </td>
                      <td className="py-3 font-mono tabular-nums text-[var(--text-secondary)]">
                        {sku.dailyVelocity > 0 ? `${sku.dailyVelocity} / day` : '0.0 / day'}
                      </td>
                      <td className="py-3 font-mono tabular-nums">
                        {sku.daysOfInventoryRemaining < 999 ? (
                          <span
                            className={`font-bold ${
                              sku.daysOfInventoryRemaining <= 7
                                ? 'text-[var(--status-error-text)]'
                                : sku.daysOfInventoryRemaining <= 14
                                ? 'text-amber-600'
                                : 'text-[var(--status-success-text)]'
                            }`}
                          >
                            {sku.daysOfInventoryRemaining} days left
                          </span>
                        ) : (
                          <span className="text-[var(--text-muted)]">30+ days (Safe)</span>
                        )}
                      </td>
                      <td className="py-3">
                        <Badge
                          variant={
                            sku.stockoutRisk === 'CRITICAL'
                              ? 'error'
                              : sku.stockoutRisk === 'WARNING'
                              ? 'warning'
                              : 'success'
                          }
                          size="sm"
                        >
                          {sku.stockoutRisk}
                        </Badge>
                      </td>
                      <td className="py-3 text-right font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                        +{sku.recommendedReorderQty} units ({formatCurrency(sku.capitalRequired)})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
