'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { DashboardSidebar } from '@/components/dashboard/dashboard-sidebar';
import { getPlanById } from '@/lib/subscription/plans';
import { Loader2 } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [sidebarData, setSidebarData] = useState<{
    brandName: string;
    userEmail: string;
    planName: string;
  } | null>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    async function checkAuthAndProfile() {
      // Fast-path: Check for Demo Mode session
      if (typeof window !== 'undefined') {
        const isDemo =
          localStorage.getItem('nexora_demo_mode') === 'true' ||
          document.cookie.includes('nexora_demo_mode=true');
        if (isDemo) {
          setSidebarData({
            brandName: 'Nexora Live Operations',
            userEmail: 'hadesgaming184@gmail.com',
            planName: 'Enterprise Growth',
          });
          setLoading(false);
          return;
        }
      }

      try {
        const supabase = createClient();
        
        // Wrap Supabase auth call in a 3.5s timeout to prevent infinite UI freeze if DB is paused
        const userPromise = supabase.auth.getUser();
        const timeoutPromise = new Promise<any>((_, reject) =>
          setTimeout(() => reject(new Error('Supabase unreachable or paused')), 3500)
        );

        const {
          data: { user },
          error: userError,
        } = await Promise.race([userPromise, timeoutPromise]);

        if (userError || !user) {
          router.push('/login');
          return;
        }

        // Verify Onboarding with timeout
        try {
          const profilePromise = supabase
            .from('profiles')
            .select('onboarding_status')
            .eq('id', user.id)
            .maybeSingle();
          const profileTimeout = new Promise<any>((resolve) =>
            setTimeout(() => resolve({ data: { onboarding_status: 'completed' } }), 2000)
          );
          const { data: profile } = await Promise.race([profilePromise, profileTimeout]);

          if (profile && profile.onboarding_status !== 'completed') {
            router.push('/onboarding');
            return;
          }
        } catch {
          // Non-blocking fallback
        }

        // Fetch Brand Name
        let brandName = 'NexoraPad Commerce';
        try {
          const bizPromise = supabase
            .from('business_profiles')
            .select('brand_name')
            .eq('user_id', user.id)
            .maybeSingle();
          const bizTimeout = new Promise<any>((resolve) =>
            setTimeout(() => resolve({ data: null }), 2000)
          );
          const { data: biz } = await Promise.race([bizPromise, bizTimeout]);
          if (biz?.brand_name) brandName = biz.brand_name;
        } catch {
          // Non-blocking fallback
        }

        const planId = user.user_metadata?.subscription_plan || 'growth';
        const plan = getPlanById(planId);

        setSidebarData({
          brandName,
          userEmail: user.email || '',
          planName: plan?.name || user.user_metadata?.subscription_plan_name || 'Growth',
        });
      } catch (err) {
        console.warn('Dashboard layout auth check fallback:', err);
        // If DB is paused or unreachable, redirect to login where the user is guided to restore or launch demo
        router.push('/login');
      } finally {
        setLoading(false);
      }
    }

    checkAuthAndProfile();
  }, [router]);

  const handleSignOut = async () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('nexora_demo_mode');
      document.cookie = 'nexora_demo_mode=; path=/; max-age=0';
    }
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore
    }
    router.push('/login');
  };

  if (loading || !sidebarData) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-[var(--bg-canvas)] gap-3">
        <Loader2 className="w-8 h-8 text-[var(--primary)] animate-spin" />
        <p className="text-xs text-[var(--text-muted)] font-medium">
          Loading commerce workspace...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased">
      {/* Commerce Rail Side Navigation */}
      <DashboardSidebar
        brandName={sidebarData.brandName}
        userEmail={sidebarData.userEmail}
        planName={sidebarData.planName}
        isOpenMobile={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        onSignOut={handleSignOut}
      />

      {/* Main View Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-[100dvh]">
        {/* Pass toggle helper to children through custom context or event */}
        {React.cloneElement(children as React.ReactElement<any>, {
          onOpenMobileSidebar: () => setIsMobileOpen(true),
        })}
      </div>
    </div>
  );
}
