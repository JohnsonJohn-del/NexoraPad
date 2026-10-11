'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  fetchDashboardMetrics,
  fetchOrders,
  fetchProducts,
} from '@/lib/services/commerce-service';
import { DashboardMetrics, Order, Product } from '@/types/commerce';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { MetricsBentoGrid } from '@/components/dashboard/metrics-bento-grid';
import { GrowthIntelligenceHub } from '@/components/dashboard/growth-intelligence-hub';
import { AddProductModal } from '@/components/dashboard/modals/add-product-modal';
import { CreateOrderModal } from '@/components/dashboard/modals/create-order-modal';
import { AddShipmentModal } from '@/components/dashboard/modals/add-shipment-modal';
import { LogMarketingModal } from '@/components/dashboard/modals/log-marketing-modal';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  PackagePlus,
  ShoppingBag,
  Truck,
  Megaphone,
  Layers,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardOverviewPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  // Modal states
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isCreateOrderOpen, setIsCreateOrderOpen] = useState(false);
  const [isAddShipmentOpen, setIsAddShipmentOpen] = useState(false);
  const [isLogMarketingOpen, setIsLogMarketingOpen] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const supabase = createClient();
      const [metricsData, ordersData, productsData] = await Promise.all([
        fetchDashboardMetrics(supabase),
        fetchOrders(supabase),
        fetchProducts(supabase),
      ]);

      setMetrics(metricsData);
      setRecentOrders(ordersData.slice(0, 5));
      setProducts(productsData);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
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
        title="Commerce Operations Overview"
        subtitle="Live multi-tenant reconciliation from PostgreSQL database"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="md"
              leftIcon={<PackagePlus className="w-4 h-4" />}
              onClick={() => setIsAddProductOpen(true)}
              className="text-xs font-semibold"
            >
              Add Product
            </Button>
            <Button
              variant="outline"
              size="md"
              leftIcon={<ShoppingBag className="w-4 h-4" />}
              onClick={() => setIsCreateOrderOpen(true)}
              className="text-xs font-semibold hidden sm:flex"
            >
              Create Order
            </Button>
          </div>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1">
        {loading || !metrics ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Skeleton className="md:col-span-2 h-44 rounded-2xl" />
              <Skeleton className="h-44 rounded-2xl" />
              <Skeleton className="h-44 rounded-2xl" />
              <Skeleton className="md:col-span-2 h-32 rounded-2xl" />
              <Skeleton className="md:col-span-2 h-32 rounded-2xl" />
            </div>
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        ) : !metrics.hasData ? (
          /* Zero Hardcoded Dummy Data — Clean Empty State */
          <div className="my-auto py-12">
            <EmptyState
              icon={<Layers className="w-6 h-6" />}
              title="Welcome to your Commerce Operations Desk"
              description="Your database is ready and waiting for live inventory and customer orders. Create your first product with its Cost of Goods (COGS) to establish your financial baseline and calculate live Net Profit."
              actionLabel="Add Your First Product"
              onAction={() => setIsAddProductOpen(true)}
            />
          </div>
        ) : (
          /* Live Dynamic Dashboard */
          <>
            {/* Bento Grid with Live Calculated Figures */}
            <MetricsBentoGrid metrics={metrics} />

            {/* Comprehensive D2C Growth Intelligence Engine */}
            <GrowthIntelligenceHub
              metrics={metrics}
              onOpenAddProduct={() => setIsAddProductOpen(true)}
              onOpenCreateOrder={() => setIsCreateOrderOpen(true)}
            />

            {/* Quick Actions Panel */}
            <Card className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    Manual Operations Console
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Direct entry for products, customer orders, courier dispatch, and marketing expenses
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(true)}
                  className="p-3.5 rounded-xl border border-[var(--border-subtle)] hover:border-[var(--primary)] hover:bg-[var(--primary-tint)]/20 transition-[border-color,background-color] text-left group cursor-pointer min-h-[44px]"
                >
                  <PackagePlus className="w-5 h-5 text-[var(--primary)] mb-2" />
                  <span className="block text-xs font-bold text-[var(--text-primary)]">
                    + Add Product
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    SKU & Cost price
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsCreateOrderOpen(true)}
                  className="p-3.5 rounded-xl border border-[var(--border-subtle)] hover:border-[var(--primary)] hover:bg-[var(--primary-tint)]/20 transition-[border-color,background-color] text-left group cursor-pointer min-h-[44px]"
                >
                  <ShoppingBag className="w-5 h-5 text-[var(--primary)] mb-2" />
                  <span className="block text-xs font-bold text-[var(--text-primary)]">
                    + Create Order
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    Auto stock deduct
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAddShipmentOpen(true)}
                  className="p-3.5 rounded-xl border border-[var(--border-subtle)] hover:border-[var(--primary)] hover:bg-[var(--primary-tint)]/20 transition-[border-color,background-color] text-left group cursor-pointer min-h-[44px]"
                >
                  <Truck className="w-5 h-5 text-[var(--primary)] mb-2" />
                  <span className="block text-xs font-bold text-[var(--text-primary)]">
                    + Log Shipment
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    Courier & AWB
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsLogMarketingOpen(true)}
                  className="p-3.5 rounded-xl border border-[var(--border-subtle)] hover:border-[var(--primary)] hover:bg-[var(--primary-tint)]/20 transition-[border-color,background-color] text-left group cursor-pointer min-h-[44px]"
                >
                  <Megaphone className="w-5 h-5 text-[var(--primary)] mb-2" />
                  <span className="block text-xs font-bold text-[var(--text-primary)]">
                    + Log Ad Spend
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    Meta & Google
                  </span>
                </button>
              </div>
            </Card>

            {/* Recent Orders Stream */}
            <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[var(--text-primary)]">
                    Recent Customer Orders
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Real-time transaction stream saved in PostgreSQL
                  </p>
                </div>
                <Link
                  href="/dashboard/orders"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline min-h-[44px]"
                >
                  <span>View All Orders</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {recentOrders.length === 0 ? (
                <div className="py-8 text-center text-xs text-[var(--text-muted)]">
                  No orders placed yet. Click &quot;Create Order&quot; above to log your first order.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left" aria-label="Recent Orders">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] uppercase tracking-wider font-mono text-[10px]">
                        <th scope="col" className="pb-2.5">Order #</th>
                        <th scope="col" className="pb-2.5">Customer</th>
                        <th scope="col" className="pb-2.5">Payment</th>
                        <th scope="col" className="pb-2.5">Gross Amount</th>
                        <th scope="col" className="pb-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                      {recentOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                          <td className="py-3 font-mono tabular-nums font-medium text-[var(--text-primary)]">
                            {order.order_number}
                          </td>
                          <td className="py-3 font-medium text-[var(--text-primary)]">
                            {order.customer_name}
                          </td>
                          <td className="py-3">
                            <span className="font-mono text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                              {order.payment_method}
                            </span>
                          </td>
                          <td className="py-3 font-mono tabular-nums font-bold text-[var(--text-primary)]">
                            ₹{order.total_amount.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3">
                            <Badge
                              variant={
                                order.status === 'DELIVERED'
                                  ? 'info'
                                  : order.status === 'RTO'
                                  ? 'error'
                                  : order.status === 'CANCELLED'
                                  ? 'neutral'
                                  : 'success'
                              }
                              size="sm"
                            >
                              {order.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </>
        )}
      </main>

      {/* Modals */}
      <AddProductModal
        isOpen={isAddProductOpen}
        onClose={() => setIsAddProductOpen(false)}
        onProductCreated={() => loadData()}
      />

      <CreateOrderModal
        isOpen={isCreateOrderOpen}
        products={products}
        onClose={() => setIsCreateOrderOpen(false)}
        onOrderCreated={() => loadData()}
      />

      <AddShipmentModal
        isOpen={isAddShipmentOpen}
        orders={recentOrders}
        onClose={() => setIsAddShipmentOpen(false)}
        onShipmentCreated={() => loadData()}
      />

      <LogMarketingModal
        isOpen={isLogMarketingOpen}
        onClose={() => setIsLogMarketingOpen(false)}
        onSpendLogged={() => loadData()}
      />
    </div>
  );
}
