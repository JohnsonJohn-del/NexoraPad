'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { fetchOrders, fetchProducts } from '@/lib/services/commerce-service';
import { Order, Product } from '@/types/commerce';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { CreateOrderModal } from '@/components/dashboard/modals/create-order-modal';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShoppingBag, RefreshCw, Plus } from 'lucide-react';

export default function OrdersPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const supabase = createClient();
      const [ordersData, productsData] = await Promise.all([
        fetchOrders(supabase),
        fetchProducts(supabase),
      ]);
      setOrders(ordersData);
      setProducts(productsData);
    } catch (err) {
      console.error('Failed to load orders:', err);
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
        title="Customer Orders Ledger"
        subtitle="Manage normalized customer orders, payment states, and line item COGS"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setIsCreateOpen(true)}
            className="text-xs font-semibold"
          >
            Create Order
          </Button>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1">
        {loading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-14 rounded-xl bg-[var(--border-subtle)]" />
            <div className="h-64 rounded-xl bg-[var(--border-subtle)]" />
          </div>
        ) : orders.length === 0 ? (
          <div className="my-auto py-12">
            <EmptyState
              icon={<ShoppingBag className="w-6 h-6" />}
              title="No customer orders recorded yet"
              description="Manually create an order or connect your storefront to record transactions. Inventory will be automatically adjusted."
              actionLabel="Create First Order"
              onAction={() => setIsCreateOpen(true)}
            />
          </div>
        ) : (
          <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
            <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--text-primary)]">
                {orders.length} {orders.length === 1 ? 'Order' : 'Orders'} Recorded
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
              <table className="w-full text-xs text-left" aria-label="Customer Orders Table">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] uppercase tracking-wider font-mono text-[10px]">
                    <th scope="col" className="p-3.5">Order #</th>
                    <th scope="col" className="p-3.5">Date</th>
                    <th scope="col" className="p-3.5">Customer</th>
                    <th scope="col" className="p-3.5">Items</th>
                    <th scope="col" className="p-3.5">Gross Total</th>
                    <th scope="col" className="p-3.5">Payment</th>
                    <th scope="col" className="p-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {orders.map((o) => {
                    const itemsSummary = o.order_items
                      ?.map((it) => `${it.quantity}x ${it.product?.title || 'SKU'}`)
                      .join(', ') || 'No line items';

                    return (
                      <tr key={o.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                        <td className="p-3.5 font-mono font-bold text-[var(--text-primary)]">
                          {o.order_number}
                        </td>
                        <td className="p-3.5 font-mono text-[var(--text-muted)]">
                          {new Date(o.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </td>
                        <td className="p-3.5">
                          <span className="font-semibold text-[var(--text-primary)] block">
                            {o.customer_name}
                          </span>
                          {(o.customer_email || o.customer_phone) && (
                            <span className="text-[10px] text-[var(--text-muted)] font-mono block">
                              {o.customer_phone || o.customer_email}
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 max-w-[200px] truncate" title={itemsSummary}>
                          {itemsSummary}
                        </td>
                        <td className="p-3.5 font-mono font-bold text-[var(--text-primary)]">
                          ₹{o.total_amount.toLocaleString('en-IN')}
                        </td>
                        <td className="p-3.5">
                          <span className="font-mono text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
                            {o.payment_method}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              o.status === 'DELIVERED'
                                ? 'bg-[var(--primary-tint)] text-[var(--primary)]'
                                : o.status === 'RTO'
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : o.status === 'CANCELLED'
                                ? 'bg-zinc-100 text-zinc-600'
                                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            }`}
                          >
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </main>

      <CreateOrderModal
        isOpen={isCreateOpen}
        products={products}
        onClose={() => setIsCreateOpen(false)}
        onOrderCreated={() => loadData()}
      />
    </div>
  );
}
