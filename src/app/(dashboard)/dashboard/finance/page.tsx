'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { fetchDashboardMetrics, fetchOrders } from '@/lib/services/commerce-service';
import { DashboardMetrics, Order } from '@/types/commerce';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  CircleDollarSign,
  TrendingUp,
  Receipt,
  CreditCard,
  Building,
  RefreshCw,
  ArrowDownRight,
  ArrowUpRight,
} from 'lucide-react';

export default function FinancePage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);

  const loadData = useCallback(async () => {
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
      console.error('Failed to load finance ledger:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const prepaidOrders = orders.filter((o) => o.payment_method !== 'COD');
  const codOrders = orders.filter((o) => o.payment_method === 'COD');

  const prepaidGmv = prepaidOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const codGmv = codOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Finance & Cash Flow Ledger"
        subtitle="True net profit reconciliation, payment gateway deductions, and courier remittance aging"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Button
            variant="primary"
            size="md"
            leftIcon={<RefreshCw className="w-4 h-4" />}
            onClick={loadData}
          >
            Reconcile Ledger
          </Button>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        {/* Core Financial Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Gross Realized Revenue
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              ₹{(metrics?.grossRevenue || 0).toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Excludes cancelled transactions
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Gateway Fees (2% Digital)
            </span>
            <div className="text-2xl font-bold font-mono text-amber-500">
              ₹{(metrics?.gatewayFees || 0).toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Razorpay / Stripe transaction costs
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Bankable True Net Profit
            </span>
            <div
              className={`text-2xl font-bold font-mono ${
                (metrics?.trueNetProfit || 0) >= 0 ? 'text-emerald-500' : 'text-rose-500'
              }`}
            >
              ₹{(metrics?.trueNetProfit || 0).toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Margin: {metrics?.netMarginPercentage.toFixed(1)}% of sales
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Pending COD Remittances
            </span>
            <div className="text-2xl font-bold font-mono text-blue-500">
              ₹{codGmv.toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Cash in courier remittance pipeline
            </p>
          </Card>
        </div>

        {/* Cash Flow Channel Reconciliation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4">
            <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-500" />
              Prepaid & Digital Settlement Pipeline (T+2)
            </h2>

            <div className="p-4 rounded-xl bg-[var(--bg-surface-subtle)] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Total Digital GMV</span>
                <span className="font-mono font-bold text-[var(--text-primary)]">
                  ₹{prepaidGmv.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Gateway Fees Deducted</span>
                <span className="font-mono text-amber-500">
                  −₹{(metrics?.gatewayFees || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-bold">
                <span className="text-[var(--text-primary)]">Net Settled to Bank</span>
                <span className="font-mono text-emerald-500">
                  ₹{(prepaidGmv - (metrics?.gatewayFees || 0)).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4">
            <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
              <Receipt className="w-4 h-4 text-amber-500" />
              Cash On Delivery (COD) Remittance Cycle (T+7)
            </h2>

            <div className="p-4 rounded-xl bg-[var(--bg-surface-subtle)] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Total COD Invoiced GMV</span>
                <span className="font-mono font-bold text-[var(--text-primary)]">
                  ₹{codGmv.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">RTO Trapped Revenue</span>
                <span className="font-mono text-rose-500">
                  −₹{(metrics?.rtoRevenueBleed || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-bold">
                <span className="text-[var(--text-primary)]">Expected Courier Remittance</span>
                <span className="font-mono text-blue-500">
                  ₹{Math.max(0, codGmv - (metrics?.rtoRevenueBleed || 0)).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
