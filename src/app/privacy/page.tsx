import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Lock } from 'lucide-react';
import { Card } from '@/components/ui/card';

export const metadata = {
  title: 'Privacy Policy | NexoraPad',
  description: 'Merchant privacy and data handling practices for NexoraPad.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-[100dvh] bg-[var(--bg-canvas)] py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-between">
      <div className="max-w-3xl mx-auto w-full space-y-8">
        <div>
          <Link
            href="/signup"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:underline min-h-[44px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Registration</span>
          </Link>
          <div className="flex items-center gap-2 mt-4">
            <div className="w-9 h-9 rounded-xl bg-[var(--primary-tint)] flex items-center justify-center text-[var(--primary)]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">
                Privacy Policy
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                Last updated: October 2026 • Strict Merchant Data Privacy Standard
              </p>
            </div>
          </div>
        </div>

        <Card className="p-6 sm:p-8 space-y-6 text-xs text-[var(--text-secondary)] leading-relaxed border border-[var(--border-subtle)] bg-[var(--bg-surface)] rounded-[var(--radius-card-outer)]">
          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              1. Merchant Data Privacy & Zero Reselling Guarantee
            </h2>
            <p>
              NexoraPad does not sell, lease, or broker merchant transactional data, customer identities, or financial margins to third-party ad networks or brokers. Your data is used exclusively to power your unified operational intelligence desk.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              2. Data Isolation & Cryptographic Standards
            </h2>
            <p>
              All customer personal identifiers (PII) including email addresses and contact phone numbers are encrypted in transit via TLS 1.3 and at rest with AES-256 encryption. Database access is strictly sandboxed by multi-tenant Row Level Security.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              3. Connected Third-Party APIs
            </h2>
            <p>
              When integrating external APIs (Shopify Admin API, Meta Marketing API, Razorpay Webhooks), OAuth access tokens are encrypted and stored in secure credential storage vaults with zero client-side leakage.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              4. Merchant Rights & Data Deletion
            </h2>
            <p>
              Merchants maintain the right to export full ledger records or request complete deletion of tenant workspace records at any time directly through support or account management consoles.
            </p>
          </section>
        </Card>
      </div>

      <footer className="text-center text-xs text-[var(--text-muted)] py-8">
        NexoraPad • Unified Commerce Intelligence OS • All rights reserved.
      </footer>
    </div>
  );
}
