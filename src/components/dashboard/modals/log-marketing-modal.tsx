'use client';

import React, { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { createMarketingSpend } from '@/lib/services/commerce-service';
import { MarketingSpend, MarketingPlatform } from '@/types/commerce';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { X, Megaphone, AlertCircle } from 'lucide-react';

export interface LogMarketingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSpendLogged: (spend: MarketingSpend) => void;
}

export function LogMarketingModal({
  isOpen,
  onClose,
  onSpendLogged,
}: LogMarketingModalProps) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [platform, setPlatform] = useState<MarketingPlatform>('META');
  const [campaignName, setCampaignName] = useState('');
  const [spendAmount, setSpendAmount] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!campaignName.trim()) {
      setError('Campaign name is required.');
      return;
    }

    const amount = parseFloat(spendAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Please provide a valid positive spend amount.');
      return;
    }

    try {
      setLoading(true);
      const supabase = createClient();
      const res = await createMarketingSpend(supabase, {
        date,
        platform,
        campaign_name: campaignName.trim(),
        spend_amount: amount,
      });

      if (!res.success || !res.data) {
        setError(res.error || 'Failed to log marketing spend.');
        return;
      }

      showToast(`Logged ₹${amount.toLocaleString('en-IN')} for ${campaignName}`, 'success');
      onSpendLogged(res.data);
      onClose();
      setCampaignName('');
      setSpendAmount('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An error occurred logging ad spend.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-marketing-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-lg)] overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--primary-tint)] flex items-center justify-center text-[var(--primary)]">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h2 id="log-marketing-title" className="text-base font-bold text-[var(--text-primary)]">
                Log Marketing Ad Spend
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Attributed advertising expenditure for blended ROAS calibration
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[var(--status-error-bg)] border border-[var(--status-error-border)] text-xs text-[var(--status-error-text)] flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Date of Spend"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              requiredIndicator
            />

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Channel / Platform
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as MarketingPlatform)}
                className="w-full h-11 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] focus:outline-hidden focus:ring-2 focus:ring-[var(--primary-ring)]"
              >
                <option value="META">Meta Ads (Instagram / FB)</option>
                <option value="GOOGLE">Google Ads (Search / Shopping)</option>
                <option value="INFLUENCER">Influencer / Creator Collab</option>
                <option value="OTHER">Other Performance Channel</option>
              </select>
            </div>
          </div>

          <Input
            label="Campaign Name"
            placeholder="e.g. Advantage+ Catalog Sales Q3"
            value={campaignName}
            onChange={(e) => setCampaignName(e.target.value)}
            requiredIndicator
          />

          <Input
            label="Spend Amount (₹)"
            type="number"
            step="0.01"
            placeholder="e.g. 5000.00"
            value={spendAmount}
            onChange={(e) => setSpendAmount(e.target.value)}
            requiredIndicator
          />

          <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={loading}
              className="px-6 font-semibold"
            >
              Log Ad Spend
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
