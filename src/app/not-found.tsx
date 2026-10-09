'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-[var(--bg-canvas)] p-4">
      <Card className="max-w-md w-full text-center space-y-4 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8">
        <span className="text-4xl font-extrabold font-mono text-[var(--primary)]">404</span>
        <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Page Not Found
        </h1>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          The page or route you are looking for does not exist or has been moved in your workspace.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link href="/">
            <Button variant="primary" size="md" leftIcon={<Home className="w-4 h-4" />}>
              Return Home
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="md" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Sign In
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
