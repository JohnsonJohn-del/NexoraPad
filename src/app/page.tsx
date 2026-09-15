'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { maskIdentifier, formatIndianPhone } from '@/lib/utils';
import {
  ShieldCheck,
  CheckCircle2,
  Building2,
  User,
  FileText,
  Globe,
  LogOut,
  ArrowRight,
  Loader2,
  Sparkles,
  Trash2,
  AlertTriangle,
  AlertCircle,
  TrendingUp,
  CreditCard,
  Truck,
  Layers,
  BarChart3,
} from 'lucide-react';

interface UserWorkspaceSummary {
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

export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [workspace, setWorkspace] = useState<UserWorkspaceSummary | null>(null);

  const checkUserSession = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setWorkspace(null);
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      const { data: businessProfile } = await supabase
        .from('business_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (profile && businessProfile) {
        setWorkspace({
          fullName: profile.full_name || '',
          email: profile.email || user.email || '',
          phone: profile.phone || '',
          roleTitle: profile.role_title || 'Founder / CEO',
          brandName: businessProfile.brand_name || '',
          businessType: businessProfile.business_type || '',
          category: businessProfile.category || '',
          storeUrl: businessProfile.store_url || '',
          idType: businessProfile.id_type || 'GSTIN',
          idNumber: businessProfile.id_number || '',
        });
      } else {
        setWorkspace(null);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error validating user session.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkUserSession();
  }, [checkUserSession]);

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setWorkspace(null);
      router.push('/login');
    } catch {
      router.push('/login');
    }
  };

  const handleDeleteAllUserData = async () => {
    try {
      setIsDeleting(true);
      setErrorMessage(null);
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      const { error: bizErr } = await supabase
        .from('business_profiles')
        .delete()
        .eq('user_id', user.id);

      if (bizErr) throw bizErr;

      const { error: profErr } = await supabase
        .from('profiles')
        .delete()
        .eq('id', user.id);

      if (profErr) throw profErr;

      setWorkspace(null);
      setShowDeleteModal(false);
      router.push('/onboarding');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete workspace data.';
      setErrorMessage(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-canvas)] gap-3">
        <Loader2 className="w-8 h-8 text-[var(--primary)] animate-spin" />
        <p className="text-xs text-[var(--text-muted)] font-medium">
          Loading workspace...
        </p>
      </div>
    );
  }

  // Unauthenticated Guest Hero State
  if (!workspace) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8">
        <header className="w-full max-w-6xl mx-auto flex items-center justify-between pb-8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white font-bold text-base shadow-sm">
              N
            </div>
            <div className="flex items-center">
              <span className="font-bold tracking-tight text-lg text-[var(--text-primary)]">
                Nexora<span className="text-[var(--primary)]">Pad</span>
              </span>
              <span className="ml-2.5 text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full bg-[var(--primary-tint)] text-[var(--primary)] border border-[var(--status-success-border)]">
                Commerce Rail
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/signup">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Get Started
              </Button>
            </Link>
          </div>
        </header>

        <main id="main-content" className="w-full max-w-4xl mx-auto my-auto space-y-12 text-center py-8">
          <div className="space-y-4 max-w-2xl mx-auto">
            <Badge variant="info" size="md" className="mx-auto">
              <Sparkles className="w-3.5 h-3.5 text-[var(--primary)] mr-1" />
              <span>Unified Commerce Intelligence OS</span>
            </Badge>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
              Operational Clarity & True Profit for Modern D2C Brands
            </h1>

            <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-xl mx-auto">
              Centralized ingestion across Shopify, Meta Ads, payment gateways, and logistics. Stop RTO bleed, eliminate marketing waste, and understand your real net profit.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <Link href="/signup" className="w-full sm:w-auto">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto px-8 shadow-[var(--shadow-xs)] font-semibold"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Create Merchant Account
                </Button>
              </Link>

              <Link href="/login" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto px-8 font-semibold">
                  Sign In to Workspace
                </Button>
              </Link>
            </div>
          </div>

          {/* Operational OS Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left pt-6">
            <div className="p-5 rounded-[var(--radius-lg)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--primary-tint)] border border-[var(--status-success-border)] flex items-center justify-center text-[var(--primary)]">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-[var(--text-primary)]">
                True Net Profit Engine
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Automated reconciliation subtracting COGS, Meta/Google ad spend, courier logistics, gateway fees, and taxes from real delivered sales.
              </p>
            </div>

            <div className="p-5 rounded-[var(--radius-lg)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--primary-tint)] border border-[var(--status-success-border)] flex items-center justify-center text-[var(--primary)]">
                <Truck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-[var(--text-primary)]">
                RTO & NDR Prevention
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Courier webhook ingestion and non-delivery reports (NDR) mapped directly against ad campaign spend to cut high-risk return bleed.
              </p>
            </div>

            <div className="p-5 rounded-[var(--radius-lg)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--primary-tint)] border border-[var(--status-success-border)] flex items-center justify-center text-[var(--primary)]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-[var(--text-primary)]">
                Tenant-Isolated Architecture
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                1 GSTIN = 1 Brand = 1 Account. Built on PostgreSQL Row Level Security (RLS) guaranteeing total brand data isolation.
              </p>
            </div>
          </div>
        </main>

        <footer className="w-full max-w-6xl mx-auto pt-8 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--text-muted)] gap-2">
          <span>NexoraPad • Unified Commerce Intelligence OS</span>
          <span>Single Theme Architecture: Commerce Rail</span>
        </footer>
      </div>
    );
  }

  // Completed Onboarded State
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8">
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between pb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white font-bold text-base shadow-sm">
            N
          </div>
          <div className="flex items-center">
            <span className="font-bold tracking-tight text-base text-[var(--text-primary)]">
              Nexora<span className="text-[var(--primary)]">Pad</span>
            </span>
            <span className="ml-2.5 text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full bg-[var(--primary-tint)] text-[var(--primary)] border border-[var(--status-success-border)]">
              Live Workspace
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSignOut}
            leftIcon={<LogOut className="w-3.5 h-3.5" />}
          >
            Sign Out
          </Button>
        </div>
      </header>

      <main id="main-content" className="w-full max-w-2xl mx-auto my-auto py-6">
        {errorMessage && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-[var(--radius-md)] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2 text-xs text-[var(--status-error-text)]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <Card className="w-full border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <Badge variant="success" size="md" className="mb-2">
                Onboarding Verified
              </Badge>
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {workspace.brandName} Workspace
              </h1>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Your authenticated profile and merchant entity are persisted and active.
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[var(--primary-tint)] border border-[var(--status-success-border)] flex items-center justify-center text-[var(--primary)] font-bold">
              <CheckCircle2 className="w-5 h-5 text-[var(--status-success-text)]" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-[var(--radius-md)] bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                <User className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>Executive Lead</span>
              </div>
              <div>
                <span className="font-semibold text-sm text-[var(--text-primary)] block">
                  {workspace.fullName}
                </span>
                <span className="text-xs text-[var(--text-muted)] block">
                  {workspace.roleTitle} • {workspace.email}
                </span>
                <span className="text-xs font-mono text-[var(--text-primary)] block mt-1">
                  {formatIndianPhone(workspace.phone)}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-[var(--radius-md)] bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                <Building2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>Commerce Identity</span>
              </div>
              <div>
                <span className="font-semibold text-sm text-[var(--text-primary)] block">
                  {workspace.businessType}
                </span>
                <span className="text-xs text-[var(--text-muted)] block">
                  Category: {workspace.category}
                </span>
                {workspace.storeUrl && (
                  <span className="text-xs text-[var(--primary)] flex items-center gap-1 mt-1 font-medium">
                    <Globe className="w-3.5 h-3.5" />
                    {workspace.storeUrl}
                  </span>
                )}
              </div>
            </div>

            <div className="sm:col-span-2 p-4 rounded-[var(--radius-md)] bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center">
                  <FileText className="w-4 h-4 text-[var(--primary)]" />
                </div>
                <div>
                  <span className="text-xs text-[var(--text-muted)] block">
                    Verified {workspace.idType}
                  </span>
                  <span className="font-mono font-bold tracking-widest text-sm text-[var(--text-primary)]">
                    {maskIdentifier(workspace.idNumber)}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[var(--status-success-text)] font-medium">
                <ShieldCheck className="w-4 h-4" />
                <span>Encrypted</span>
              </div>
            </div>
          </div>

          {/* Delete Data Confirmation Box */}
          {showDeleteModal ? (
            <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--status-error-bg)] border-2 border-[var(--status-error-border)] space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-[var(--status-error-text)] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-[var(--status-error-text)]">
                    Delete All Workspace & Personal Data?
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    This will permanently delete all business details, tax numbers, contact details, and onboarding state associated with your user from Supabase.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--status-error-border)]">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  isLoading={isDeleting}
                  onClick={handleDeleteAllUserData}
                  leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                >
                  Yes, Delete All My Data
                </Button>
              </div>
            </div>
          ) : null}

          <div className="pt-2 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[var(--text-muted)] border-t border-[var(--border-subtle)]">
            <span>Theme: Commerce Rail (Single Source of Truth)</span>

            <div className="flex items-center gap-4">
              <Link
                href="/onboarding"
                className="font-semibold text-[var(--primary)] hover:text-[var(--primary-hover)] hover:underline transition-colors"
              >
                Revisit Onboarding
              </Link>

              {!showDeleteModal && (
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--status-error-text)] hover:underline cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete All My Data</span>
                </button>
              )}
            </div>
          </div>
        </Card>
      </main>

      <footer className="w-full max-w-5xl mx-auto pt-6 text-center text-xs text-[var(--text-muted)]">
        <span>NexoraPad • Unified Commerce Intelligence OS</span>
      </footer>
    </div>
  );
}
