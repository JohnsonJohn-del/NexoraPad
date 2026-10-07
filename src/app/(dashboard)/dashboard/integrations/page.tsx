'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { ConnectShopifyModal } from '@/components/dashboard/modals/connect-shopify-modal';
import {
  ShoppingBag,
  RefreshCw,
  ExternalLink,
  Store,
  Trash2,
  Plus,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
  Megaphone,
  CreditCard,
  Truck,
  Globe,
} from 'lucide-react';

function IntegrationsContent({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [shopifyIntegration, setShopifyIntegration] = useState<any>(null);
  const [syncedProductCount, setSyncedProductCount] = useState<number>(0);
  const [syncingShopify, setSyncingShopify] = useState(false);
  const [disconnectingShopify, setDisconnectingShopify] = useState(false);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      // 1. Fetch store integrations
      const { data: integ } = await supabase
        .from('store_integrations')
        .select('*')
        .eq('user_id', user.id)
        .eq('platform', 'shopify')
        .eq('is_active', true)
        .maybeSingle();

      setShopifyIntegration(integ || null);

      // 2. Fetch product count
      const { count: prodCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      setSyncedProductCount(prodCount || 0);
    } catch (err) {
      console.error('Failed to load integrations:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle OAuth success query param
  useEffect(() => {
    if (searchParams.get('connected') === 'shopify') {
      showToast(
        'Shopify Handshake Complete',
        'success',
        'Your Shopify storefront was successfully connected via OAuth and catalog data synchronized.'
      );
    }
  }, [searchParams, showToast]);

  const handleSyncShopify = async () => {
    try {
      setSyncingShopify(true);
      const res = await fetch('/api/integrations/shopify/sync', {
        method: 'POST',
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to sync Shopify products.');
      }

      showToast(
        'Catalog Synchronized',
        'success',
        `Successfully synced ${data.syncedCount} products from ${data.shopDomain}.`
      );
      await loadData();
    } catch (err: any) {
      showToast('Sync Failed', 'error', err?.message || 'Failed to sync Shopify products.');
    } finally {
      setSyncingShopify(false);
    }
  };

  const handleDisconnectShopify = async () => {
    try {
      setDisconnectingShopify(true);
      const res = await fetch('/api/integrations/shopify/connect', {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to disconnect store.');
      }
      showToast('Storefront Disconnected', 'info', 'Shopify store integration was safely removed.');
      setShopifyIntegration(null);
      await loadData();
    } catch (err: any) {
      showToast('Disconnect Failed', 'error', err?.message);
    } finally {
      setDisconnectingShopify(false);
    }
  };

  const platforms = [
    {
      id: 'shopify',
      name: 'Shopify Storefront',
      category: 'Commerce & Orders',
      icon: ShoppingBag,
      color: '#008060',
      connected: Boolean(shopifyIntegration),
      description: 'Ingest live catalog SKUs, inventory levels, customer orders, and sales telemetry via official Shopify OAuth 2.0.',
      scopes: 'read_products, write_products, read_orders, write_orders, read_inventory, read_customers',
    },
    {
      id: 'meta',
      name: 'Meta Ads (Facebook & Instagram)',
      category: 'Marketing & Ad Spend',
      icon: Megaphone,
      color: '#0668E1',
      connected: false,
      comingSoon: true,
      description: 'Aggregate campaign ad spends, ROAS, click-through rates, and customer acquisition costs across Meta ads.',
      scopes: 'ads_read, ads_management, read_insights',
    },
    {
      id: 'razorpay',
      name: 'Razorpay Payment Gateway',
      category: 'Payments & Settlement',
      icon: CreditCard,
      color: '#0C2340',
      connected: false,
      comingSoon: true,
      description: 'Reconcile gateway fees, UPI vs Netbanking vs Cards breakdowns, refunds, and settlement cycles.',
      scopes: 'payments.read, settlements.read, refunds.read',
    },
    {
      id: 'shiprocket',
      name: 'Shiprocket Logistics & Courier',
      category: 'Shipping & Fulfillment',
      icon: Truck,
      color: '#FF6B00',
      connected: false,
      comingSoon: true,
      description: 'Track AWB deliveries, monitor transit SLAs, automate NDR follow-ups, and calculate Return to Origin (RTO) leakage.',
      scopes: 'shipments.read, tracking.read, ndr.manage',
    },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <DashboardHeader
        title="Integrations & Platforms"
        subtitle="Centralized data ingestion layer connecting external store platforms, ad networks, and couriers"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          !shopifyIntegration ? (
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setIsConnectModalOpen(true)}
              className="text-xs font-semibold bg-[#008060] hover:bg-[#007054] text-white"
            >
              Connect Shopify Store
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${syncingShopify ? 'animate-spin' : ''}`} />}
              onClick={handleSyncShopify}
              isLoading={syncingShopify}
              className="text-xs font-semibold bg-[#008060] hover:bg-[#007054] text-white"
            >
              Sync Shopify Catalog
            </Button>
          )
        }
      />

      <main className="p-4 md:p-8 space-y-8 flex-1 max-w-6xl mx-auto w-full">
        {/* 1. Connected Storefronts Section (Moves up when connected) */}
        {shopifyIntegration && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#008060] animate-pulse" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Active Connected Storefronts
                </h3>
              </div>
              <span className="text-xs font-mono text-[var(--text-muted)]">
                1 Platform Synced
              </span>
            </div>

            <Card
              doubleBezel
              className="p-6 bg-gradient-to-r from-[var(--bg-surface)] to-[#008060]/5 border-[#008060]/30 shadow-md space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#008060] text-white flex items-center justify-center font-bold text-lg shadow-md shrink-0">
                    S
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h4 className="text-base font-bold text-[var(--text-primary)]">
                        Shopify Storefront
                      </h4>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#008060]/15 text-[#008060] border border-[#008060]/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#008060]" />
                        Connected & Active
                      </span>
                    </div>
                    <p className="text-xs font-mono text-[var(--text-secondary)]">
                      {shopifyIntegration.shop_domain}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap self-start sm:self-auto">
                  <a
                    href={`https://admin.shopify.com/store/${shopifyIntegration.shop_domain.replace('.myshopify.com', '')}/apps/crmtestapp`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:border-[var(--primary)] shadow-xs transition-all min-h-[40px]"
                  >
                    <Store className="w-3.5 h-3.5 text-[#008060]" />
                    <span>Open in Shopify Admin</span>
                    <ExternalLink className="w-3 h-3 text-[var(--text-muted)]" />
                  </a>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSyncShopify}
                    isLoading={syncingShopify}
                    leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${syncingShopify ? 'animate-spin' : ''}`} />}
                    className="min-h-[40px] text-xs font-semibold border-[var(--border-subtle)] hover:border-[#008060]"
                  >
                    Sync Now
                  </Button>

                  <button
                    type="button"
                    onClick={handleDisconnectShopify}
                    disabled={disconnectingShopify}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)] border border-transparent hover:border-[var(--status-error-border)] transition-colors min-h-[40px]"
                    title="Disconnect integration"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{disconnectingShopify ? 'Disconnecting...' : 'Disconnect'}</span>
                  </button>
                </div>
              </div>

              {/* Telemetry and Metrics Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[var(--border-subtle)]">
                <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--text-muted)] block">
                    Synced Products
                  </span>
                  <span className="text-lg font-extrabold text-[var(--text-primary)] font-mono">
                    {syncedProductCount} SKUs
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--text-muted)] block">
                    Granted Access Scopes
                  </span>
                  <span className="text-xs font-medium text-[var(--text-secondary)] block truncate">
                    Products, Inventory, Orders, Customers, Analytics
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--text-muted)] block">
                    Last Ingestion Sync
                  </span>
                  <span className="text-xs font-mono text-[var(--text-secondary)] block">
                    {shopifyIntegration.last_synced_at
                      ? new Date(shopifyIntegration.last_synced_at).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Just now'}
                  </span>
                </div>
              </div>
            </Card>
          </section>
        )}

        {/* 2. Platform Integrations Ecosystem */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Supported Platforms & Integrations
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Connect external data sources to aggregate net profit, ad spend, and inventory health in real time.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {platforms.map((p) => {
              const Icon = p.icon;
              return (
                <Card
                  key={p.id}
                  className={`p-5 flex flex-col justify-between space-y-4 border transition-all ${
                    p.connected
                      ? 'border-[#008060]/40 bg-[#008060]/5'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--primary)]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-xs shrink-0"
                          style={{ backgroundColor: p.color }}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-[var(--text-primary)]">
                            {p.name}
                          </h4>
                          <span className="text-[11px] text-[var(--text-muted)]">
                            {p.category}
                          </span>
                        </div>
                      </div>

                      {p.connected ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#008060]/15 text-[#008060] border border-[#008060]/30">
                          <CheckCircle2 className="w-3 h-3" />
                          Connected
                        </span>
                      ) : p.comingSoon ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
                          Coming Soon
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          Available
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {p.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                    <span className="text-[10px] font-mono text-[var(--text-muted)]">
                      {p.connected ? 'Active OAuth Session' : p.comingSoon ? 'In Active Development' : '1-Click OAuth 2.0'}
                    </span>

                    {p.id === 'shopify' && (
                      <Button
                        variant={p.connected ? 'outline' : 'primary'}
                        size="sm"
                        onClick={() => setIsConnectModalOpen(true)}
                        className={`text-xs font-semibold ${
                          p.connected
                            ? 'border-[var(--border-subtle)]'
                            : 'bg-[#008060] hover:bg-[#007054] text-white'
                        }`}
                      >
                        {p.connected ? 'Manage Connection' : 'Connect via Shopify'}
                      </Button>
                    )}

                    {p.comingSoon && (
                      <button
                        disabled
                        className="text-xs font-medium text-[var(--text-muted)] cursor-not-allowed"
                      >
                        Notify on Launch
                      </button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      </main>

      <ConnectShopifyModal
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
        onConnected={async () => {
          await loadData();
        }}
      />
    </div>
  );
}

export default function IntegrationsPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex-1 p-8 space-y-6 animate-pulse">
          <div className="h-14 rounded-xl bg-[var(--border-subtle)]" />
          <div className="h-64 rounded-xl bg-[var(--border-subtle)]" />
        </div>
      }
    >
      <IntegrationsContent onOpenMobileSidebar={onOpenMobileSidebar} />
    </Suspense>
  );
}
