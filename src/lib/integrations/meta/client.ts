export interface MetaAdsCredentials {
  accessToken: string;
  adAccountId: string;
}

export interface MetaInsightRow {
  campaign_id: string;
  campaign_name: string;
  adset_id?: string;
  ad_id?: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  ctr: number;
  cpc: number;
  cpm: number;
  conversions: number;
  conversion_value: number;
  roas: number;
}

/**
 * Meta Marketing Graph API v21.0 Connector (Phase 8).
 * Ready to activate as soon as META_ACCESS_TOKEN and META_AD_ACCOUNT_ID are provided.
 */
export class MetaMarketingClient {
  private accessToken: string;
  private adAccountId: string;
  private baseUrl = 'https://graph.facebook.com/v21.0';

  constructor(creds: MetaAdsCredentials) {
    this.accessToken = creds.accessToken;
    this.adAccountId = creds.adAccountId.startsWith('act_')
      ? creds.adAccountId
      : `act_${creds.adAccountId}`;
  }

  private async request<T>(path: string, params: Record<string, string> = {}): Promise<T> {
    const qs = new URLSearchParams({ access_token: this.accessToken, ...params });
    const res = await fetch(`${this.baseUrl}${path}?${qs.toString()}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message || `Meta Graph API error (${res.status})`);
    }
    return res.json() as Promise<T>;
  }

  async verifyConnection() {
    return this.request<{ id: string; name: string; currency: string }>(
      `/${this.adAccountId}`,
      { fields: 'id,name,currency,account_status' }
    );
  }

  async getCampaigns() {
    return this.request<{ data: Array<Record<string, unknown>> }>(
      `/${this.adAccountId}/campaigns`,
      { fields: 'id,name,status,objective,daily_budget,lifetime_budget' }
    );
  }

  async getAdSets() {
    return this.request<{ data: Array<Record<string, unknown>> }>(
      `/${this.adAccountId}/adsets`,
      { fields: 'id,name,campaign_id,status,daily_budget,optimization_goal' }
    );
  }

  async getAds() {
    return this.request<{ data: Array<Record<string, unknown>> }>(
      `/${this.adAccountId}/ads`,
      { fields: 'id,name,adset_id,campaign_id,status' }
    );
  }

  async getInsights(datePreset = 'last_30d'): Promise<MetaInsightRow[]> {
    const res = await this.request<{ data: Array<Record<string, unknown>> }>(
      `/${this.adAccountId}/insights`,
      {
        level: 'campaign',
        date_preset: datePreset,
        fields: 'campaign_id,campaign_name,spend,impressions,reach,clicks,ctr,cpc,cpm,actions,action_values',
      }
    );

    return (res.data || []).map((row) => {
      const spend = Number(row.spend || 0);
      const actions = (row.actions as Array<{ action_type: string; value: string }>) || [];
      const actionValues = (row.action_values as Array<{ action_type: string; value: string }>) || [];
      const purchaseAction = actions.find((a) => a.action_type === 'purchase');
      const purchaseVal = actionValues.find((a) => a.action_type === 'purchase');
      const conversions = Number(purchaseAction?.value || 0);
      const conversionValue = Number(purchaseVal?.value || 0);

      return {
        campaign_id: String(row.campaign_id || ''),
        campaign_name: String(row.campaign_name || ''),
        spend,
        impressions: Number(row.impressions || 0),
        reach: Number(row.reach || 0),
        clicks: Number(row.clicks || 0),
        ctr: Number(row.ctr || 0),
        cpc: Number(row.cpc || 0),
        cpm: Number(row.cpm || 0),
        conversions,
        conversion_value: conversionValue,
        roas: spend > 0 ? Number((conversionValue / spend).toFixed(2)) : 0,
      };
    });
  }
}
