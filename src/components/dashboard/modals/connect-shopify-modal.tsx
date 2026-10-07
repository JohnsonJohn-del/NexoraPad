'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import {
  X,
  ShoppingBag,
  ExternalLink,
  Sparkles,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

export interface ConnectShopifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnected: (data: { shopDomain: string; syncedCount: number }) => void;
}

export function ConnectShopifyModal({
  isOpen,
  onClose,
  onConnected,
}: ConnectShopifyModalProps) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [connectingTest, setConnectingTest] = useState(false);
  const [activeTab, setActiveTab] = useState<'quick' | 'custom'>('quick');

  const [shopDomain, setShopDomain] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleConnectTestStore = async () => {
    try {
      setConnectingTest(true);
      setError(null);

      const res = await fetch('/api/integrations/shopify/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isTestStore: true }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to connect test store.');
      }

      showToast(
        'Shopify Store Connected',
        'success',
        `Linked ${data.shopDomain} and ingested ${data.syncedCount} catalog products.`
      );
      onConnected({ shopDomain: data.shopDomain, syncedCount: data.syncedCount });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to connect test store.');
      showToast('Connection Error', 'error', err?.message);
    } finally {
      setConnectingTest(false);
    }
  };

  const handleConnectCustomStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopDomain.trim() || !accessToken.trim()) {
      setError('Please provide both the Shopify store domain and Admin API access token.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch('/api/integrations/shopify/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopDomain: shopDomain.trim(),
          accessToken: accessToken.trim(),
          apiKey: apiKey.trim(),
          apiSecret: apiSecret.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to connect custom Shopify store.');
      }

      showToast(
        'Storefront Connected',
        'success',
        `Successfully linked ${data.shopDomain} and synced ${data.syncedCount} products.`
      );
      onConnected({ shopDomain: data.shopDomain, syncedCount: data.syncedCount });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Could not connect Shopify store.');
      showToast('Connection Failed', 'error', err?.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-[var(--border-subtle)] flex items-center justify-between bg-gradient-to-r from-[var(--bg-surface)] to-[#008060]/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#008060]/15 text-[#008060] flex items-center justify-center border border-[#008060]/30 shadow-xs">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                Connect Shopify Storefront
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Ingest live catalog SKUs, inventory levels, and order telemetry
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-surface-subtle)] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-[var(--border-subtle)] px-5 pt-3 gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('quick')}
            className={`pb-3 text-xs font-bold transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'quick'
                ? 'border-[#008060] text-[#008060]'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>1-Click Test Store</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('custom')}
            className={`pb-3 text-xs font-bold transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'custom'
                ? 'border-[#008060] text-[#008060]'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Custom Storefront</span>
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {error && (
            <div className="p-3.5 rounded-xl bg-[var(--status-error-bg)] border border-[var(--status-error-border)] text-[var(--status-error-text)] text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'quick' ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--text-primary)]">
                    Official Test Storefront
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#008060]/15 text-[#008060] border border-[#008060]/30">
                    Pre-Verified
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] font-mono bg-[var(--bg-surface)] p-2.5 rounded-lg border border-[var(--border-subtle)] break-all">
                  crmteststore-7wh6pdbr.myshopify.com
                </p>
                <ul className="text-xs text-[var(--text-muted)] space-y-1.5 pt-1">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#008060] shrink-0" />
                    <span>Contains 17 active catalog products & snowboards</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#008060] shrink-0" />
                    <span>Real inventory tracking with multi-variant stock numbers</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#008060] shrink-0" />
                    <span>Automatic COGS estimation basis & gross margin metrics</span>
                  </li>
                </ul>
              </div>

              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleConnectTestStore}
                isLoading={connectingTest}
                className="w-full bg-[#008060] hover:bg-[#007054] text-white font-bold"
                leftIcon={<RefreshCw className={`w-4 h-4 ${connectingTest ? 'animate-spin' : ''}`} />}
              >
                Connect & Ingest 17 Products
              </Button>
            </div>
          ) : (
            <form onSubmit={handleConnectCustomStore} className="space-y-4">
              <Input
                label="Store Domain"
                placeholder="e.g. brand-name.myshopify.com"
                value={shopDomain}
                onChange={(e) => setShopDomain(e.target.value)}
                required
              />

              <Input
                label="Admin API Access Token"
                type="password"
                placeholder="shpat_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                required
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="API Key (Optional)"
                  placeholder="App Client ID"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
                <Input
                  label="API Secret (Optional)"
                  type="password"
                  placeholder="App Secret"
                  value={apiSecret}
                  onChange={(e) => setApiSecret(e.target.value)}
                />
              </div>

              <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] space-y-1">
                <p className="font-semibold text-[var(--text-secondary)]">Required Scopes:</p>
                <p>read_products, write_products, read_orders, read_inventory</p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <Button type="button" variant="outline" size="md" onClick={onClose}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={loading}
                  className="bg-[#008060] hover:bg-[#007054] text-white font-bold"
                >
                  Verify & Connect
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
