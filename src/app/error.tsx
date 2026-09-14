'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error('Unhandled Next.js application error:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4 text-slate-100">
      <Card className="max-w-md border-rose-900/50 bg-slate-900/90">
        <CardHeader>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10 text-rose-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <CardTitle className="mt-4 text-xl">Something went wrong</CardTitle>
          <CardDescription>
            An unexpected error occurred while processing your request.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="rounded-lg bg-slate-950 p-3 font-mono text-xs text-rose-300">
            {error.message || 'Unknown error occurred'}
          </p>
          <div className="flex gap-3">
            <Button onClick={reset} variant="primary" size="sm">
              Try Again
            </Button>
            <Button onClick={() => window.location.href = '/'} variant="secondary" size="sm">
              Go Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
