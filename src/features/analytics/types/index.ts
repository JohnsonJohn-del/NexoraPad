import type { TenantScopedEntity } from '@/types/common';

export interface DailyMetricsRollup extends TenantScopedEntity {
  date: string;
  grossRevenue: number;
  netRevenue: number;
  totalAdSpend: number;
  blendedRoas: number;
  cogsTotal: number;
  shippingCostTotal: number;
  rtoLoss: number;
  netProfit: number;
  orderCount: number;
  rtoCount: number;
}

export interface SystemInsight extends TenantScopedEntity {
  category: 'profit_leak' | 'inventory_stockout' | 'ad_waste' | 'rto_spike';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  description: string;
  recommendedAction: string;
  isResolved: boolean;
}
