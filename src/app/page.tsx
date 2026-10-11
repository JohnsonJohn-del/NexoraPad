'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { maskIdentifier, formatIndianPhone } from '@/lib/utils';
import { ShopifyEmbeddedBridge } from '@/components/shopify/shopify-embedded-bridge';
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

function HomeLandingView() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [workspace, setWorkspace] = useState<UserWorkspaceSummary | null>(null);
  const [isSubscribed, setIsSubscribed] = useState(false);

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
        setIsSubscribed(false);
        return;
      }

      setIsSubscribed(user.user_metadata?.subscription_status === 'active');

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
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-[var(--bg-canvas)] p-6">
        <div className="w-full max-w-md space-y-4">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-[var(--primary)] flex items-center justify-center text-white font-bold text-base shadow-sm">
              N
            </div>
            <span className="font-bold tracking-tight text-lg text-[var(--text-primary)]">
              Nexora<span className="text-[var(--primary)]">Pad</span>
            </span>
          </div>
          <div className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4">
            <div className="h-4 w-32 bg-[var(--border-subtle)] animate-pulse rounded" />
            <div className="h-10 w-full bg-[var(--border-subtle)]/70 animate-pulse rounded-xl" />
            <div className="h-4 w-48 bg-[var(--border-subtle)]/60 animate-pulse rounded" />
          </div>
          <p className="text-center text-xs text-[var(--text-muted)] font-medium">
            Loading your commerce intelligence workspace...
          </p>
        </div>
      </div>
    );
  }

  // Unauthenticated Guest Hero State — Asymmetrical Editorial & Bento Layout
  if (!workspace) {
    return (
      <div className="min-h-[100dvh] flex flex-col justify-between bg-[var(--bg-canvas)] p-4 sm:p-6 md:p-10">
        <header className="w-full max-w-6xl mx-auto flex items-center justify-between pb-8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--primary)] flex items-center justify-center text-white font-extrabold text-base shadow-sm">
              N
            </div>
            <div className="flex items-center">
              <span className="font-extrabold tracking-tight text-xl text-[var(--text-primary)]">
                Nexora<span className="text-[var(--primary)]">Pad</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="md">
                Sign In
              </Button>
            </Link>
            <Link href="/signup">
              <Button
                variant="primary"
                size="md"
                buttonInButton
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Get Started
              </Button>
            </Link>
          </div>
        </header>

        <main id="main-content" className="w-full max-w-6xl mx-auto my-auto space-y-16 py-6 md:py-12">
          {/* Asymmetrical Split-Screen Hero */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center text-left">
            {/* Left Column: Typographic Value Proposition */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[var(--primary-tint)] border border-[var(--status-success-border)] text-xs font-semibold text-[var(--primary)] tracking-wide">
                <span className="pulse-dot" />
                <span>Commerce Rail Operating System</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.12]">
                Operational Clarity & True Profit for Modern D2C Brands
              </h1>

              <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-xl">
                Centralized ingestion across Shopify, Meta Ads, payment gateways, and couriers. Eliminate marketing waste, stop RTO bleed, and know your exact net margin in real time.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <Link href="/signup">
                  <Button
                    variant="primary"
                    size="lg"
                    buttonInButton
                    className="w-full sm:w-auto px-7 font-bold shadow-md"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Start Your Profit Engine
                  </Button>
                </Link>

                <Link href="/login">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto px-7 font-semibold">
                    Sign In to Workspace
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Column: Double-Bezel Live Intelligence Reconciliation Card */}
            <div className="lg:col-span-5">
              <div className="double-bezel hover-lift">
                <div className="double-bezel-inner p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                    <div className="flex items-center gap-2">
                      <span className="pulse-dot" />
                      <span className="text-xs font-bold text-[var(--text-primary)]">
                        Live Reconciliation Sandbox
                      </span>
                    </div>
                    <Badge variant="success" className="text-[10px] font-bold">
                      VERIFIED RLS
                    </Badge>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between items-center text-[var(--text-secondary)]">
                      <span>Gross Sales (Shopify Delivered)</span>
                      <span className="font-mono font-bold text-[var(--text-primary)]">₹14,73,291</span>
                    </div>
                    <div className="flex justify-between items-center text-[var(--text-secondary)]">
                      <span>Manufacturing COGS</span>
                      <span className="font-mono text-[var(--status-error-text)]">- ₹4,86,180</span>
                    </div>
                    <div className="flex justify-between items-center text-[var(--text-secondary)]">
                      <span>Meta & Google Ad Spend</span>
                      <span className="font-mono text-[var(--status-error-text)]">- ₹3,21,450</span>
                    </div>
                    <div className="flex justify-between items-center text-[var(--text-secondary)]">
                      <span>Courier Logistics & RTO Bleed</span>
                      <span className="font-mono text-[var(--status-warning-text)]">- ₹1,02,840</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-medium text-[var(--text-muted)] block">True Net Profit</span>
                      <span className="text-2xl font-black text-[var(--primary)] font-mono">₹5,62,821</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] font-medium text-[var(--text-muted)] block">Net Margin</span>
                      <span className="text-sm font-bold text-[var(--status-success-text)] font-mono">+38.2%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Asymmetric Bento 2.0 Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left pt-6">
            {/* Bento Box 1: Col-span 2 — True Net Profit Engine */}
            <div className="md:col-span-2 p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] hover-lift space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl bg-[var(--primary-tint)] border border-[var(--status-success-border)] flex items-center justify-center text-[var(--primary)] shadow-sm">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-mono text-[var(--text-muted)]">Single Source of Truth</span>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-bold text-base text-[var(--text-primary)]">
                  Automated Multi-Channel Net Profit Reconciliation
                </h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-xl">
                  Reconciles gross sales against product bills-of-materials (COGS), multi-ad network spend, courier NDR losses, and gateway deductions. Stop flying blind on revenue.
                </p>
              </div>
            </div>

            {/* Bento Box 2: Col-span 1 — RTO Prevention */}
            <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] hover-lift space-y-4">
              <div className="w-11 h-11 rounded-xl bg-[var(--primary-tint)] border border-[var(--status-success-border)] flex items-center justify-center text-[var(--primary)] shadow-sm">
                <Truck className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-bold text-sm text-[var(--text-primary)]">
                  RTO & NDR Prevention
                </h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Real-time webhook ingestion for courier non-delivery reports (NDR). Identifies repeat-return postcodes to protect margins before dispatch.
                </p>
              </div>
            </div>

            {/* Bento Box 3: Col-span 1 — Storefront Ingestion Stream */}
            <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] hover-lift space-y-4">
              <div className="w-11 h-11 rounded-xl bg-[var(--primary-tint)] border border-[var(--status-success-border)] flex items-center justify-center text-[var(--primary)] shadow-sm">
                <Layers className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-bold text-sm text-[var(--text-primary)]">
                  Storefront Ingestion Stream
                </h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Deep Shopify Admin REST and GraphQL integration with automated HMAC signature verification for seamless live order processing.
                </p>
              </div>
            </div>

            {/* Bento Box 4: Col-span 2 — Tenant-Isolated Architecture */}
            <div className="md:col-span-2 p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] hover-lift space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl bg-[var(--primary-tint)] border border-[var(--status-success-border)] flex items-center justify-center text-[var(--primary)] shadow-sm">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-mono text-[var(--text-muted)]">1 GSTIN = 1 Workspace</span>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-bold text-base text-[var(--text-primary)]">
                  Tenant-Isolated PostgreSQL Architecture
                </h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-xl">
                  Built on strict PostgreSQL Row Level Security (RLS) policies. Every query is scoped to your organization, guaranteeing 100% confidential data boundaries.
                </p>
              </div>
            </div>
          </div>
        </main>

        <footer className="w-full max-w-6xl mx-auto pt-8 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--text-muted)] gap-2">
          <span>NexoraPad • Unified Commerce Intelligence OS</span>
          <span>Enterprise-Grade D2C Growth Platform</span>
        </footer>
      </div>
    );
  }

  // Completed Onboarded State
  return (
    <div className="min-h-[100dvh] flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8">
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between pb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white font-bold text-base shadow-sm">
            N
          </div>
          <div className="flex items-center">
            <span className="font-bold tracking-tight text-base text-[var(--text-primary)]">
              Nexora<span className="text-[var(--primary)]">Pad</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isSubscribed ? (
            <Link href="/dashboard">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Open Dashboard
              </Button>
            </Link>
          ) : (
            <Link href="/subscription">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Choose Plan
              </Button>
            </Link>
          )}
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
            <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--status-error-bg)] border-2 border-[var(--status-error-border)] space-y-3 animate-fade-in">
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
                  size="md"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                >
                  Close
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="md"
                  isLoading={isDeleting}
                  onClick={handleDeleteAllUserData}
                  leftIcon={<Trash2 className="w-4 h-4" />}
                >
                  Yes, Delete All My Data
                </Button>
              </div>
            </div>
          ) : null}

          <div className="pt-2 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[var(--text-muted)] border-t border-[var(--border-subtle)]">
            <span>Production Environment • PostgreSQL RLS Enforced</span>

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

function HomeContent() {
  const searchParams = useSearchParams();
  const shop = searchParams.get('shop');
  const host = searchParams.get('host');
  const embedded = searchParams.get('embedded');

  // Detect embedded Shopify App context (via query params or myshopify subdomain)
  if (shop && (embedded === '1' || host || shop.includes('.myshopify.com'))) {
    return <ShopifyEmbeddedBridge shop={shop} host={host} />;
  }

  return <HomeLandingView />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)]">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--primary)]" />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}

