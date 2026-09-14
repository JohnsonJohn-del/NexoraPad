export interface WebhookDeliveryRecord {
  id: string;
  source: 'shopify' | 'meta' | 'razorpay' | 'shiprocket';
  topic: string;
  payload: Record<string, unknown>;
  receivedAt: string;
  processed: boolean;
}

export interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  version: string;
  services: {
    database: 'connected' | 'disconnected';
    auth: 'ready';
  };
}
