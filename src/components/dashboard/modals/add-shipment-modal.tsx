'use client';

import React, { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { createShipment } from '@/lib/services/commerce-service';
import { Order, Shipment, ShipmentStatus } from '@/types/commerce';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { X, Truck, AlertCircle } from 'lucide-react';

export interface AddShipmentModalProps {
  isOpen: boolean;
  orders: Order[];
  onClose: () => void;
  onShipmentCreated: (shipment: Shipment) => void;
}

export function AddShipmentModal({
  isOpen,
  orders,
  onClose,
  onShipmentCreated,
}: AddShipmentModalProps) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    orders.length > 0 ? orders[0].id : ''
  );
  const [courier, setCourier] = useState('Delhivery Surface');
  const [trackingAwb, setTrackingAwb] = useState(
    () => `AWB-${Math.floor(10000000 + Math.random() * 90000000)}`
  );
  const [shippingFee, setShippingFee] = useState('85.00');
  const [status, setStatus] = useState<ShipmentStatus>('SHIPPED');

  React.useEffect(() => {
    if (orders.length > 0 && !selectedOrderId) {
      setSelectedOrderId(orders[0].id);
    }
  }, [orders, selectedOrderId]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedOrderId) {
      setError('Please select an order to dispatch.');
      return;
    }

    if (!courier.trim() || !trackingAwb.trim()) {
      setError('Courier name and AWB tracking code are required.');
      return;
    }

    const fee = parseFloat(shippingFee);
    if (isNaN(fee) || fee < 0) {
      setError('Please provide a valid shipping fee amount.');
      return;
    }

    try {
      setLoading(true);
      const supabase = createClient();
      const res = await createShipment(supabase, {
        order_id: selectedOrderId,
        courier: courier.trim(),
        tracking_awb: trackingAwb.trim().toUpperCase(),
        shipping_fee: fee,
        status,
      });

      if (!res.success || !res.data) {
        setError(res.error || 'Failed to record shipment.');
        return;
      }

      showToast(`Shipment logged with AWB ${res.data.tracking_awb}`, 'success');
      onShipmentCreated(res.data);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An error occurred logging shipment.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-shipment-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-lg)] overflow-hidden animate-modal-in">
        <div className="flex items-center justify-between p-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--primary-tint)] flex items-center justify-center text-[var(--primary)]">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 id="add-shipment-title" className="text-base font-bold text-[var(--text-primary)]">
                Log Courier Shipment
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Track AWB, logistics cost & NDR/RTO delivery status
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

          {orders.length === 0 ? (
            <div className="p-4 rounded-xl bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] text-xs text-[var(--status-warning-text)]">
              <strong>No orders found:</strong> Please create an order first before assigning courier shipments.
            </div>
          ) : (
            <div className="space-y-1">
              <label htmlFor="dispatch-order-select" className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Select Order to Dispatch <span className="text-[var(--status-error-text)]">*</span>
              </label>
              <select
                id="dispatch-order-select"
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] focus:outline-hidden focus:ring-2 focus:ring-[var(--primary-ring)]"
              >
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.order_number} — {o.customer_name} (₹{o.total_amount}) [{o.status}]
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="courier-partner-select" className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Courier Partner
              </label>
              <select
                id="courier-partner-select"
                value={courier}
                onChange={(e) => setCourier(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] focus:outline-hidden focus:ring-2 focus:ring-[var(--primary-ring)]"
              >
                <option value="Delhivery Surface">Delhivery Surface</option>
                <option value="Blue Dart Express">Blue Dart Express</option>
                <option value="Shadowfax D2C">Shadowfax D2C</option>
                <option value="Shiprocket Direct">Shiprocket Direct</option>
                <option value="DTDC Air">DTDC Air</option>
                <option value="Ekart Logistics">Ekart Logistics</option>
              </select>
            </div>

            <Input
              label="Tracking AWB Code"
              value={trackingAwb}
              onChange={(e) => setTrackingAwb(e.target.value.toUpperCase())}
              requiredIndicator
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Shipping Cost (₹)"
              type="number"
              step="0.01"
              value={shippingFee}
              onChange={(e) => setShippingFee(e.target.value)}
              requiredIndicator
            />

            <div className="space-y-1">
              <label htmlFor="shipment-status-select" className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Logistics Status
              </label>
              <select
                id="shipment-status-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as ShipmentStatus)}
                className="w-full h-11 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] focus:outline-hidden focus:ring-2 focus:ring-[var(--primary-ring)]"
              >
                <option value="SHIPPED">Shipped (Manifested)</option>
                <option value="IN_TRANSIT">In Transit (Line Haul)</option>
                <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                <option value="DELIVERED">Delivered to Customer</option>
                <option value="NDR_FLAGGED">NDR Flagged (Non-Delivery)</option>
                <option value="RTO_INITIATED">RTO Initiated (Return)</option>
                <option value="RTO_DELIVERED">RTO Delivered to Origin</option>
              </select>
            </div>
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
              disabled={orders.length === 0}
              className="px-6 font-semibold"
            >
              Log Shipment
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
