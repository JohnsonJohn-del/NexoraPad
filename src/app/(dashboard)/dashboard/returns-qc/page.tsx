'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { fetchOrders, fetchShipments } from '@/lib/services/commerce-service';
import { Order, Shipment } from '@/types/commerce';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import {
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Package,
  CheckCircle2,
  XCircle,
  FileText,
} from 'lucide-react';

export default function ReturnsQcPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [restockingId, setRestockingId] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const supabase = createClient();
      const [ordersData, shipmentsData] = await Promise.all([
        fetchOrders(supabase),
        fetchShipments(supabase),
      ]);
      setOrders(ordersData);
      setShipments(shipmentsData);
    } catch (err) {
      console.error('Failed to load returns data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleRestock = async (orderId: string) => {
    try {
      setRestockingId(orderId);
      const res = await fetch('/api/returns-qc/restock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Restock failed');
      showToast(`Passed QC & restocked ${data.restockedUnits} unit(s)`, 'success');
      await load();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to restock order', 'error');
    } finally {
      setRestockingId(null);
    }
  };

  const rtoOrders = orders.filter((o) => o.status === 'RTO');
  const trappedRevenue = rtoOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const rtoBleedRate = orders.length > 0
    ? ((rtoOrders.length / orders.length) * 100).toFixed(1)
    : '0.0';

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Returns & Quality Control (QC)"
        subtitle="Manage Return-to-Origin (RTO) packages, physical QC inspection, and warehouse restock actions"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              RTO Bleed Rate
            </span>
            <div className="text-3xl font-bold font-mono text-rose-500">
              {rtoBleedRate}%
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              {rtoOrders.length} failed deliveries out of {orders.length} total orders
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Trapped COD Revenue
            </span>
            <div className="text-3xl font-bold font-mono text-amber-500">
              ₹{trappedRevenue.toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Inventory and cash trapped in return courier transit
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              RTO Shipments Logged
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--text-primary)]">
              {shipments.filter((s) => s.status.startsWith('RTO')).length}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Tracked return shipments from courier partners
            </p>
          </Card>
        </div>

        {/* Returns Inspection Table */}
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-rose-500" />
              <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                RTO Inbound Inspection Queue
              </h2>
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">
              {rtoOrders.length} items awaiting physical QC
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left" aria-label="Returns inspection table">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
                  <th scope="col" className="p-3.5">Order Number</th>
                  <th scope="col" className="p-3.5">Customer Name</th>
                  <th scope="col" className="p-3.5">Order Value</th>
                  <th scope="col" className="p-3.5">RTO Root Cause</th>
                  <th scope="col" className="p-3.5">QC Status</th>
                  <th scope="col" className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {rtoOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-[var(--text-muted)]">
                      Zero RTO packages currently pending inspection. Excellent fulfillment health!
                    </td>
                  </tr>
                ) : (
                  rtoOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                      <td className="p-3.5 font-mono font-bold text-[var(--text-primary)]">
                        {o.order_number}
                      </td>
                      <td className="p-3.5 font-medium">{o.customer_name}</td>
                      <td className="p-3.5 font-mono font-bold text-[var(--text-primary)]">
                        ₹{o.total_amount.toLocaleString('en-IN')}
                      </td>
                      <td className="p-3.5">
                        <span className="text-amber-500 font-medium">
                          {shipments.find((s) => s.order_id === o.id)?.status || 'RTO Initiated'}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <Badge variant="warning" size="sm">
                          Pending Physical Inspection
                        </Badge>
                      </td>
                      <td className="p-3.5 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="text-[11px]"
                          isLoading={restockingId === o.id}
                          onClick={() => handleRestock(o.id)}
                        >
                          Pass QC & Restock
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </main>
    </div>
  );
}
