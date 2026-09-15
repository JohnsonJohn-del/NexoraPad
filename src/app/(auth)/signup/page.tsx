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
import { Mail, Lock, User, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSuccessMessage(null);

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
        // Automatically signed in (e.g. if email confirmation disabled or immediate)
        router.push('/onboarding');
      } else {
        setSuccessMessage(
          'Verification email sent! Please check your inbox and click the verification link to proceed.'
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred during signup.';
      setAuthError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Start your unified commerce intelligence journey"
    >
      {authError && (
        <div className="mb-5 p-3 rounded-[var(--radius-md)] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2 text-xs text-[var(--status-error-text)]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{authError}</span>
        </div>
      )}

      {successMessage ? (
        <div className="p-4 rounded-[var(--radius-md)] bg-[var(--status-success-bg)] border border-[var(--status-success-border)] text-center space-y-3">
          <CheckCircle2 className="w-8 h-8 text-[var(--status-success-text)] mx-auto" />
          <h3 className="font-semibold text-sm text-[var(--text-primary)]">
            Check your email
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            {successMessage}
          </p>
          <div className="pt-2">
            <Link
              href="/login"
              className="text-xs font-semibold text-[var(--primary)] hover:underline"
            >
              Return to login
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <GoogleAuthButton mode="signup" />

          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-[var(--border-subtle)] w-full" />
            <span className="bg-[var(--bg-surface)] px-3 text-xs uppercase tracking-wider text-[var(--text-muted)] shrink-0">
              Or with email
            </span>
            <div className="border-t border-[var(--border-subtle)] w-full" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              placeholder="e.g. George Kennedy"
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

            <div className="space-y-1">
              <label className="flex items-start gap-2 text-xs text-[var(--text-secondary)] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => {
                    setAgreedToTerms(e.target.checked);
                    if (errors.terms) setErrors((prev) => ({ ...prev, terms: '' }));
                  }}
                  className="mt-0.5 rounded-[var(--radius-sm)] border-[var(--border-strong)] text-[var(--primary)] focus:ring-[var(--primary-ring)]"
                />
                <span>
                  I agree to the{' '}
                  <span className="text-[var(--primary)] hover:underline font-medium">Terms of Service</span>{' '}
                  and{' '}
                  <span className="text-[var(--primary)] hover:underline font-medium">Privacy Policy</span>.
                </span>
              </label>
              {errors.terms && (
                <p className="text-xs text-[var(--status-error-text)] font-medium">
                  {errors.terms}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full h-11 text-sm font-semibold mt-2"
              isLoading={loading}
            >
              Create Merchant Account
            </Button>
          </form>

          <div className="pt-2 text-center text-xs text-[var(--text-secondary)]">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-semibold text-[var(--primary)] hover:underline ml-0.5"
            >
              Sign In
            </Link>
          </div>
        </div>
      )}
    </AuthCard>
  );
}
