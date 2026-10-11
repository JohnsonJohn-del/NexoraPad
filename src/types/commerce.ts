/**
 * Commerce Operations TypeScript Contracts & Domain Models
 * Strictly typed interfaces for Products, Inventory, Orders, Shipments, and Analytics.
 */

export interface Product {
  id: string;
  user_id: string;
  title: string;
  sku: string;
  category: string;
  cost_price: number;
  selling_price: number;
  current_stock: number;
  reorder_point: number;
  created_at: string;
  updated_at: string;
}

export interface CreateProductInput {
  title: string;
  sku: string;
  category?: string;
  cost_price: number;
  selling_price: number;
  current_stock: number;
  reorder_point?: number;
}

export interface InventoryLog {
  id: string;
  product_id: string;
  user_id: string;
  change_qty: number;
  previous_qty: number;
  new_qty: number;
  reason: string;
  created_at: string;
}

export type OrderPaymentMethod = 'COD' | 'PREPAID' | 'UPI' | 'CARD';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'RTO';

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  user_id: string;
  quantity: number;
  unit_price: number;
  unit_cost: number;
  total_price: number;
  created_at: string;
  product?: Product;
}

export interface Order {
  id: string;
  user_id: string;
  order_number: string;
  customer_name: string;
  customer_email?: string | null;
  customer_phone?: string | null;
  total_amount: number;
  payment_method: OrderPaymentMethod;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
  shipment?: Shipment;
}

export interface CreateOrderItemInput {
  product_id: string;
  quantity: number;
  unit_price: number;
  unit_cost: number;
}

export interface CreateOrderInput {
  order_number: string;
  customer_name: string;
  customer_email?: string;
  customer_phone?: string;
  payment_method: OrderPaymentMethod;
  items: CreateOrderItemInput[];
}

export type ShipmentStatus =
  | 'SHIPPED'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'NDR_FLAGGED'
  | 'RTO_INITIATED'
  | 'RTO_DELIVERED';

export interface Shipment {
  id: string;
  order_id: string;
  user_id: string;
  courier: string;
  tracking_awb: string;
  shipping_fee: number;
  status: ShipmentStatus;
  created_at: string;
  updated_at: string;
  order?: Order;
}

export interface CreateShipmentInput {
  order_id: string;
  courier: string;
  tracking_awb: string;
  shipping_fee: number;
  status?: ShipmentStatus;
}

export type MarketingPlatform = 'META' | 'GOOGLE' | 'INFLUENCER' | 'OTHER';

export interface MarketingSpend {
  id: string;
  user_id: string;
  date: string;
  platform: MarketingPlatform;
  campaign_name: string;
  spend_amount: number;
  created_at: string;
}

export interface CreateMarketingSpendInput {
  date: string;
  platform: MarketingPlatform;
  campaign_name: string;
  spend_amount: number;
}

export interface SkuInventoryVelocity {
  id: string;
  sku: string;
  title: string;
  category: string;
  currentStock: number;
  reorderPoint: number;
  costPrice: number;
  sellingPrice: number;
  unitsSold: number;
  dailyVelocity: number;
  daysOfInventoryRemaining: number;
  stockoutRisk: 'CRITICAL' | 'WARNING' | 'HEALTHY';
  recommendedReorderQty: number;
  capitalRequired: number;
  stockoutDate: string | null;
}

export interface DashboardMetrics {
  grossRevenue: number;
  cogs: number;
  shippingFees: number;
  marketingSpend: number;
  gatewayFees: number;
  trueNetProfit: number;
  netMarginPercentage: number;
  blendedRoas: number;
  breakEvenRoas: number;
  rtoBleedRate: number;
  rtoRevenueBleed: number;
  rtoShippingBleed: number;
  netDeliveredRevenue: number;
  adSpendByPlatform: {
    meta: number;
    google: number;
    influencer: number;
    other: number;
  };
  totalOrders: number;
  activeSkus: number;
  lowStockCount: number;
  criticalStockoutsCount: number;
  totalStockUnits: number;
  skuVelocity: SkuInventoryVelocity[];
  hasData: boolean;
}
