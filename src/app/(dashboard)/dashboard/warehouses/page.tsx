'use client';

import React from 'react';
import { MODULE_REQUIREMENTS_REGISTRY } from '@/lib/registry/requirements-registry';
import { MissingRequirementsBanner } from '@/components/dashboard/missing-requirements-banner';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Warehouse, MapPin, Building2, Plus, CheckCircle2 } from 'lucide-react';

export default function WarehousesPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const req = MODULE_REQUIREMENTS_REGISTRY['warehouses'];

  const warehouses = [
    {
      id: 'wh_1',
      name: 'Primary Central Fulfillment Center (Origin)',
      code: 'FC-MUM-01',
      city: 'Bhiwandi, Mumbai',
      state: 'Maharashtra',
      pincode: '421302',
      isDefault: true,
      activeSkusCount: 17,
      status: 'OPERATIONAL',
    },
    {
      id: 'wh_2',
      name: 'North Regional Node (Delhivery HUB)',
      code: 'FC-DEL-02',
      city: 'Gurugram',
      state: 'Haryana',
      pincode: '122001',
      isDefault: false,
      activeSkusCount: 0,
      status: 'AWAITING_WMS_SYNC',
    },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Warehouses & Fulfillment Locations"
        subtitle="Manage multi-node warehouse hubs, regional inventory allocation, and fulfillment routing rules"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Button variant="primary" size="md" leftIcon={<Plus className="w-4 h-4" />}>
            Add Warehouse Node
          </Button>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        <MissingRequirementsBanner requirement={req} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {warehouses.map((wh) => (
            <Card
              key={wh.id}
              className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                    <Warehouse className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[var(--text-primary)]">{wh.name}</h3>
                    <p className="text-[11px] font-mono text-[var(--text-muted)]">
                      NODE CODE: {wh.code}
                    </p>
                  </div>
                </div>

                <Badge variant={wh.isDefault ? 'success' : 'neutral'} size="sm">
                  {wh.isDefault ? 'Default Origin' : 'Secondary Hub'}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-[var(--border-subtle)]">
                <div>
                  <span className="text-[10px] text-[var(--text-muted)] uppercase block">
                    Location
                  </span>
                  <span className="font-medium text-[var(--text-primary)] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-[var(--primary)]" />
                    {wh.city}, {wh.state}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-[var(--text-muted)] uppercase block">
                    Pin Code
                  </span>
                  <span className="font-mono font-medium text-[var(--text-primary)] mt-0.5 block">
                    {wh.pincode}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <span className="text-[var(--text-muted)]">
                  Active Stock: <strong>{wh.activeSkusCount} SKUs</strong>
                </span>
                <Badge variant={wh.status === 'OPERATIONAL' ? 'success' : 'warning'} size="sm">
                  {wh.status.replace(/_/g, ' ')}
                </Badge>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
