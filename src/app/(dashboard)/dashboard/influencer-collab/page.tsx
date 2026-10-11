'use client';

import React, { useState } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Users, Tag, TrendingUp, Plus, DollarSign } from 'lucide-react';

interface CreatorCampaign {
  id: string;
  creatorName: string;
  handle: string;
  couponCode: string;
  attributedSales: number;
  ordersCount: number;
  feePaid: number;
  roas: number;
  status: 'ACTIVE' | 'COMPLETED' | 'SEEDING_DISPATCHED';
}

export default function InfluencerCollabPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [creators] = useState<CreatorCampaign[]>([
    {
      id: 'cr_1',
      creatorName: 'Rhea Sharma',
      handle: '@rhea_fits',
      couponCode: 'RHEA20',
      attributedSales: 48500,
      ordersCount: 32,
      feePaid: 12000,
      roas: 4.04,
      status: 'ACTIVE',
    },
    {
      id: 'cr_2',
      creatorName: 'Aman Varma',
      handle: '@aman_streetwear',
      couponCode: 'AMAN15',
      attributedSales: 31200,
      ordersCount: 21,
      feePaid: 10000,
      roas: 3.12,
      status: 'ACTIVE',
    },
    {
      id: 'cr_3',
      creatorName: 'Pooja Hegde',
      handle: '@poojastyles',
      couponCode: 'POOJA10',
      attributedSales: 8900,
      ordersCount: 6,
      feePaid: 5000,
      roas: 1.78,
      status: 'SEEDING_DISPATCHED',
    },
  ]);

  const totalSales = creators.reduce((sum, c) => sum + c.attributedSales, 0);
  const totalFees = creators.reduce((sum, c) => sum + c.feePaid, 0);
  const blendedCreatorRoas = totalFees > 0 ? (totalSales / totalFees).toFixed(2) : '0.00';

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Influencer Collaborations & Creator ROI"
        subtitle="Creator rosters, discount coupon code tracking, sample gifting, and creator-attributed ROAS"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Button variant="primary" size="md" leftIcon={<Plus className="w-4 h-4" />}>
            Add Creator Campaign
          </Button>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Creator Attributed GMV
            </span>
            <div className="text-3xl font-bold font-mono text-emerald-500">
              ₹{totalSales.toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Sales verified via coupon code tracking
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Total Creator Fees Paid
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--text-primary)]">
              ₹{totalFees.toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Cash payouts & barter sample costs
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Blended Creator ROAS
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--primary)]">
              {blendedCreatorRoas}x
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Sales returned per rupee spent on creators
            </p>
          </Card>
        </div>

        {/* Creator Roster Table */}
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-500" />
              <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Creator Campaign Roster
              </h2>
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">
              {creators.length} active partnerships
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left" aria-label="Creator campaign roster table">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
                  <th scope="col" className="p-3.5">Creator</th>
                  <th scope="col" className="p-3.5">Handle</th>
                  <th scope="col" className="p-3.5">Coupon Code</th>
                  <th scope="col" className="p-3.5 text-right">Orders</th>
                  <th scope="col" className="p-3.5 text-right">Attributed GMV</th>
                  <th scope="col" className="p-3.5 text-right">ROAS</th>
                  <th scope="col" className="p-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {creators.map((c) => (
                  <tr key={c.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                    <td className="p-3.5 font-bold text-[var(--text-primary)]">{c.creatorName}</td>
                    <td className="p-3.5 font-mono text-blue-500">{c.handle}</td>
                    <td className="p-3.5">
                      <Badge variant="neutral" size="sm">
                        <Tag className="w-3 h-3 mr-1 inline" />
                        {c.couponCode}
                      </Badge>
                    </td>
                    <td className="p-3.5 font-mono text-right">{c.ordersCount}</td>
                    <td className="p-3.5 font-mono font-bold text-right text-emerald-500">
                      ₹{c.attributedSales.toLocaleString('en-IN')}
                    </td>
                    <td className="p-3.5 font-mono font-bold text-right text-[var(--primary)]">
                      {c.roas.toFixed(2)}x
                    </td>
                    <td className="p-3.5 text-right">
                      <Badge
                        variant={c.status === 'ACTIVE' ? 'success' : 'warning'}
                        size="sm"
                      >
                        {c.status.replace(/_/g, ' ')}
                      </Badge>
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
