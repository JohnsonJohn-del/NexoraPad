'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { fetchShipments, fetchOrders } from '@/lib/services/commerce-service';
import { Shipment, Order } from '@/types/commerce';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { AddShipmentModal } from '@/components/dashboard/modals/add-shipment-modal';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Truck, Plus, RefreshCw, AlertTriangle } from 'lucide-react';

export default function LogisticsPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const supabase = createClient();
      const [shipmentsData, ordersData] = await Promise.all([
        fetchShipments(supabase),
        fetchOrders(supabase),
      ]);
      setShipments(shipmentsData);
      setOrders(ordersData);
    } catch (err) {
      console.error('Failed to load logistics:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <DashboardHeader
        title="Logistics & Courier Shipments"
        subtitle="AWB tracking, shipping fee reconciliation, and NDR / RTO detection"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setIsAddOpen(true)}
            className="text-xs font-semibold"
          >
            Log Shipment
          </Button>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1">
        {loading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-14 rounded-xl bg-[var(--border-subtle)]" />
            <div className="h-64 rounded-xl bg-[var(--border-subtle)]" />
          </div>
        ) : shipments.length === 0 ? (
          <div className="my-auto py-12">
            <EmptyState
              icon={<Truck className="w-6 h-6" />}
              title="No shipments dispatched yet"
              description="Record courier waybills and shipping charges to track RTO returns and calibrate true delivery costs."
              actionLabel="Log First Shipment"
              onAction={() => setIsAddOpen(true)}
            />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Courier & RTO Bleed KPI Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Total Logistics Freight
                </span>
                <div className="text-2xl font-black font-mono text-[var(--text-primary)]">
                  ₹{shipments.reduce((acc, s) => acc + Number(s.shipping_fee || 0), 0).toLocaleString('en-IN')}
                </div>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Across {shipments.length} waybill dispatches
                </span>
              </Card>

              <Card className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--status-error-text)]">
                  RTO Return Bleed Rate
                </span>
                <div className="text-2xl font-black font-mono text-[var(--status-error-text)]">
                  {orders.length > 0 ? `${((orders.filter((o) => o.status === 'RTO').length / orders.length) * 100).toFixed(1)}%` : '0.0%'}
                </div>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {orders.filter((o) => o.status === 'RTO').length} returned orders
                </span>
              </Card>

              <Card className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                  Trapped RTO Revenue
                </span>
                <div className="text-2xl font-black font-mono text-amber-600">
                  ₹{orders.filter((o) => o.status === 'RTO').reduce((acc, o) => acc + Number(o.total_amount || 0), 0).toLocaleString('en-IN')}
                </div>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Uncollected COD order value
                </span>
              </Card>

              <Card className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--primary)]">
                  Delivered Velocity
                </span>
                <div className="text-2xl font-black font-mono text-[var(--primary)]">
                  {shipments.filter((s) => s.status === 'DELIVERED').length} / {shipments.length}
                </div>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Completed customer deliveries
                </span>
              </Card>
            </div>

            <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
            <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--text-primary)]">
                {shipments.length} {shipments.length === 1 ? 'Shipment' : 'Shipments'} Tracked
              </span>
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
              <table className="w-full text-xs text-left" aria-label="Shipments Table">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] uppercase tracking-wider font-mono text-[10px]">
                    <th scope="col" className="p-3.5">Order Ref</th>
                    <th scope="col" className="p-3.5">Courier Partner</th>
                    <th scope="col" className="p-3.5">AWB Tracking</th>
                    <th scope="col" className="p-3.5">Shipping Fee</th>
                    <th scope="col" className="p-3.5">Status</th>
                    <th scope="col" className="p-3.5">Dispatch Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {shipments.map((s) => {
                    const isRto = s.status.includes('RTO');
                    const isNdr = s.status === 'NDR_FLAGGED';

                    return (
                      <tr key={s.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                        <td className="p-3.5 font-mono tabular-nums font-bold text-[var(--text-primary)]">
                          {s.order?.order_number || 'Order'}
                        </td>
                        <td className="p-3.5 font-medium text-[var(--text-primary)]">
                          {s.courier}
                        </td>
                        <td className="p-3.5 font-mono tabular-nums text-[var(--text-secondary)]">
                          {s.tracking_awb}
                        </td>
                        <td className="p-3.5 font-mono tabular-nums font-bold text-[var(--text-primary)]">
                          ₹{s.shipping_fee.toLocaleString('en-IN')}
                        </td>
                        <td className="p-3.5">
                          <Badge
                            variant={
                              s.status === 'DELIVERED'
                                ? 'success'
                                : isRto
                                ? 'error'
                                : isNdr
                                ? 'warning'
                                : 'info'
                            }
                            size="sm"
                          >
                            {s.status.replace(/_/g, ' ')}
                          </Badge>
                        </td>
                        <td className="p-3.5 font-mono tabular-nums text-[var(--text-muted)]">
                          {new Date(s.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
      </main>

      <AddShipmentModal
        isOpen={isAddOpen}
        orders={orders}
        onClose={() => setIsAddOpen(false)}
        onShipmentCreated={() => loadData()}
      />
    </div>
  );
}
