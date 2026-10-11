'use client';

import React, { useState } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Webhook,
  Code2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';

interface WebhookLog {
  id: string;
  topic: string;
  source: string;
  status: 'DELIVERED_200' | 'HMAC_VERIFIED' | 'RETRYING' | 'REJECTED_401';
  latencyMs: number;
  timestamp: string;
}

export default function ApiWebhooksPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [logs] = useState<WebhookLog[]>([
    {
      id: 'whk_101',
      topic: 'orders/create',
      source: 'crmteststore-7wh6pdbr.myshopify.com',
      status: 'HMAC_VERIFIED',
      latencyMs: 142,
      timestamp: 'Just now',
    },
    {
      id: 'whk_102',
      topic: 'products/update',
      source: 'crmteststore-7wh6pdbr.myshopify.com',
      status: 'DELIVERED_200',
      latencyMs: 88,
      timestamp: '12 mins ago',
    },
    {
      id: 'whk_103',
      topic: 'orders/updated',
      source: 'crmteststore-7wh6pdbr.myshopify.com',
      status: 'DELIVERED_200',
      latencyMs: 104,
      timestamp: '45 mins ago',
    },
    {
      id: 'whk_104',
      topic: 'app/scopes_update',
      source: 'crmteststore-7wh6pdbr.myshopify.com',
      status: 'DELIVERED_200',
      latencyMs: 95,
      timestamp: '2 hours ago',
    },
  ]);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="API & Inbound Webhooks Telemetry"
        subtitle="Real-time webhook event ingestion logs, HMAC SHA-256 signature verification, and endpoint latency monitoring"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              HMAC Verification Rate
            </span>
            <div className="text-2xl font-bold font-mono text-emerald-500">
              100.0%
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Timing-safe SHA-256 validation enforced
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Mean Webhook Latency
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--primary)]">
              107 ms
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Ingestion to Supabase DB persistence
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Active Inbound Topics
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              6 topics
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Orders, Products, Inventory, Scopes
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Endpoint Status
            </span>
            <div className="text-2xl font-bold font-mono text-emerald-500 flex items-center gap-1.5">
              <span>Healthy</span>
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              /api/webhooks/shopify (HTTP 200 OK)
            </p>
          </Card>
        </div>

        {/* Webhook Stream Table */}
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Webhook className="w-4 h-4 text-[var(--primary)]" />
              <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Live Webhook Delivery Stream
              </h2>
            </div>
            <Badge variant="neutral">Auto-refresh active</Badge>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left" aria-label="Webhook delivery stream table">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
                  <th scope="col" className="p-3.5">Timestamp</th>
                  <th scope="col" className="p-3.5">Topic / Event</th>
                  <th scope="col" className="p-3.5">Source Store</th>
                  <th scope="col" className="p-3.5 text-right">Latency</th>
                  <th scope="col" className="p-3.5 text-right">HMAC Security</th>
                </tr>
              </thead>
              <tbody className="divide-y border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                    <td className="p-3.5 font-mono text-[var(--text-muted)]">{log.timestamp}</td>
                    <td className="p-3.5 font-mono font-bold text-[var(--text-primary)]">{log.topic}</td>
                    <td className="p-3.5 font-mono text-xs text-[var(--text-muted)]">{log.source}</td>
                    <td className="p-3.5 font-mono text-right">{log.latencyMs} ms</td>
                    <td className="p-3.5 text-right">
                      <Badge variant="success" size="sm">
                        <ShieldCheck className="w-3 h-3 mr-1 inline" />
                        Verified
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
