'use client';

import React, { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { createOrder } from '@/lib/services/commerce-service';
import { Product, Order, OrderPaymentMethod } from '@/types/commerce';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { X, ShoppingBag, Plus, Trash2, AlertCircle } from 'lucide-react';

export interface CreateOrderModalProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onOrderCreated: (order: Order) => void;
}

interface OrderItemRow {
  productId: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
}

export function CreateOrderModal({
  isOpen,
  products,
  onClose,
  onOrderCreated,
}: CreateOrderModalProps) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [orderNumber, setOrderNumber] = useState(
    () => `NX-${Math.floor(10000 + Math.random() * 90000)}`
  );
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<OrderPaymentMethod>('PREPAID');

  const [items, setItems] = useState<OrderItemRow[]>(() => {
    if (products.length > 0) {
      return [
        {
          productId: products[0].id,
          quantity: 1,
          unitPrice: products[0].selling_price,
          unitCost: products[0].cost_price,
        },
      ];
    }
    return [];
  });

  React.useEffect(() => {
    if (products.length > 0 && items.length === 0) {
      setItems([
        {
          productId: products[0].id,
          quantity: 1,
          unitPrice: products[0].selling_price,
          unitCost: products[0].cost_price,
        },
      ]);
    }
  }, [products, items.length]);

  if (!isOpen) return null;

  const handleProductChange = (index: number, productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    setItems((prev) => {
      const copy = [...prev];
      copy[index] = {
        ...copy[index],
        productId: prod.id,
        unitPrice: prod.selling_price,
        unitCost: prod.cost_price,
      };
      return copy;
    });
  };

  const handleQuantityChange = (index: number, qty: number) => {
    setItems((prev) => {
      const copy = [...prev];
      copy[index] = {
        ...copy[index],
        quantity: Math.max(1, qty),
      };
      return copy;
    });
  };

  const handleAddItem = () => {
    if (products.length === 0) return;
    setItems((prev) => [
      ...prev,
      {
        productId: products[0].id,
        quantity: 1,
        unitPrice: products[0].selling_price,
        unitCost: products[0].cost_price,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const totalAmount = items.reduce(
    (acc, it) => acc + it.quantity * it.unitPrice,
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!orderNumber.trim() || !customerName.trim()) {
      setError('Order number and customer name are required.');
      return;
    }

    if (items.length === 0) {
      setError('At least one product item must be included in the order.');
      return;
    }

    try {
      setLoading(true);
      const supabase = createClient();
      const res = await createOrder(supabase, {
        order_number: orderNumber.trim(),
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim() || undefined,
        customer_phone: customerPhone.trim() || undefined,
        payment_method: paymentMethod,
        items: items.map((it) => ({
          product_id: it.productId,
          quantity: it.quantity,
          unit_price: it.unitPrice,
          unit_cost: it.unitCost,
        })),
      });

      if (!res.success || !res.data) {
        setError(res.error || 'Failed to create order.');
        return;
      }

      showToast(`Order ${res.data.order_number} created and inventory deducted`, 'success');
      onOrderCreated(res.data);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An error occurred logging order.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-order-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in"
    >
      <div className="w-full max-w-xl rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-lg)] overflow-hidden max-h-[90vh] flex flex-col animate-modal-in">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--primary-tint)] flex items-center justify-center text-[var(--primary)]">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 id="create-order-title" className="text-base font-bold text-[var(--text-primary)]">
                Create Customer Order
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Log order details & automatically record inventory deduction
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

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[var(--status-error-bg)] border border-[var(--status-error-border)] text-xs text-[var(--status-error-text)] flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {products.length === 0 ? (
            <div className="p-4 rounded-xl bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] text-xs text-[var(--status-warning-text)]">
              <strong>No products in inventory:</strong> Please add at least one product to your catalog before creating orders.
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Order Reference #"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              requiredIndicator
            />
            <Input
              label="Customer Full Name"
              placeholder="e.g. Ramesh Patel"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              requiredIndicator
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Email (Optional)"
              type="email"
              placeholder="customer@gmail.com"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
            />
            <Input
              label="Phone (Optional)"
              placeholder="+91 98765 43210"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
            />
            <div className="space-y-1">
              <label htmlFor="order-payment-rail" className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Payment Rail
              </label>
              <select
                id="order-payment-rail"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as OrderPaymentMethod)}
                className="w-full h-11 min-h-[44px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] focus:outline-hidden focus:ring-2 focus:ring-[var(--primary-ring)]"
              >
                <option value="COD">Cash on Delivery (COD)</option>
                <option value="PREPAID">Prepaid (Razorpay/Gateway)</option>
                <option value="UPI">UPI Direct</option>
                <option value="CARD">Credit / Debit Card</option>
              </select>
            </div>
          </div>

          {/* Items Section */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Order Items & Quantity
              </span>
              <button
                type="button"
                onClick={handleAddItem}
                disabled={products.length === 0}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer disabled:opacity-50 min-h-[44px] px-2"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item</span>
              </button>
            </div>

            <div className="space-y-2">
              {items.map((row, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
                >
                  <div className="flex-1">
                    <select
                      value={row.productId}
                      onChange={(e) => handleProductChange(idx, e.target.value)}
                      aria-label={`Select product item ${idx + 1}`}
                      className="w-full h-11 min-h-[44px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)]"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} ({p.sku}) — ₹{p.selling_price} (Stock: {p.current_stock})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-24">
                      <input
                        type="number"
                        min="1"
                        value={row.quantity}
                        onChange={(e) => handleQuantityChange(idx, parseInt(e.target.value, 10))}
                        className="w-full h-11 min-h-[44px] px-2 text-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-mono tabular-nums font-medium"
                        title="Quantity"
                        aria-label={`Quantity for item ${idx + 1}`}
                      />
                    </div>

                    <div className="w-24 text-right font-mono tabular-nums font-bold text-xs text-[var(--text-primary)]">
                      ₹{(row.quantity * row.unitPrice).toLocaleString('en-IN')}
                    </div>

                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)] transition-colors cursor-pointer shrink-0"
                        title="Remove item"
                        aria-label={`Remove item ${idx + 1}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Total Row */}
            <div className="p-3 rounded-xl bg-[var(--primary-tint)] border border-[var(--status-success-border)] flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--text-primary)]">
                Total Order Value:
              </span>
              <span className="text-base font-extrabold font-mono text-[var(--primary)]">
                ₹{totalAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Footer Actions */}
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
              disabled={products.length === 0}
              className="px-6 font-semibold"
            >
              Create Order
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
