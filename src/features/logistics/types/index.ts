import type { TenantScopedEntity } from '@/types/common';

export interface Shipment extends TenantScopedEntity {
  orderId: string;
  courierName: string;
  trackingNumber: string;
  status: 'manifested' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'rto_initiated' | 'rto_delivered' | 'lost';
  shippingCost: number;
  dispatchedAt: string | null;
  deliveredAt: string | null;
  rtoInitiatedAt: string | null;
  rtoDeliveredAt: string | null;
  ndrReason: string | null;
}
