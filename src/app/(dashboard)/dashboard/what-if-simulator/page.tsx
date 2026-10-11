'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { fetchDashboardMetrics } from '@/lib/services/commerce-service';
import { DashboardMetrics } from '@/types/commerce';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sliders, Sparkles, TrendingUp, IndianRupee, ArrowRight, RotateCcw } from 'lucide-react';

export default function WhatIfSimulatorPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);

  // Simulation Sliders
  const [rtoCutPercent, setRtoCutPercent] = useState(5); // cut RTO by 5%
  const [aovBoostPercent, setAovBoostPercent] = useState(10); // boost AOV by 10%
  const [adSpendScale, setAdSpendScale] = useState(1.2); // scale ad spend 1.2x
  const [blendedRoasTarget, setBlendedRoasTarget] = useState(3.5);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const m = await fetchDashboardMetrics(supabase);
      setMetrics(m);
    }
    load();
  }, []);

  const baseGross = metrics?.grossRevenue || 100000;
  const baseCogs = metrics?.cogs || 40000;
  const baseShipping = metrics?.shippingFees || 10000;
  const baseAds = metrics?.marketingSpend || 25000;
  const baseNet = metrics?.trueNetProfit || 23000;

  // Simulator math
  const simGross = baseGross * (1 + aovBoostPercent / 100);
  const simCogs = baseCogs * (1 + aovBoostPercent / 200); // slight volume efficiency
  const simShipping = baseShipping * (1 - rtoCutPercent / 100);
  const simAds = baseAds * adSpendScale;
  const simGateway = simGross * 0.02;

  const simNet = simGross - simCogs - simShipping - simAds - simGateway;
  const monthlyDelta = simNet - baseNet;
  const annualizedDelta = monthlyDelta * 12;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="What-If Growth & Profitability Simulator"
        subtitle="Model business levers: reduce RTO courier bleed, expand AOV, and simulate scaling ad spend profitably"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-5xl w-full mx-auto">
        {/* Upside Highlight Card */}
        <Card className="p-6 rounded-[var(--radius-card-outer)] border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-[var(--bg-surface)] to-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
                Projected Profitability Upside
              </span>
              <h2 className="text-2xl font-bold font-mono text-[var(--text-primary)] mt-1">
                +₹{Math.max(0, Math.round(annualizedDelta)).toLocaleString('en-IN')} / year
              </h2>
            </div>
            <Badge variant="success" size="md">
              +₹{Math.max(0, Math.round(monthlyDelta)).toLocaleString('en-IN')} Monthly Delta
            </Badge>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Based on a {rtoCutPercent}% reduction in courier RTO bleed, {aovBoostPercent}% AOV expansion, and scaling ad spend {adSpendScale}x.
          </p>
        </Card>

        {/* Sliders vs Results Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Levers Card */}
          <Card className="p-5 md:p-6 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-5">
            <h3 className="text-sm font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[var(--primary)]" />
              Adjust Operational Levers
            </h3>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)] mb-1">
                  <span>Reduce RTO Bleed Rate</span>
                  <span className="font-mono text-emerald-500">−{rtoCutPercent}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="15"
                  step="1"
                  value={rtoCutPercent}
                  onChange={(e) => setRtoCutPercent(Number(e.target.value))}
                  className="w-full accent-[var(--primary)] cursor-pointer"
                />
                <span className="text-[10px] text-[var(--text-muted)] block mt-0.5">
                  via WhatsApp COD confirmation & NDR recovery
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)] mb-1">
                  <span>Increase Average Order Value (AOV)</span>
                  <span className="font-mono text-blue-500">+{aovBoostPercent}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="30"
                  step="5"
                  value={aovBoostPercent}
                  onChange={(e) => setAovBoostPercent(Number(e.target.value))}
                  className="w-full accent-[var(--primary)] cursor-pointer"
                />
                <span className="text-[10px] text-[var(--text-muted)] block mt-0.5">
                  via post-purchase upsells and product bundling
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)] mb-1">
                  <span>Ad Spend Scaling Multiplier</span>
                  <span className="font-mono text-purple-500">{adSpendScale}x</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="3"
                  step="0.1"
                  value={adSpendScale}
                  onChange={(e) => setAdSpendScale(Number(e.target.value))}
                  className="w-full accent-[var(--primary)] cursor-pointer"
                />
                <span className="text-[10px] text-[var(--text-muted)] block mt-0.5">
                  testing paid customer acquisition scale
                </span>
              </div>
            </div>
          </Card>

          {/* Simulated P&L Waterfall */}
          <Card className="p-5 md:p-6 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4">
            <h3 className="text-sm font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2">
              Simulated Financial Output
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--bg-surface-subtle)]">
                <span className="text-[var(--text-secondary)]">Simulated Gross Sales</span>
                <span className="font-mono font-bold text-[var(--text-primary)]">
                  ₹{Math.round(simGross).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--bg-surface-subtle)]">
                <span className="text-[var(--text-secondary)]">Simulated COGS</span>
                <span className="font-mono text-amber-500">
                  −₹{Math.round(simCogs).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--bg-surface-subtle)]">
                <span className="text-[var(--text-secondary)]">Simulated Courier Shipping</span>
                <span className="font-mono text-amber-500">
                  −₹{Math.round(simShipping).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--bg-surface-subtle)]">
                <span className="text-[var(--text-secondary)]">Simulated Marketing Spend</span>
                <span className="font-mono text-purple-500">
                  −₹{Math.round(simAds).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 flex items-center justify-between font-bold text-sm">
                <span className="text-[var(--text-primary)]">Simulated Net Profit</span>
                <span className="font-mono text-emerald-500">
                  ₹{Math.round(simNet).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
