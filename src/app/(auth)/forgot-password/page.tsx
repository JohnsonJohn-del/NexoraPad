'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { AuthCard } from '@/components/auth/auth-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { validateEmail } from '@/lib/validation/auth';
import {
  Mail,
  CheckCircle2,
  ArrowLeft,
  AlertCircle,
  KeyRound,
  RotateCcw,
} from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      setError(emailValidation.error || 'Please enter a valid email address.');
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const origin = typeof window !== 'undefined' ? window.location.origin : '';

      await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${origin}/reset-password`,
      });

      // Anti-enumeration security: Always display success confirmation
      setSubmittedEmail(email.trim().toLowerCase());
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An error occurred. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!submittedEmail) return;
    try {
      setResending(true);
      const supabase = createClient();
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      await supabase.auth.resetPasswordForEmail(submittedEmail, {
        redirectTo: `${origin}/reset-password`,
      });
      setResendSuccess(true);
      setTimeout(() => setResendSuccess(false), 4000);
    } catch {
      // Keep UI clean
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthCard
      title={submittedEmail ? 'Recovery link sent' : 'Reset your password'}
      subtitle={
        submittedEmail
          ? 'Check your work inbox to set a new password'
          : 'We will dispatch a secure recovery link to your work email'
      }
    >
      {submittedEmail ? (
        <div className="space-y-6 animate-modal-in">
          {/* Visual Header */}
          <div className="text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--primary-tint)] border border-[var(--status-success-border)] flex items-center justify-center text-[var(--primary)] shadow-[var(--shadow-xs)]">
              <KeyRound className="w-7 h-7" />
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
              <span>Password Reset Instructions</span>
            </div>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              If an active account is registered with this email, you will receive a secure password reset link. The link expires in 1 hour.
            </p>
            <div className="pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] flex items-center justify-between">
              <span>Didn&apos;t receive it? Check spam.</span>
              <button
                type="button"
                disabled={resending || resendSuccess}
                onClick={handleResend}
                className="font-semibold text-[var(--primary)] hover:text-[var(--primary-hover)] hover:underline inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{resendSuccess ? 'Link Resent!' : resending ? 'Sending...' : 'Resend Link'}</span>
              </button>
            </div>
          </div>

          {/* Return Action */}
          <div className="pt-1">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 w-full h-11 rounded-[var(--radius-md)] border border-[var(--border-strong)] hover:border-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] text-sm font-semibold text-[var(--text-primary)] transition-[border-color,background-color,color] duration-150 shadow-[var(--shadow-xs)]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Sign In</span>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-[var(--radius-md)] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2.5 text-xs text-[var(--status-error-text)] animate-fade-in"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Input
            label="Work Email"
            type="email"
            placeholder="name@brand.com"
            value={email}
            autoFocus
            autoComplete="email"
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            leftIcon={<Mail className="w-4 h-4" />}
            requiredIndicator
          />

          <Button
            type="submit"
            variant="primary"
            className="w-full h-11 text-sm font-semibold shadow-[var(--shadow-xs)]"
            isLoading={loading}
          >
            Send Password Recovery Link
          </Button>

          <div className="text-center pt-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </form>
      )}
    </AuthCard>
  );
}
