'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { fetchDashboardMetrics, fetchOrders } from '@/lib/services/commerce-service';
import { DashboardMetrics, Order } from '@/types/commerce';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  BarChart2,
  TrendingUp,
  Calendar,
  Layers,
  ArrowUpRight,
  Filter,
  RefreshCw,
} from 'lucide-react';

export default function AnalyticsPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const supabase = createClient();
        const [m, o] = await Promise.all([
          fetchDashboardMetrics(supabase),
          fetchOrders(supabase),
        ]);
        setMetrics(m);
        setOrders(o);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const nowMs = Date.now();
  const rangeDays = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : null;
  const validOrders = orders.filter((o) => {
    if (o.status === 'CANCELLED') return false;
    if (!rangeDays) return true;
    const orderMs = new Date(o.created_at).getTime();
    return Number.isFinite(orderMs) && nowMs - orderMs <= rangeDays * 86400000;
  });
  const grossSales = validOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const netProfit = metrics?.trueNetProfit || 0;
  const blendedRoas = metrics?.blendedRoas || 0;
  const periodLabel = timeRange === 'all' ? 'All Time' : `Trailing ${timeRange.toUpperCase()}`;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Business Intelligence & Analytics Studio"
        subtitle="Interactive revenue trajectories, contribution waterfalls, and cohort repeat analysis"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <div className="flex items-center gap-1.5 bg-[var(--bg-surface)] p-1 rounded-xl border border-[var(--border-subtle)]">
            {(['7d', '30d', '90d', 'all'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setTimeRange(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase transition-colors min-h-[36px] cursor-pointer ${
                  timeRange === r
                    ? 'bg-[var(--primary)] text-white shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Trailing Period GMV
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--text-primary)]">
              ₹{grossSales.toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              {validOrders.length} valid order transactions
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Blended Ad Efficiency (ROAS)
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--primary)]">
              {blendedRoas.toFixed(2)}x
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Cross-channel Meta &amp; Google blended
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Net Realized Profit
            </span>
            <div
              className={`text-3xl font-bold font-mono ${
                netProfit >= 0 ? 'text-emerald-500' : 'text-rose-500'
              }`}
            >
              ₹{netProfit.toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Reconciled profit after all deductions
            </p>
          </Card>
        </div>

        {/* Visual Analytics Chart Panel */}
        <Card className="p-6 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-[var(--primary)]" />
              <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Gross Revenue vs. Net Bankable Profit ({periodLabel})
              </h2>
            </div>
            <Badge variant="neutral">Verified PostgreSQL Records</Badge>
          </div>

          {/* Interactive Responsive SVG Chart */}
          <div className="h-64 w-full flex items-end gap-3 pt-8 pb-4 px-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 rounded-xl relative">
            {/* Grid line indicator */}
            <div className="absolute left-3 top-3 text-[10px] font-mono text-[var(--text-muted)]">
              ₹{(grossSales * 1.1).toFixed(0)} Ceiling
            </div>

            {validOrders.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-xs text-[var(--text-muted)]">
                No orders recorded in selected date range. Ingest transactions via Shopify or ETL to render chart.
              </div>
            ) : (
              validOrders.map((o, idx) => {
                const heightPct = Math.min(100, Math.max(15, (Number(o.total_amount) / (grossSales || 1)) * 100));
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full max-w-[48px] rounded-t-lg bg-[var(--primary)] group-hover:bg-[var(--primary-hover)] transition-all cursor-pointer relative"
                    >
                      {/* Tooltip on hover */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-zinc-900 text-white font-mono text-[10px] pointer-events-none whitespace-nowrap shadow-md z-10">
                        ₹{Number(o.total_amount).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-[var(--text-muted)] truncate max-w-[48px]">
                      {o.order_number}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </main>
    </div>
  );
}
