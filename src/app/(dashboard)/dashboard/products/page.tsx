'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { fetchProducts } from '@/lib/services/commerce-service';
import { Product } from '@/types/commerce';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { AddProductModal } from '@/components/dashboard/modals/add-product-modal';
import { AdjustStockModal } from '@/components/dashboard/modals/adjust-stock-modal';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Package,
  PackagePlus,
  Layers,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

export default function ProductsPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const supabase = createClient();
      const data = await fetchProducts(supabase);
      setProducts(data);
    } catch (err) {
      console.error('Failed to load products:', err);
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
        title="Products & Inventory Ledger"
        subtitle="Catalog SKU cost basis, selling prices, and live stock tracking"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Button
            variant="primary"
            size="md"
            leftIcon={<PackagePlus className="w-4 h-4" />}
            onClick={() => setIsAddOpen(true)}
            className="text-xs font-semibold"
          >
            Add Product
          </Button>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1">
        {loading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-14 rounded-xl bg-[var(--border-subtle)]" />
            <div className="h-64 rounded-xl bg-[var(--border-subtle)]" />
          </div>
        ) : products.length === 0 ? (
          <div className="my-auto py-12">
            <EmptyState
              icon={<Package className="w-6 h-6" />}
              title="No products in catalog yet"
              description="Add your first SKU to establish cost of goods sold (COGS) and manage live inventory stock levels."
              actionLabel="Add First Product"
              onAction={() => setIsAddOpen(true)}
            />
          </div>
        ) : (
          <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
            <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--text-primary)]">
                {products.length} {products.length === 1 ? 'Product SKU' : 'Product SKUs'} Active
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
              <table className="w-full text-xs text-left" aria-label="Products Table">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] uppercase tracking-wider font-mono text-[10px]">
                    <th scope="col" className="p-3.5">SKU / Code</th>
                    <th scope="col" className="p-3.5">Product Title</th>
                    <th scope="col" className="p-3.5">Category</th>
                    <th scope="col" className="p-3.5">Cost (COGS)</th>
                    <th scope="col" className="p-3.5">Selling Price</th>
                    <th scope="col" className="p-3.5">Unit Margin</th>
                    <th scope="col" className="p-3.5">Stock Level</th>
                    <th scope="col" className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {products.map((p) => {
                    const margin =
                      p.selling_price > 0
                        ? (((p.selling_price - p.cost_price) / p.selling_price) * 100).toFixed(1)
                        : '0.0';
                    const isLowStock = p.current_stock <= p.reorder_point;

                    return (
                      <tr key={p.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                        <td className="p-3.5 font-mono font-bold text-[var(--text-primary)]">
                          {p.sku}
                        </td>
                        <td className="p-3.5 font-medium text-[var(--text-primary)]">
                          {p.title}
                        </td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[10px]">
                            {p.category}
                          </span>
                        </td>
                        <td className="p-3.5 font-mono">
                          ₹{p.cost_price.toLocaleString('en-IN')}
                        </td>
                        <td className="p-3.5 font-mono font-semibold text-[var(--text-primary)]">
                          ₹{p.selling_price.toLocaleString('en-IN')}
                        </td>
                        <td className="p-3.5 font-mono">
                          <span className="text-[var(--status-success-text)] font-semibold">
                            {margin}%
                          </span>
                        </td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-[var(--text-primary)]">
                              {p.current_stock}
                            </span>
                            {isLowStock ? (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-semibold border border-amber-200">
                                <AlertTriangle className="w-3 h-3" /> Low
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[var(--primary-tint)] text-[var(--primary)] text-[10px] font-semibold">
                                <CheckCircle2 className="w-3 h-3" /> OK
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setAdjustingProduct(p)}
                            className="min-h-[44px] inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary-tint)] transition-colors cursor-pointer"
                          >
                            <Layers className="w-3.5 h-3.5 mr-1" />
                            <span>Adjust Stock</span>
                          </button>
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

      <AddProductModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onProductCreated={() => loadData()}
      />

      <AdjustStockModal
        isOpen={Boolean(adjustingProduct)}
        product={adjustingProduct}
        onClose={() => setAdjustingProduct(null)}
        onStockUpdated={() => loadData()}
      />
    </div>
  );
}
