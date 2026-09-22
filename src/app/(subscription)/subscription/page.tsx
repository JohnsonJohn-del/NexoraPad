'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { SUBSCRIPTION_PLANS, formatINR } from '@/lib/subscription/plans';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Check,
  Store,
  Users,
  ShieldCheck,
  ArrowRight,
  Loader2,
  LogOut,
  Layers,
} from 'lucide-react';

export default function SubscriptionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState('');
  const [brandName, setBrandName] = useState('');

  // Active highlighted plan: defaults to 'growth' (recommended)
  const [activePlanId, setActivePlanId] = useState<string>('growth');

  // References to compute bounding box for continuous shared traveling green treatment
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [frameStyle, setFrameStyle] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    ready: boolean;
  }>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
  });

  const updateFramePosition = useCallback((targetPlanId: string) => {
    const container = containerRef.current;
    const targetCard = cardRefs.current[targetPlanId];
    if (container && targetCard) {
      const containerRect = container.getBoundingClientRect();
      const cardRect = targetCard.getBoundingClientRect();
      setFrameStyle({
        left: cardRect.left - containerRect.left,
        top: cardRect.top - containerRect.top,
        width: cardRect.width,
        height: cardRect.height,
        ready: true,
      });
    }
  }, []);

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        updateFramePosition(activePlanId);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [loading, activePlanId, updateFramePosition]);

  useEffect(() => {
    const handleResize = () => {
      updateFramePosition(activePlanId);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activePlanId, updateFramePosition]);

  useEffect(() => {
    async function checkAccess() {
      try {
        const supabase = createClient();
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (error || !user) {
          router.push('/login');
          return;
        }

        setUserEmail(user.email || '');

        // Verify onboarding completion
        const { data: profile } = await supabase
          .from('profiles')
          .select('onboarding_status')
          .eq('id', user.id)
          .maybeSingle();

        if (!profile || profile.onboarding_status !== 'completed') {
          router.push('/onboarding');
          return;
        }

        // Fetch brand name for personalized header
        const { data: biz } = await supabase
          .from('business_profiles')
          .select('brand_name')
          .eq('user_id', user.id)
          .maybeSingle();

        if (biz?.brand_name) {
          setBrandName(biz.brand_name);
        }

        // Check if already subscribed in user metadata
        if (user.user_metadata?.subscription_status === 'active') {
          router.push('/dashboard');
          return;
        }
      } catch {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    }

    checkAccess();
  }, [router]);

  const handleSelectPlan = (planId: string) => {
    router.push(`/payment?plan=${planId}`);
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8 animate-pulse">
        <header className="w-full max-w-6xl mx-auto flex items-center justify-between pb-8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--border-subtle)]" />
            <div className="w-24 h-5 rounded bg-[var(--border-subtle)]" />
          </div>
          <div className="w-20 h-9 rounded-lg bg-[var(--border-subtle)]" />
        </header>

        <main className="w-full max-w-6xl mx-auto my-auto space-y-10 py-6">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <div className="w-64 h-8 rounded-lg bg-[var(--border-subtle)] mx-auto" />
            <div className="w-96 h-4 rounded bg-[var(--border-subtle)] mx-auto" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="p-6 sm:p-7 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-6"
              >
                <div className="space-y-3">
                  <div className="w-28 h-6 rounded bg-[var(--border-subtle)]" />
                  <div className="w-48 h-4 rounded bg-[var(--border-subtle)]" />
                  <div className="w-32 h-9 rounded bg-[var(--border-subtle)]" />
                </div>
                <div className="h-20 rounded-lg bg-[var(--bg-surface-subtle)]" />
                <div className="space-y-2">
                  <div className="w-full h-3 rounded bg-[var(--border-subtle)]" />
                  <div className="w-3/4 h-3 rounded bg-[var(--border-subtle)]" />
                  <div className="w-5/6 h-3 rounded bg-[var(--border-subtle)]" />
                </div>
                <div className="w-full h-11 rounded-xl bg-[var(--border-subtle)]" />
              </div>
            ))}
          </div>
        </main>

        <footer className="w-full max-w-6xl mx-auto pt-8 border-t border-[var(--border-subtle)] flex items-center justify-between">
          <div className="w-48 h-3 rounded bg-[var(--border-subtle)]" />
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8">
      {/* Header */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between pb-8">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white font-bold text-base shadow-sm">
            N
          </div>
          <div className="flex items-center">
            <span className="font-bold tracking-tight text-lg text-[var(--text-primary)]">
              Nexora<span className="text-[var(--primary)]">Pad</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-block text-xs text-[var(--text-muted)]">
            Signed in as <strong className="text-[var(--text-secondary)]">{userEmail}</strong>
          </span>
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

      {/* Main Subscription Container */}
      <main id="main-content" className="w-full max-w-6xl mx-auto my-auto space-y-10 py-6">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Choose Your Growth Plan{brandName ? ` for ${brandName}` : ''}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            All plans include core multi-tenant security, Indian tax (GST) normalization, and automated order ingestion. Upgrade or switch plans anytime.
          </p>
        </div>

        {/* 3 Pricing Cards Grid with Traveling Shared Frame Container */}
        <div
          ref={containerRef}
          onMouseLeave={() => setActivePlanId('growth')}
          className="relative grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
        >
          {/* Shared Traveling Green Treatment Frame & Coordinated Recommended Marker */}
          {frameStyle.ready && (
            <div
              className="hidden md:block absolute pointer-events-none z-20 rounded-[var(--radius-lg)] border-2 border-[var(--primary)] shadow-[0_12px_32px_rgba(0,128,96,0.16)] transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
              style={{
                transform: `translate3d(${frameStyle.left}px, ${frameStyle.top}px, 0)`,
                width: `${frameStyle.width}px`,
                height: `${frameStyle.height}px`,
              }}
            >
              {/* The Coordinated Dynamic Recommended Marker */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[var(--primary)] text-white text-[11px] font-bold tracking-wider uppercase shadow-sm flex items-center gap-1.5 transition-transform duration-200">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span>Recommended</span>
              </div>
            </div>
          )}

          {SUBSCRIPTION_PLANS.map((plan) => {
            const isActive = activePlanId === plan.id;
            const isDefaultRecommended = plan.id === 'growth';

            return (
              <div
                ref={(el) => {
                  cardRefs.current[plan.id] = el;
                }}
                key={plan.id}
                tabIndex={0}
                onMouseEnter={() => setActivePlanId(plan.id)}
                onFocus={() => setActivePlanId(plan.id)}
                className={`relative flex flex-col justify-between p-6 sm:p-7 rounded-[var(--radius-lg)] border transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)] ${
                  isActive
                    ? 'border-transparent bg-[var(--bg-surface)] shadow-[var(--shadow-md)] md:-translate-y-1'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]'
                }`}
              >
                {/* Mobile Fallback Recommended Badge (for narrow screens where cards stack vertically) */}
                {isActive && (
                  <div className="md:hidden absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[var(--primary)] text-white text-[11px] font-bold tracking-wider uppercase shadow-sm">
                    Recommended
                  </div>
                )}

                {/* Receded Default Marker on Plan 2 when hovered away */}
                {isDefaultRecommended && (
                  <div
                    className={`hidden md:block absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase transition-all duration-300 pointer-events-none ${
                      isActive
                        ? 'opacity-0 scale-75'
                        : 'opacity-70 scale-90 bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
                    }`}
                  >
                    Default Choice
                  </div>
                )}

                <div className="space-y-6">
                  {/* Plan Title & Pricing */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-bold text-[var(--text-primary)]">
                        {plan.name}
                      </h2>
                      <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
                        {plan.badge}
                      </span>
                    </div>

                    <p className="text-xs text-[var(--text-secondary)] leading-normal min-h-[32px]">
                      {plan.tagline}
                    </p>

                    <div className="pt-2 flex items-baseline gap-1">
                      <span className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] font-mono">
                        {formatINR(plan.priceMonthlyINR)}
                      </span>
                      <span className="text-xs text-[var(--text-muted)] font-medium">
                        / month
                      </span>
                    </div>
                    <span className="inline-block text-[11px] text-[var(--text-muted)] font-mono">
                      + 18% GST (Tax invoice included)
                    </span>
                  </div>

                  {/* Core Commerce Capacity Allocations (Stores & Seats as heroes, AI de-emphasized) */}
                  <div className="grid grid-cols-2 gap-3 pt-3 pb-3 border-y border-[var(--border-subtle)]">
                    <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <div className="w-7 h-7 rounded-md bg-[var(--primary-tint)] flex items-center justify-center shrink-0">
                        <Store className="w-3.5 h-3.5 text-[var(--primary)]" />
                      </div>
                      <div>
                        <span className="block text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">
                          Store Limit
                        </span>
                        <strong className="text-[var(--text-primary)] font-semibold">
                          {plan.storesAllowed} {plan.storesAllowed === 1 ? 'Store' : 'Stores'}
                        </strong>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <div className="w-7 h-7 rounded-md bg-[var(--primary-tint)] flex items-center justify-center shrink-0">
                        <Users className="w-3.5 h-3.5 text-[var(--primary)]" />
                      </div>
                      <div>
                        <span className="block text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">
                          Team Seats
                        </span>
                        <strong className="text-[var(--text-primary)] font-semibold">
                          {plan.usersAllowed} Users
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Feature Checklist */}
                  <div className="space-y-2.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Included Capabilities
                    </div>
                    <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[var(--primary)] shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Plan Selection CTA */}
                <div className="pt-6 mt-6 border-t border-[var(--border-subtle)]">
                  <Button
                    variant={isActive ? 'primary' : 'outline'}
                    size="md"
                    className="w-full font-semibold transition-all duration-200 shadow-[var(--shadow-xs)]"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    onClick={() => handleSelectPlan(plan.id)}
                  >
                    Select {plan.name} Plan
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Security & Admin Control Callout */}
        <div className="p-4 rounded-[var(--radius-md)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-secondary)] shadow-[var(--shadow-xs)]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[var(--primary-tint)] text-[var(--primary)] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-[var(--text-primary)]">
                Admin Control & Permission Architecture
              </p>
              <p className="text-[var(--text-muted)] text-[11px]">
                As the founding administrator, you hold full master access. Role permissions for team members can be configured individually in workspace settings.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-[11px] font-mono text-[var(--text-muted)]">
            <Layers className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>1 GST = 1 Brand = RLS Isolated</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto pt-8 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--text-muted)] gap-2">
        <span>NexoraPad • Unified Commerce Intelligence OS</span>
        <span>Secure Payment Simulation Sandbox</span>
      </footer>
    </div>
  );
}
