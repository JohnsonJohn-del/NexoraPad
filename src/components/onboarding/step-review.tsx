'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { maskIdentifier, formatIndianPhone } from '@/lib/utils';
import {
  CheckCircle2,
  Building2,
  User,
  FileText,
  Globe,
  ArrowRight,
  ShieldCheck,
  Database,
  Trash2,
  AlertTriangle,
} from 'lucide-react';

export interface PersistedProfileReview {
  fullName: string;
  email: string;
  phone: string;
  roleTitle: string;
  brandName: string;
  businessType: string;
  category: string;
  storeUrl: string;
  idType: string;
  idNumber: string;
}

export function StepReview({
  persistedData,
  onComplete,
  onDeleteData,
  isLoading,
  isDeleting,
}: {
  persistedData: PersistedProfileReview;
  onComplete: () => void;
  onDeleteData: () => void;
  isLoading: boolean;
  isDeleting?: boolean;
}) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showDeleteConfirm && !isDeleting) {
        setShowDeleteConfirm(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showDeleteConfirm, isDeleting]);

  return (
    <div className="space-y-6">
      {/* Top Success Banner */}
      <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--status-success-bg)] border border-[var(--status-success-border)] flex items-start gap-3.5">
        <CheckCircle2 className="w-6 h-6 text-[var(--status-success-text)] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Your profile is verified and ready
            </h2>
            <Badge variant="success" size="sm">
              Persisted in Database
            </Badge>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            The details below have been securely stored in your Supabase tenant database with Row Level Security (RLS).
          </p>
        </div>
      </div>

      {/* Structured Readout Grid */}
      <div className="space-y-4">
        {/* Personal Details */}
        <div className="p-4 rounded-[var(--radius-md)] bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              <User className="w-3.5 h-3.5 text-[var(--primary)]" />
              <span>Personal & Contact</span>
            </div>
            <span className="text-xs text-[var(--text-muted)] font-medium">
              {persistedData.roleTitle || 'Operator'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-[var(--text-muted)] block text-[11px]">Full Legal Name</span>
              <span className="font-semibold text-[var(--text-primary)] text-sm">
                {persistedData.fullName || '—'}
              </span>
            </div>
            <div>
              <span className="text-[var(--text-muted)] block text-[11px]">Account Email</span>
              <span className="font-semibold text-[var(--text-primary)] text-sm">
                {persistedData.email || '—'}
              </span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-[var(--text-muted)] block text-[11px]">Operational Mobile (India)</span>
              <span className="font-semibold font-mono text-[var(--text-primary)] text-sm">
                {formatIndianPhone(persistedData.phone)}
              </span>
            </div>
          </div>
        </div>

        {/* Business Details */}
        <div className="p-4 rounded-[var(--radius-md)] bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              <Building2 className="w-3.5 h-3.5 text-[var(--primary)]" />
              <span>Brand & Industry Setup</span>
            </div>
            <Badge variant="neutral" size="sm">
              {persistedData.category || 'General D2C'}
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-[var(--text-muted)] block text-[11px]">Brand / Store Name</span>
              <span className="font-semibold text-[var(--text-primary)] text-sm">
                {persistedData.brandName || '—'}
              </span>
            </div>
            <div>
              <span className="text-[var(--text-muted)] block text-[11px]">Entity Structure</span>
              <span className="font-semibold text-[var(--text-primary)] text-sm">
                {persistedData.businessType || '—'}
              </span>
            </div>
            {persistedData.storeUrl && (
              <div className="sm:col-span-2">
                <span className="text-[var(--text-muted)] block text-[11px]">Storefront Domain</span>
                <span className="font-semibold text-[var(--primary)] text-sm flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5" />
                  {persistedData.storeUrl}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Tax Identity Readout with Masked ID */}
        <div className="p-4 rounded-[var(--radius-md)] bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              <FileText className="w-3.5 h-3.5 text-[var(--primary)]" />
              <span>Tax & Legal Identification</span>
            </div>
            <Badge variant="info" size="sm">
              {persistedData.idType}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="text-[var(--text-muted)] block text-[11px]">
                {persistedData.idType === 'GSTIN' ? 'Goods & Services Tax Number' : 'Permanent Account Number'}
              </span>
              <span className="font-mono font-bold tracking-widest text-[var(--text-primary)] text-base">
                {maskIdentifier(persistedData.idNumber)}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[var(--status-success-text)] font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Masked & Protected</span>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Warning Box */}
      {showDeleteConfirm ? (
        <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--status-error-bg)] border-2 border-[var(--status-error-border)] space-y-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-[var(--status-error-text)] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-[var(--status-error-text)]">
                Permanently Delete All Your Data?
              </h4>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                This action will permanently delete all business details, tax numbers, contact information, and onboarding records associated with your account from the Supabase database. This action cannot be undone.
              </p>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--status-error-border)]">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowDeleteConfirm(false)}
              disabled={isDeleting}
            >
              Keep Data
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              isLoading={isDeleting}
              onClick={onDeleteData}
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Yes, Delete All My Data
            </Button>
          </div>
        </div>
      ) : null}

      {/* Confirmation & CTA with Delete Option */}
      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[var(--border-subtle)]">
        <div>
          {!showDeleteConfirm && (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-error-text)] hover:underline cursor-pointer transition-colors px-2 py-2 rounded-lg"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete My Data</span>
            </button>
          )}
        </div>

        <Button
          type="button"
          variant="primary"
          className="w-full sm:w-auto px-8 h-12 text-sm font-bold shadow-md"
          isLoading={isLoading}
          onClick={onComplete}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Finish Onboarding & Launch Workspace
        </Button>
      </div>
    </div>
  );
}
