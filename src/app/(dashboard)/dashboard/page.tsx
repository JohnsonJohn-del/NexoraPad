'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { TemporaryDashboardView } from '@/components/temporary-dashboard/temporary-dashboard-view';
import { getPlanById } from '@/lib/subscription/plans';
import { Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<{
    userEmail: string;
    brandName: string;
    planName: string;
    storesAllowed: number;
    aiCredits: number;
  } | null>(null);

  useEffect(() => {
    async function loadSession() {
      try {
        const supabase = createClient();
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          router.push('/login');
          return;
        }

        // 1. Verify Onboarding Status
        const { data: profile } = await supabase
          .from('profiles')
          .select('onboarding_status, full_name')
          .eq('id', user.id)
          .maybeSingle();

        if (!profile || profile.onboarding_status !== 'completed') {
          router.push('/onboarding');
          return;
        }

        // 2. Verify Subscription Status
        const subscriptionStatus = user.user_metadata?.subscription_status;
        if (subscriptionStatus !== 'active') {
          router.push('/subscription');
          return;
        }

        // 3. Load Brand Profile
        const { data: biz } = await supabase
          .from('business_profiles')
          .select('brand_name')
          .eq('user_id', user.id)
          .maybeSingle();

        const planId = user.user_metadata?.subscription_plan || 'growth';
        const plan = getPlanById(planId);

        setDashboardData({
          userEmail: user.email || '',
          brandName: biz?.brand_name || 'My D2C Brand',
          planName: plan?.name || user.user_metadata?.subscription_plan_name || 'Growth',
          storesAllowed: plan?.storesAllowed || user.user_metadata?.subscription_stores_allowed || 3,
          aiCredits: plan?.aiCreditsMonthly || user.user_metadata?.subscription_ai_credits || 250,
        });
      } catch {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    }

    loadSession();
  }, [router]);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (loading || !dashboardData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-canvas)] gap-3">
        <Loader2 className="w-8 h-8 text-[var(--primary)] animate-spin" />
        <p className="text-xs text-[var(--text-muted)] font-medium">
          Loading workspace dashboard...
        </p>
      </div>
    );
  }

  return (
    <TemporaryDashboardView
      userEmail={dashboardData.userEmail}
      brandName={dashboardData.brandName}
      planName={dashboardData.planName}
      storesAllowed={dashboardData.storesAllowed}
      aiCredits={dashboardData.aiCredits}
      onSignOut={handleSignOut}
    />
  );
}
