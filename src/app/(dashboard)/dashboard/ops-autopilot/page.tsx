'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import {
  Zap,
  Play,
  Pause,
  Bot,
  Plus,
  Trash2,
  RefreshCw,
} from 'lucide-react';

interface AutomationRuleRow {
  id: string;
  name: string;
  description: string | null;
  rule_type: 'ops_autopilot' | 'rule_engine';
  trigger_event: string;
  condition_config: Record<string, unknown>;
  action_config: Record<string, unknown>;
  is_enabled: boolean;
  execution_count: number;
  last_triggered_at: string | null;
}

export default function OpsAutopilotPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [rules, setRules] = useState<AutomationRuleRow[]>([]);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [triggerEvent, setTriggerEvent] = useState('order.created');
  const [conditionText, setConditionText] = useState('payment_method == COD && total_amount > 3000');
  const [actionText, setActionText] = useState('Hold fulfillment & send WhatsApp OTP');
  const [saving, setSaving] = useState(false);

  const loadRules = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/rules?ruleType=ops_autopilot', { cache: 'no-store' });
      if (!res.ok) {
        setRules([]);
        return;
      }
      const data = await res.json();
      setRules(data.rules || []);
    } catch {
      setRules([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRules();
  }, [loadRules]);

  const handleToggleRule = async (rule: AutomationRuleRow) => {
    try {
      setTogglingId(rule.id);
      const nextEnabled = !rule.is_enabled;
      const res = await fetch(`/api/rules/${rule.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_enabled: nextEnabled }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update rule');
      setRules((prev) => prev.map((r) => (r.id === rule.id ? data.rule : r)));
      showToast(
        nextEnabled ? `Resumed "${rule.name}"` : `Paused "${rule.name}"`,
        nextEnabled ? 'success' : 'info'
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Could not update rule', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      setSaving(true);
      const res = await fetch('/api/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          ruleType: 'ops_autopilot',
          triggerEvent,
          conditionConfig: { expression: conditionText },
          actionConfig: { action: actionText },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create rule');
      setRules((prev) => [data.rule, ...prev]);
      setName('');
      setShowForm(false);
      showToast('Autopilot rule created and persisted', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to create rule', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRule = async (id: string) => {
    try {
      const res = await fetch(`/api/rules/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setRules((prev) => prev.filter((r) => r.id !== id));
      showToast('Rule deleted', 'info');
    } catch {
      showToast('Failed to delete rule', 'error');
    }
  };

  const activeCount = rules.filter((r) => r.is_enabled).length;
  const totalExecutions = rules.reduce((acc, r) => acc + Number(r.execution_count || 0), 0);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Operations Autopilot"
        subtitle="Database-backed automation rules for fraud prevention, RTO defense, and stockout escalation"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="md" leftIcon={<RefreshCw className="w-4 h-4" />} onClick={loadRules}>
              Refresh
            </Button>
            <Button variant="primary" size="md" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setShowForm((v) => !v)}>
              New Autopilot Rule
            </Button>
          </div>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] block mb-1">Active Autopilot Rules</span>
            <div className="text-3xl font-bold font-mono text-[var(--text-primary)]">{activeCount} / {rules.length}</div>
          </Card>
          <Card className="p-5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] block mb-1">Recorded Executions</span>
            <div className="text-3xl font-bold font-mono text-[var(--primary)]">{totalExecutions}</div>
          </Card>
          <Card className="p-5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] block mb-1">Paused Rules</span>
            <div className="text-3xl font-bold font-mono text-amber-500">{rules.length - activeCount}</div>
          </Card>
        </div>

        {showForm && (
          <Card className="p-5">
            <form onSubmit={handleCreateRule} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Rule Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., High-Risk COD Fraud Guard"
                  required
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Trigger Event</label>
                <select
                  value={triggerEvent}
                  onChange={(e) => setTriggerEvent(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                >
                  <option value="order.created">Order Created</option>
                  <option value="inventory.low_stock">Inventory Low Stock</option>
                  <option value="inventory.out_of_stock">Inventory Out of Stock</option>
                  <option value="payment.failed">Payment Failed</option>
                  <option value="shipment.rto">Shipment RTO Initiated</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Condition</label>
                <input
                  value={conditionText}
                  onChange={(e) => setConditionText(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Action</label>
                <input
                  value={actionText}
                  onChange={(e) => setActionText(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                />
              </div>
              <div className="md:col-span-2 flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button type="submit" variant="primary" isLoading={saving}>Save Rule</Button>
              </div>
            </form>
          </Card>
        )}

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
          </div>
        ) : rules.length === 0 ? (
          <Card className="p-8">
            <EmptyState
              icon={<Bot className="w-6 h-6" />}
              title="No Autopilot Rules Configured"
              description="Create your first database-backed automation rule to guard COD orders, monitor stockouts, or escalate SLA breaches."
              actionLabel="Create First Rule"
              onAction={() => setShowForm(true)}
            />
          </Card>
        ) : (
          <div className="space-y-4">
            {rules.map((rule) => (
              <Card key={rule.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <Zap className="w-4 h-4 text-[var(--primary)]" />
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">{rule.name}</h3>
                    <Badge variant={rule.is_enabled ? 'success' : 'neutral'}>
                      {rule.is_enabled ? 'ACTIVE' : 'PAUSED'}
                    </Badge>
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">
                      {rule.execution_count} runs
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    <span className="font-semibold">Trigger:</span> {rule.trigger_event} ·{' '}
                    <span className="font-semibold">Condition:</span> {String(rule.condition_config?.expression || 'Always')} ·{' '}
                    <span className="font-semibold">Action:</span> {String(rule.action_config?.action || 'Notify')}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    isLoading={togglingId === rule.id}
                    leftIcon={rule.is_enabled ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    onClick={() => handleToggleRule(rule)}
                  >
                    {rule.is_enabled ? 'Pause Rule' : 'Resume Rule'}
                  </Button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRule(rule.id)}
                    aria-label="Delete rule"
                    className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
