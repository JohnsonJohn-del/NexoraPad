'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Shipment, Order } from '@/types/commerce';
import { fetchShipments, fetchOrders } from '@/lib/services/commerce-service';
import { MODULE_REQUIREMENTS_REGISTRY } from '@/lib/registry/requirements-registry';
import { MissingRequirementsBanner } from '@/components/dashboard/missing-requirements-banner';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Truck,
  PackageCheck,
  Clock,
  AlertTriangle,
  RefreshCw,
  Search,
  Plus,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';

export default function FulfillmentPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');

  const req = MODULE_REQUIREMENTS_REGISTRY['fulfillment'];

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
      console.error('Failed to load fulfillment data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const awaitingFulfillment = orders.filter(
    (o) => o.status === 'CONFIRMED' || o.status === 'PENDING'
  ).length;
  const inTransitCount = shipments.filter(
    (s) => s.status === 'IN_TRANSIT' || s.status === 'OUT_FOR_DELIVERY' || s.status === 'SHIPPED'
  ).length;
  const deliveredCount = shipments.filter((s) => s.status === 'DELIVERED').length;
  const exceptionsCount = shipments.filter(
    (s) => s.status === 'NDR_FLAGGED' || s.status === 'RTO_INITIATED'
  ).length;

  const filtered = shipments.filter(
    (s) =>
      s.tracking_awb.toLowerCase().includes(search.toLowerCase()) ||
      s.courier.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Fulfillment & Carrier Dispatch"
        subtitle="Manage shipment dispatches, AWB tracking lifecycle, and courier SLA metrics"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Button
            variant="primary"
            size="md"
            leftIcon={<RefreshCw className="w-4 h-4" />}
            onClick={loadData}
          >
            Refresh Status
          </Button>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        {/* Requirements Banner for External Carrier APIs */}
        <MissingRequirementsBanner requirement={req} />

        {/* Operational KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Awaiting Fulfillment
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              {awaitingFulfillment} orders
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Confirmed orders ready for packing
            </p>
          </Card>

          <Card className="p-4 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              In-Transit Packages
            </span>
            <div className="text-2xl font-bold font-mono text-blue-500">
              {inTransitCount} AWBs
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Currently with courier delivery networks
            </p>
          </Card>

          <Card className="p-4 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Delivered Successfully
            </span>
            <div className="text-2xl font-bold font-mono text-emerald-500">
              {deliveredCount} orders
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Completed last-mile deliveries
            </p>
          </Card>

          <Card className="p-4 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Delivery Exceptions
            </span>
            <div className="text-2xl font-bold font-mono text-amber-500">
              {exceptionsCount} shipments
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              NDR flagged or return initiated
            </p>
          </Card>
        </div>

        {/* Shipments Table */}
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[var(--primary)]" />
              <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Live Shipment Manifest
              </h2>
            </div>

            <div className="relative w-64">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search AWB or courier..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left" aria-label="Fulfillment shipment table">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
                  <th scope="col" className="p-3.5">Tracking AWB</th>
                  <th scope="col" className="p-3.5">Courier</th>
                  <th scope="col" className="p-3.5">Order ID</th>
                  <th scope="col" className="p-3.5">Shipping Fee</th>
                  <th scope="col" className="p-3.5">Status</th>
                  <th scope="col" className="p-3.5 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-[var(--text-muted)]">
                      No active shipments found. Create a shipment from Orders or import via ETL.
                    </td>
                  </tr>
                ) : (
                  filtered.map((s) => (
                    <tr key={s.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                      <td className="p-3.5 font-mono font-bold text-[var(--text-primary)]">
                        {s.tracking_awb}
                      </td>
                      <td className="p-3.5 font-medium">{s.courier}</td>
                      <td className="p-3.5 font-mono text-[var(--text-muted)]">
                        {s.order?.order_number || s.order_id.slice(0, 8)}
                      </td>
                      <td className="p-3.5 font-mono">₹{s.shipping_fee.toLocaleString('en-IN')}</td>
                      <td className="p-3.5">
                        <Badge
                          variant={
                            s.status === 'DELIVERED'
                              ? 'success'
                              : s.status === 'IN_TRANSIT'
                              ? 'info'
                              : s.status === 'RTO_INITIATED' || s.status === 'RTO_DELIVERED'
                              ? 'error'
                              : 'warning'
                          }
                          size="sm"
                        >
                          {s.status.replace(/_/g, ' ')}
                        </Badge>
                      </td>
                      <td className="p-3.5 font-mono text-right text-[var(--text-muted)]">
                        {new Date(s.created_at).toLocaleDateString('en-IN')}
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
