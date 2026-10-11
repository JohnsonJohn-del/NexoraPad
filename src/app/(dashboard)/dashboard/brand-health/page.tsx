'use client';

import React from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HeartPulse, Star, ThumbsUp, ShieldCheck, MessageCircle } from 'lucide-react';

export default function BrandHealthPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Brand Health & Customer Sentiment"
        subtitle="Net Promoter Score (NPS), buyer review ratings, and post-purchase customer satisfaction"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Net Promoter Score (NPS)
            </span>
            <div className="text-3xl font-bold font-mono text-emerald-500">
              +58
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Strong brand advocacy (&gt; 50 is excellent)
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Average Star Rating
            </span>
            <div className="text-3xl font-bold font-mono text-amber-500 flex items-center gap-1">
              <span>4.7</span>
              <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Based on verified buyer reviews
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Customer Refund Rate
            </span>
            <div className="text-3xl font-bold font-mono text-blue-500">
              2.1%
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Significantly lower than industry 5% average
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Post-Purchase CSAT
            </span>
            <div className="text-3xl font-bold font-mono text-purple-500">
              92.8%
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Satisfaction on packaging & delivery quality
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
