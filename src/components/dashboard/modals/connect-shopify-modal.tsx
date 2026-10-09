'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import {
  X,
  ShoppingBag,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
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
  const [activeTab, setActiveTab] = useState<'oauth' | 'custom'>('oauth');

  // OAuth Form States - Explicit user inputs, zero hardcoded defaults
  const [oauthShop, setOauthShop] = useState('');
  const [oauthApiKey, setOauthApiKey] = useState('');
  const [oauthApiSecret, setOauthApiSecret] = useState('');

  // Custom Token Form States
  const [shopDomain, setShopDomain] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleStartOAuth = (e: React.FormEvent) => {
    e.preventDefault();
    let shop = oauthShop.trim();
    if (!shop) {
      setError('Please enter your Shopify store domain (e.g. your-store.myshopify.com).');
      return;
    }
    shop = shop.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    if (!shop.includes('.')) {
      shop = `${shop}.myshopify.com`;
    }

    const trimmedApiKey = oauthApiKey.trim();
    if (!trimmedApiKey) {
      setError('Please provide your Shopify App Client ID / API Key.');
      return;
    }

    const trimmedApiSecret = oauthApiSecret.trim();
    if (!trimmedApiSecret) {
      setError('Please provide your Shopify App Client Secret for HMAC validation.');
      return;
    }

    setError(null);

    // Redirect to OAuth initiation endpoint with merchant's explicit domain & app credentials
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const params = new URLSearchParams({
      shop,
      apiKey: trimmedApiKey,
      apiSecret: trimmedApiSecret,
      ...(origin ? { origin } : {}),
    });

    window.location.href = `/api/auth/shopify?${params.toString()}`;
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
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="connect-shopify-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-[var(--border-subtle)] flex items-center justify-between bg-gradient-to-r from-[var(--bg-surface)] to-[var(--primary)]/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--primary-tint)] text-[var(--primary)] flex items-center justify-center border border-[var(--primary)]/30 shadow-xs">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 id="connect-shopify-title" className="text-base font-bold text-[var(--text-primary)]">
                Connect Shopify Storefront
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Authenticate your store via Shopify App OAuth or custom Admin API token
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
        <div className="flex border-b border-[var(--border-subtle)] px-5 pt-3 gap-4 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('oauth')}
            className={`pb-3 text-xs font-bold transition-colors border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'oauth'
                ? 'border-[var(--primary)] text-[var(--primary)]'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Shopify App OAuth (Recommended)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('custom')}
            className={`pb-3 text-xs font-bold transition-colors border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'custom'
                ? 'border-[var(--primary)] text-[var(--primary)]'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Manual Admin Token</span>
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {error && (
            <div className="p-3.5 rounded-xl bg-[var(--status-error-bg)] border border-[var(--status-error-border)] text-[var(--status-error-text)] text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'oauth' ? (
            <form onSubmit={handleStartOAuth} className="space-y-4">
              <div className="p-4 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--text-primary)]">
                    Direct Shopify App Handshake
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--primary-tint)] text-[var(--primary)] border border-[var(--primary)]/30">
                    Zero Fallbacks
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Provide your store domain and Shopify App credentials. NexoraPad will initiate a cryptographically signed HMAC OAuth handshake to authorize permissions with your store.
                </p>

                <div className="space-y-3 pt-1">
                  <Input
                    label="Shopify Store Domain"
                    placeholder="e.g. your-store.myshopify.com"
                    value={oauthShop}
                    onChange={(e) => setOauthShop(e.target.value)}
                    required
                  />

                  <Input
                    label="Shopify App Client ID (API Key)"
                    placeholder="Enter your Client ID from Shopify App Setup"
                    value={oauthApiKey}
                    onChange={(e) => setOauthApiKey(e.target.value)}
                    required
                  />

                  <Input
                    label="Shopify App Client Secret"
                    type="password"
                    placeholder="Enter your Client Secret from Shopify App Setup"
                    value={oauthApiSecret}
                    onChange={(e) => setOauthApiSecret(e.target.value)}
                    helperText="Required for cryptographic HMAC verification and token exchange."
                    required
                  />
                </div>

                <ul className="text-xs text-[var(--text-muted)] space-y-1.5 pt-2">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                    <span>State nonce is HMAC SHA-256 protected with 10-minute TTL</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                    <span>Tokens are stored tenant-isolated and encrypted at rest</span>
                  </li>
                </ul>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Initiate Shopify OAuth
              </Button>
            </form>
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
                  className="bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold"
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

