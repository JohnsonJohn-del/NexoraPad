'use client';

import React, { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';
import { GoogleIcon } from './google-icon';

export function GoogleAuthButton({
  mode = 'signup',
  redirectTo = '/auth/callback',
}: {
  mode?: 'signin' | 'signup';
  redirectTo?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleAuth = async () => {
    try {
      setLoading(true);
      setError(null);
      const supabase = createClient();

      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${origin}${redirectTo}`,
          queryParams: {
            prompt: 'select_account',
            access_type: 'offline',
          },
        },
      });

      if (authError) {
        setError(authError.message);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred during Google sign-in.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-2">
      <Button
        type="button"
        variant="outline"
        className="w-full h-11 bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[var(--text-muted)] font-semibold text-sm shadow-[var(--shadow-xs)] transition-all"
        isLoading={loading}
        onClick={handleGoogleAuth}
        leftIcon={<GoogleIcon className="w-4 h-4" />}
      >
        {mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
      </Button>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 p-3 rounded-[var(--radius-sm)] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] text-xs text-[var(--status-error-text)]"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
