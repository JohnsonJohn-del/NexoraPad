'use client';

import React, { useState } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Calculator, DollarSign, Percent, ArrowRight, Info, Target } from 'lucide-react';

export default function PricingCalculatorPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [sellingPrice, setSellingPrice] = useState('1499');
  const [cogs, setCogs] = useState('450');
  const [shippingFee, setShippingFee] = useState('95');
  const [targetMarginPct, setTargetMarginPct] = useState('25');

  const sp = parseFloat(sellingPrice) || 0;
  const cost = parseFloat(cogs) || 0;
  const shipping = parseFloat(shippingFee) || 0;
  const targetMargin = parseFloat(targetMarginPct) || 0;

  // Formulas
  const gatewayFee = sp * 0.02; // 2% digital payment fee
  const grossProfit = sp - cost;
  const grossMarginPct = sp > 0 ? (grossProfit / sp) * 100 : 0;
  const breakEvenRoas = grossProfit > 0 ? sp / grossProfit : 0;

  const targetProfitAmount = (sp * targetMargin) / 100;
  const maxAllowableCac = sp - cost - shipping - gatewayFee - targetProfitAmount;
  const targetRoas = maxAllowableCac > 0 ? sp / maxAllowableCac : 0;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Pricing & Unit Economics Calculator"
        subtitle="Model contribution margins, landed product costs, break-even ROAS, and maximum allowable customer acquisition cost"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-5xl w-full mx-auto">
        {/* Math & Logic Formula Card */}
        <Card className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-xs space-y-2">
          <div className="flex items-center gap-2 font-mono font-bold text-[var(--primary)] uppercase text-[10px]">
            <Calculator className="w-3.5 h-3.5" /> Unit Economics Formula
          </div>
          <p className="font-mono text-[var(--text-primary)] text-sm">
            Max CAC = Selling Price − COGS − Shipping − (0.02 × Selling Price) − Target Net Profit
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-[var(--text-muted)] pt-1">
            <span>• COGS: Manufacturing / Landed Unit Cost</span>
            <span>• 2% Gateway: Razorpay/Stripe processing</span>
            <span>• Target Profit: Required take-home margin</span>
            <span>• Break-Even ROAS = Price ÷ Gross Profit</span>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Input Controls */}
          <Card className="p-5 md:p-6 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2">
              Product Unit Variables
            </h2>

            <div className="space-y-4">
              <Input
                label="Target Selling Price (₹)"
                type="number"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                placeholder="1499"
              />

              <Input
                label="Unit Cost of Goods Sold / COGS (₹)"
                type="number"
                value={cogs}
                onChange={(e) => setCogs(e.target.value)}
                placeholder="450"
              />

              <Input
                label="Average Forward Shipping Fee (₹)"
                type="number"
                value={shippingFee}
                onChange={(e) => setShippingFee(e.target.value)}
                placeholder="95"
              />

              <Input
                label="Desired Net Profit Margin (%)"
                type="number"
                value={targetMarginPct}
                onChange={(e) => setTargetMarginPct(e.target.value)}
                placeholder="25"
              />
            </div>
          </Card>

          {/* Computed Economics */}
          <Card className="p-5 md:p-6 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2">
                Derived Marketing Targets & Margins
              </h2>

              <div className="space-y-3.5 mt-4">
                <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-surface-subtle)]">
                  <span className="text-xs text-[var(--text-secondary)]">Gross Margin %</span>
                  <span className="text-sm font-mono font-bold text-emerald-500">
                    {grossMarginPct.toFixed(1)}%
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-surface-subtle)]">
                  <span className="text-xs text-[var(--text-secondary)]">2% Gateway Processing Fee</span>
                  <span className="text-sm font-mono font-bold text-amber-500">
                    ₹{gatewayFee.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-surface-subtle)]">
                  <span className="text-xs text-[var(--text-secondary)]">Break-Even ROAS Target</span>
                  <span className="text-sm font-mono font-bold text-[var(--text-primary)]">
                    {breakEvenRoas.toFixed(2)}x
                  </span>
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--primary)]/30 bg-[var(--primary-tint)]">
                  <div>
                    <span className="text-xs font-bold text-[var(--text-primary)] block">
                      Max Allowable Ad CAC
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      Ceiling spend per purchase to hit {targetMargin}% net profit
                    </span>
                  </div>
                  <span className="text-lg font-mono font-bold text-[var(--primary)]">
                    ₹{Math.max(0, maxAllowableCac).toFixed(0)}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-surface-subtle)]">
                  <span className="text-xs text-[var(--text-secondary)]">Target Marketing ROAS</span>
                  <span className="text-sm font-mono font-bold text-blue-500">
                    {targetRoas > 0 ? `${targetRoas.toFixed(2)}x` : 'Unviable'}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
