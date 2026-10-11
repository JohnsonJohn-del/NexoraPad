'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import {
  X,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
  HelpCircle,
  Code2,
  Lock,
} from 'lucide-react';

export interface ConnectShopifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnected?: (data: { shopDomain: string; syncedCount?: number }) => void;
}

export function ConnectShopifyModal({
  isOpen,
  onClose,
  onConnected,
}: ConnectShopifyModalProps) {
  const router = useRouter();
  const { showToast } = useToast();

  // Three configuration fields strictly required
  const [storeDomain, setStoreDomain] = useState('');
  const [clientId, setClientId] = useState('');
  const [clientApi, setClientApi] = useState('');

  // UI & validation state
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    storeDomain?: string;
    clientId?: string;
    clientApi?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const validateInputs = (): boolean => {
    const errors: { storeDomain?: string; clientId?: string; clientApi?: string } = {};

    // 1. Store domain validation
    const trimmedDomain = storeDomain.trim().toLowerCase();
    if (!trimmedDomain) {
      errors.storeDomain = 'Shopify store domain is required.';
    } else {
      const clean = trimmedDomain.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
      if (clean.includes(':')) {
        errors.storeDomain = 'Custom ports are not permitted in store domains.';
      } else if (!clean.includes('.') && clean.length < 3) {
        errors.storeDomain = 'Enter a valid store handle or .myshopify.com domain.';
      }
    }

    // 2. Client ID validation
    const trimmedClientId = clientId.trim();
    if (!trimmedClientId) {
      errors.clientId = 'Client ID is required (from Shopify App Setup).';
    } else if (trimmedClientId.length < 8) {
      errors.clientId = 'Client ID must be at least 8 characters.';
    }

    // 3. Client API validation (Confidential Secret)
    const trimmedClientApi = clientApi.trim();
    if (!trimmedClientApi) {
      errors.clientApi = 'Client API credential is required (Client Secret).';
    } else if (trimmedClientApi.length < 12) {
      errors.clientApi = 'Client API secret is too short to be a valid Shopify credential.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!validateInputs()) {
      return;
    }

    try {
      setLoading(true);

      // Normalize store domain
      let normalizedDomain = storeDomain.trim().toLowerCase();
      normalizedDomain = normalizedDomain.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
      if (!normalizedDomain.includes('.')) {
        normalizedDomain = `${normalizedDomain}.myshopify.com`;
      }

      const origin = typeof window !== 'undefined' ? window.location.origin : '';

      // Secure POST request sending credentials in request body over TLS
      const res = await fetch('/api/auth/shopify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          shop: normalizedDomain,
          clientId: clientId.trim(),
          clientApi: clientApi.trim(),
          origin,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to initiate Shopify connection.');
      }

      if (data.authUrl) {
        // Redirect to provider authorization screen
        window.location.href = data.authUrl;
      } else {
        throw new Error('Server did not return a valid authorization URL.');
      }
    } catch (err: any) {
      setFormError(err?.message || 'Could not initiate Shopify connection.');
      showToast('Connection Failed', 'error', err?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigateToGuide = () => {
    onClose();
    router.push('/dashboard/integrations/developer-guide');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="connect-shopify-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-modal-in"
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
                Connect Shopify Store
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Authorize your storefront via official Shopify App OAuth 2.0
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

        {/* Content Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {formError && (
            <div className="p-3.5 rounded-xl bg-[var(--status-error-bg)] border border-[var(--status-error-border)] text-[var(--status-error-text)] text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Streamlined Connection Form: Strictly 3 Configuration Fields */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-3.5">
              {/* Field 1: Store Domain */}
              <div>
                <Input
                  label="Store Domain"
                  placeholder="e.g. brand-name.myshopify.com"
                  value={storeDomain}
                  onChange={(e) => {
                    setStoreDomain(e.target.value);
                    if (fieldErrors.storeDomain) {
                      setFieldErrors((prev) => ({ ...prev, storeDomain: undefined }));
                    }
                  }}
                  helperText={
                    fieldErrors.storeDomain ||
                    'Your unique Shopify myshopify.com domain or store handle.'
                  }
                  error={fieldErrors.storeDomain}
                  required
                />
              </div>

              {/* Field 2: Client ID */}
              <div>
                <Input
                  label="Client ID"
                  placeholder="Enter your Shopify App Client ID"
                  value={clientId}
                  onChange={(e) => {
                    setClientId(e.target.value);
                    if (fieldErrors.clientId) {
                      setFieldErrors((prev) => ({ ...prev, clientId: undefined }));
                    }
                  }}
                  helperText={
                    fieldErrors.clientId ||
                    'Found in your Shopify Partner Dashboard or App settings under API credentials.'
                  }
                  error={fieldErrors.clientId}
                  required
                />
              </div>

              {/* Field 3: Client API (Confidential Secret) */}
              <div>
                <Input
                  label="Client API"
                  type="password"
                  placeholder="Enter your Shopify App Client Secret"
                  value={clientApi}
                  onChange={(e) => {
                    setClientApi(e.target.value);
                    if (fieldErrors.clientApi) {
                      setFieldErrors((prev) => ({ ...prev, clientApi: undefined }));
                    }
                  }}
                  helperText={
                    fieldErrors.clientApi ||
                    'Confidential Client Secret used for secure HMAC verification and token exchange.'
                  }
                  error={fieldErrors.clientApi}
                  required
                />
              </div>
            </div>

            {/* Security Assurance Badges */}
            <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center gap-2.5 text-[11px] text-[var(--text-muted)]">
              <ShieldCheck className="w-4 h-4 text-[var(--primary)] shrink-0" />
              <span>
                Encrypted in transit. Secrets are never exposed in browser URLs, history, or client bundles.
              </span>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={onClose}
                className="min-h-[44px]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={loading}
                className="bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold min-h-[44px]"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Connect Store
              </Button>
            </div>
          </form>

          {/* SETUP-HELP SECTION: Separated Section Serving Two Audiences */}
          <div className="pt-5 border-t border-[var(--border-subtle)] space-y-3.5">
            <h4 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              Connection Assistance
            </h4>

            {/* Option A: Contact Provider */}
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-primary)] block">
                Store Owner or Merchant
              </span>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Need help connecting your store? Contact your service provider or platform administrator to obtain the correct connection details and required permissions.
              </p>
            </div>

            {/* Option B: Developer Setup Guide */}
            <div className="p-3.5 rounded-xl bg-[var(--primary-tint)]/20 border border-[var(--primary)]/20 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                  Are you a developer?
                </span>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Step-by-step walkthrough to create your app, configure scopes, and set redirect URIs.
                </p>
              </div>
              <button
                type="button"
                onClick={handleNavigateToGuide}
                className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] hover:underline min-h-[44px] px-2 py-1"
              >
                <span>Learn how to create and configure your app</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
