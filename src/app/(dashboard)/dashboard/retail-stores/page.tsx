'use client';

import React from 'react';
import { MODULE_REQUIREMENTS_REGISTRY } from '@/lib/registry/requirements-registry';
import { MissingRequirementsBanner } from '@/components/dashboard/missing-requirements-banner';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Store, MapPin, Receipt, Plus } from 'lucide-react';

export default function RetailStoresPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const req = MODULE_REQUIREMENTS_REGISTRY['retail-stores'];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Retail Stores & Point of Sale (POS)"
        subtitle="Omnichannel physical stores, offline POS register sync, and in-store stock replenishment"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        <MissingRequirementsBanner requirement={req} />

        <div className="p-12 text-center border-2 border-dashed border-[var(--border-subtle)] rounded-2xl bg-[var(--bg-surface)]">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 mx-auto flex items-center justify-center mb-3">
            <Store className="w-6 h-6" />
          </div>
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            No Retail Stores Linked Yet
          </h2>
          <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto mt-1 mb-4">
            Connect Shopify POS or your offline billing provider (Pine Labs, Ezetap) in Channels &amp;
            Tools to sync in-store sales and unified inventory automatically.
          </p>
        </div>
      </main>
    </div>
  );
}
