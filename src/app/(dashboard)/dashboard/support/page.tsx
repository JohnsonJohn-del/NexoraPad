'use client';

import React, { useState } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  LifeBuoy,
  ShieldAlert,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Send,
  HelpCircle,
  FileText,
  Activity,
  ExternalLink,
  Server,
  Zap,
} from 'lucide-react';
import Link from 'next/link';

interface SupportTicket {
  id: string;
  subject: string;
  category: 'SYNC_DISCREPANCY' | 'WEBHOOK_FAILURE' | 'ETL_MAPPING' | 'BILLING' | 'GENERAL';
  priority: 'CRITICAL' | 'HIGH' | 'NORMAL' | 'LOW';
  status: 'INVESTIGATING' | 'AWAITING_RESPONSE' | 'RESOLVED';
  createdAt: string;
  lastReply: string;
  slaTarget: string;
}

export default function SupportAndSlaPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [tickets, setTickets] = useState<SupportTicket[]>([
    {
      id: 'TICK-4912',
      subject: 'Shopify order line item tax mismatch on partial discounts',
      category: 'SYNC_DISCREPANCY',
      priority: 'HIGH',
      status: 'INVESTIGATING',
      createdAt: 'Today, 11:20 AM',
      lastReply: 'Engineering Lead assigned',
      slaTarget: '< 2 hrs (Active SLA: 42m remaining)',
    },
    {
      id: 'TICK-4820',
      subject: 'Excel ETL bulk product upload - custom attribute mapping validation',
      category: 'ETL_MAPPING',
      priority: 'NORMAL',
      status: 'RESOLVED',
      createdAt: 'Yesterday, 04:15 PM',
      lastReply: 'Resolved via auto-schema parser v2',
      slaTarget: 'Met within 45m',
    },
    {
      id: 'TICK-4701',
      subject: 'Webhook HMAC signature verification failed on test orders',
      category: 'WEBHOOK_FAILURE',
      priority: 'CRITICAL',
      status: 'RESOLVED',
      createdAt: 'Oct 8, 2026',
      lastReply: 'Resolved - Secret rotation completed',
      slaTarget: 'Met within 15m',
    },
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [category, setCategory] = useState<SupportTicket['category']>('SYNC_DISCREPANCY');
  const [priority, setPriority] = useState<SupportTicket['priority']>('NORMAL');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !details.trim()) return;

    const newTicket: SupportTicket = {
      id: `TICK-${Math.floor(1000 + Math.random() * 9000)}`,
      subject: subject.trim(),
      category,
      priority,
      status: 'INVESTIGATING',
      createdAt: 'Just now',
      lastReply: 'Awaiting triage engineer',
      slaTarget: priority === 'CRITICAL' ? '< 30m' : '< 4 hrs',
    };

    setTickets([newTicket, ...tickets]);
    setSubject('');
    setDetails('');
    setIsSubmitting(false);
    setSubmittedSuccess(true);
    setTimeout(() => setSubmittedSuccess(false), 4000);
  };

  const getPriorityBadge = (p: SupportTicket['priority']) => {
    switch (p) {
      case 'CRITICAL':
        return <Badge className="bg-red-500/10 text-red-500 border border-red-500/20 text-[10px] font-bold">P0 Critical</Badge>;
      case 'HIGH':
        return <Badge className="bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-bold">P1 High</Badge>;
      case 'NORMAL':
        return <Badge className="bg-blue-500/10 text-blue-500 border border-blue-500/20 text-[10px] font-bold">P2 Normal</Badge>;
      case 'LOW':
        return <Badge className="bg-gray-500/10 text-gray-500 border border-gray-500/20 text-[10px] font-bold">P3 Low</Badge>;
    }
  };

  const getStatusBadge = (s: SupportTicket['status']) => {
    switch (s) {
      case 'INVESTIGATING':
        return (
          <Badge className="bg-blue-500/10 text-blue-500 border border-blue-500/20 flex items-center gap-1 text-[11px] font-semibold">
            <Clock className="w-3 h-3" /> Investigating
          </Badge>
        );
      case 'AWAITING_RESPONSE':
        return (
          <Badge className="bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center gap-1 text-[11px] font-semibold">
            <AlertTriangle className="w-3 h-3" /> Waiting on Info
          </Badge>
        );
      case 'RESOLVED':
        return (
          <Badge className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-1 text-[11px] font-semibold">
            <CheckCircle2 className="w-3 h-3" /> Resolved
          </Badge>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-surface-subtle)] flex flex-col">
      <DashboardHeader
        title="Enterprise Support & System SLAs"
        subtitle="Dedicated 24/7 technical incident response, platform uptime, and SLA guarantees"
        onOpenMobileSidebar={onOpenMobileSidebar}
      />

      <div className="p-6 md:p-8 max-w-7xl mx-auto w-full space-y-6">
        {submittedSuccess && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Support ticket generated successfully. An engineer has been paged per your tier SLA.
          </div>
        )}

        {/* System Health Status Rail */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4 bg-[var(--bg-surface)] border-[var(--border-subtle)] rounded-2xl flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-[var(--text-muted)]">Shopify Sync Engine</p>
              <p className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                Operational (99.99%)
              </p>
            </div>
          </Card>

          <Card className="p-4 bg-[var(--bg-surface)] border-[var(--border-subtle)] rounded-2xl flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-[var(--text-muted)]">Webhook Ingestion</p>
              <p className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                Real-time (0.01s latency)
              </p>
            </div>
          </Card>

          <Card className="p-4 bg-[var(--bg-surface)] border-[var(--border-subtle)] rounded-2xl flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
              <Server className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-[var(--text-muted)]">Supabase PostgreSQL</p>
              <p className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                Cluster Healthy (ap-northeast-1)
              </p>
            </div>
          </Card>

          <Card className="p-4 bg-[var(--bg-surface)] border-[var(--border-subtle)] rounded-2xl flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-[var(--text-muted)]">Target Response Time</p>
              <p className="text-xs font-bold text-[var(--text-primary)] mt-0.5">
                P0 &lt; 30m • Standard &lt; 2h
              </p>
            </div>
          </Card>
        </div>

        {/* Action Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">Active Tickets & Inquiries</h3>
            <p className="text-xs text-[var(--text-muted)]">Direct pipeline to NexoraPad systems & integration engineering</p>
          </div>

          <Button
            onClick={() => setIsSubmitting(!isSubmitting)}
            className="bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white font-semibold text-xs h-10 px-4 rounded-xl flex items-center gap-2"
          >
            <LifeBuoy className="w-4 h-4" />
            Open Priority Ticket
          </Button>
        </div>

        {/* Ticket Submission Form */}
        {isSubmitting && (
          <Card className="p-6 bg-[var(--bg-surface)] border-[var(--border-subtle)] rounded-2xl shadow-sm">
            <h4 className="text-sm font-bold text-[var(--text-primary)] mb-1 flex items-center gap-2">
              <Send className="w-4 h-4 text-[var(--primary)]" />
              Submit Incident or Support Request
            </h4>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Our automated triage system routes data reconciliation and webhook issues directly to the platform team.
            </p>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">Subject / Summary</label>
                  <Input
                    required
                    placeholder="Brief description of the issue or question"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="bg-[var(--bg-surface-subtle)] border-[var(--border-subtle)] text-xs h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full h-10 px-3 bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded-xl text-xs font-semibold text-[var(--text-primary)] focus:outline-hidden"
                  >
                    <option value="SYNC_DISCREPANCY">Data Sync Discrepancy</option>
                    <option value="WEBHOOK_FAILURE">Webhook / API Delivery Failure</option>
                    <option value="ETL_MAPPING">ETL Bulk Import / Transformation</option>
                    <option value="BILLING">Billing & Subscription Tier</option>
                    <option value="GENERAL">General Operational Inquiry</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">Severity / SLA Class</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full h-10 px-3 bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded-xl text-xs font-semibold text-[var(--text-primary)] focus:outline-hidden"
                  >
                    <option value="CRITICAL">P0 - Critical (Outage / Sync Blocker)</option>
                    <option value="HIGH">P1 - High (Revenue/Order mismatch)</option>
                    <option value="NORMAL">P2 - Normal (General discrepancy)</option>
                    <option value="LOW">P3 - Low (UI or guidance query)</option>
                  </select>
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">Details & Reproduction Steps</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Provide specific order numbers, webhook event IDs, or steps that caused the unexpected behavior."
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className="w-full p-3 bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded-xl text-xs text-[var(--text-primary)] focus:outline-hidden resize-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsSubmitting(false)}
                  className="text-xs h-9 px-4 rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white font-semibold text-xs h-9 px-5 rounded-xl"
                >
                  Dispatch Ticket
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Ticket List */}
        <div className="space-y-3">
          {tickets.map((t) => (
            <Card
              key={t.id}
              className="p-5 bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-2xl transition-all duration-150 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-[var(--primary)]">{t.id}</span>
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">{t.subject}</h4>
                  {getPriorityBadge(t.priority)}
                  {getStatusBadge(t.status)}
                </div>

                <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)] flex-wrap pt-0.5">
                  <span>Opened: {t.createdAt}</span>
                  <span>•</span>
                  <span>Last update: <strong className="text-[var(--text-secondary)]">{t.lastReply}</strong></span>
                  <span>•</span>
                  <span className="text-emerald-500 font-semibold">{t.slaTarget}</span>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-2 self-end md:self-center">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs h-8 px-3 rounded-lg border-[var(--border-subtle)] text-[var(--text-secondary)]"
                >
                  View Details
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Documentation & Knowledge Help Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          <Card className="p-4 bg-[var(--bg-surface)] border-[var(--border-subtle)] rounded-2xl space-y-2">
            <h5 className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[var(--primary)]" />
              Shopify Setup Guide
            </h5>
            <p className="text-xs text-[var(--text-muted)]">
              Step-by-step guidance on setting up custom app credentials, scopes, and webhook endpoints.
            </p>
            <Link
              href="/dashboard/integrations"
              className="text-xs text-[var(--primary)] font-semibold hover:underline inline-flex items-center gap-1 pt-1"
            >
              Open Integrations <ExternalLink className="w-3 h-3" />
            </Link>
          </Card>

          <Card className="p-4 bg-[var(--bg-surface)] border-[var(--border-subtle)] rounded-2xl space-y-2">
            <h5 className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[var(--primary)]" />
              Missing Requirements
            </h5>
            <p className="text-xs text-[var(--text-muted)]">
              Audit external dependencies, carrier API keys, and Meta WABA templates before escalating.
            </p>
            <Link
              href="/dashboard/data-import-export"
              className="text-xs text-[var(--primary)] font-semibold hover:underline inline-flex items-center gap-1 pt-1"
            >
              Requirements Registry <ExternalLink className="w-3 h-3" />
            </Link>
          </Card>

          <Card className="p-4 bg-[var(--bg-surface)] border-[var(--border-subtle)] rounded-2xl space-y-2">
            <h5 className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[var(--primary)]" />
              Security & Audit Trail
            </h5>
            <p className="text-xs text-[var(--text-muted)]">
              Review actor-attributed audit logs and HMAC verification streams for security investigations.
            </p>
            <Link
              href="/dashboard/activity-log"
              className="text-xs text-[var(--primary)] font-semibold hover:underline inline-flex items-center gap-1 pt-1"
            >
              Security Activity Logs <ExternalLink className="w-3 h-3" />
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
