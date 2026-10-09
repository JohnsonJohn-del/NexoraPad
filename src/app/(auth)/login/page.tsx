'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { AuthCard } from '@/components/auth/auth-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { GoogleAuthButton } from '@/components/auth/google-button';
import { validateEmail } from '@/lib/validation/auth';
import { Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const errorParam = searchParams.get('error');
    if (errorParam === 'oauth_exchange_failed') {
      setAuthError('Google sign-in authorization could not be completed. Please try again.');
    } else if (errorParam) {
      setAuthError(decodeURIComponent(errorParam));
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const newErrors: { [key: string]: string } = {};

    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      newErrors.email = emailValidation.error || 'Invalid email address.';
    }

    if (!password) {
      newErrors.password = 'Password is required.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const supabase = createClient();
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        setAuthError(error.message);
        return;
      }

      if (authData?.user) {
        // Query profile specifically for this user
        const { data: profile } = await supabase
          .from('profiles')
          .select('onboarding_status, current_step')
          .eq('id', authData.user.id)
          .maybeSingle();

        if (profile && profile.onboarding_status === 'completed') {
          if (authData.user.user_metadata?.onboarding_status !== 'completed') {
            await supabase.auth.updateUser({
              data: { onboarding_status: 'completed' },
            });
          }

          if (authData.user.user_metadata?.subscription_status === 'active') {
            router.push('/dashboard');
          } else {
            router.push('/subscription');
          }
        } else {
          router.push('/onboarding');
        }
      } else {
        router.push('/onboarding');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred during sign-in.';
      setAuthError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to your NexoraPad operational workspace"
    >
      {authError && (
        <div
          role="alert"
          className="mb-5 p-3 rounded-[var(--radius-md)] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2.5 text-xs text-[var(--status-error-text)] animate-fade-in"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{authError}</span>
        </div>
      )}

      <div className="space-y-4">
        <GoogleAuthButton mode="signin" />

        <div className="relative flex items-center justify-center my-4">
          <div className="border-t border-[var(--border-subtle)] w-full" />
          <span className="bg-[var(--bg-surface)] px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] shrink-0">
            Or continue with email
          </span>
          <div className="border-t border-[var(--border-subtle)] w-full" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="login-email"
            label="Work Email"
            type="email"
            placeholder="name@brand.com"
            value={email}
            autoFocus
            autoComplete="email"
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
            }}
            error={errors.email}
            leftIcon={<Mail className="w-4 h-4" />}
            requiredIndicator
          />

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="login-password" className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Password <span className="text-[var(--status-error-text)] ml-0.5">*</span>
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[var(--primary)] hover:text-[var(--primary-hover)] hover:underline focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)] focus-visible:outline-none rounded-xs transition-colors"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              autoComplete="current-password"
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
              }}
              error={errors.password}
              leftIcon={<Lock className="w-4 h-4" />}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full h-11 text-sm font-semibold mt-2 shadow-[var(--shadow-xs)]"
            isLoading={loading}
          >
            Sign In to Workspace
          </Button>
        </form>

        <div className="pt-2 text-center text-xs text-[var(--text-secondary)]">
          Don&apos;t have an account?{' '}
          <Link
            href="/signup"
            className="font-semibold text-[var(--primary)] hover:text-[var(--primary-hover)] hover:underline ml-0.5 transition-colors"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </AuthCard>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-[var(--bg-canvas)]">
          <Loader2 className="w-8 h-8 text-[var(--primary)] animate-spin" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
