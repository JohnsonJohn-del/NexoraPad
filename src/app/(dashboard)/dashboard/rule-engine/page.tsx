'use client';

import React, { useState } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Workflow, Plus, Play, Pause, Trash2, SlidersHorizontal, Check } from 'lucide-react';

export default function RuleEnginePage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [rules, setRules] = useState([
    {
      id: 'rule_101',
      name: 'High-Value COD Risk Check',
      trigger: 'Shopify Webhook: orders/create',
      condition: 'total_amount >= 3000 AND payment_method == COD',
      action: 'Flag NDR risk & Tag Order in Supabase',
      active: true,
      executions: 18,
    },
    {
      id: 'rule_102',
      name: 'Critical SKU Stockout Reorder Draft',
      trigger: 'Inventory Run-Rate Calculation',
      condition: 'days_remaining <= 7',
      action: 'Generate Purchase Order Draft',
      active: true,
      executions: 5,
    },
    {
      id: 'rule_103',
      name: 'High Blended ROAS Slack Alert',
      trigger: 'Marketing Ingest: daily_spend',
      condition: 'blended_roas >= 4.0',
      action: 'Dispatch Slack notification to growth team',
      active: false,
      executions: 0,
    },
  ]);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Automation Rule Engine"
        subtitle="Visual trigger-condition-action workflow automation builder for commerce operations"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Button variant="primary" size="md" leftIcon={<Plus className="w-4 h-4" />}>
            Create New Rule
          </Button>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
              Active Automation Rules ({rules.filter((r) => r.active).length} enabled)
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {rules.map((rule) => (
              <Card
                key={rule.id}
                className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        rule.active
                          ? 'bg-purple-500/10 text-purple-500'
                          : 'bg-zinc-500/10 text-zinc-500'
                      }`}
                    >
                      <Workflow className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-[var(--text-primary)]">{rule.name}</h3>
                      <span className="text-[10px] font-mono text-[var(--text-muted)]">
                        {rule.id} · {rule.executions} executions
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant={rule.active ? 'success' : 'neutral'} size="sm">
                      {rule.active ? 'Enabled' : 'Disabled'}
                    </Badge>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setRules(
                          rules.map((r) => (r.id === rule.id ? { ...r, active: !r.active } : r))
                        )
                      }
                    >
                      {rule.active ? 'Disable' : 'Enable'}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-[var(--border-subtle)]">
                  <div className="p-2.5 rounded-xl bg-[var(--bg-surface-subtle)]">
                    <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">
                      Trigger
                    </span>
                    <span className="font-medium text-[var(--text-secondary)] mt-0.5 block">
                      {rule.trigger}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[var(--bg-surface-subtle)]">
                    <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">
                      Condition
                    </span>
                    <span className="font-mono text-amber-500 text-[11px] mt-0.5 block">
                      {rule.condition}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[var(--bg-surface-subtle)]">
                    <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">
                      Action
                    </span>
                    <span className="font-medium text-[var(--text-secondary)] mt-0.5 block">
                      {rule.action}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
