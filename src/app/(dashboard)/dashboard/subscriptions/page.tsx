'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Check, Zap, Sparkles, Shield, ArrowRight } from 'lucide-react';

export default function SubscriptionsDashboardPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [currentPlan, setCurrentPlan] = useState('Growth');

  const plans = [
    {
      name: 'Starter',
      price: '₹1,999',
      period: '/month',
      description: 'Essential unified intelligence for emerging single-store D2C brands',
      features: [
        'Shopify 1-Store Sync',
        'Up to 100 SKUs',
        'True Net Profit Waterfall',
        'Blended ROAS Calculation',
        '1 User Seat',
      ],
      current: currentPlan === 'Starter',
    },
    {
      name: 'Growth',
      price: '₹4,999',
      period: '/month',
      description: 'Full commerce OS with predictive stockout alerts and RTO bleed reduction',
      features: [
        'Unlimited Shopify Storefronts',
        'Unlimited SKUs & Orders',
        'Predictive Stockout Velocity Engine',
        'Full ETL & Excel Workspace',
        'Up to 5 Team Seats',
        'Automated Hourly Webhook Sync',
      ],
      popular: true,
      current: currentPlan === 'Growth',
    },
    {
      name: 'Scale Enterprise',
      price: '₹12,999',
      period: '/month',
      description: 'Multi-brand multi-warehouse intelligence with dedicated SLA & API access',
      features: [
        'All Growth Features',
        'Multi-Warehouse WMS Routing',
        'Custom Webhook Endpoints',
        'Dedicated Technical Account Manager',
        'Unlimited Team Seats',
        '99.9% Uptime SLA',
      ],
      current: currentPlan === 'Scale Enterprise',
    },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Subscriptions & SaaS Billing"
        subtitle="Manage your NexoraPad subscription tier, usage quotas, and billing invoices"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        {/* Usage Quota Strip */}
        <Card className="p-6 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-[var(--text-primary)]">Current Active Tier:</h2>
                <Badge variant="info" size="md">
                  {currentPlan} Plan (BETA Full Access)
                </Badge>
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Next billing date: November 11, 2026 · Renews via Razorpay Recurring
              </p>
            </div>

            <Link href="/subscription">
              <Button variant="secondary" size="sm">
                Change Billing Cycle
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] space-y-1.5">
              <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">
                Catalog SKUs Synced
              </span>
              <div className="text-lg font-bold font-mono text-[var(--text-primary)]">
                17 / Unlimited
              </div>
              <div className="w-full bg-[var(--border-subtle)] h-1.5 rounded-full overflow-hidden">
                <div className="bg-[var(--primary)] h-full w-[17%]" />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] space-y-1.5">
              <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">
                Monthly Orders Processed
              </span>
              <div className="text-lg font-bold font-mono text-[var(--text-primary)]">
                4 / Unlimited
              </div>
              <div className="w-full bg-[var(--border-subtle)] h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full w-[4%]" />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] space-y-1.5">
              <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">
                Team Member Seats
              </span>
              <div className="text-lg font-bold font-mono text-[var(--text-primary)]">
                1 / 5 Seats
              </div>
              <div className="w-full bg-[var(--border-subtle)] h-1.5 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full w-[20%]" />
              </div>
            </div>
          </div>
        </Card>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((p) => (
            <Card
              key={p.name}
              className={`p-6 rounded-[var(--radius-card-outer)] border flex flex-col justify-between space-y-4 ${
                p.current
                  ? 'border-[var(--primary)] bg-[var(--primary-tint)]/20 shadow-md ring-1 ring-[var(--primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[var(--text-primary)]">{p.name}</h3>
                  {p.current ? (
                    <Badge variant="success">Current Plan</Badge>
                  ) : p.popular ? (
                    <Badge variant="info">Most Popular</Badge>
                  ) : null}
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold font-mono text-[var(--text-primary)]">
                    {p.price}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">{p.period}</span>
                </div>

                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {p.description}
                </p>

                <ul className="space-y-2 text-xs text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subtle)]">
                  {p.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                variant={p.current ? 'secondary' : 'primary'}
                size="md"
                disabled={p.current}
                className="w-full mt-4"
                onClick={() => setCurrentPlan(p.name)}
              >
                {p.current ? 'Currently Subscribed' : `Switch to ${p.name}`}
              </Button>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
