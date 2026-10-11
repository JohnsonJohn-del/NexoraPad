'use client';

import React from 'react';
import { MODULE_REQUIREMENTS_REGISTRY } from '@/lib/registry/requirements-registry';
import { MissingRequirementsBanner } from '@/components/dashboard/missing-requirements-banner';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Globe, Compass, BarChart2, ShieldAlert } from 'lucide-react';

export default function MarketIntelligencePage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const req = MODULE_REQUIREMENTS_REGISTRY['market-intelligence'];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Market Intelligence & D2C Benchmarks"
        subtitle="Competitor pricing intelligence, industry category average RTO rates, and marketing CPM trend indices"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        <MissingRequirementsBanner requirement={req} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-2">
            <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">
              Indian Apparel Category RTO
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              26.4% Industry Avg
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Benchmark based on aggregated courier carrier telemetry across D2C fashion
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-2">
            <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">
              D2C Meta Ads Blended ROAS
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              2.40x Industry Avg
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Target benchmark for profitable direct-to-consumer acquisition
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-2">
            <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">
              Prepaid Conversion Ratio
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              42% Industry Avg
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Share of orders paid via UPI/Card vs Cash on Delivery
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
