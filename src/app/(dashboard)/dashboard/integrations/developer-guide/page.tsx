'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ShoppingBag,
  ExternalLink,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  AlertTriangle,
  Code2,
  Terminal,
  BookOpen,
  ChevronDown,
  ChevronUp,
  KeyRound,
  Lock,
  FileCode,
  Sparkles,
} from 'lucide-react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import {
  MANDATORY_SCOPES,
  OPTIONAL_SCOPES,
  RESTRICTED_SCOPES,
  AUTHORITATIVE_VERIFIED_SCOPE_COUNT,
  AUTHORITATIVE_VERIFIED_SCOPE_HANDLES,
} from '@/lib/integrations/shopify/scopes';

export default function DeveloperGuidePage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showAllScopes, setShowAllScopes] = useState(false);
  const [scopeSearch, setScopeSearch] = useState('');

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast('Copied to Clipboard', 'success', text);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const appUrl =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://nexorapad.vercel.app';
  const callbackUrl = `${appUrl}/api/auth/shopify/callback`;

  const filtered147Scopes = AUTHORITATIVE_VERIFIED_SCOPE_HANDLES.filter((s) =>
    s.toLowerCase().includes(scopeSearch.toLowerCase().trim())
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-canvas)]">
      <DashboardHeader
        title="Shopify Developer Setup Guide"
        subtitle="Complete walkthrough to create, configure, and authorize your custom or partner app with NexoraPad."
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Button
            variant="outline"
            size="md"
            onClick={() => router.push('/dashboard/integrations')}
            className="gap-2 text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Integrations Hub
          </Button>
        }
      />

      <div className="p-4 md:p-8 space-y-8 max-w-5xl mx-auto w-full pb-20">
        {/* Navigation Breadcrumb Banner */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[var(--primary-tint)] text-[var(--primary)] flex items-center justify-center font-bold">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-[var(--text-muted)] block">
                Integrations / Shopify Connection
              </span>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                App Configuration & Authorization Protocol
              </h2>
            </div>
          </div>

          <Button
            size="sm"
            onClick={() => router.push('/dashboard/integrations')}
            className="bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] gap-1.5 text-xs font-bold"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Open Connection Form
          </Button>
        </div>

        {/* Overview Card */}
        <Card className="p-6 border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[var(--primary)]" />
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Architecture & Credential Model Overview
            </h3>
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            NexoraPad connects to your Shopify storefront through standard <strong>OAuth 2.0 Authorization Code Grant</strong> (or Custom App Admin tokens). To preserve merchant security and ensure multi-tenant isolation, credentials are encrypted using <strong>AES-256-GCM</strong> and verified against a mandatory access-scope gate.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">Field 1</span>
              <h4 className="text-sm font-bold text-[var(--text-primary)]">Store Domain</h4>
              <p className="text-xs text-[var(--text-secondary)]">
                Your canonical <code>.myshopify.com</code> store identifier (e.g., <code>your-brand.myshopify.com</code>).
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">Field 2</span>
              <h4 className="text-sm font-bold text-[var(--text-primary)]">Client ID</h4>
              <p className="text-xs text-[var(--text-secondary)]">
                The public API key from your Shopify App credentials (32-character string).
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">Field 3</span>
              <h4 className="text-sm font-bold text-[var(--text-primary)]">Client API (Secret)</h4>
              <p className="text-xs text-[var(--text-secondary)]">
                The confidential <strong>Client Secret</strong> used for cryptographic HMAC verification and token exchange.
              </p>
            </div>
          </div>
        </Card>

        {/* STEP-BY-STEP WALKTHROUGH */}
        <div className="space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Step-by-Step Developer Implementation
          </h3>

          {/* STEP 1 */}
          <Card className="p-6 border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
            <div className="flex items-start gap-4">
              <span className="w-8 h-8 rounded-full bg-[var(--primary)] text-white font-bold text-sm flex items-center justify-center shrink-0">
                1
              </span>
              <div className="space-y-2 flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-[var(--text-primary)]">
                    Access the Shopify Developer Dashboard
                  </h4>
                  <a
                    href="https://partners.shopify.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-[var(--primary)] hover:underline flex items-center gap-1 font-semibold"
                  >
                    Shopify Partner Dashboard <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Log in to your <strong>Shopify Partner Dashboard</strong> or, if you are developing directly within a single merchant store, navigate to your store admin at <code>https://your-store.myshopify.com/admin/settings/apps/development</code>.
                </p>
                <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                  <strong>Distinction:</strong> Actions in Steps 1–8 are performed in the <strong>Shopify Dashboard</strong>. Step 12 is completed inside <strong>NexoraPad</strong>.
                </div>
              </div>
            </div>
          </Card>

          {/* STEP 2 & 3 */}
          <Card className="p-6 border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
            <div className="flex items-start gap-4">
              <span className="w-8 h-8 rounded-full bg-[var(--primary)] text-white font-bold text-sm flex items-center justify-center shrink-0">
                2
              </span>
              <div className="space-y-2 flex-1">
                <h4 className="text-base font-bold text-[var(--text-primary)]">
                  Create App & Associate with Development Store
                </h4>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  In your Partner Dashboard, click <strong>Apps → Create app</strong>. Select <strong>Create app manually</strong> or initialize via Shopify CLI (<code>npm init @shopify/app@latest</code>). Give your app a descriptive name (e.g., <code>NexoraPad Intelligence Bridge</code>).
                </p>
                <ul className="text-xs text-[var(--text-secondary)] space-y-1.5 list-disc pl-4 pt-1">
                  <li>Select your development store or merchant test environment under store management.</li>
                  <li>Ensure the store has product and order data for complete validation.</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* STEP 4 & 5 */}
          <Card className="p-6 border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
            <div className="flex items-start gap-4">
              <span className="w-8 h-8 rounded-full bg-[var(--primary)] text-white font-bold text-sm flex items-center justify-center shrink-0">
                3
              </span>
              <div className="space-y-3 flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-[var(--text-primary)]">
                    Locate Client ID and Confidential Client API Secret
                  </h4>
                  <Badge variant="success" className="border-emerald-500/30 text-emerald-500 text-[10px]">
                    <ShieldCheck className="w-3 h-3 mr-1" />
                    Security Critical
                  </Badge>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Navigate to <strong>App setup → API credentials</strong>:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1">
                    <div className="flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-[var(--primary)]" />
                      <span className="text-xs font-bold text-[var(--text-primary)]">Client ID (API Key)</span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Public 32-character hexadecimal identifier. Enter this into NexoraPad's <strong>Client ID</strong> field.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-amber-500" />
                      <span className="text-xs font-bold text-[var(--text-primary)]">Client Secret (Client API)</span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Confidential secret key. Enter this into NexoraPad's <strong>Client API</strong> field. Treat it strictly as a secret. Never commit it to git.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* STEP 6 & 7: SCOPES */}
          <Card className="p-6 border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
            <div className="flex items-start gap-4">
              <span className="w-8 h-8 rounded-full bg-[var(--primary)] text-white font-bold text-sm flex items-center justify-center shrink-0">
                4
              </span>
              <div className="space-y-3 flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-[var(--text-primary)]">
                    Configure Access Scopes (20 Mandatory Permissions)
                  </h4>
                  <a
                    href="https://shopify.dev/docs/api/usage/access-scopes"
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-[var(--primary)] hover:underline flex items-center gap-1 font-semibold"
                  >
                    Official Scopes Reference <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  In your <code>shopify.app.toml</code> or <strong>App setup → Access scopes</strong>, declare the required scopes. NexoraPad enforces strict set-based scope verification: <strong>every mandatory scope must be granted</strong>. A connection missing even one mandatory scope is blocked.
                </p>

                {/* Mandatory Scopes Table */}
                <div className="border border-[var(--border-subtle)] rounded-xl overflow-hidden mt-3">
                  <div className="p-3 bg-[var(--bg-surface-subtle)] border-b border-[var(--border-subtle)] flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-primary)]">
                      Mandatory Scopes Checklist ({MANDATORY_SCOPES.length})
                    </span>
                    <Badge variant="info" className="text-[10px]">100% Required</Badge>
                  </div>
                  <div className="divide-y divide-[var(--border-subtle)] max-h-60 overflow-y-auto">
                    {MANDATORY_SCOPES.map((scope) => (
                      <div key={scope.handle} className="p-3 flex items-center justify-between hover:bg-[var(--bg-surface-subtle)] text-xs">
                        <div className="space-y-0.5">
                          <code className="text-xs font-mono font-bold text-[var(--primary)]">
                            {scope.handle}
                          </code>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {scope.featureMapping}
                          </p>
                        </div>
                        <Badge variant="neutral" className="text-[10px] shrink-0 capitalize">
                          {scope.category}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Expandable 147 Full Verified Scopes Viewer */}
                <div className="pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAllScopes(!showAllScopes)}
                    className="w-full justify-between text-xs font-semibold"
                  >
                    <span>
                      View Complete Verified Scopes Taxonomy ({AUTHORITATIVE_VERIFIED_SCOPE_COUNT} Scopes)
                    </span>
                    {showAllScopes ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </Button>

                  {showAllScopes && (
                    <div className="mt-3 p-4 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs text-[var(--text-secondary)]">
                          Verified live against Shopify Admin API in the development environment.
                        </p>
                        <input
                          type="text"
                          placeholder="Filter scopes..."
                          value={scopeSearch}
                          onChange={(e) => setScopeSearch(e.target.value)}
                          className="px-2.5 py-1 text-xs rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] w-48"
                        />
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-64 overflow-y-auto pt-1 font-mono text-[11px]">
                        {filtered147Scopes.map((handle) => {
                          const isMandatory = MANDATORY_SCOPES.some((m) => m.handle === handle);
                          return (
                            <div
                              key={handle}
                              className={`p-2 rounded-lg border truncate flex items-center justify-between ${
                                isMandatory
                                  ? 'bg-[var(--primary-tint)]/20 border-[var(--primary)]/40 text-[var(--primary)] font-bold'
                                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                              }`}
                            >
                              <span className="truncate">{handle}</span>
                              {isMandatory && <CheckCircle2 className="w-3 h-3 shrink-0 ml-1" />}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* STEP 8: REDIRECT URLS */}
          <Card className="p-6 border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
            <div className="flex items-start gap-4">
              <span className="w-8 h-8 rounded-full bg-[var(--primary)] text-white font-bold text-sm flex items-center justify-center shrink-0">
                5
              </span>
              <div className="space-y-3 flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-[var(--text-primary)]">
                    Configure Redirect URLs in App Setup
                  </h4>
                  <Badge variant="info" className="text-[10px]">OAuth Handshake</Badge>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  In your Shopify App setup under <strong>Configuration → App URL & Redirection</strong>, register the following exact URLs:
                </p>

                <div className="space-y-2.5 pt-1">
                  <div>
                    <label className="text-[11px] font-bold text-[var(--text-muted)] uppercase block mb-1">
                      App URL
                    </label>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 p-2.5 rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)] select-all truncate">
                        {appUrl}
                      </code>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(appUrl, 'appUrl')}
                        className="h-9 px-3 shrink-0"
                      >
                        {copiedKey === 'appUrl' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[var(--text-muted)] uppercase block mb-1">
                      Allowed Redirection URL(s)
                    </label>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 p-2.5 rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)] select-all truncate">
                        {callbackUrl}
                      </code>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(callbackUrl, 'callbackUrl')}
                        className="h-9 px-3 shrink-0"
                      >
                        {copiedKey === 'callbackUrl' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* STEP 9, 10, 11: TROUBLESHOOTING */}
          <Card className="p-6 border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
            <div className="flex items-start gap-4">
              <span className="w-8 h-8 rounded-full bg-[var(--primary)] text-white font-bold text-sm flex items-center justify-center shrink-0">
                6
              </span>
              <div className="space-y-3 flex-1">
                <h4 className="text-base font-bold text-[var(--text-primary)]">
                  Troubleshooting Common Connection Errors
                </h4>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Review resolution steps for common provider and authentication exceptions:
                </p>

                <div className="space-y-2.5 pt-1 text-xs">
                  <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1">
                    <strong className="text-[var(--text-primary)] block">incomplete_scopes</strong>
                    <p className="text-[var(--text-secondary)]">
                      One or more mandatory scopes were unchecked during app setup or merchant install. Update your <code>shopify.app.toml</code> or App setup, redeploy, and click Reauthorize in NexoraPad.
                    </p>
                  </div>

                  <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1">
                    <strong className="text-[var(--text-primary)] block">invalid_state (State verification failed)</strong>
                    <p className="text-[var(--text-secondary)]">
                      The cryptographic state token expired (10-minute TTL) or a browser extension blocked the session cookie. Return to NexoraPad and click Connect Store again.
                    </p>
                  </div>

                  <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1">
                    <strong className="text-[var(--text-primary)] block">access_denied</strong>
                    <p className="text-[var(--text-secondary)]">
                      The merchant clicked Cancel on the Shopify OAuth permission prompt. Reopen the Connect dialog when ready to grant permissions.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* STEP 12: RETURN TO NEXORAPAD */}
          <Card className="p-6 border-[var(--primary)]/30 bg-[var(--primary-tint)]/10 space-y-4">
            <div className="flex items-start gap-4">
              <span className="w-8 h-8 rounded-full bg-[var(--primary)] text-white font-bold text-sm flex items-center justify-center shrink-0">
                7
              </span>
              <div className="space-y-3 flex-1">
                <h4 className="text-base font-bold text-[var(--text-primary)]">
                  Return to NexoraPad and Complete Connection
                </h4>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  With your app configured and redirect URIs verified, you are ready to connect. Simply enter your <strong>Store Domain</strong>, <strong>Client ID</strong>, and <strong>Client API</strong> into the simplified Connect form.
                </p>

                <div className="pt-2">
                  <Button
                    size="md"
                    onClick={() => router.push('/dashboard/integrations')}
                    className="bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] font-bold gap-2 text-xs"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Open Connect Form & Link Store
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
