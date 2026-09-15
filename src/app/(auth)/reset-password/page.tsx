'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { AuthCard } from '@/components/auth/auth-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { PasswordStrengthMeter } from '@/components/auth/password-strength';
import { evaluatePasswordStrength } from '@/lib/validation/auth';
import { Lock, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const newErrors: { [key: string]: string } = {};

    const strength = evaluatePasswordStrength(password);
    if (strength.score < 2) {
      newErrors.password = 'Password must meet minimum security requirements.';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        setAuthError(error.message);
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 2500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An error occurred while resetting password.';
      setAuthError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title={success ? 'Password updated' : 'Set new password'}
      subtitle={
        success
          ? 'Your credentials have been updated securely'
          : 'Enter a strong new password for your NexoraPad merchant workspace'
      }
    >
      {authError && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-[var(--radius-md)] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2.5 text-xs text-[var(--status-error-text)] animate-in fade-in duration-200"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{authError}</span>
        </div>
      )}

      {success ? (
        <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
          <div className="text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--primary-tint)] border border-[var(--status-success-border)] flex items-center justify-center text-[var(--primary)] shadow-[var(--shadow-xs)]">
              <CheckCircle2 className="w-7 h-7 text-[var(--status-success-text)]" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Password Successfully Reset
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Your new password is now active. Automatically redirecting you to sign in...
              </p>
            </div>
          </div>

          <div className="pt-2">
            <Button
              type="button"
              variant="primary"
              className="w-full h-11 text-sm font-semibold shadow-[var(--shadow-xs)]"
              onClick={() => router.push('/login')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In Now
            </Button>
          </div>

          <p className="text-center text-[11px] text-[var(--text-muted)] flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--status-success-text)]" />
            <span>Session updated and encrypted</span>
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              label="New Password"
              type="password"
              placeholder="Enter new password"
              value={password}
              autoFocus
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
            label="Confirm New Password"
            type="password"
            placeholder="Re-enter new password"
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

          <Button
            type="submit"
            variant="primary"
            className="w-full h-11 text-sm font-semibold mt-2 shadow-[var(--shadow-xs)]"
            isLoading={loading}
          >
            Update Password & Sign In
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
