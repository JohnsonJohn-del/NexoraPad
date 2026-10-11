'use client';

import React from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Gift, Share2, Users, Trophy, TrendingUp } from 'lucide-react';

export default function ReferralsPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const advocates = [
    { name: 'Kavita Menon', code: 'REF-KAVITA-9', referralsCount: 14, revenueGenerated: 21900 },
    { name: 'Rohan Mehra', code: 'REF-ROHAN-4', referralsCount: 9, revenueGenerated: 14200 },
    { name: 'Simran Gill', code: 'REF-SIMRAN-2', referralsCount: 6, revenueGenerated: 9800 },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Customer Referrals & Loyalty Engine"
        subtitle="Referral viral coefficients, advocate reward balances, and word-of-mouth GMV attribution"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Referral Attributed GMV
            </span>
            <div className="text-3xl font-bold font-mono text-emerald-500">
              ₹45,900
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Zero paid ad spend organic customer acquisition
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Viral Coefficient (K-Factor)
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--primary)]">
              1.24
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              &gt; 1.0 indicates viral organic growth
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Active Brand Advocates
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--text-primary)]">
              29
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Customers who have referred at least 1 friend
            </p>
          </Card>
        </div>

        {/* Advocate Leaderboard */}
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Top Advocate Leaderboard
              </h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left" aria-label="Top advocate leaderboard table">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
                  <th scope="col" className="p-3.5">Advocate</th>
                  <th scope="col" className="p-3.5">Referral Code</th>
                  <th scope="col" className="p-3.5 text-right">Friends Converted</th>
                  <th scope="col" className="p-3.5 text-right">GMV Generated</th>
                </tr>
              </thead>
              <tbody className="divide-y border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {advocates.map((a, idx) => (
                  <tr key={idx} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                    <td className="p-3.5 font-bold text-[var(--text-primary)]">{a.name}</td>
                    <td className="p-3.5 font-mono text-purple-500">{a.code}</td>
                    <td className="p-3.5 font-mono text-right">{a.referralsCount}</td>
                    <td className="p-3.5 font-mono font-bold text-right text-emerald-500">
                      ₹{a.revenueGenerated.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </main>
    </div>
  );
}
