'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { fetchDashboardMetrics } from '@/lib/services/commerce-service';
import { DashboardMetrics } from '@/types/commerce';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Bot,
  Sparkles,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export default function AiCofounderPage({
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

  const criticalSkus = metrics?.skuVelocity?.filter((s) => s.stockoutRisk === 'CRITICAL') || [];
  const rtoBleed = metrics?.rtoBleedRate || 0;
  const isRoasHealthy = (metrics?.blendedRoas || 0) >= (metrics?.breakEvenRoas || 0);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="AI Co-Founder & Executive Growth Advisor"
        subtitle="Heuristic intelligence scanning your commerce data to diagnose profit bleeds and recommend high-impact actions"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-5xl w-full mx-auto">
        <div className="flex items-center gap-3 p-4 rounded-xl border border-[var(--primary)]/30 bg-[var(--primary-tint)]/20">
          <div className="w-10 h-10 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center shrink-0">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-[var(--text-primary)]">
              NexoraPad Autonomous Growth Copilot
            </h2>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Continuously auditing store transactions, inventory velocity, and advertising efficiency.
            </p>
          </div>
        </div>

        {/* Action Recommendations Feed */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
            Prioritized Operational Recommendations
          </h3>

          {/* Recommendation 1: Stockouts */}
          {criticalSkus.length > 0 ? (
            <Card className="p-5 rounded-[var(--radius-card-outer)] border border-rose-500/30 bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Badge variant="error">High Urgency · Stockout Alert</Badge>
                  <span className="text-xs font-bold text-[var(--text-primary)]">
                    {criticalSkus.length} Hero SKUs depleting in &lt; 7 days
                  </span>
                </div>
                <Link href="/dashboard/purchase-orders">
                  <Button variant="primary" size="sm" className="text-xs">
                    Draft Restock PO
                  </Button>
                </Link>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Top selling products ({criticalSkus.map((s) => s.sku).join(', ')}) will stock out
                within days at current sales velocity. We recommend drafting a purchase order
                requiring ~₹
                {criticalSkus
                  .reduce((acc, s) => acc + s.capitalRequired, 0)
                  .toLocaleString('en-IN')}{' '}
                working capital immediately to avoid revenue loss.
              </p>
            </Card>
          ) : (
            <Card className="p-5 rounded-[var(--radius-card-outer)] border border-emerald-500/30 bg-[var(--bg-surface)] shadow-[var(--shadow-card)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">
                    Inventory Stockout Buffer Healthy
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    All catalog SKUs have &gt; 14 days of inventory remaining at current run-rate.
                  </p>
                </div>
              </div>
              <Badge variant="success">Optimal</Badge>
            </Card>
          )}

          {/* Recommendation 2: RTO Bleed */}
          {rtoBleed > 15 && (
            <Card className="p-5 rounded-[var(--radius-card-outer)] border border-amber-500/30 bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Badge variant="warning">Medium Urgency · Courier Bleed</Badge>
                  <span className="text-xs font-bold text-[var(--text-primary)]">
                    RTO Bleed Rate at {rtoBleed}%
                  </span>
                </div>
                <Link href="/dashboard/ops-autopilot">
                  <Button variant="secondary" size="sm" className="text-xs">
                    Enable COD Fraud Guard
                  </Button>
                </Link>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Return rates exceed the 15% healthy benchmark, bleeding ~₹
                {(metrics?.rtoRevenueBleed || 0).toLocaleString('en-IN')} in trapped cash and dead
                shipping freight. Enable WhatsApp OTP verification on COD orders &gt; ₹3,000 to cut
                RTO by ~40%.
              </p>
            </Card>
          )}

          {/* Recommendation 3: Ad Efficiency */}
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-blue-500/30 bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <Badge variant="info">Growth · Ad Scale Opportunity</Badge>
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  Blended ROAS: {metrics?.blendedRoas.toFixed(2)}x vs {metrics?.breakEvenRoas.toFixed(2)}x Target
                </span>
              </div>
              <Link href="/dashboard/what-if-simulator">
                <Button variant="secondary" size="sm" className="text-xs">
                  Simulate Ad Scale
                </Button>
              </Link>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {isRoasHealthy
                ? 'Your marketing campaigns are comfortably outperforming break-even ROAS targets. Consider scaling ad budgets by 20% on top converting Meta ad sets.'
                : 'Blended ROAS is currently near or below break-even contribution margin. Reallocate ad spend from underperforming channels into high-margin hero SKUs.'}
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
