import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Card } from '@/components/ui/card';

export const metadata = {
  title: 'Terms of Service | NexoraPad',
  description: 'Merchant terms of service and acceptable use agreement for NexoraPad.',
};

export default function TermsOfServicePage() {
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
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">
                Terms of Service
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                Last updated: October 2026 • Commercial SaaS Merchant Agreement
              </p>
            </div>
          </div>
        </div>

        <Card className="p-6 sm:p-8 space-y-6 text-xs text-[var(--text-secondary)] leading-relaxed border border-[var(--border-subtle)] bg-[var(--bg-surface)] rounded-[var(--radius-card-outer)]">
          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              1. Platform Purpose & Merchant Authorization
            </h2>
            <p>
              NexoraPad operates as a multi-tenant commerce intelligence operating system. By connecting your e-commerce storefront (including Shopify), ad platforms (Meta, Google), payment rails (Razorpay), or courier integrations (Delhivery, Shiprocket), you authorize NexoraPad to securely synchronize and normalize transactional ledger data.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              2. Data Ownership & Security
            </h2>
            <p>
              Merchants retain full intellectual and proprietary ownership of all customer orders, catalog SKUs, product costs, and marketing spend metrics. NexoraPad enforces strict Row Level Security (RLS) policies at the PostgreSQL database layer, guaranteeing tenant-isolated data partitions.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              3. Service Availability & API Webhooks
            </h2>
            <p>
              NexoraPad verifies cryptographic HMAC signatures for external webhook ingestion. We strive for 99.9% uptime across production synchronization endpoints.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              4. Subscription & Billing Terms
            </h2>
            <p>
              Subscription fees are billed in accordance with the tier chosen (Starter, Growth, Scale, Enterprise) under statutory Indian Goods & Services Tax (GST 18%) invoicing rules.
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
