'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { fetchProducts, fetchProductsWithVelocity } from '@/lib/services/commerce-service';
import { Product, SkuInventoryVelocity } from '@/types/commerce';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { AdjustStockModal } from '@/components/dashboard/modals/adjust-stock-modal';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Boxes,
  Package,
  AlertTriangle,
  RefreshCw,
  Search,
  Sliders,
  TrendingDown,
  DollarSign,
} from 'lucide-react';

export default function InventoryPage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [velocityMap, setVelocityMap] = useState<Record<string, SkuInventoryVelocity>>({});
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [search, setSearch] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const supabase = createClient();
      const [prodList, vList] = await Promise.all([
        fetchProducts(supabase),
        fetchProductsWithVelocity(supabase),
      ]);
      setProducts(prodList);
      const vMap: Record<string, SkuInventoryVelocity> = {};
      vList.forEach((v) => {
        vMap[v.sku] = v;
      });
      setVelocityMap(vMap);
    } catch (err) {
      console.error('Failed to load inventory:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const totalStockUnits = products.reduce((acc, p) => acc + Number(p.current_stock || 0), 0);
  const assetValuation = products.reduce(
    (acc, p) => acc + Number(p.current_stock || 0) * Number(p.cost_price || 0),
    0
  );
  const criticalCount = Object.values(velocityMap).filter(
    (v) => v.stockoutRisk === 'CRITICAL'
  ).length;

  const filtered = products.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Inventory & Warehouses Ledger"
        subtitle="Real-time physical stock counts, asset valuation, and predictive replenishment thresholds"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <Button
            variant="primary"
            size="md"
            leftIcon={<RefreshCw className="w-4 h-4" />}
            onClick={loadData}
          >
            Refresh Stock
          </Button>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Total Physical Stock Units
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--text-primary)]">
              {totalStockUnits.toLocaleString('en-IN')} units
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              On-hand inventory across all active SKUs
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Inventory Asset Valuation
            </span>
            <div className="text-3xl font-bold font-mono text-emerald-500">
              ₹{assetValuation.toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Total capital invested at cost price (COGS)
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Critical Stockout Warnings
            </span>
            <div className="text-3xl font-bold font-mono text-rose-500">
              {criticalCount} SKUs
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Depleting in &lt; 7 days at current daily sales velocity
            </p>
          </Card>
        </div>

        {/* Stock Ledger Table */}
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Boxes className="w-4 h-4 text-[var(--primary)]" />
              <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                SKU Stock Levels & Run-Rate Ledger
              </h2>
            </div>

            <div className="relative w-64">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search SKU or title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left" aria-label="Stock level table">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
                  <th scope="col" className="p-3.5">Product Title</th>
                  <th scope="col" className="p-3.5">SKU</th>
                  <th scope="col" className="p-3.5 text-right">Unit Cost</th>
                  <th scope="col" className="p-3.5 text-right">Current Stock</th>
                  <th scope="col" className="p-3.5 text-right">Daily Velocity</th>
                  <th scope="col" className="p-3.5 text-right">Days Left</th>
                  <th scope="col" className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {filtered.map((p) => {
                  const vel = velocityMap[p.sku];
                  const daysLeft = vel ? vel.daysOfInventoryRemaining : 999;
                  const isCritical = vel && vel.stockoutRisk === 'CRITICAL';
                  const isWarning = vel && vel.stockoutRisk === 'WARNING';

                  return (
                    <tr key={p.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                      <td className="p-3.5 font-bold text-[var(--text-primary)]">{p.title}</td>
                      <td className="p-3.5 font-mono text-[var(--text-muted)]">{p.sku}</td>
                      <td className="p-3.5 font-mono text-right">
                        ₹{Number(p.cost_price || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="p-3.5 font-mono font-bold text-right text-[var(--text-primary)]">
                        {p.current_stock}
                      </td>
                      <td className="p-3.5 font-mono text-right text-[var(--text-muted)]">
                        {vel ? `${vel.dailyVelocity.toFixed(1)} / day` : '0.0 / day'}
                      </td>
                      <td className="p-3.5 text-right">
                        <Badge
                          variant={isCritical ? 'error' : isWarning ? 'warning' : 'success'}
                          size="sm"
                        >
                          {daysLeft > 90 ? '>90d' : `${daysLeft}d left`}
                        </Badge>
                      </td>
                      <td className="p-3.5 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="text-[11px]"
                          onClick={() => {
                            setSelectedProduct(p);
                            setIsAdjustOpen(true);
                          }}
                        >
                          Adjust Stock
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </main>

      <AdjustStockModal
        isOpen={isAdjustOpen}
        product={selectedProduct}
        onClose={() => {
          setIsAdjustOpen(false);
          setSelectedProduct(null);
        }}
        onStockUpdated={() => loadData()}
      />
    </div>
  );
}
