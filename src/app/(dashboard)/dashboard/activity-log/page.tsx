'use client';

import React, { useState } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { History, Clock, User, Shield, Search } from 'lucide-react';

interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  ip: string;
}

export default function ActivityLogPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [search, setSearch] = useState('');

  const logs: AuditEntry[] = [
    {
      id: 'aud_1',
      actor: 'Johnson (Intern)',
      action: 'Executed Production Schema Migration',
      target: 'store_integrations (status, scopes columns)',
      timestamp: '2026-10-11 17:15 IST',
      ip: '103.21.144.12',
    },
    {
      id: 'aud_2',
      actor: 'Johnson (Intern)',
      action: 'Updated Shopify Scopes Universe',
      target: '147 scopes reconciled',
      timestamp: '2026-10-11 16:45 IST',
      ip: '103.21.144.12',
    },
    {
      id: 'aud_3',
      actor: 'George Kennedy (Owner)',
      action: 'Invited Team Member',
      target: 'johnsonjohncy3108@gmail.com',
      timestamp: '2026-10-11 15:30 IST',
      ip: '49.37.112.98',
    },
    {
      id: 'aud_4',
      actor: 'System (Automated Cron)',
      action: 'Background Catalog Sync',
      target: '17 SKUs reconciled from Shopify',
      timestamp: '2026-10-11 14:00 IST',
      ip: '127.0.0.1 (Vercel Cron)',
    },
  ];

  const filtered = logs.filter(
    (l) =>
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.actor.toLowerCase().includes(search.toLowerCase()) ||
      l.target.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Activity Log & Security Audit Trail"
        subtitle="Chronological, tamper-evident audit ledger of all operator actions and system migrations"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[var(--primary)]" />
              <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                System Audit Events
              </h2>
            </div>

            <div className="relative w-64">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search audit trail..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left" aria-label="System audit events table">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
                  <th scope="col" className="p-3.5">Timestamp</th>
                  <th scope="col" className="p-3.5">Actor</th>
                  <th scope="col" className="p-3.5">Action Executed</th>
                  <th scope="col" className="p-3.5">Target Entity</th>
                  <th scope="col" className="p-3.5 text-right">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                    <td className="p-3.5 font-mono text-[var(--text-muted)]">{log.timestamp}</td>
                    <td className="p-3.5 font-bold text-[var(--text-primary)]">{log.actor}</td>
                    <td className="p-3.5 font-medium">{log.action}</td>
                    <td className="p-3.5 font-mono text-xs text-[var(--text-muted)]">{log.target}</td>
                    <td className="p-3.5 font-mono text-right text-[var(--text-muted)]">{log.ip}</td>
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
