'use client';

import React from 'react';
import Link from 'next/link';
import { ModuleRequirement } from '@/lib/registry/requirements-registry';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  AlertTriangle,
  Info,
  ExternalLink,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export function MissingRequirementsBanner({
  requirement,
  compact = false,
}: {
  requirement: ModuleRequirement;
  compact?: boolean;
}) {
  if (requirement.status === 'AVAILABLE') {
    return null;
  }

  const getStatusBadge = () => {
    switch (requirement.status) {
      case 'PARTIALLY_AVAILABLE':
        return <Badge variant="warning">Partially Available · Live Data Active</Badge>;
      case 'MISSING_CONFIGURATION':
        return <Badge variant="error">Missing Configuration</Badge>;
      case 'MISSING_DATA_SOURCE':
        return <Badge variant="error">Missing External Data Feed</Badge>;
      case 'AWAITING_INITIAL_IMPORT':
        return <Badge variant="info">Awaiting Initial Data Import</Badge>;
      default:
        return <Badge variant="neutral">{requirement.status.replace(/_/g, ' ')}</Badge>;
    }
  };

  if (compact) {
    return (
      <Card className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/5 text-xs flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="font-medium text-[var(--text-secondary)] truncate">
            {requirement.missingInformation || 'Pending external integration credentials'}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {getStatusBadge()}
          <Link
            href="/dashboard/integrations"
            className="text-[11px] font-semibold text-[var(--primary)] hover:underline inline-flex items-center gap-1"
          >
            <span>Resolve</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-5 md:p-6 rounded-[var(--radius-card-outer)] border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-[var(--bg-surface)] to-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                {requirement.moduleName}
              </h3>
              {getStatusBadge()}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Requirements Protocol REQ-REG-001 · Non-Fabricated Operational Guarantee
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/integrations"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--primary)] text-white hover:opacity-90 transition-opacity min-h-[36px]"
        >
          <span>Configure Integration</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Grid of Audit Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
        <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 space-y-1">
          <span className="font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
            <Lock className="w-3 h-3" /> Missing Requirement
          </span>
          <p className="text-[var(--text-secondary)] font-medium leading-relaxed">
            {requirement.missingInformation || 'External third-party API authentication required.'}
          </p>
        </div>

        <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 space-y-1">
          <span className="font-semibold text-[var(--text-muted)] flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
            <Info className="w-3 h-3" /> Why It Matters
          </span>
          <p className="text-[var(--text-secondary)] leading-relaxed">
            {requirement.whyItMatters || 'Required to establish live synchronization and eliminate manual reconciliation.'}
          </p>
        </div>

        <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 space-y-1">
          <span className="font-semibold text-[var(--text-muted)] flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
            <ExternalLink className="w-3 h-3" /> Where To Obtain
          </span>
          <p className="text-[var(--text-secondary)] leading-relaxed">
            {requirement.whereToObtain || 'Provider developer dashboard or administrative credentials vault.'}
          </p>
        </div>

        <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 space-y-1">
          <span className="font-semibold text-[var(--text-muted)] flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Verification Check
          </span>
          <p className="text-[var(--text-secondary)] leading-relaxed">
            {requirement.verificationMethod || 'System verifies authentication handshake upon configuration.'}
          </p>
        </div>
      </div>
    </Card>
  );
}
