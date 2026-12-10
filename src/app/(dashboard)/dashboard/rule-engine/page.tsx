'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { Cpu, Plus, Play, Pause, Trash2 } from 'lucide-react';

interface RuleRow {
  id: string;
  name: string;
  trigger_event: string;
  condition_config: Record<string, unknown>;
  action_config: Record<string, unknown>;
  is_enabled: boolean;
  execution_count: number;
}

export default function RuleEnginePage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [rules, setRules] = useState<RuleRow[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [triggerEvent, setTriggerEvent] = useState('inventory.low_stock');
  const [conditionText, setConditionText] = useState('current_stock <= reorder_point');
  const [actionText, setActionText] = useState('Create inventory alert notification');
  const [saving, setSaving] = useState(false);

  const loadRules = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/rules?ruleType=rule_engine', { cache: 'no-store' });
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

  const handleToggle = async (rule: RuleRow) => {
    try {
      const res = await fetch(`/api/rules/${rule.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_enabled: !rule.is_enabled }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update');
      setRules((prev) => prev.map((r) => (r.id === rule.id ? data.rule : r)));
      showToast(
        data.rule.is_enabled ? `Rule "${rule.name}" enabled` : `Rule "${rule.name}" paused`,
        'success'
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to toggle rule', 'error');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      setSaving(true);
      const res = await fetch('/api/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          ruleType: 'rule_engine',
          triggerEvent,
          conditionConfig: { expression: conditionText },
          actionConfig: { action: actionText },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Create failed');
      setRules((prev) => [data.rule, ...prev]);
      setName('');
      setShowCreate(false);
      showToast('Business rule saved', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to create rule', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/rules/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setRules((prev) => prev.filter((r) => r.id !== id));
      showToast('Rule removed', 'info');
    } catch {
      showToast('Could not delete rule', 'error');
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Business Rule Engine"
        subtitle="Persistent IF-THIS-THEN-THAT operational rules backed by Supabase and activity audit logging"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Button variant="primary" size="md" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setShowCreate((v) => !v)}>
            Create New Rule
          </Button>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        {showCreate && (
          <Card className="p-5">
            <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Rule Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Low Stock Alert Threshold"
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
                  <option value="inventory.low_stock">Inventory Low Stock</option>
                  <option value="inventory.out_of_stock">Inventory Out of Stock</option>
                  <option value="order.created">Order Created</option>
                  <option value="payment.failed">Payment Failed</option>
                  <option value="logistics.rto">Shipment RTO</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">Condition Expression</label>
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
                <Button type="button" variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button>
                <Button type="submit" variant="primary" isLoading={saving}>Create Rule</Button>
              </div>
            </form>
          </Card>
        )}

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
          </div>
        ) : rules.length === 0 ? (
          <Card className="p-8">
            <EmptyState
              icon={<Cpu className="w-6 h-6" />}
              title="No Business Rules Defined"
              description="Create a rule to automate alerts and operational actions when commerce events occur."
              actionLabel="Create First Rule"
              onAction={() => setShowCreate(true)}
            />
          </Card>
        ) : (
          <div className="space-y-3">
            {rules.map((r) => (
              <Card key={r.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[var(--text-primary)]">{r.name}</span>
                    <Badge variant={r.is_enabled ? 'success' : 'neutral'}>
                      {r.is_enabled ? 'ACTIVE' : 'PAUSED'}
                    </Badge>
                  </div>
                  <p className="text-xs font-mono text-[var(--text-secondary)]">
                    IF [{r.trigger_event}: {String(r.condition_config?.expression || '')}] THEN [{String(r.action_config?.action || '')}]
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={r.is_enabled ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    onClick={() => handleToggle(r)}
                  >
                    {r.is_enabled ? 'Pause Rule' : 'Resume Rule'}
                  </Button>
                  <button
                    type="button"
                    onClick={() => handleDelete(r.id)}
                    className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)] transition-colors"
                    aria-label="Delete rule"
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
