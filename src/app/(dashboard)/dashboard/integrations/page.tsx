'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Blocks,
  ShoppingBag,
  ExternalLink,
  RefreshCw,
  Trash2,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Plus,
  Radio,
  Clock,
  Layers,
  ArrowUpRight,
  ShieldCheck,
  BookOpen,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { ConnectShopifyModal } from '@/components/dashboard/modals/connect-shopify-modal';

interface StoreIntegration {
  id: string;
  platform: string;
  shop_domain: string;
  is_active: boolean;
  status?: string;
  scopes_granted?: string[];
  missing_scopes?: string[];
  last_synced_at: string | null;
  created_at: string;
}

export default function IntegrationsPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [integrations, setIntegrations] = useState<StoreIntegration[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncingStore, setSyncingStore] = useState<string | null>(null);
  const [verifyingStore, setVerifyingStore] = useState<string | null>(null);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);

  // Incomplete scope banner state
  const [incompleteScopeError, setIncompleteScopeError] = useState<{
    shop: string;
    missing: string[];
  } | null>(null);
  const [showMissingDetails, setShowMissingDetails] = useState(false);

  // Check query params for OAuth success or errors
  useEffect(() => {
    const connected = searchParams.get('connected');
    const shop = searchParams.get('shop');
    const scopes = searchParams.get('scopes');
    const error = searchParams.get('error');
    const missing = searchParams.get('missing');

    if (connected === 'shopify') {
      showToast(
        'Shopify Connected & Authorized!',
        'success',
        `Successfully linked ${shop || 'storefront'} with ${scopes || 'all'} verified permissions.`
      );
      setIncompleteScopeError(null);
    } else if (error === 'incomplete_scopes') {
      const missingList = missing ? missing.split(',').filter(Boolean) : [];
      setIncompleteScopeError({
        shop: shop || 'your Shopify store',
        missing: missingList,
      });
      showToast(
        'Permission Verification Incomplete',
        'error',
        `The store could not be connected because ${missingList.length} mandatory permission scopes were not granted.`
      );
    } else if (error === 'access_denied') {
      showToast('Authorization Cancelled', 'info', 'Shopify installation was cancelled by the user.');
    } else if (error) {
      showToast('Connection Error', 'error', decodeURIComponent(error));
    }
  }, [searchParams, showToast]);

  const fetchIntegrations = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/integrations/shopify/connect');
      if (res.ok) {
        const data = await res.json();
        if (data.integrations) {
          setIntegrations(data.integrations);
        } else if (data.integration) {
          setIntegrations([data.integration]);
        } else {
          setIntegrations([]);
        }
      }
    } catch (err) {
      console.error('Failed to load integrations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const handleSyncStore = async (shopDomain: string) => {
    try {
      setSyncingStore(shopDomain);
      const res = await fetch('/api/integrations/shopify/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopDomain }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to sync storefront');

      showToast(
        'Catalog Synced',
        'success',
        `Successfully synchronized ${data.syncedCount || 0} products from ${shopDomain}.`
      );
      fetchIntegrations();
    } catch (err: any) {
      showToast('Sync Failed', 'error', err?.message);
    } finally {
      setSyncingStore(null);
    }
  };

  const handleVerifyScopes = async (shopDomain: string) => {
    try {
      setVerifyingStore(shopDomain);
      const res = await fetch('/api/integrations/shopify/verify-scopes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopDomain }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to verify scopes');

      if (data.isValid) {
        showToast(
          'Scopes Verified',
          'success',
          `All ${data.grantedMandatoryCount}/${data.mandatoryTotal} mandatory permissions active (${data.totalGranted} total granted).`
        );
      } else {
        showToast(
          'Missing Permissions',
          'error',
          `${data.missingMandatory?.length || 0} mandatory scopes missing. Reauthorization required.`
        );
      }
      fetchIntegrations();
    } catch (err: any) {
      showToast('Scope Verification Failed', 'error', err?.message);
    } finally {
      setVerifyingStore(null);
    }
  };

  const handleDisconnect = async (shopDomain: string) => {
    if (!confirm(`Are you sure you want to disconnect ${shopDomain}? Background synchronization will be paused.`)) {
      return;
    }
    try {
      const res = await fetch('/api/integrations/shopify/connect', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopDomain }),
      });
      if (!res.ok) throw new Error('Failed to disconnect store');
      showToast('Storefront Disconnected', 'info', `Disconnected ${shopDomain}.`);
      fetchIntegrations();
    } catch (err: any) {
      showToast('Disconnect Failed', 'error', err?.message);
    }
  };

  const connectedShopifyStores = integrations.filter((i) => i.is_active && i.platform === 'shopify');

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <DashboardHeader
        title="Integrations & Platforms"
        subtitle="Connect external commerce channels, marketing platforms, and logistics partners to aggregate real-time intelligence."
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="md"
              onClick={() => router.push('/dashboard/integrations/developer-guide')}
              className="gap-1.5 text-xs"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Developer Guide
            </Button>
            <Button
              onClick={() => setIsConnectModalOpen(true)}
              size="md"
              className="bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] gap-2 font-bold"
            >
              <Plus className="w-4 h-4" />
              Connect Storefront
            </Button>
          </div>
        }
      />

      <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto w-full pb-16">
        {/* INCOMPLETE SCOPES NOTIFICATION BANNER */}
        {incompleteScopeError && (
          <div className="p-5 rounded-2xl bg-[var(--status-error-bg)] border border-[var(--status-error-border)] space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[var(--status-error-text)] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[var(--status-error-text)]">
                    Connection Incomplete: Mandatory Permissions Missing
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                    NexoraPad rejected the connection for <strong>{incompleteScopeError.shop}</strong> because required access scopes were not granted during installation. Missing permissions prevent revenue, COGS, orders, and stock reconciliation.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowMissingDetails(!showMissingDetails)}
                  className="text-xs h-8"
                >
                  {showMissingDetails ? 'Hide Details' : `View Missing (${incompleteScopeError.missing.length})`}
                  {showMissingDetails ? <ChevronUp className="w-3.5 h-3.5 ml-1" /> : <ChevronDown className="w-3.5 h-3.5 ml-1" />}
                </Button>
                <Button
                  size="sm"
                  onClick={() => setIsConnectModalOpen(true)}
                  className="bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] text-xs h-8 font-bold"
                >
                  Reauthorize Store
                </Button>
              </div>
            </div>

            {showMissingDetails && (
              <div className="pt-2 border-t border-[var(--status-error-border)]/40 space-y-2">
                <span className="text-[11px] font-bold text-[var(--text-primary)] block">
                  Missing Mandatory Scopes:
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto font-mono text-[11px]">
                  {incompleteScopeError.missing.map((handle) => (
                    <span
                      key={handle}
                      className="px-2 py-0.5 rounded-md bg-[var(--bg-surface)] border border-[var(--status-error-border)] text-[var(--status-error-text)]"
                    >
                      {handle}
                    </span>
                  ))}
                </div>
                <p className="text-[11px] text-[var(--text-muted)] pt-1">
                  Ensure these scopes are enabled in your Shopify Partner Dashboard or <code>shopify.app.toml</code> file before reauthorizing. Refer to the{' '}
                  <Link href="/dashboard/integrations/developer-guide" className="text-[var(--primary)] underline font-semibold">
                    Developer Setup Guide
                  </Link>.
                </p>
              </div>
            )}
          </div>
        )}

        {/* SECTION 1: ACTIVE CONNECTED PLATFORMS */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-[var(--status-success-text)] animate-pulse" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Active Connected Channels ({connectedShopifyStores.length})
              </h2>
            </div>
            <span className="text-xs text-[var(--text-secondary)]">Multi-Tenant Scoped</span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Skeleton className="h-44 w-full rounded-xl" />
              <Skeleton className="h-44 w-full rounded-xl" />
            </div>
          ) : connectedShopifyStores.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {connectedShopifyStores.map((store) => (
                <Card
                  key={store.id}
                  className="p-6 border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--primary)] transition-colors shadow-sm relative overflow-hidden group"
                >
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-[var(--status-success-text)]" />

                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[var(--primary-tint)] text-[var(--primary)] flex items-center justify-center font-bold">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-base text-[var(--text-primary)]">
                            {store.shop_domain}
                          </h3>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--status-success-bg)] text-[var(--status-success-text)] border border-[var(--status-success-border)]">
                            <CheckCircle2 className="w-3 h-3" />
                            Connected & Authorized
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-[var(--primary)]" />
                          <span>Shopify App OAuth 2.0 • 20 Mandatory Scopes Verified</span>
                        </p>
                      </div>
                    </div>

                    <a
                      href={`https://${store.shop_domain}/admin`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                    >
                      Admin <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* Telemetry info */}
                  <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        Last Synced:{' '}
                        <strong className="text-[var(--text-primary)]">
                          {store.last_synced_at
                            ? new Date(store.last_synced_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : 'Pending initial sync'}
                        </strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={verifyingStore === store.shop_domain}
                        onClick={() => handleVerifyScopes(store.shop_domain)}
                        className="h-8 px-2.5 text-xs gap-1.5"
                      >
                        <ShieldCheck
                          className={`w-3.5 h-3.5 ${
                            verifyingStore === store.shop_domain ? 'animate-spin' : ''
                          }`}
                        />
                        Verify Scopes
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={syncingStore === store.shop_domain}
                        onClick={() => handleSyncStore(store.shop_domain)}
                        className="h-8 px-2.5 text-xs gap-1.5"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${
                            syncingStore === store.shop_domain ? 'animate-spin' : ''
                          }`}
                        />
                        Sync Now
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDisconnect(store.shop_domain)}
                        className="h-8 px-2.5 text-xs text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)]"
                        aria-label="Disconnect store"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-center flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] mb-3">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">No storefronts connected yet</h3>
              <p className="text-xs text-[var(--text-secondary)] max-w-sm mt-1 mb-4">
                Connect your Shopify storefront via streamlined OAuth to synchronize products, live inventory, orders, and sales telemetry into NexoraPad.
              </p>
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => setIsConnectModalOpen(true)}
                  className="bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] gap-2 font-bold min-h-[44px]"
                >
                  <Plus className="w-4 h-4" />
                  Connect Shopify Store
                </Button>
                <Button
                  variant="outline"
                  onClick={() => router.push('/dashboard/integrations/developer-guide')}
                  className="min-h-[44px] text-xs gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Developer Setup Guide
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* SECTION 2: PLATFORM ECOSYSTEM CATALOG */}
        <div className="space-y-4 pt-4">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Supported Integration Ecosystem
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Ingest marketing attribution, courier tracking, and payment reconciliation directly into your commerce ledger.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Shopify Platform Card */}
            <Card className="p-5 border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[var(--primary-tint)] text-[var(--primary)] flex items-center justify-center font-bold">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  {connectedShopifyStores.length > 0 ? (
                    <span className="text-[11px] font-medium text-[var(--status-success-text)] bg-[var(--status-success-bg)] px-2 py-0.5 rounded-full border border-[var(--status-success-border)]">
                      Active Channel
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-[var(--text-muted)] bg-[var(--bg-surface-subtle)] px-2 py-0.5 rounded-full">
                      Available
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-[var(--text-primary)]">Shopify Storefronts</h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Bi-directional sync of product catalogs, live inventory levels, order fulfillments, and customer revenue with mandatory 20-scope verification.
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsConnectModalOpen(true)}
                  className="w-full text-xs gap-1.5 min-h-[44px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {connectedShopifyStores.length > 0 ? 'Connect Another Store' : 'Connect Shopify'}
                </Button>
                <Link
                  href="/dashboard/integrations/developer-guide"
                  className="text-[11px] text-[var(--primary)] hover:underline flex items-center justify-center gap-1 font-semibold py-1 block text-center"
                >
                  <BookOpen className="w-3 h-3 inline mr-1" />
                  Developer Setup Walkthrough
                </Link>
              </div>
            </Card>

            {/* Meta Ads Platform Card */}
            <Card className="p-5 border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between opacity-80">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-lg">
                    M
                  </div>
                  <span className="text-[11px] font-medium text-[var(--status-warning-text)] bg-[var(--status-warning-bg)] px-2 py-0.5 rounded-full border border-[var(--status-warning-border)]">
                    Coming Soon
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-[var(--text-primary)]">Meta Marketing API</h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Automatic ingestion of Facebook & Instagram ad spends to calculate True Blended ROAS and SKU acquisition costs.
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border-subtle)]">
                <Button variant="outline" size="sm" disabled className="w-full text-xs min-h-[44px]">
                  In Development
                </Button>
              </div>
            </Card>

            {/* Razorpay Platform Card */}
            <Card className="p-5 border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between opacity-80">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-lg">
                    ₹
                  </div>
                  <span className="text-[11px] font-medium text-[var(--status-warning-text)] bg-[var(--status-warning-bg)] px-2 py-0.5 rounded-full border border-[var(--status-warning-border)]">
                    Coming Soon
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-[var(--text-primary)]">Razorpay Payment Gateway</h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Prepaid payment reconciliation, gateway transaction fees deduction, and automated settlement tracking.
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border-subtle)]">
                <Button variant="outline" size="sm" disabled className="w-full text-xs min-h-[44px]">
                  In Development
                </Button>
              </div>
            </Card>

            {/* Shiprocket Logistics Card */}
            <Card className="p-5 border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between opacity-80">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center font-bold text-lg">
                    S
                  </div>
                  <span className="text-[11px] font-medium text-[var(--status-warning-text)] bg-[var(--status-warning-bg)] px-2 py-0.5 rounded-full border border-[var(--status-warning-border)]">
                    Coming Soon
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-[var(--text-primary)]">Shiprocket Logistics</h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Live AWB tracking, courier freight cost deductions, Non-Delivery Reports (NDR), and Return-to-Origin (RTO) tracking.
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border-subtle)]">
                <Button variant="outline" size="sm" disabled className="w-full text-xs min-h-[44px]">
                  In Development
                </Button>
              </div>
            </Card>

            {/* Google Ads Card */}
            <Card className="p-5 border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col justify-between opacity-80">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-yellow-500/10 text-yellow-500 flex items-center justify-center font-bold text-lg">
                    G
                  </div>
                  <span className="text-[11px] font-medium text-[var(--status-warning-text)] bg-[var(--status-warning-bg)] px-2 py-0.5 rounded-full border border-[var(--status-warning-border)]">
                    Coming Soon
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-[var(--text-primary)]">Google Ads & Performance Max</h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Search, Shopping, and PMax campaign spend tracking with automatic blended profitability attribution.
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border-subtle)]">
                <Button variant="outline" size="sm" disabled className="w-full text-xs min-h-[44px]">
                  In Development
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Connect Storefront Modal: 3 Fields Only */}
      <ConnectShopifyModal
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
        onConnected={() => fetchIntegrations()}
      />
    </div>
  );
}
