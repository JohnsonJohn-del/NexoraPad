'use client';

import React, { useState } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Zap,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Play,
  Pause,
  Sliders,
  Sparkles,
  Bot,
} from 'lucide-react';

interface AutopilotRule {
  id: string;
  title: string;
  trigger: string;
  condition: string;
  action: string;
  enabled: boolean;
  interventionsCount: number;
}

export default function OpsAutopilotPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [rules, setRules] = useState<AutopilotRule[]>([
    {
      id: 'rule_1',
      title: 'High-Risk COD Fraud Guard',
      trigger: 'Order Created (status: PENDING)',
      condition: 'payment_method == COD && order_amount > ₹3,000',
      action: 'Hold fulfillment & send WhatsApp OTP confirmation',
      enabled: true,
      interventionsCount: 24,
    },
    {
      id: 'rule_2',
      title: 'Repeat RTO Buyer Prevention',
      trigger: 'Order Ingestion',
      condition: 'customer_phone has >= 2 historical RTO records',
      action: 'Require upfront online payment conversion link',
      enabled: true,
      interventionsCount: 11,
    },
    {
      id: 'rule_3',
      title: 'Predictive Stockout Supplier Dispatch',
      trigger: 'Daily Run-Rate Calculation',
      condition: 'Days of Inventory Remaining (DIR) < 7 days',
      action: 'Draft Purchase Order & notify inventory steward',
      enabled: true,
      interventionsCount: 7,
    },
    {
      id: 'rule_4',
      title: 'Fulfillment SLA Breach Escalation',
      trigger: 'Hourly Timer',
      condition: 'order_status == CONFIRMED && unfulfilled_hours > 36h',
      action: 'Auto-escalate priority to warehouse packing queue',
      enabled: false,
      interventionsCount: 0,
    },
  ]);

  const toggleRule = (id: string) => {
    setRules(
      rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const totalInterventions = rules.reduce((acc, r) => acc + r.interventionsCount, 0);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Operations Autopilot"
        subtitle="Autonomous rule-based triggers for fraud prevention, RTO defense, and automated fulfillment routing"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        {/* KPI Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Active Autopilot Rules
            </span>
            <div className="text-3xl font-bold font-mono text-emerald-500">
              {rules.filter((r) => r.enabled).length} / {rules.length}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Autonomous triggers evaluating in real time
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Total Interventions
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--text-primary)]">
              {totalInterventions} actions
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Automated interventions executed this cycle
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Estimated RTO Bleed Averted
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--primary)]">
              ₹{(totalInterventions * 350).toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Dead freight & fake COD orders stopped
            </p>
          </Card>
        </div>

        {/* Rules Table */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            Autonomous Workflows & Guardrails
          </h2>

          <div className="grid grid-cols-1 gap-4">
            {rules.map((rule) => (
              <Card
                key={rule.id}
                className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        rule.enabled
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : 'bg-zinc-500/10 text-zinc-500'
                      }`}
                    >
                      <Bot className="w-4 h-4" />
                    </div>
                    <h3 className="text-xs font-bold text-[var(--text-primary)]">{rule.title}</h3>
                    <Badge variant={rule.enabled ? 'success' : 'neutral'} size="sm">
                      {rule.enabled ? 'Active' : 'Paused'}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-1">
                    <div className="p-2 rounded-lg bg-[var(--bg-surface-subtle)]">
                      <span className="text-[10px] font-mono text-[var(--text-muted)] block">
                        TRIGGER
                      </span>
                      <span className="font-medium text-[var(--text-secondary)]">
                        {rule.trigger}
                      </span>
                    </div>

                    <div className="p-2 rounded-lg bg-[var(--bg-surface-subtle)]">
                      <span className="text-[10px] font-mono text-[var(--text-muted)] block">
                        CONDITION
                      </span>
                      <span className="font-mono text-[11px] text-amber-500 font-semibold">
                        {rule.condition}
                      </span>
                    </div>

                    <div className="p-2 rounded-lg bg-[var(--bg-surface-subtle)]">
                      <span className="text-[10px] font-mono text-[var(--text-muted)] block">
                        ACTION
                      </span>
                      <span className="font-medium text-[var(--text-secondary)]">
                        {rule.action}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                  <div className="text-right hidden sm:block">
                    <span className="text-xs font-mono font-bold text-[var(--text-primary)] block">
                      {rule.interventionsCount}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)]">interventions</span>
                  </div>

                  <Button
                    variant={rule.enabled ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => toggleRule(rule.id)}
                    leftIcon={rule.enabled ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  >
                    {rule.enabled ? 'Pause Rule' : 'Enable Rule'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
