'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ThemeSwitcher } from '@/components/ui/theme-switcher';
import { useTheme } from '@/components/providers/theme-provider';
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
  const { theme } = useTheme();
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
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setWorkspace(null);
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!profile || profile.onboarding_status !== 'completed') {
        router.push('/onboarding');
        return;
      }

      const { data: biz } = await supabase
        .from('business_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      setWorkspace({
        fullName: profile.full_name || '',
        email: user.email || '',
        phone: profile.phone || '',
        roleTitle: profile.role_title || '',
        brandName: biz?.brand_name || '',
        businessType: biz?.business_type || '',
        category: biz?.category || '',
        storeUrl: biz?.store_url || '',
        idType: biz?.id_type || 'GSTIN',
        idNumber: biz?.id_number || '',
      });
    } catch {
      setWorkspace(null);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    checkUserSession();
  }, [checkUserSession]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showDeleteModal && !isDeleting) {
        setShowDeleteModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showDeleteModal, isDeleting]);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setWorkspace(null);
    router.push('/login');
  };

  const handleDeleteAllUserData = async () => {
    setIsDeleting(true);
    setErrorMessage(null);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      // 1. Delete business_profiles row
      await supabase
        .from('business_profiles')
        .delete()
        .eq('user_id', user.id);

      // 2. Reset profiles row
      await supabase
        .from('profiles')
        .update({
          phone: null,
          role_title: null,
          current_step: 1,
          onboarding_status: 'in_progress',
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      setWorkspace(null);
      setShowDeleteModal(false);
      router.push('/onboarding');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete data. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-canvas)]">
        <Loader2 className="w-8 h-8 text-[var(--primary)] animate-spin" />
        <p className="text-xs text-[var(--text-secondary)] mt-3 font-medium">
          Loading workspace...
        </p>
      </div>
    );
  }

  // Not signed in state
  if (!workspace) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8">
        <header className="w-full max-w-5xl mx-auto flex items-center justify-between pb-8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white font-bold text-base shadow-sm">
              N
            </div>
            <span className="font-bold tracking-tight text-lg text-[var(--text-primary)]">
              Nexora<span className="text-[var(--primary)]">Pad</span>
            </span>
          </div>

          <ThemeSwitcher />
        </header>

        <main id="main-content" className="w-full max-w-xl mx-auto my-auto text-center space-y-6">
          <Badge variant="info" size="md" className="mx-auto">
            <Sparkles className="w-3.5 h-3.5 text-[var(--primary)] mr-1" />
            <span>Unified Commerce Intelligence OS</span>
          </Badge>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)]">
            D2C Merchant Authentication & Progressive Onboarding
          </h1>

          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
            Experience our dual-theme onboarding system powered by Supabase Auth, PostgreSQL RLS, and structural Indian tax validation.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/signup" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full sm:w-auto px-8" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Get Started
              </Button>
            </Link>

            <Link href="/login" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto px-8">
                Sign In
              </Button>
            </Link>
          </div>
        </main>

        <footer className="w-full max-w-5xl mx-auto pt-8 text-center text-xs text-[var(--text-muted)]">
          <span>NexoraPad • Multi-Tenant D2C Growth OS</span>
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
          <div>
            <span className="font-bold tracking-tight text-base text-[var(--text-primary)]">
              Nexora<span className="text-[var(--primary)]">Pad</span>
            </span>
            <span className="hidden sm:inline-block ml-2 text-xs font-mono px-2 py-0.5 rounded-full bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
              {theme === 'commerce-rail' ? 'Commerce Rail' : 'Executive Precision'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ThemeSwitcher />
          <Button
            variant="outline"
            size="sm"
            onClick={handleSignOut}
            leftIcon={<LogOut className="w-3.5 h-3.5" />}
          >
            Sign Out
          </Button>
        </div>
      </header>      <main id="main-content" className="w-full max-w-2xl mx-auto my-auto py-6">
        {errorMessage && (
          <div className="mb-4 p-3 rounded-[var(--radius-md)] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2 text-xs text-[var(--status-error-text)]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <Card className="w-full border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <Badge variant="success" size="md" className="mb-2">
                Onboarding Completed
              </Badge>
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {workspace.brandName} Workspace
              </h1>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Your authenticated profile and merchant entity are persisted and ready.
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[var(--primary-tint)] flex items-center justify-center text-[var(--primary)] font-bold">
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
            <span>Toggle theme above to test both Commerce Rail & Executive Precision</span>
            
            <div className="flex items-center gap-4">
              <Link
                href="/onboarding"
                className="font-medium text-[var(--primary)] hover:underline"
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
