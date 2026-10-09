'use client';

import React, { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { createProduct } from '@/lib/services/commerce-service';
import { Product } from '@/types/commerce';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { X, PackagePlus, AlertCircle } from 'lucide-react';

export interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProductCreated: (product: Product) => void;
}

export function AddProductModal({
  isOpen,
  onClose,
  onProductCreated,
}: AddProductModalProps) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('Fashion & Apparel');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [initialStock, setInitialStock] = useState('50');
  const [reorderPoint, setReorderPoint] = useState('10');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !sku.trim()) {
      setError('Product title and SKU are required.');
      return;
    }

    const cost = parseFloat(costPrice);
    const price = parseFloat(sellingPrice);
    const stock = parseInt(initialStock, 10);
    const reorder = parseInt(reorderPoint, 10);

    if (isNaN(cost) || cost < 0 || isNaN(price) || price < 0) {
      setError('Please provide valid positive numbers for Cost Price and Selling Price.');
      return;
    }

    if (isNaN(stock) || stock < 0) {
      setError('Initial stock must be a non-negative integer.');
      return;
    }

    try {
      setLoading(true);
      const supabase = createClient();
      const res = await createProduct(supabase, {
        title: title.trim(),
        sku: sku.trim().toUpperCase(),
        category: category.trim(),
        cost_price: cost,
        selling_price: price,
        current_stock: stock,
        reorder_point: isNaN(reorder) ? 5 : reorder,
      });

      if (!res.success || !res.data) {
        setError(res.error || 'Failed to create product in database.');
        return;
      }

      showToast(`Product "${res.data.title}" added to inventory`, 'success');
      onProductCreated(res.data);
      onClose();
      // Reset form
      setTitle('');
      setSku('');
      setCostPrice('');
      setSellingPrice('');
      setInitialStock('50');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-product-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-lg)] overflow-hidden animate-modal-in">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--primary-tint)] flex items-center justify-center text-[var(--primary)]">
              <PackagePlus className="w-5 h-5" />
            </div>
            <div>
              <h2 id="add-product-title" className="text-base font-bold text-[var(--text-primary)]">
                Add Product to Catalog
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Establish SKU cost basis for real-time True Net Profit calculation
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

        {/* Form Body */}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Product Title"
              placeholder="e.g. Classic Oversized Hoodie"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              requiredIndicator
            />
            <Input
              label="SKU Identifier"
              placeholder="e.g. HOOD-BLK-01"
              value={sku}
              onChange={(e) => setSku(e.target.value.toUpperCase())}
              requiredIndicator
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Category"
              placeholder="e.g. Apparel, Beauty"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
            <Input
              label="Reorder Warning Threshold"
              type="number"
              placeholder="e.g. 10"
              value={reorderPoint}
              onChange={(e) => setReorderPoint(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <Input
              label="Cost Price / COGS (₹)"
              type="number"
              step="0.01"
              placeholder="e.g. 450.00"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
              requiredIndicator
            />
            <Input
              label="Selling Price (₹)"
              type="number"
              step="0.01"
              placeholder="e.g. 1299.00"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              requiredIndicator
            />
            <Input
              label="Initial Stock Units"
              type="number"
              placeholder="e.g. 100"
              value={initialStock}
              onChange={(e) => setInitialStock(e.target.value)}
              requiredIndicator
            />
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onClose}
              disabled={loading}
            >
              Close
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={loading}
              className="px-6 font-semibold"
            >
              Add Product
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
