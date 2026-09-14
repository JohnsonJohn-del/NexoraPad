import Link from 'next/link';
import { appConfig } from '@/config/app';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/shared/stat-card';
import {
  Activity,
  Layers,
  Database,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Boxes,
  Zap,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      {/* Header Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 shadow-md shadow-indigo-600/30">
              <Layers className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">{appConfig.name}</span>
            <Badge variant="success" className="ml-2">
              v{appConfig.version} Ready
            </Badge>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="https://github.com/JohnsonJohn-del/NexoraPad"
              target="_blank"
              rel="noreferrer"
              className="text-sm font-medium text-slate-400 transition-colors hover:text-white"
            >
              GitHub
            </Link>
            <Button size="sm" variant="primary">
              Launch Platform
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative overflow-hidden py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400">
                <Zap className="h-3.5 w-3.5" />
                Unified Commerce Intelligence & D2C Growth OS
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl sm:leading-none">
                Single Source of Truth for <br />
                <span className="bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400 bg-clip-text text-transparent">
                  D2C Commerce & Profit
                </span>
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
                Aggregating Shopify, Meta Ads, payment gateways, and logistics into unified
                intelligence. Spot profit leaks, analyze blended ROAS, and stop RTO bleed in real
                time.
              </p>

              <div className="mt-10 flex items-center justify-center gap-4">
                <Button size="lg" className="gap-2">
                  Explore Metrics Dashboard <ArrowRight className="h-4 w-4" />
                </Button>
                <Button size="lg" variant="secondary">
                  System Architecture
                </Button>
              </div>
            </div>

            {/* Live Infrastructure Status Grid */}
            <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="System Status"
                value="Active"
                subtitle="Next.js 15 + PostgreSQL 17"
                className="border-indigo-900/40"
              />
              <StatCard
                title="Supabase MCP"
                value="Connected"
                subtitle="Project: slivwfvsnchqdumljppj"
                className="border-emerald-900/40"
              />
              <StatCard
                title="Multi-Tenancy"
                value="1 GST = 1 Brand"
                subtitle="RLS Tenant Isolation Active"
                className="border-sky-900/40"
              />
              <StatCard
                title="Primary Integration"
                value="Shopify Admin"
                subtitle="Webhook & Ingestion Ready"
                className="border-purple-900/40"
              />
            </div>

            {/* Architecture Capabilities Bento */}
            <div className="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <CardTitle className="mt-4">Real-Time Profit Intelligence</CardTitle>
                  <CardDescription>
                    Automatic calculation of true net profit after COGS, blended ad spend, shipping
                    fees, and RTO return costs.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg bg-slate-950/60 p-3 text-xs text-slate-400 border border-slate-800">
                    Gross Revenue - (COGS + Ad Spend + Logistics + RTO Loss) = True Net Profit
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <CardTitle className="mt-4">Enterprise Governance</CardTitle>
                  <CardDescription>
                    Multi-team continuity framework ensuring zero session amnesia, strict typing,
                    and verified Git attribution.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg bg-slate-950/60 p-3 text-xs text-slate-400 border border-slate-800">
                    Reverse-chronological logs & developer identity isolation enabled.
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400">
                    <Boxes className="h-5 w-5" />
                  </div>
                  <CardTitle className="mt-4">Data Ingestion Engine</CardTitle>
                  <CardDescription>
                    HMAC-verified webhooks and scheduled normalization workers for reliable
                    cross-platform event streaming.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg bg-slate-950/60 p-3 text-xs text-slate-400 border border-slate-800">
                    Idempotent deduplication across Shopify, Meta & Courier events.
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} {appConfig.company}. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-xs text-slate-400">
            <Link href="/api/health" className="flex items-center gap-1.5 hover:text-white">
              <Activity className="h-3.5 w-3.5 text-emerald-400" />
              API Health
            </Link>
            <span className="flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-indigo-400" />
              Supabase Connected
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
