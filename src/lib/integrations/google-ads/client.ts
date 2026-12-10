/**
 * Google Ads Connector Architecture (Phase 9 — COMING SOON)
 *
 * Prepared interface for future Google Ads API integration without fabricated stats.
 * Required credentials when enabled:
 * - GOOGLE_ADS_DEVELOPER_TOKEN
 * - GOOGLE_ADS_CLIENT_ID / GOOGLE_ADS_CLIENT_SECRET (OAuth 2.0)
 * - GOOGLE_ADS_CUSTOMER_ID
 */

export const GOOGLE_ADS_STATUS = 'COMING_SOON' as const;

export interface GoogleAdsConnectorConfig {
  developerToken: string;
  customerId: string;
  refreshToken: string;
}

export interface GoogleAdsCampaignMetric {
  campaignId: string;
  campaignName: string;
  costMicros: number;
  impressions: number;
  clicks: number;
  conversions: number;
  conversionValue: number;
}
