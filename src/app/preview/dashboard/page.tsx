'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { DashboardSidebar } from '@/components/dashboard/dashboard-sidebar';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { MetricsBentoGrid } from '@/components/dashboard/metrics-bento-grid';
import { GrowthIntelligenceHub } from '@/components/dashboard/growth-intelligence-hub';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  PackagePlus,
  ShoppingBag,
  Truck,
  Megaphone,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPreviewPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [datasetMode, setDatasetMode] = useState<'calibrated' | 'zero'>('calibrated');

  // Zero-state baseline metrics (for brand initial onboarding / zero orders)
  const zeroMetrics = {
    grossRevenue: 0,
    cogs: 0,
    shippingFees: 0,
    marketingSpend: 0,
    gatewayFees: 0,
    trueNetProfit: 0,
    netMarginPercentage: 0,
    blendedRoas: 0,
    breakEvenRoas: 1.5,
    rtoBleedRate: 0,
    rtoRevenueBleed: 0,
    rtoShippingBleed: 0,
    netDeliveredRevenue: 0,
    adSpendByPlatform: {
      meta: 0,
      google: 0,
      influencer: 0,
      other: 0,
    },
    totalOrders: 0,
    activeSkus: 3,
    lowStockCount: 0,
    criticalStockoutsCount: 0,
    totalStockUnits: 150,
    skuVelocity: [],
    hasData: true,
  };

  // Representative live-reconciled metrics
  const calibratedMetrics = {
    grossRevenue: 1245800,
    cogs: 420000,
    shippingFees: 112500,
    marketingSpend: 198400,
    gatewayFees: 24916,
    trueNetProfit: 489984,
    netMarginPercentage: 39.3,
    blendedRoas: 6.28,
    breakEvenRoas: 1.51,
    rtoBleedRate: 8.4,
    rtoRevenueBleed: 104647,
    rtoShippingBleed: 18900,
    netDeliveredRevenue: 1141153,
    adSpendByPlatform: {
      meta: 142000,
      google: 42400,
      influencer: 14000,
      other: 0,
    },
    totalOrders: 642,
    activeSkus: 17,
    lowStockCount: 3,
    criticalStockoutsCount: 1,
    totalStockUnits: 1420,
    skuVelocity: [
      {
        id: 'p_1',
        sku: 'SKU-HOODIE-BLK-M',
        title: 'Heavyweight Oversized Hoodie (Black)',
        category: 'Apparel',
        currentStock: 14,
        reorderPoint: 25,
        costPrice: 450,
        sellingPrice: 1999,
        unitsSold: 94,
        dailyVelocity: 3.1,
        daysOfInventoryRemaining: 4,
        stockoutRisk: 'CRITICAL' as const,
        recommendedReorderQty: 120,
        capitalRequired: 54000,
        stockoutDate: 'Oct 15, 2026',
      },
      {
        id: 'p_2',
        sku: 'SKU-TEE-VINTAGE-WHT',
        title: 'Vintage Washed Graphic Tee',
        category: 'Apparel',
        currentStock: 38,
        reorderPoint: 30,
        costPrice: 250,
        sellingPrice: 1199,
        unitsSold: 88,
        dailyVelocity: 2.9,
        daysOfInventoryRemaining: 13,
        stockoutRisk: 'WARNING' as const,
        recommendedReorderQty: 90,
        capitalRequired: 22500,
        stockoutDate: 'Oct 24, 2026',
      },
      {
        id: 'p_3',
        sku: 'SKU-CAP-CORDUROY',
        title: 'Minimalist Corduroy Cap',
        category: 'Accessories',
        currentStock: 142,
        reorderPoint: 20,
        costPrice: 180,
        sellingPrice: 899,
        unitsSold: 46,
        dailyVelocity: 1.5,
        daysOfInventoryRemaining: 94,
        stockoutRisk: 'HEALTHY' as const,
        recommendedReorderQty: 0,
        capitalRequired: 0,
        stockoutDate: 'Jan 14, 2027',
      },
    ],
    hasData: true,
  };

  const metrics = datasetMode === 'calibrated' ? calibratedMetrics : zeroMetrics;

  return (
    <div className="min-h-[100dvh] flex bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased">
      {/* 1. Left Nav Rail with 38 modules */}
      <DashboardSidebar
        brandName="Milele Forever"
        userEmail="geoken199915@gmail.com"
        planName="BETA full access"
        isOpenMobile={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {/* 2. Main Executive View Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-[100dvh]">
        <DashboardHeader
          title="Executive Commerce Command"
          subtitle="Real-time multi-tenant intelligence across Shopify, Meta Ads, and Logistics"
          onOpenMobileSidebar={() => setMobileOpen(true)}
          action={
            <div className="flex items-center gap-2">
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs h-9 px-3 border-[var(--border-subtle)]"
                >
                  <Megaphone className="w-3.5 h-3.5 mr-1 text-[var(--primary)]" />
                  Log Ad Spend
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                <Button
                  variant="primary"
                  size="sm"
                  className="text-xs h-9 px-3.5"
                >
                  <PackagePlus className="w-3.5 h-3.5 mr-1" />
                  Add Product
                </Button>
              </motion.div>
            </div>
          }
        />

        <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* Top Live Sync Pill Banner */}
          <motion.div
            whileHover={{ y: -1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="flex items-center justify-between p-3 px-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-xs"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-xs">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <span>Shopify Storefront Connected</span>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                </p>
                <p className="text-[11px] text-[var(--text-muted)] font-mono">
                  crmteststore-7wh6pdbr.myshopify.com • 17 Live SKUs Synced
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="success" size="sm">
                HMAC SHA-256 Webhooks Active
              </Badge>
              <Badge variant="info" size="sm">
                Next.js 16 App Router
              </Badge>
            </div>
          </motion.div>

          {/* 1. Asymmetric Metrics Bento Grid */}
          <section className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Calibrated Operational KPIs
              </h2>
              <div className="flex items-center gap-2">
                <div className="bg-[var(--bg-surface-subtle)] p-0.5 rounded-lg border border-[var(--border-subtle)] flex items-center text-xs relative">
                  <button
                    type="button"
                    onClick={() => setDatasetMode('calibrated')}
                    className={`relative isolate z-10 px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                      datasetMode === 'calibrated'
                        ? 'text-[var(--primary)] font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {datasetMode === 'calibrated' && (
                      <motion.div
                        layoutId="active-dataset-mode"
                        className="absolute inset-0 bg-[var(--bg-surface)] rounded-md shadow-xs -z-10"
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      />
                    )}
                    Live Operations
                  </button>
                  <button
                    type="button"
                    onClick={() => setDatasetMode('zero')}
                    className={`relative isolate z-10 px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                      datasetMode === 'zero'
                        ? 'text-[var(--primary)] font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {datasetMode === 'zero' && (
                      <motion.div
                        layoutId="active-dataset-mode"
                        className="absolute inset-0 bg-[var(--bg-surface)] rounded-md shadow-xs -z-10"
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      />
                    )}
                    New Brand (₹0)
                  </button>
                </div>
                {datasetMode === 'calibrated' && (
                  <motion.span
                    whileHover={{ scale: 1.05 }}
                    className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[var(--primary-tint)] text-[var(--primary)] border border-[var(--status-success-border)] hidden sm:inline-flex items-center gap-1 cursor-default select-none"
                  >
                    <TrendingUp className="w-3.5 h-3.5 text-[var(--primary)]" /> +18.4% WoW
                  </motion.span>
                )}
              </div>
            </div>
            <MetricsBentoGrid metrics={metrics} />
          </section>

          {/* 2. Growth Intelligence Hub */}
          <section className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Unified Commerce Intelligence Hub
              </h2>
              <span className="text-xs text-[var(--text-muted)]">
                Automated Run-Rate & Deduction Audits
              </span>
            </div>
            <GrowthIntelligenceHub metrics={metrics} />
          </section>

          {/* 3. Live Order Stream & Channel Velocity */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
            <Card className="lg:col-span-2 p-5 bg-[var(--bg-surface)] border-[var(--border-subtle)] rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Recent Verified Transactions
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Real-time payment state and fulfillment sync
                  </p>
                </div>
                <Button variant="ghost" size="sm" className="text-xs text-[var(--primary)]">
                  View All Orders <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[11px] font-semibold text-[var(--text-muted)]">
                      <th className="pb-2.5">Order ID</th>
                      <th className="pb-2.5">Customer</th>
                      <th className="pb-2.5">Method</th>
                      <th className="pb-2.5">Amount</th>
                      <th className="pb-2.5">State</th>
                      <th className="pb-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {[
                      { id: '#1042', name: 'Aarav Sharma', method: 'PREPAID', amt: '₹3,499', state: 'Delivered', status: 'PAID' },
                      { id: '#1041', name: 'Priya Patel', method: 'COD', amt: '₹1,890', state: 'In Transit', status: 'CONFIRMED' },
                      { id: '#1040', name: 'Rohan Verma', method: 'PREPAID', amt: '₹4,250', state: 'Delivered', status: 'PAID' },
                      { id: '#1039', name: 'Neha Gupta', method: 'COD', amt: '₹2,100', state: 'Out For Delivery', status: 'DISPATCHED' },
                    ].map((ord) => (
                      <tr key={ord.id} className="py-2.5">
                        <td className="py-2.5 font-mono font-bold text-[var(--primary)]">{ord.id}</td>
                        <td className="py-2.5 font-medium">{ord.name}</td>
                        <td className="py-2.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${ord.method === 'PREPAID' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
                            {ord.method}
                          </span>
                        </td>
                        <td className="py-2.5 font-mono font-semibold">{ord.amt}</td>
                        <td className="py-2.5 text-[var(--text-secondary)]">{ord.state}</td>
                        <td className="py-2.5">
                          <Badge variant="success" size="sm">{ord.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Quick Action Matrix */}
            <Card className="p-5 bg-[var(--bg-surface)] border-[var(--border-subtle)] rounded-2xl space-y-4">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                Autonomous Recommendations
              </h3>

              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400">
                    <Zap className="w-3.5 h-3.5 shrink-0" />
                    <span>Restock Alert: 4 Days Left</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    Heavyweight Oversized Hoodie stock will deplete by Oct 15 at current 3.1/day velocity.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400">
                    <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                    <span>Meta Ad Efficiency (ROAS 6.28x)</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    Blended ROAS is well above break-even (1.51x). Budget can safely be scaled by +15%.
                  </p>
                </div>
              </div>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
}
