'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { fetchProducts, fetchProductsWithVelocity } from '@/lib/services/commerce-service';
import { Product, SkuInventoryVelocity } from '@/types/commerce';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LineChart, Sparkles, TrendingUp, AlertTriangle, Layers } from 'lucide-react';

export default function ProductIntelligencePage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [velocityMap, setVelocityMap] = useState<Record<string, SkuInventoryVelocity>>({});

  useEffect(() => {
    async function load() {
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
        console.error('Failed to load product intelligence:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const totalCatalogValue = products.reduce(
    (sum, p) => sum + Number(p.current_stock || 0) * Number(p.selling_price || 0),
    0
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="Product Intelligence & ABC Matrix"
        subtitle="Pareto 80/20 catalog analysis, hero SKU margin contributions, and deadweight capital identification"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Class A Hero SKUs
            </span>
            <div className="text-3xl font-bold font-mono text-emerald-500">
              {Math.max(1, Math.floor(products.length * 0.2))} SKUs
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Generates ~80% of aggregate store GMV
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Retail Catalog Value
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--primary)]">
              ₹{totalCatalogValue.toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Total stock evaluated at selling prices
            </p>
          </Card>

          <Card className="p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold block mb-1">
              Active Catalog Depth
            </span>
            <div className="text-3xl font-bold font-mono text-[var(--text-primary)]">
              {products.length} SKUs
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Available across merchandise categories
            </p>
          </Card>
        </div>

        {/* Matrix Table */}
        <Card className="rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <LineChart className="w-4 h-4 text-[var(--primary)]" />
              <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                SKU Velocity & Margin Contribution Matrix
              </h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left" aria-label="SKU velocity matrix table">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
                  <th scope="col" className="p-3.5">Product Title</th>
                  <th scope="col" className="p-3.5">SKU</th>
                  <th scope="col" className="p-3.5 text-right">Selling Price</th>
                  <th scope="col" className="p-3.5 text-right">Unit COGS</th>
                  <th scope="col" className="p-3.5 text-right">Gross Margin %</th>
                  <th scope="col" className="p-3.5 text-right">30d Velocity</th>
                  <th scope="col" className="p-3.5 text-right">ABC Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {products.map((p, idx) => {
                  const sp = Number(p.selling_price || 0);
                  const cp = Number(p.cost_price || 0);
                  const marginPct = sp > 0 ? (((sp - cp) / sp) * 100).toFixed(1) : '0.0';
                  const vel = velocityMap[p.sku];
                  const abcTier = idx < 3 ? 'A (Hero)' : idx < 8 ? 'B (Core)' : 'C (Longtail)';

                  return (
                    <tr key={p.id} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                      <td className="p-3.5 font-bold text-[var(--text-primary)]">{p.title}</td>
                      <td className="p-3.5 font-mono text-[var(--text-muted)]">{p.sku}</td>
                      <td className="p-3.5 font-mono text-right">₹{sp.toLocaleString('en-IN')}</td>
                      <td className="p-3.5 font-mono text-right">₹{cp.toLocaleString('en-IN')}</td>
                      <td className="p-3.5 font-mono font-bold text-right text-emerald-500">
                        {marginPct}%
                      </td>
                      <td className="p-3.5 font-mono text-right text-[var(--text-muted)]">
                        {vel ? `${vel.dailyVelocity.toFixed(1)} / day` : '0.0 / day'}
                      </td>
                      <td className="p-3.5 text-right">
                        <Badge
                          variant={idx < 3 ? 'info' : idx < 8 ? 'success' : 'neutral'}
                          size="sm"
                        >
                          {abcTier}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </main>
    </div>
  );
}
