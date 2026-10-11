'use client';

import React, { useState } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Radio, Waves, Activity, Cpu, CheckCircle2 } from 'lucide-react';

export default function EventStreamPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [events] = useState([
    {
      id: 'evt_1',
      type: 'DB_TRANSACTION',
      source: 'Supabase PostgreSQL 17.6',
      detail: 'SELECT products & inventory_velocity batch rollup',
      duration: '14ms',
      status: 'SUCCESS',
      time: 'Just now',
    },
    {
      id: 'evt_2',
      type: 'WEBHOOK_RECEIVED',
      source: 'Shopify Admin API',
      detail: 'POST /api/webhooks/shopify (HMAC Verified)',
      duration: '42ms',
      status: 'SUCCESS',
      time: '3 mins ago',
    },
    {
      id: 'evt_3',
      type: 'METRIC_RECALCULATED',
      source: 'Commerce Intelligence Service',
      detail: 'Computed True Net Profit & Blended ROAS waterfall',
      duration: '8ms',
      status: 'SUCCESS',
      time: '10 mins ago',
    },
    {
      id: 'evt_4',
      type: 'SCHEDULER_HEARTBEAT',
      source: 'Vercel Edge Cron',
      detail: 'GET /api/integrations/shopify/sync/auto (200 OK)',
      duration: '95ms',
      status: 'SUCCESS',
      time: '25 mins ago',
    },
  ]);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Event Stream & System Telemetry"
        subtitle="Real-time pipeline events, database query latency, background jobs, and operational heartbeats"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              System Health & Uptime
            </span>
            <div className="text-3xl font-bold font-mono text-emerald-500 flex items-center gap-2">
              <span>99.98%</span>
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              All services operational in ap-northeast-1
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              P95 Pipeline Latency
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--primary)]">
              42 ms
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Sub-100ms response time target met
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Telemetry Stream Status
            </span>
            <div className="text-3xl font-bold font-mono text-blue-500 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-500 animate-pulse" />
              <span>LIVE</span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Streaming event queue active
            </p>
          </Card>
        </div>

        {/* Telemetry Stream */}
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-500 animate-pulse" />
              <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Live Ingestion Stream
              </h2>
            </div>
            <Badge variant="success" size="sm">
              Real-time
            </Badge>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {events.map((evt) => (
              <div
                key={evt.id}
                className="p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-[var(--bg-surface-subtle)] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
                        {evt.type}
                      </span>
                      <Badge variant="neutral" size="sm">
                        {evt.source}
                      </Badge>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5 font-mono">
                      {evt.detail}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono text-[var(--text-muted)]">
                  <span>{evt.duration}</span>
                  <span>{evt.time}</span>
                  <Badge variant="success" size="sm">
                    {evt.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </main>
    </div>
  );
}
