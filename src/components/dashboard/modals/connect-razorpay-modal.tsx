'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { X, CheckCircle2, AlertCircle, ShieldCheck, KeyRound, ExternalLink } from 'lucide-react';
import { useToast } from '@/components/ui/toast';

interface ConnectRazorpayModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function ConnectRazorpayModal({
  isOpen,
  onClose,
  onSuccess,
}: ConnectRazorpayModalProps) {
  const { showToast } = useToast();
  const [keyId, setKeyId] = useState('');
  const [keySecret, setKeySecret] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('');
  const [environment, setEnvironment] = useState<'live' | 'test'>('live');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyId.trim() || !keySecret.trim()) {
      setError('Please provide both Razorpay Key ID and Key Secret.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/integrations/razorpay/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyId: keyId.trim(),
          keySecret: keySecret.trim(),
          webhookSecret: webhookSecret.trim() || undefined,
          environment,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to connect Razorpay account.');
      }

      showToast('Razorpay Payment Gateway verified and connected!', 'success');
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Verification failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <Card className="w-full max-w-lg p-6 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-xl relative animate-in fade-in zoom-in-95">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 rounded-lg"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-lg">
            ₹
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">Connect Razorpay Gateway</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Reconcile online payments, gateway transaction fees, and settle funds with Shopify
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-[var(--status-error-bg)] border border-[var(--status-error-border)] rounded-xl flex items-start gap-2 text-xs text-[var(--status-error-text)]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
              Environment
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEnvironment('live')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-all ${
                  environment === 'live'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                Production (Live Mode)
              </button>
              <button
                type="button"
                onClick={() => setEnvironment('test')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-all ${
                  environment === 'test'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                Sandbox (Test Mode)
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
              Key ID <span className="text-[var(--status-error-text)]">*</span>
            </label>
            <Input
              type="text"
              placeholder={environment === 'live' ? 'rzp_live_••••••••••••' : 'rzp_test_••••••••••••'}
              value={keyId}
              onChange={(e) => setKeyId(e.target.value)}
              className="h-10 text-xs font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
              Key Secret <span className="text-[var(--status-error-text)]">*</span>
            </label>
            <Input
              type="password"
              placeholder="••••••••••••••••••••••••"
              value={keySecret}
              onChange={(e) => setKeySecret(e.target.value)}
              className="h-10 text-xs font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
              Webhook Secret <span className="text-[var(--text-muted)]">(Optional)</span>
            </label>
            <Input
              type="text"
              placeholder="Optional webhook secret for real-time payment capture verification"
              value={webhookSecret}
              onChange={(e) => setWebhookSecret(e.target.value)}
              className="h-10 text-xs font-mono"
            />
          </div>

          <div className="p-3 bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded-xl text-xs space-y-1">
            <span className="font-semibold text-[var(--text-primary)] block">Where to get your API Keys:</span>
            <p className="text-[var(--text-secondary)]">
              Sign into your Razorpay Dashboard, navigate to <strong>Settings → API Keys</strong>, and click <strong>Generate Key</strong>.
            </p>
            <a
              href="https://dashboard.razorpay.com/app/keys"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-indigo-600 font-semibold hover:underline mt-1"
            >
              Open Razorpay API Keys <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="min-h-[44px] text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 text-white hover:bg-indigo-700 min-h-[44px] text-xs font-bold gap-2"
            >
              <ShieldCheck className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Verifying Handshake...' : 'Verify & Connect Razorpay'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
