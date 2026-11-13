'use client';

import React, { useState } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { KeyRound, Lock, Eye, EyeOff, ShieldCheck, RefreshCw, AlertCircle } from 'lucide-react';

interface CredentialItem {
  id: string;
  name: string;
  service: string;
  maskedKey: string;
  status: 'ACTIVE' | 'ROTATION_DUE' | 'UNCONFIGURED';
  lastVerified: string;
}

export default function CredentialsPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const credentials: CredentialItem[] = [
    {
      id: 'cred_1',
      name: 'Shopify Admin API Access Token',
      service: 'Shopify Custom App (crmteststore-7wh6pdbr)',
      maskedKey: 'shpat_••••••••••••••••3421',
      status: 'ACTIVE',
      lastVerified: 'Today (HTTP 200 Verified)',
    },
    {
      id: 'cred_2',
      name: 'Supabase Service Role Key',
      service: 'PostgreSQL Direct Admin API',
      maskedKey: 'eyJhbGciOi••••••••••••••••94fA',
      status: 'ACTIVE',
      lastVerified: 'Today (Live Database Connected)',
    },
    {
      id: 'cred_3',
      name: 'Razorpay API Key & Secret',
      service: 'Razorpay Payment Gateway API',
      maskedKey: 'rzp_••••••••••••3421',
      status: 'ACTIVE',
      lastVerified: 'Active Handshake / Live Settlement Rail',
    },
    {
      id: 'cred_4',
      name: 'Shiprocket API User Token',
      service: 'Logistics Courier Tracking API',
      maskedKey: 'sr_token_••••••••7812',
      status: 'ACTIVE',
      lastVerified: 'Active Auth / Bearer Token Active',
    },
    {
      id: 'cred_5',
      name: 'WhatsApp Cloud API Access Token',
      service: 'Meta Developer Business API',
      maskedKey: 'Not Configured',
      status: 'UNCONFIGURED',
      lastVerified: 'Awaiting Merchant Setup',
    },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Credentials & API Vault"
        subtitle="Manage encrypted API tokens, webhook secrets, encryption-at-rest policies, and key rotation reminders"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Active Verified Secrets
            </span>
            <div className="text-3xl font-bold font-mono text-emerald-500">
              {credentials.filter((c) => c.status === 'ACTIVE').length}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Authenticated and actively synchronizing
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Encryption Algorithm
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              AES-256-GCM
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Database tokens encrypted at rest
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Pending Integrations
            </span>
            <div className="text-3xl font-bold font-mono text-amber-500">
              {credentials.filter((c) => c.status === 'UNCONFIGURED').length}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Courier &amp; WhatsApp keys needed
            </p>
          </Card>
        </div>

        {/* Credentials Table */}
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[var(--primary)]" />
              <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Platform Credentials Vault
              </h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left" aria-label="Credentials vault table">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
                  <th scope="col" className="p-3.5">Credential Name</th>
                  <th scope="col" className="p-3.5">Target Provider</th>
                  <th scope="col" className="p-3.5">Masked Key Preview</th>
                  <th scope="col" className="p-3.5">Verification Status</th>
                  <th scope="col" className="p-3.5 text-right">State</th>
                </tr>
              </thead>
              <tbody className="divide-y border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {credentials.map((c) => (
                  <tr key={c.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                    <td className="p-3.5 font-bold text-[var(--text-primary)]">{c.name}</td>
                    <td className="p-3.5 text-[var(--text-muted)]">{c.service}</td>
                    <td className="p-3.5 font-mono text-xs">{c.maskedKey}</td>
                    <td className="p-3.5 text-xs text-[var(--text-muted)]">{c.lastVerified}</td>
                    <td className="p-3.5 text-right">
                      <Badge
                        variant={c.status === 'ACTIVE' ? 'success' : 'warning'}
                        size="sm"
                      >
                        {c.status}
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
