import type { TenantScopedEntity } from '@/types/common';

export interface AdCampaign extends TenantScopedEntity {
  platform: 'meta' | 'google';
  campaignId: string;
  name: string;
  status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
  dailyBudget: number;
}

export interface DailyAdMetrics extends TenantScopedEntity {
  campaignId: string;
  date: string;
  spend: number;
  impressions: number;
  clicks: number;
  ctr: number;
  cpc: number;
  purchases: number;
  purchaseValue: number;
  roas: number;
}
