'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { fetchOrders } from '@/lib/services/commerce-service';
import { Order } from '@/types/commerce';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  Search,
  Star,
  ShoppingBag,
  TrendingUp,
  HeartHandshake,
  Mail,
  Phone,
} from 'lucide-react';

interface CustomerProfile {
  name: string;
  email: string;
  phone: string;
  ordersCount: number;
  lifetimeValue: number;
  lastOrderDate: string;
  segment: 'Champion' | 'Loyal' | 'First-Time' | 'At-Risk';
}

export default function CrmPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const supabase = createClient();
        const orders = await fetchOrders(supabase);

        // Group orders by customer name / email
        const customerMap: Record<string, { orders: Order[]; name: string; email: string; phone: string }> = {};

        orders.forEach((o) => {
          const key = (o.customer_email || o.customer_name || 'Guest').toLowerCase();
          if (!customerMap[key]) {
            customerMap[key] = {
              orders: [],
              name: o.customer_name,
              email: o.customer_email || '—',
              phone: o.customer_phone || '—',
            };
          }
          customerMap[key].orders.push(o);
        });

        const profiles: CustomerProfile[] = Object.values(customerMap).map((c) => {
          const count = c.orders.length;
          const ltv = c.orders
            .filter((o) => o.status !== 'CANCELLED')
            .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
          const latest = c.orders.sort(
            (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )[0]?.created_at || new Date().toISOString();

          let segment: 'Champion' | 'Loyal' | 'First-Time' | 'At-Risk' = 'First-Time';
          if (count >= 3 && ltv > 5000) segment = 'Champion';
          else if (count >= 2) segment = 'Loyal';
          else if (count === 1) segment = 'First-Time';

          return {
            name: c.name,
            email: c.email,
            phone: c.phone,
            ordersCount: count,
            lifetimeValue: ltv,
            lastOrderDate: latest,
            segment,
          };
        });

        setCustomers(profiles);
      } catch (err) {
        console.error('Failed to load CRM data:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const totalLtv = customers.reduce((acc, c) => acc + c.lifetimeValue, 0);
  const avgLtv = customers.length > 0 ? Math.round(totalLtv / customers.length) : 0;
  const repeatCount = customers.filter((c) => c.ordersCount > 1).length;
  const repeatRate = customers.length > 0 ? Math.round((repeatCount / customers.length) * 100) : 0;

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="CRM & Customer Intelligence"
        subtitle="Customer lifetime value (LTV), repeat purchase behaviors, and RFM segmentation"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Total Customer Profiles
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              {customers.length}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Active buyer profiles in CRM
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Average Lifetime Value
            </span>
            <div className="text-2xl font-bold font-mono text-[var(--primary)]">
              ₹{avgLtv.toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Revenue generated per customer
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Repeat Purchase Rate
            </span>
            <div className="text-2xl font-bold font-mono text-emerald-500">
              {repeatRate}%
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              {repeatCount} customers with 2+ purchases
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              VIP Champion Segment
            </span>
            <div className="text-2xl font-bold font-mono text-purple-500">
              {customers.filter((c) => c.segment === 'Champion').length}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              High LTV, high frequency buyers
            </p>
          </Card>
        </div>

        {/* Customer Directory Table */}
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[var(--primary)]" />
              <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Customer Master Directory
              </h2>
            </div>

            <div className="relative w-64">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left" aria-label="Customer master directory table">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
                  <th scope="col" className="p-3.5">Customer Name</th>
                  <th scope="col" className="p-3.5">Email</th>
                  <th scope="col" className="p-3.5">Segment</th>
                  <th scope="col" className="p-3.5 text-right">Orders</th>
                  <th scope="col" className="p-3.5 text-right">Lifetime Value (LTV)</th>
                  <th scope="col" className="p-3.5 text-right">Last Purchased</th>
                </tr>
              </thead>
              <tbody className="divide-y border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-[var(--text-muted)]">
                      No customer records found matching search.
                    </td>
                  </tr>
                ) : (
                  filtered.map((c, idx) => (
                    <tr key={idx} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                      <td className="p-3.5 font-bold text-[var(--text-primary)]">{c.name}</td>
                      <td className="p-3.5 font-mono text-[var(--text-muted)]">{c.email}</td>
                      <td className="p-3.5">
                        <Badge
                          variant={
                            c.segment === 'Champion'
                              ? 'info'
                              : c.segment === 'Loyal'
                              ? 'success'
                              : 'neutral'
                          }
                          size="sm"
                        >
                          {c.segment}
                        </Badge>
                      </td>
                      <td className="p-3.5 font-mono font-bold text-right text-[var(--text-primary)]">
                        {c.ordersCount}
                      </td>
                      <td className="p-3.5 font-mono font-bold text-right text-emerald-500">
                        ₹{c.lifetimeValue.toLocaleString('en-IN')}
                      </td>
                      <td className="p-3.5 font-mono text-right text-[var(--text-muted)]">
                        {new Date(c.lastOrderDate).toLocaleDateString('en-IN')}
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
