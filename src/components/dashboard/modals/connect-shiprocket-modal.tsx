'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { X, AlertCircle, ShieldCheck, Truck, ExternalLink } from 'lucide-react';
import { useToast } from '@/components/ui/toast';

interface ConnectShiprocketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function ConnectShiprocketModal({
  isOpen,
  onClose,
  onSuccess,
}: ConnectShiprocketModalProps) {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please provide both Shiprocket API User Email and Password.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/integrations/shiprocket/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password: password.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to authenticate Shiprocket account.');
      }

      showToast('Shiprocket Logistics verified and connected!', 'success');
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify your API User credentials.');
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
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center font-bold text-lg">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">Connect Shiprocket Logistics</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Automate multi-courier tracking, AWBs, NDR interventions, and RTO bleed detection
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
              API User Email <span className="text-[var(--status-error-text)]">*</span>
            </label>
            <Input
              type="email"
              placeholder="api-user@yourbrand.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 text-xs font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
              API User Password <span className="text-[var(--status-error-text)]">*</span>
            </label>
            <Input
              type="password"
              placeholder="••••••••••••••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 text-xs font-mono"
              required
            />
          </div>

          <div className="p-3 bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded-xl text-xs space-y-1">
            <span className="font-semibold text-[var(--text-primary)] block">Where to find or create API User:</span>
            <p className="text-[var(--text-secondary)]">
              In Shiprocket Dashboard, go to <strong>Settings → API → Configure API Users</strong>, and click <strong>Add New User</strong>. (Note: This is separate from your account login email).
            </p>
            <a
              href="https://app.shiprocket.in/api-user"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-orange-600 font-semibold hover:underline mt-1"
            >
              Open Shiprocket API Settings <ExternalLink className="w-3 h-3" />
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
              className="bg-orange-600 text-white hover:bg-orange-700 min-h-[44px] text-xs font-bold gap-2"
            >
              <ShieldCheck className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Authenticating API User...' : 'Verify & Connect Shiprocket'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

