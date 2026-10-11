'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  AlertTriangle,
  ArrowRight,
  Layers,
  Store,
  Sparkles,
  Lock,
} from 'lucide-react';

interface ShopifyStatusResponse {
  connected: boolean;
  status: 'connected' | 'incomplete_scopes' | 'not_connected' | string;
  shopDomain: string;
  lastSyncedAt?: string | null;
  updatedAt?: string | null;
  productsCount?: number;
  ordersCount?: number;
  scopesGrantedCount?: number;
  mandatoryTotal?: number;
  missingScopes?: string[];
  error?: string;
}

export interface ShopifyEmbeddedBridgeProps {
  shop: string;
  host?: string | null;
}

export function ShopifyEmbeddedBridge({ shop, host }: ShopifyEmbeddedBridgeProps) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ShopifyStatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(
        `/api/integrations/shopify/status?shop=${encodeURIComponent(shop)}`
      );
      if (!res.ok) {
        throw new Error(`Status check returned ${res.status}`);
      }
      const json: ShopifyStatusResponse = await res.json();
      setData(json);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to query store status.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [shop]);

  useEffect(() => {
    if (shop) {
      fetchStatus();
    }
  }, [shop, fetchStatus]);

  const launchNexoraPad = (path = '/dashboard') => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://nexorapad.vercel.app';
    const targetUrl = `${origin}${path}`;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-xl space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] text-white flex items-center justify-center font-extrabold shadow-sm">
              N
            </div>
            <div>
              <h1 className="text-sm font-bold text-[var(--text-primary)] tracking-tight">
                NexoraPad
              </h1>
              <p className="text-[11px] text-[var(--text-muted)]">
                Unified Commerce Intelligence & D2C Growth OS
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] font-mono text-[var(--text-secondary)]">
            <Store className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span className="truncate max-w-[180px]">{shop}</span>
          </div>
        </div>

        {/* Status Card Body */}
        {loading ? (
          <Card className="p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-lg space-y-4">
            <div className="flex items-center gap-3">
              <Skeleton className="w-10 h-10 rounded-full" />
              <div className="space-y-1.5 flex-1">
                <Skeleton className="h-4 w-48 rounded" />
                <Skeleton className="h-3 w-32 rounded" />
              </div>
            </div>
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </Card>
        ) : error ? (
          <Card className="p-6 sm:p-8 rounded-2xl border border-[var(--status-error-border)] bg-[var(--bg-surface)] shadow-lg space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Connection Check Failed
              </h2>
              <p className="text-xs text-[var(--text-muted)]">{error}</p>
            </div>
            <Button
              variant="outline"
              size="md"
              onClick={fetchStatus}
              leftIcon={<RefreshCw className="w-4 h-4" />}
              className="mx-auto text-xs"
            >
              Retry Check
            </Button>
          </Card>
        ) : data?.connected ? (
          /* STATE A: STORE IS CONNECTED & FULLY VERIFIED */
          <Card className="p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl space-y-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[var(--primary-tint)] border border-[var(--primary)]/20 text-[var(--primary)] flex items-center justify-center shadow-sm">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-[var(--text-primary)]">
                      NexoraPad is Connected
                    </h2>
                    <Badge variant="success" className="text-[10px]">
                      Active
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Store connection and permissions verified
                  </p>
                </div>
              </div>
              <button
                onClick={fetchStatus}
                title="Refresh Status"
                className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--border-subtle)]/40 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {/* Metrics Snapshot Panel */}
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs">
              <div className="space-y-1">
                <span className="text-[11px] text-[var(--text-muted)] font-medium">
                  Operational Permissions
                </span>
                <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
                  <ShieldCheck className="w-4 h-4 text-[var(--primary)]" />
                  <span>20 / 20 Mandatory Scopes</span>
                </div>
              </div>
              <div className="space-y-1">
                <span className="text-[11px] text-[var(--text-muted)] font-medium">
                  Catalog Synchronization
                </span>
                <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)] font-mono">
                  <Layers className="w-4 h-4 text-[var(--primary)]" />
                  <span>
                    {data.productsCount ?? 0} Products Synced
                  </span>
                </div>
              </div>
            </div>

            {/* Launch Call-To-Action */}
            <div className="space-y-3 pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={() => launchNexoraPad('/dashboard')}
                rightIcon={<ExternalLink className="w-4 h-4" />}
                className="w-full text-sm font-bold shadow-md hover:shadow-lg min-h-[48px]"
              >
                Launch NexoraPad
              </Button>

              <p className="text-[11px] text-center text-[var(--text-muted)] leading-relaxed">
                NexoraPad runs in its dedicated high-density web workspace for executive analytics, true profit calculation, and multi-channel marketing intelligence.
              </p>
            </div>
          </Card>
        ) : data?.status === 'incomplete_scopes' ? (
          /* STATE B: INCOMPLETE SCOPES */
          <Card className="p-6 sm:p-8 rounded-2xl border border-[var(--status-warning-border)] bg-[var(--bg-surface)] shadow-xl space-y-6">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[var(--text-primary)]">
                    Additional Permissions Required
                  </h2>
                  <Badge variant="warning" className="text-[10px]">
                    Action Required
                  </Badge>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Your store is registered, but {data.missingScopes?.length || 'some'} required operational scopes were not granted during installation.
                </p>
              </div>
            </div>

            {data.missingScopes && data.missingScopes.length > 0 && (
              <div className="p-3.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/30 space-y-2">
                <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider block">
                  Missing Mandatory Permissions ({data.missingScopes.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {data.missingScopes.slice(0, 8).map((scope) => (
                    <span
                      key={scope}
                      className="px-2 py-0.5 rounded font-mono text-[10px] bg-white dark:bg-zinc-900 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200"
                    >
                      {scope}
                    </span>
                  ))}
                  {data.missingScopes.length > 8 && (
                    <span className="px-2 py-0.5 rounded text-[10px] text-amber-700 dark:text-amber-400 font-medium">
                      +{data.missingScopes.length - 8} more
                    </span>
                  )}
                </div>
              </div>
            )}

            <Button
              variant="primary"
              size="lg"
              onClick={() => launchNexoraPad('/dashboard/integrations')}
              rightIcon={<ExternalLink className="w-4 h-4" />}
              className="w-full text-sm font-bold min-h-[48px]"
            >
              Update Permissions in NexoraPad
            </Button>
          </Card>
        ) : (
          /* STATE C: STORE NOT CONNECTED */
          <Card className="p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl space-y-6">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 flex items-center justify-center shrink-0">
                <Lock className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  NexoraPad Not Linked
                </h2>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  This Shopify storefront is not currently connected to your NexoraPad organization. Store connection must be initiated in your NexoraPad account.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-2 text-xs">
              <div className="font-semibold text-[var(--text-primary)]">
                How to connect this store:
              </div>
              <ol className="list-decimal list-inside space-y-1 text-[var(--text-secondary)] text-[11px] leading-relaxed">
                <li>Log in to your NexoraPad account on the web.</li>
                <li>Go to Storefront Integrations and click Connect Store.</li>
                <li>Enter your store domain and authorize API access.</li>
              </ol>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={() => launchNexoraPad('/dashboard/integrations')}
              rightIcon={<ExternalLink className="w-4 h-4" />}
              className="w-full text-sm font-bold min-h-[48px]"
            >
              Open NexoraPad Connection Desk
            </Button>
          </Card>
        )}

        {/* Security and Trust Footer */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--text-muted)]">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--primary)]" />
          <span>Encrypted via Supabase Row-Level Security</span>
        </div>
      </div>
    </div>
  );
}
