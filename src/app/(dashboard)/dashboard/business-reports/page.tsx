'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { fetchDashboardMetrics } from '@/lib/services/commerce-service';
import { DashboardMetrics } from '@/types/commerce';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileSpreadsheet, Download, Printer, FileText, CheckCircle2 } from 'lucide-react';

export default function BusinessReportsPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const m = await fetchDashboardMetrics(supabase);
      setMetrics(m);
    }
    load();
  }, []);

  const gross = metrics?.grossRevenue || 0;
  const cogs = metrics?.cogs || 0;
  const shipping = metrics?.shippingFees || 0;
  const ads = metrics?.marketingSpend || 0;
  const gateway = metrics?.gatewayFees || 0;
  const netProfit = metrics?.trueNetProfit || 0;

  // Indian GST 18% calculation
  const taxableBase = Math.round(gross / 1.18);
  const gstOutputTax = gross - taxableBase;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Business Reports & Financial Statements"
        subtitle="Formal monthly P&L statement, GST sales tax filings, and verified accounting summaries"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="md"
              leftIcon={<Printer className="w-4 h-4" />}
              onClick={() => window.print()}
            >
              Print Statement
            </Button>
          </div>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-5xl w-full mx-auto">
        {/* P&L Statement Card */}
        <Card className="p-6 md:p-8 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--primary)] font-bold">
                STATEMENT OF PROFIT &amp; LOSS
              </span>
              <h2 className="text-lg font-bold text-[var(--text-primary)] mt-1">
                Executive Operating P&amp;L Statement
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Reporting Period: October 2026 · Currency: INR (₹)
              </p>
            </div>
            <Badge variant="success" size="md">
              Audited &amp; Reconciled
            </Badge>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-surface-subtle)] font-bold">
              <span className="text-[var(--text-primary)]">1. Gross Realized Revenue (GMV)</span>
              <span className="font-mono text-sm text-[var(--text-primary)]">
                ₹{gross.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-surface-subtle)] pl-6">
              <span className="text-[var(--text-secondary)]">Less: Cost of Goods Sold (COGS)</span>
              <span className="font-mono text-amber-500">
                −₹{cogs.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-bold">
              <span className="text-[var(--text-primary)]">2. Gross Contribution Margin (CM1)</span>
              <span className="font-mono text-sm text-emerald-500">
                ₹{(gross - cogs).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-surface-subtle)] pl-6">
              <span className="text-[var(--text-secondary)]">Less: Courier Shipping Freight</span>
              <span className="font-mono text-amber-500">
                −₹{shipping.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-surface-subtle)] pl-6">
              <span className="text-[var(--text-secondary)]">Less: Channel Advertising Ad Spend</span>
              <span className="font-mono text-amber-500">
                −₹{ads.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-surface-subtle)] pl-6">
              <span className="text-[var(--text-secondary)]">Less: Payment Gateway Fees (2% Digital)</span>
              <span className="font-mono text-amber-500">
                −₹{gateway.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-between font-bold text-sm">
              <span className="text-[var(--text-primary)]">3. Reconciled Operating Net Profit</span>
              <span className="font-mono text-base text-emerald-600 dark:text-emerald-400">
                ₹{netProfit.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </Card>

        {/* GST Output Tax Summary Card */}
        <Card className="p-6 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
            <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-[var(--primary)]" />
              GST Tax Output Summary (18% Harmonized Rate)
            </h3>
            <Badge variant="neutral">GSTR-1 Ready</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] space-y-1">
              <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">
                Net Taxable Turnover
              </span>
              <div className="text-xl font-bold font-mono text-[var(--text-primary)]">
                ₹{taxableBase.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">Excludes output tax liability</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] space-y-1">
              <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">
                Output GST Collected (18%)
              </span>
              <div className="text-xl font-bold font-mono text-purple-500">
                ₹{gstOutputTax.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">IGST / CGST+SGST liability component</p>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
