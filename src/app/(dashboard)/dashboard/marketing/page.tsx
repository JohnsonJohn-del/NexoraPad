'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { fetchMarketingSpends } from '@/lib/services/commerce-service';
import { MarketingSpend } from '@/types/commerce';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { LogMarketingModal } from '@/components/dashboard/modals/log-marketing-modal';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Megaphone, Plus, RefreshCw } from 'lucide-react';

export default function MarketingPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [spends, setSpends] = useState<MarketingSpend[]>([]);
  const [isLogOpen, setIsLogOpen] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const supabase = createClient();
      const data = await fetchMarketingSpends(supabase);
      setSpends(data);
    } catch (err) {
      console.error('Failed to load marketing spends:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const totalSpend = spends.reduce((acc, s) => acc + Number(s.spend_amount || 0), 0);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <DashboardHeader
        title="Marketing & Ad Spend Ledger"
        subtitle="Channel advertising expenses for blended ROAS calibration"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setIsLogOpen(true)}
            className="text-xs font-semibold"
          >
            Log Ad Spend
          </Button>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1">
        {loading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-14 rounded-xl bg-[var(--border-subtle)]" />
            <div className="h-64 rounded-xl bg-[var(--border-subtle)]" />
          </div>
        ) : spends.length === 0 ? (
          <div className="my-auto py-12">
            <EmptyState
              icon={<Megaphone className="w-6 h-6" />}
              title="No marketing spend logged yet"
              description="Record Meta Ads, Google Ads, or influencer campaign expenses to calculate your blended ROAS and true net profit."
              actionLabel="Log First Ad Spend"
              onAction={() => setIsLogOpen(true)}
            />
          </div>
        ) : (
          <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
            <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  Total Ad Spend: ₹{totalSpend.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] text-[var(--text-muted)] ml-2">
                  ({spends.length} {spends.length === 1 ? 'campaign entry' : 'campaign entries'})
                </span>
              </div>
              <button
                type="button"
                onClick={loadData}
                className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] min-h-[44px] px-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left" aria-label="Marketing Spend Table">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] uppercase tracking-wider font-mono text-[10px]">
                    <th scope="col" className="p-3.5">Date</th>
                    <th scope="col" className="p-3.5">Platform</th>
                    <th scope="col" className="p-3.5">Campaign Name</th>
                    <th scope="col" className="p-3.5 text-right">Spend Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {spends.map((s) => (
                    <tr key={s.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                      <td className="p-3.5 font-mono text-[var(--text-muted)]">
                        {new Date(s.date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            s.platform === 'META'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : s.platform === 'GOOGLE'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-purple-50 text-purple-700 border border-purple-200'
                          }`}
                        >
                          {s.platform}
                        </span>
                      </td>
                      <td className="p-3.5 font-medium text-[var(--text-primary)]">
                        {s.campaign_name}
                      </td>
                      <td className="p-3.5 font-mono font-bold text-[var(--text-primary)] text-right">
                        ₹{s.spend_amount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </main>

      <LogMarketingModal
        isOpen={isLogOpen}
        onClose={() => setIsLogOpen(false)}
        onSpendLogged={() => loadData()}
      />
    </div>
  );
}
