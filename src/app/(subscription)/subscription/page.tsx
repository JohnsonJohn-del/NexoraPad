'use client';

import React, { useEffect, useState } from 'react';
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
  Sparkles,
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
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-canvas)] gap-3">
        <Loader2 className="w-8 h-8 text-[var(--primary)] animate-spin" />
        <p className="text-xs text-[var(--text-muted)] font-medium">
          Loading subscription options...
        </p>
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

        {/* 3 Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isPopular = plan.isPopular;

            return (
              <Card
                key={plan.id}
                className={`relative flex flex-col justify-between p-6 sm:p-7 rounded-[var(--radius-lg)] transition-all duration-200 ${
                  isPopular
                    ? 'border-2 border-[var(--primary)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] md:-translate-y-1'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]'
                }`}
              >
                {/* Recommended Badge */}
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[var(--primary)] text-white text-[11px] font-bold tracking-wider uppercase shadow-sm">
                    Most Popular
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

                  {/* High-Level Allocation Badges */}
                  <div className="grid grid-cols-2 gap-2 pt-1 pb-2 border-y border-[var(--border-subtle)]">
                    <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                      <Store className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                      <span>
                        <strong>{plan.storesAllowed}</strong> {plan.storesAllowed === 1 ? 'Store' : 'Stores'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                      <Users className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                      <span>
                        <strong>{plan.usersAllowed}</strong> Users
                      </span>
                    </div>

                    <div className="col-span-2 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                      <Sparkles className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                      <span>
                        <strong>{plan.aiCreditsMonthly.toLocaleString('en-IN')}</strong> AI Credits / mo
                      </span>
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
                    variant={isPopular ? 'primary' : 'outline'}
                    size="md"
                    className="w-full font-semibold shadow-[var(--shadow-xs)]"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    onClick={() => handleSelectPlan(plan.id)}
                  >
                    Select {plan.name} Plan
                  </Button>
                </div>
              </Card>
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
