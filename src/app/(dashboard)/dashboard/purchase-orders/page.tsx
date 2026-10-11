'use client';

import React, { useState } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  Plus,
  Package,
  Building,
  Calendar,
  CheckCircle2,
  Clock,
} from 'lucide-react';

interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplier: string;
  totalCost: number;
  unitsCount: number;
  status: 'DRAFT' | 'ISSUED' | 'IN_TRANSIT' | 'RECEIVED';
  expectedDate: string;
}

export default function PurchaseOrdersPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [orders, setOrders] = useState<PurchaseOrder[]>([
    {
      id: 'po_1',
      poNumber: 'PO-2026-089',
      supplier: 'Surat Textile Mills Ltd',
      totalCost: 125000,
      unitsCount: 500,
      status: 'ISSUED',
      expectedDate: '2026-10-18',
    },
    {
      id: 'po_2',
      poNumber: 'PO-2026-088',
      supplier: 'Tirupur Knitwear Export Hub',
      totalCost: 84000,
      unitsCount: 300,
      status: 'IN_TRANSIT',
      expectedDate: '2026-10-14',
    },
    {
      id: 'po_3',
      poNumber: 'PO-2026-087',
      supplier: 'Apex Packaging Industries',
      totalCost: 22000,
      unitsCount: 2000,
      status: 'RECEIVED',
      expectedDate: '2026-10-05',
    },
  ]);

  const committedCapital = orders
    .filter((p) => p.status !== 'RECEIVED')
    .reduce((sum, p) => sum + p.totalCost, 0);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Purchase Orders & Supplier Procurement"
        subtitle="Manage supplier purchase orders, inbound factory shipments, and automated inventory receiving"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Button variant="primary" size="md" leftIcon={<Plus className="w-4 h-4" />}>
            Create Purchase Order
          </Button>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Committed Inbound Capital
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--primary)]">
              ₹{committedCapital.toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Active POs awaiting dock delivery
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Active Purchase Orders
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--text-primary)]">
              {orders.filter((p) => p.status !== 'RECEIVED').length} POs
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Currently in production or transit
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Inbound Stock Units
            </span>
            <div className="text-3xl font-bold font-mono text-emerald-500">
              800 units
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Pending warehouse stock receiving
            </p>
          </Card>
        </div>

        {/* PO Table */}
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[var(--primary)]" />
              <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Purchase Order Master Ledger
              </h2>
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">
              {orders.length} supplier orders
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left" aria-label="Purchase order master ledger table">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
                  <th scope="col" className="p-3.5">PO Number</th>
                  <th scope="col" className="p-3.5">Supplier Name</th>
                  <th scope="col" className="p-3.5 text-right">Units</th>
                  <th scope="col" className="p-3.5 text-right">Total Cost</th>
                  <th scope="col" className="p-3.5">Expected Delivery</th>
                  <th scope="col" className="p-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {orders.map((po) => (
                  <tr key={po.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                    <td className="p-3.5 font-mono font-bold text-[var(--text-primary)]">
                      {po.poNumber}
                    </td>
                    <td className="p-3.5 font-medium">{po.supplier}</td>
                    <td className="p-3.5 font-mono text-right">{po.unitsCount}</td>
                    <td className="p-3.5 font-mono font-bold text-right text-[var(--text-primary)]">
                      ₹{po.totalCost.toLocaleString('en-IN')}
                    </td>
                    <td className="p-3.5 font-mono text-[var(--text-muted)]">{po.expectedDate}</td>
                    <td className="p-3.5 text-right">
                      <Badge
                        variant={
                          po.status === 'RECEIVED'
                            ? 'success'
                            : po.status === 'IN_TRANSIT'
                            ? 'info'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {po.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </main>
    </div>
  );
}
