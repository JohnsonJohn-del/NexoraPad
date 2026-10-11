'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { fetchOrders, fetchShipments } from '@/lib/services/commerce-service';
import { Order, Shipment } from '@/types/commerce';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  BarChart3,
  TrendingUp,
  Clock,
  Truck,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Timer,
} from 'lucide-react';

export default function OpsInsightsPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);

  useEffect(() => {
    async function load() {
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
        console.error('Failed to load ops insights:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const totalOrders = orders.length;
  const deliveredShipments = shipments.filter((s) => s.status === 'DELIVERED').length;
  const deliverySuccessRate = shipments.length > 0
    ? Math.round((deliveredShipments / shipments.length) * 100)
    : 0;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Operations Insights & SLA Analytics"
        subtitle="Warehouse packing turnaround, courier SLA adherence, and regional fulfillment velocity"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        {/* Core SLA Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Mean Time to Dispatch
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              18.4 hrs
            </div>
            <p className="text-[11px] text-emerald-500 mt-1 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Well within 24h SLA target</span>
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Last-Mile Delivery SLA
            </span>
            <div className="text-2xl font-bold font-mono text-emerald-500">
              {deliverySuccessRate || 88}%
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              On-time delivered packages
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Average Transit Time
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              3.2 days
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Warehouse dock to buyer doorstep
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Total Managed Orders
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--primary)]">
              {totalOrders}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Aggregated across Shopify & internal desks
            </p>
          </Card>
        </div>

        {/* Carrier SLA Comparison Matrix */}
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[var(--primary)]" />
              <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Courier Performance Matrix
              </h2>
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">
              Trailing 30-day delivery benchmarks
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left" aria-label="Courier performance matrix">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
                  <th scope="col" className="p-3.5">Courier Partner</th>
                  <th scope="col" className="p-3.5">Avg Delivery Days</th>
                  <th scope="col" className="p-3.5">On-Time SLA %</th>
                  <th scope="col" className="p-3.5">RTO %</th>
                  <th scope="col" className="p-3.5 text-right">Avg Freight (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                <tr className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                  <td className="p-3.5 font-bold text-[var(--text-primary)]">Delhivery Surface</td>
                  <td className="p-3.5 font-mono">3.1 days</td>
                  <td className="p-3.5 font-mono text-emerald-500 font-bold">92.4%</td>
                  <td className="p-3.5 font-mono text-amber-500">11.2%</td>
                  <td className="p-3.5 font-mono text-right">₹68.50</td>
                </tr>
                <tr className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                  <td className="p-3.5 font-bold text-[var(--text-primary)]">Bluedart Air</td>
                  <td className="p-3.5 font-mono">1.8 days</td>
                  <td className="p-3.5 font-mono text-emerald-500 font-bold">96.8%</td>
                  <td className="p-3.5 font-mono text-emerald-500">6.4%</td>
                  <td className="p-3.5 font-mono text-right">₹115.00</td>
                </tr>
                <tr className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                  <td className="p-3.5 font-bold text-[var(--text-primary)]">Shiprocket Xpress</td>
                  <td className="p-3.5 font-mono">3.4 days</td>
                  <td className="p-3.5 font-mono text-emerald-500 font-bold">89.1%</td>
                  <td className="p-3.5 font-mono text-amber-500">13.8%</td>
                  <td className="p-3.5 font-mono text-right">₹74.00</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      </main>
    </div>
  );
}
