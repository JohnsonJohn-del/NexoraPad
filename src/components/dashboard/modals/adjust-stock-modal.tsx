'use client';

import React, { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { adjustInventory } from '@/lib/services/commerce-service';
import { Product } from '@/types/commerce';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { X, Layers, AlertCircle } from 'lucide-react';

export interface AdjustStockModalProps {
  isOpen: boolean;
  product: Product | null;
  onClose: () => void;
  onStockUpdated: () => void;
}

export function AdjustStockModal({
  isOpen,
  product,
  onClose,
  onStockUpdated,
}: AdjustStockModalProps) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newStock, setNewStock] = useState(
    product ? String(product.current_stock) : '0'
  );
  const [reason, setReason] = useState('Supplier Restock');

  React.useEffect(() => {
    if (product) {
      setNewStock(String(product.current_stock));
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const qty = parseInt(newStock, 10);
    if (isNaN(qty) || qty < 0) {
      setError('Please provide a valid non-negative integer for new stock units.');
      return;
    }

    try {
      setLoading(true);
      const supabase = createClient();
      const res = await adjustInventory(
        supabase,
        product.id,
        qty,
        reason || 'Manual Adjustment'
      );

      if (!res.success) {
        setError(res.error || 'Failed to update stock quantity.');
        return;
      }

      showToast(`Stock updated for ${product.title} (${qty} units)`, 'success');
      onStockUpdated();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An error occurred updating inventory.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="adjust-stock-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in"
    >
      <div className="w-full max-w-md rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-lg)] overflow-hidden animate-modal-in">
        <div className="flex items-center justify-between p-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--primary-tint)] flex items-center justify-center text-[var(--primary)]">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 id="adjust-stock-title" className="text-base font-bold text-[var(--text-primary)]">
                Adjust Inventory Stock
              </h2>
              <p className="text-xs text-[var(--text-muted)] truncate max-w-[220px]">
                {product.title} ({product.sku})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[var(--status-error-bg)] border border-[var(--status-error-border)] text-xs text-[var(--status-error-text)] flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">Current Stock Level:</span>
            <span className="font-mono font-bold text-sm text-[var(--text-primary)]">
              {product.current_stock} units
            </span>
          </div>

          <Input
            label="New Stock Quantity"
            type="number"
            value={newStock}
            onChange={(e) => setNewStock(e.target.value)}
            requiredIndicator
          />

          <div className="space-y-1">
            <label htmlFor="stock-adjustment-reason" className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Adjustment Reason
            </label>
            <select
              id="stock-adjustment-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full h-11 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] focus:outline-hidden focus:ring-2 focus:ring-[var(--primary-ring)]"
            >
              <option value="Supplier Restock">Supplier Restock (Warehouse Inbound)</option>
              <option value="Inventory Recount">Physical Inventory Recount</option>
              <option value="Damaged / Written Off">Damaged / Expired Goods</option>
              <option value="Customer Return">Customer Return Restock</option>
            </select>
          </div>

          <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={loading}
              className="px-6 font-semibold"
            >
              Update Stock
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
