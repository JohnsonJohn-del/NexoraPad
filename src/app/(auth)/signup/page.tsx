'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { AuthCard } from '@/components/auth/auth-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { PasswordStrengthMeter } from '@/components/auth/password-strength';
import { GoogleAuthButton } from '@/components/auth/google-button';
import { validateEmail, evaluatePasswordStrength } from '@/lib/validation/auth';
import {
  Mail,
  Lock,
  User,
  AlertCircle,
  CheckCircle2,
  Inbox,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const newErrors: { [key: string]: string } = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'Full name is required.';
    }

    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      newErrors.email = emailValidation.error || 'Invalid email address.';
    }

    const strength = evaluatePasswordStrength(password);
    if (strength.score < 2) {
      newErrors.password = 'Password must meet minimum security requirements.';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    if (!agreedToTerms) {
      newErrors.terms = 'Please accept the Terms of Service and Privacy Policy to continue.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const supabase = createClient();
      const origin = typeof window !== 'undefined' ? window.location.origin : '';

      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            name: fullName.trim(),
          },
          emailRedirectTo: `${origin}/auth/callback`,
        },
      });

      if (error) {
        setAuthError(error.message);
        return;
      }

      if (data.session) {
        // Immediate session (e.g. email confirmations disabled in local dev)
        router.push('/onboarding');
      } else {
        setSubmittedEmail(email.trim().toLowerCase());
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred during signup.';
      setAuthError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!submittedEmail) return;
    try {
      setResending(true);
      const supabase = createClient();
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      await supabase.auth.resend({
        type: 'signup',
        email: submittedEmail,
        options: {
          emailRedirectTo: `${origin}/auth/callback`,
        },
      });
      setResendSuccess(true);
      setTimeout(() => setResendSuccess(false), 4000);
    } catch {
      // Keep UX clean
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthCard
      title={submittedEmail ? 'Verify your email' : 'Create your account'}
      subtitle={
        submittedEmail
          ? 'Confirm your merchant identity to access NexoraPad'
          : 'Start your unified commerce intelligence journey'
      }
    >
      {authError && (
        <div
          role="alert"
          className="mb-5 p-3 rounded-[var(--radius-md)] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2.5 text-xs text-[var(--status-error-text)] animate-in fade-in duration-200"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{authError}</span>
        </div>
      )}

      {submittedEmail ? (
        <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
          {/* Visual Header */}
          <div className="text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--primary-tint)] border border-[var(--status-success-border)] flex items-center justify-center text-[var(--primary)] shadow-[var(--shadow-xs)]">
              <Inbox className="w-7 h-7" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] font-mono font-medium max-w-full truncate">
                <Mail className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                <span className="truncate">{submittedEmail}</span>
              </div>
            </div>
          </div>

          {/* Structured Guidance Box */}
          <div className="p-4 rounded-[var(--radius-md)] bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-3 text-xs">
            <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[var(--status-success-text)] shrink-0" />
              <span>Next Steps to Activate Your Workspace</span>
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-[var(--text-secondary)] leading-relaxed pl-1">
              <li>Open the verification email sent to your inbox.</li>
              <li>Click the secure <strong>Confirm Email</strong> button.</li>
              <li>You will automatically be routed to brand onboarding.</li>
            </ol>
            <div className="pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] flex items-center justify-between">
              <span>Didn&apos;t receive it? Check your spam folder.</span>
              <button
                type="button"
                disabled={resending || resendSuccess}
                onClick={handleResendConfirmation}
                className="font-semibold text-[var(--primary)] hover:text-[var(--primary-hover)] hover:underline inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{resendSuccess ? 'Resent!' : resending ? 'Sending...' : 'Resend Email'}</span>
              </button>
            </div>
          </div>

          {/* Primary Action Button */}
          <div className="space-y-3 pt-1">
            <Button
              type="button"
              variant="primary"
              className="w-full h-11 text-sm font-semibold shadow-[var(--shadow-xs)]"
              onClick={() => router.push('/login')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Proceed to Sign In
            </Button>

            <p className="text-center text-[11px] text-[var(--text-muted)] flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--status-success-text)]" />
              <span>Identity protected by Supabase Multi-Tenant RLS</span>
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <GoogleAuthButton mode="signup" />

          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-[var(--border-subtle)] w-full" />
            <span className="bg-[var(--bg-surface)] px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] shrink-0">
              Or continue with email
            </span>
            <div className="border-t border-[var(--border-subtle)] w-full" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              placeholder="e.g. John Doe"
              value={fullName}
              autoFocus
              autoComplete="name"
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
              }}
              error={errors.fullName}
              leftIcon={<User className="w-4 h-4" />}
              requiredIndicator
            />

            <Input
              label="Work Email"
              type="email"
              placeholder="name@brand.com"
              value={email}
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
              <Input
                label="Password"
                type="password"
                placeholder="Create a strong password"
                value={password}
                autoComplete="new-password"
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                }}
                error={errors.password}
                leftIcon={<Lock className="w-4 h-4" />}
                requiredIndicator
              />
              <PasswordStrengthMeter password={password} />
            </div>

            <Input
              label="Confirm Password"
              type="password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              autoComplete="new-password"
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: '' }));
              }}
              error={errors.confirmPassword}
              leftIcon={<Lock className="w-4 h-4" />}
              requiredIndicator
            />

            <div className="space-y-1 pt-1">
              <label className="min-h-[44px] px-2 py-1.5 rounded-lg hover:bg-[var(--bg-surface-subtle)] flex items-center gap-3 text-xs text-[var(--text-secondary)] cursor-pointer select-none transition-colors">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => {
                    setAgreedToTerms(e.target.checked);
                    if (errors.terms) setErrors((prev) => ({ ...prev, terms: '' }));
                  }}
                  className="w-4 h-4 rounded-[var(--radius-xs)] border-[var(--border-strong)] text-[var(--primary)] focus:ring-[var(--primary-ring)] cursor-pointer shrink-0"
                />
                <span className="leading-snug">
                  I agree to the{' '}
                  <span className="text-[var(--primary)] hover:underline font-medium">Terms of Service</span>{' '}
                  and{' '}
                  <span className="text-[var(--primary)] hover:underline font-medium">Privacy Policy</span>.
                </span>
              </label>
              {errors.terms && (
                <p role="alert" className="text-xs text-[var(--status-error-text)] font-medium pl-6">
                  {errors.terms}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full h-11 text-sm font-semibold mt-2 shadow-[var(--shadow-xs)]"
              isLoading={loading}
            >
              Create Merchant Account
            </Button>
          </form>

          <div className="pt-2 text-center text-xs text-[var(--text-secondary)]">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-semibold text-[var(--primary)] hover:text-[var(--primary-hover)] hover:underline ml-0.5 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      )}
    </AuthCard>
  );
}
