'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/card';
import { StepIndicator, Step } from '@/components/onboarding/step-indicator';
import { StepContact, ContactData } from '@/components/onboarding/step-contact';
import { StepBusiness, BusinessData } from '@/components/onboarding/step-business';
import { StepIdentity, IdentityData } from '@/components/onboarding/step-identity';
import { StepReview, PersistedProfileReview } from '@/components/onboarding/step-review';
import { Loader2, LogOut, AlertCircle, CheckCircle2 } from 'lucide-react';

const STEPS: Step[] = [
  { id: 1, title: 'Contact', description: 'Personal identity' },
  { id: 2, title: 'Brand', description: 'Commerce profile' },
  { id: 3, title: 'Tax ID', description: 'GSTIN / PAN' },
  { id: 4, title: 'Review', description: 'Persisted summary' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const [contactData, setContactData] = useState<Partial<ContactData>>({});
  const [businessData, setBusinessData] = useState<Partial<BusinessData>>({});
  const [identityData, setIdentityData] = useState<Partial<IdentityData>>({ idType: 'GSTIN' });
  const [persistedReview, setPersistedReview] = useState<PersistedProfileReview | null>(null);

  // Load existing session and profile state
  const loadProfileState = useCallback(async () => {
    try {
      setLoadingInitial(true);
      setErrorMessage(null);
      const supabase = createClient();

      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        router.push('/login');
        return;
      }

      // Fetch profile safely
      let { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (!profile) {
        // Auto-provision profile row if not yet created by database trigger
        const { data: newProfile } = await supabase
          .from('profiles')
          .upsert(
            {
              id: user.id,
              email: user.email || '',
              full_name: user.user_metadata?.full_name || user.user_metadata?.name || '',
              onboarding_status: 'in_progress',
              current_step: 1,
            },
            { onConflict: 'id' }
          )
          .select()
          .maybeSingle();
        profile = newProfile;
      }

      // Fetch business profile if exists
      const { data: businessProfile } = await supabase
        .from('business_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (profile) {
        setContactData({
          fullName: profile.full_name || user.user_metadata?.full_name || user.user_metadata?.name || '',
          phone: profile.phone || '',
          roleTitle: profile.role_title || 'Founder / CEO',
        });

        if (profile.onboarding_status === 'completed') {
          router.push('/');
          return;
        }

        if (profile.current_step && profile.current_step >= 1 && profile.current_step <= 4) {
          setCurrentStep(profile.current_step);
        }
      } else {
        setContactData({
          fullName: user.user_metadata?.full_name || user.user_metadata?.name || '',
          phone: '',
          roleTitle: 'Founder / CEO',
        });
      }

      if (businessProfile) {
        setBusinessData({
          brandName: businessProfile.brand_name || '',
          businessType: businessProfile.business_type || '',
          category: businessProfile.category || '',
          storeUrl: businessProfile.store_url || '',
        });

        setIdentityData({
          idType: (businessProfile.id_type as 'GSTIN' | 'PAN') || 'GSTIN',
          idNumber: businessProfile.id_number || '',
        });

        if (profile?.current_step === 4) {
          setPersistedReview({
            fullName: profile.full_name || '',
            email: user.email || '',
            phone: profile.phone || '',
            roleTitle: profile.role_title || '',
            brandName: businessProfile.brand_name || '',
            businessType: businessProfile.business_type || '',
            category: businessProfile.category || '',
            storeUrl: businessProfile.store_url || '',
            idType: businessProfile.id_type || 'GSTIN',
            idNumber: businessProfile.id_number || '',
          });
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load onboarding session.';
      setErrorMessage(msg);
    } finally {
      setLoadingInitial(false);
    }
  }, [router]);

  useEffect(() => {
    loadProfileState();
  }, [loadProfileState]);

  const handleStep1Contact = async (data: ContactData) => {
    setContactData(data);
    setActionLoading(true);
    setErrorMessage(null);
    setSuccessBanner(null);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        await supabase
          .from('profiles')
          .upsert({
            id: user.id,
            email: user.email || '',
            full_name: data.fullName,
            phone: data.phone,
            role_title: data.roleTitle,
            current_step: 2,
            updated_at: new Date().toISOString(),
          });
      }

      setCurrentStep(2);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save contact profile.';
      setErrorMessage(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const handleStep2Business = async (data: BusinessData) => {
    setBusinessData(data);
    setActionLoading(true);
    setErrorMessage(null);
    setSuccessBanner(null);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        await supabase
          .from('profiles')
          .update({
            current_step: 3,
            updated_at: new Date().toISOString(),
          })
          .eq('id', user.id);
      }

      setCurrentStep(3);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update business profile.';
      setErrorMessage(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const handleStep3Identity = async (data: IdentityData) => {
    setIdentityData(data);
    setActionLoading(true);
    setErrorMessage(null);
    setSuccessBanner(null);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      // 1. Update profiles table
      await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          email: user.email || '',
          full_name: contactData.fullName || '',
          phone: contactData.phone || '',
          role_title: contactData.roleTitle || '',
          current_step: 4,
          updated_at: new Date().toISOString(),
        });

      // 2. Upsert business_profiles table
      const { error: bizError } = await supabase
        .from('business_profiles')
        .upsert({
          user_id: user.id,
          brand_name: businessData.brandName || '',
          business_type: businessData.businessType || '',
          category: businessData.category || '',
          store_url: businessData.storeUrl || '',
          id_type: data.idType,
          id_number: data.idNumber,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id' });

      if (bizError) {
        throw new Error(bizError.message);
      }

      // 3. Read back freshly persisted record from Supabase for review
      const { data: refreshedProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      const { data: refreshedBiz } = await supabase
        .from('business_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (refreshedProfile && refreshedBiz) {
        setPersistedReview({
          fullName: refreshedProfile.full_name || '',
          email: user.email || '',
          phone: refreshedProfile.phone || '',
          roleTitle: refreshedProfile.role_title || '',
          brandName: refreshedBiz.brand_name || '',
          businessType: refreshedBiz.business_type || '',
          category: refreshedBiz.category || '',
          storeUrl: refreshedBiz.store_url || '',
          idType: refreshedBiz.id_type || 'GSTIN',
          idNumber: refreshedBiz.id_number || '',
        });
      }

      setCurrentStep(4);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to persist business identity to database.';
      setErrorMessage(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const handleFinishOnboarding = async () => {
    setActionLoading(true);
    setErrorMessage(null);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        await supabase
          .from('profiles')
          .update({
            onboarding_status: 'completed',
            current_step: 4,
            updated_at: new Date().toISOString(),
          })
          .eq('id', user.id);

        // Sync to auth user_metadata for edge middleware performance
        await supabase.auth.updateUser({
          data: {
            onboarding_status: 'completed',
          },
        });
      }

      router.push('/subscription');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to complete onboarding.';
      setErrorMessage(msg);
    } finally {
      setActionLoading(false);
    }
  };

  // Delete all user and business data permanently
  const handleDeleteAllData = async () => {
    setIsDeleting(true);
    setErrorMessage(null);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      // 1. Delete from business_profiles
      await supabase
        .from('business_profiles')
        .delete()
        .eq('user_id', user.id);

      // 2. Reset profiles record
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

      // 3. Clear local state
      setBusinessData({});
      setIdentityData({ idType: 'GSTIN', idNumber: '' });
      setPersistedReview(null);
      setContactData((prev) => ({
        fullName: prev.fullName || user.user_metadata?.full_name || '',
        phone: '',
        roleTitle: 'Founder / CEO',
      }));

      setCurrentStep(1);
      setSuccessBanner('All business and profile data has been permanently deleted from the database. You can start fresh.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete data. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (loadingInitial) {
    return (
      <div className="min-h-[100dvh] flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8 animate-pulse">
        <header className="w-full max-w-4xl mx-auto flex items-center justify-between pb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--border-subtle)]" />
            <div className="w-24 h-5 rounded bg-[var(--border-subtle)]" />
          </div>
          <div className="w-20 h-9 rounded-md bg-[var(--border-subtle)]" />
        </header>

        <main className="w-full max-w-2xl mx-auto my-auto py-4 space-y-6">
          {/* Step Indicator Skeleton */}
          <div className="flex items-center justify-between gap-4 py-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[var(--border-subtle)]" />
                <div className="w-16 h-3 rounded bg-[var(--border-subtle)] hidden sm:block" />
              </div>
            ))}
          </div>

          {/* Form Card Skeleton */}
          <div className="p-6 sm:p-8 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-5">
            <div className="space-y-2">
              <div className="w-48 h-6 rounded bg-[var(--border-subtle)]" />
              <div className="w-72 h-4 rounded bg-[var(--border-subtle)]" />
            </div>
            <div className="space-y-4 pt-2">
              <div className="h-11 rounded-xl bg-[var(--bg-surface-subtle)]" />
              <div className="h-11 rounded-xl bg-[var(--bg-surface-subtle)]" />
              <div className="h-11 rounded-xl bg-[var(--bg-surface-subtle)]" />
            </div>
            <div className="w-36 h-11 rounded-xl bg-[var(--border-subtle)] ml-auto" />
          </div>
        </main>

        <footer className="w-full max-w-4xl mx-auto pt-6 border-t border-[var(--border-subtle)] flex items-center justify-between">
          <div className="w-48 h-3 rounded bg-[var(--border-subtle)]" />
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8 transition-colors">
      {/* Top Application Header */}
      <header className="w-full max-w-4xl mx-auto flex items-center justify-between pb-6">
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
          <button
            onClick={handleSignOut}
            className="min-h-[44px] flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-3 py-1.5 rounded-lg hover:bg-[var(--bg-surface-subtle)] border border-transparent hover:border-[var(--border-subtle)] transition-colors cursor-pointer"
            title="Sign Out"
            aria-label="Sign Out of session"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Form Center */}
      <main id="main-content" className="w-full max-w-2xl mx-auto my-auto py-4">
        {errorMessage && (
          <div className="mb-6 p-3 rounded-[var(--radius-md)] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2 text-xs text-[var(--status-error-text)]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successBanner && (
          <div className="mb-6 p-3 rounded-[var(--radius-md)] bg-[var(--status-success-bg)] border border-[var(--status-success-border)] flex items-start gap-2 text-xs text-[var(--status-success-text)]">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successBanner}</span>
          </div>
        )}

        <StepIndicator steps={STEPS} currentStep={currentStep} />

        <Card className="w-full border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {currentStep === 1 && (
            <StepContact
              initialData={contactData}
              onNext={handleStep1Contact}
              isLoading={actionLoading}
            />
          )}

          {currentStep === 2 && (
            <StepBusiness
              initialData={businessData}
              onNext={handleStep2Business}
              onBack={() => setCurrentStep(1)}
              isLoading={actionLoading}
            />
          )}

          {currentStep === 3 && (
            <StepIdentity
              initialData={identityData}
              onNext={handleStep3Identity}
              onBack={() => setCurrentStep(2)}
              isLoading={actionLoading}
            />
          )}

          {currentStep === 4 && persistedReview && (
            <StepReview
              persistedData={persistedReview}
              onComplete={handleFinishOnboarding}
              onDeleteData={handleDeleteAllData}
              isLoading={actionLoading}
              isDeleting={isDeleting}
            />
          )}
        </Card>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-2xl mx-auto pt-6 text-center text-xs text-[var(--text-muted)]">
        <span>NexoraPad D2C Growth OS • Merchant Onboarding Layer</span>
      </footer>
    </div>
  );
}
