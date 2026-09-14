export interface DashboardOverviewMetrics {
  grossRevenue: number;
  netRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  totalAdSpend: number;
  blendedRoas: number;
  cogsTotal: number;
  shippingCostTotal: number;
  rtoLossTotal: number;
  trueNetProfit: number;
  netProfitMargin: number;
  rtoRate: number;
}

export interface MetricCardData {
  title: string;
  value: string | number;
  changePercentage?: number;
  isPositive?: boolean;
  subtitle?: string;
  category: 'revenue' | 'marketing' | 'operations' | 'profit';
}
