'use client';

import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error securely for diagnostics
    console.error('Unhandled Application Error:', error);
  }, [error]);

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-[var(--bg-canvas)] p-4">
      <Card className="max-w-md w-full text-center space-y-4 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8">
        <div className="w-12 h-12 rounded-full bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-center justify-center mx-auto text-[var(--status-error-text)]">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Something went wrong
        </h1>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          An unexpected error occurred while rendering this interface. Your data remains secure.
        </p>
        <div className="pt-2 flex justify-center">
          <Button
            variant="primary"
            size="md"
            onClick={() => reset()}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Try Again
          </Button>
        </div>
      </Card>
    </div>
  );
}
