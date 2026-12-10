'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import {
  FlaskConical,
  Play,
  CheckCircle2,
  XCircle,
  Bell,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';

interface SimulatorEventRow {
  id: string;
  category: string;
  scenario: string;
  received: boolean;
  processed: boolean;
  persisted: boolean;
  reflected_in_app: boolean;
  notification_id: string | null;
  error_message: string | null;
  created_at: string;
}

const SCENARIO_GROUPS = [
  {
    title: 'A. Inventory Events',
    items: [
      { id: 'stock_reaches_zero', label: 'Product Stock Reaches Zero' },
      { id: 'last_unit_sold', label: 'Last Available Unit Sold' },
      { id: 'low_stock_threshold', label: 'Low Stock Threshold Reached' },
      { id: 'out_of_stock', label: 'Product Becomes Out of Stock' },
      { id: 'inventory_replenished', label: 'Inventory Replenished' },
    ],
  },
  {
    title: 'B. Order Events',
    items: [
      { id: 'order_created', label: 'Order Placed Successfully' },
      { id: 'order_creation_failed', label: 'Order Creation Fails' },
      { id: 'order_cancelled', label: 'Order Cancelled' },
      { id: 'order_fulfilled', label: 'Order Fulfilled' },
      { id: 'order_fulfillment_failed', label: 'Order Fulfillment Fails' },
      { id: 'order_delayed', label: 'Order Delayed' },
    ],
  },
  {
    title: 'C. Payment Events',
    items: [
      { id: 'payment_succeeded', label: 'Payment Succeeds' },
      { id: 'payment_failed', label: 'Payment Fails' },
      { id: 'payment_pending', label: 'Payment Remains Pending' },
      { id: 'payment_stuck', label: 'Payment Stuck Processing' },
      { id: 'payment_refunded', label: 'Payment Refunded' },
      { id: 'refund_failed', label: 'Refund Fails' },
    ],
  },
  {
    title: 'D. Return & Logistics Events',
    items: [
      { id: 'return_requested', label: 'Customer Requests Return' },
      { id: 'return_approved', label: 'Return Approved' },
      { id: 'return_rejected', label: 'Return Rejected' },
      { id: 'shipment_delayed', label: 'Shipment Delayed' },
      { id: 'delivery_failed', label: 'Delivery Fails (NDR)' },
      { id: 'rto_occurred', label: 'Return-to-Origin (RTO)' },
      { id: 'shipment_delivered', label: 'Shipment Delivered' },
    ],
  },
  {
    title: 'E. Integration Events',
    items: [
      { id: 'shopify_sync_failed', label: 'Shopify Sync Fails' },
      { id: 'razorpay_auth_failed', label: 'Razorpay Auth Fails' },
      { id: 'shiprocket_api_failed', label: 'Shiprocket API Fails' },
      { id: 'webhook_received', label: 'Webhook Received' },
      { id: 'webhook_processing_failed', label: 'Webhook Processing Fails' },
      { id: 'api_retry_succeeded', label: 'API Retry Succeeds' },
      { id: 'api_retry_failed', label: 'API Retry Fails' },
    ],
  },
];

export default function EventSimulatorPage() {
  const { showToast } = useToast();
  const [runningScenario, setRunningScenario] = useState<string | null>(null);
  const [events, setEvents] = useState<SimulatorEventRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/simulator/events', { cache: 'no-store' });
      if (!res.ok) {
        setEvents([]);
        return;
      }
      const data = await res.json();
      setEvents(data.events || []);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const triggerScenario = async (scenarioId: string) => {
    try {
      setRunningScenario(scenarioId);
      const res = await fetch('/api/simulator/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: scenarioId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Simulation failed');
      setEvents((prev) => [data.event, ...prev]);
      showToast(`Simulated "${scenarioId}" & triggered notification`, 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Sign in required to run backend simulator', 'error');
    } finally {
      setRunningScenario(null);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] p-5 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <FlaskConical className="w-5 h-5 text-amber-500" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">NexoraPad Event Simulator</span>
                <Badge variant="warning">TEST MODE</Badge>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Isolated from real merchant revenue/order metrics. Dispatches events through the real backend notification &amp; audit pipeline.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/dashboard/notifications">
              <Button variant="secondary" size="sm" leftIcon={<Bell className="w-3.5 h-3.5" />}>
                Notification Center
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}>
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {SCENARIO_GROUPS.map((group) => (
            <Card key={group.title} className="p-5 space-y-3">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">{group.title}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {group.items.map((item) => (
                  <Button
                    key={item.id}
                    variant="secondary"
                    size="sm"
                    isLoading={runningScenario === item.id}
                    leftIcon={<Play className="w-3 h-3" />}
                    onClick={() => triggerScenario(item.id)}
                    className="justify-start text-left text-xs"
                  >
                    {item.label}
                  </Button>
                ))}
              </div>
            </Card>
          ))}
        </div>

        <Card className="overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider">Simulation Verification Log</h2>
            <Button variant="secondary" size="sm" leftIcon={<RefreshCw className="w-3.5 h-3.5" />} onClick={loadHistory}>
              Refresh
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
                  <th className="p-3">Scenario</th>
                  <th className="p-3">Received</th>
                  <th className="p-3">Processed</th>
                  <th className="p-3">Persisted</th>
                  <th className="p-3">Reflected</th>
                  <th className="p-3">Notification</th>
                  <th className="p-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {loading ? (
                  <tr><td colSpan={7} className="p-6 text-center text-[var(--text-muted)]">Loading simulation log...</td></tr>
                ) : events.length === 0 ? (
                  <tr><td colSpan={7} className="p-6 text-center text-[var(--text-muted)]">Trigger any scenario above to verify end-to-end backend processing.</td></tr>
                ) : (
                  events.map((ev) => (
                    <tr key={ev.id}>
                      <td className="p-3 font-mono font-bold">{ev.scenario}</td>
                      <td className="p-3">{ev.received ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}</td>
                      <td className="p-3">{ev.processed ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}</td>
                      <td className="p-3">{ev.persisted ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}</td>
                      <td className="p-3">{ev.reflected_in_app ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}</td>
                      <td className="p-3 font-mono text-[11px]">{ev.notification_id ? 'Generated' : 'None'}</td>
                      <td className="p-3 font-mono text-[11px] text-[var(--text-muted)]">{new Date(ev.created_at).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
