import type { TenantScopedEntity } from '@/types/common';

export interface Product extends TenantScopedEntity {
  externalProductId: string;
  title: string;
  handle: string;
  vendor: string;
  productType: string;
  status: 'active' | 'archived' | 'draft';
  cogsAmount: number;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  sku: string;
  title: string;
  quantity: number;
  unitPrice: number;
  cogsTotal: number;
}

export interface Order extends TenantScopedEntity {
  externalOrderId: string;
  orderNumber: string;
  processedAt: string;
  financialStatus: 'paid' | 'pending' | 'refunded' | 'partially_refunded';
  fulfillmentStatus: 'fulfilled' | 'unfulfilled' | 'partial' | 'restocked';
  totalPrice: number;
  subtotalPrice: number;
  totalDiscounts: number;
  totalTax: number;
  totalShipping: number;
  customerEmail: string | null;
  items: OrderItem[];
}
