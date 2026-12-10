import crypto from 'crypto';
import type {
  RazorpayPayment,
  RazorpayOrder,
  RazorpaySettlement,
  RazorpayConnectionConfig,
} from './types';

export class RazorpayClient {
  private keyId: string;
  private keySecret: string;
  private baseUrl = 'https://api.razorpay.com/v1';

  constructor(config: RazorpayConnectionConfig) {
    this.keyId = config.keyId.trim();
    this.keySecret = config.keySecret.trim();
  }

  private get authHeader(): string {
    const credentials = `${this.keyId}:${this.keySecret}`;
    return `Basic ${Buffer.from(credentials).toString('base64')}`;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      Authorization: this.authHeader,
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorMessage = `Razorpay API error: ${response.status} ${response.statusText}`;
      try {
        const errorBody = await response.json();
        if (errorBody.error?.description) {
          errorMessage = errorBody.error.description;
        }
      } catch (_) {
        // Fallback to text
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Performs live authentication handshake by fetching 1 payment record.
   * Confirms Key ID & Key Secret validity.
   */
  async verifyCredentials(): Promise<{ valid: boolean; message: string; count?: number }> {
    try {
      const data = await this.request<{ count: number; items: RazorpayPayment[] }>('/payments?count=1');
      return {
        valid: true,
        message: 'Razorpay API credentials verified successfully.',
        count: data.count,
      };
    } catch (err: any) {
      return {
        valid: false,
        message: err.message || 'Failed to authenticate with Razorpay API.',
      };
    }
  }

  /**
   * Lists payments with pagination and date filters.
   */
  async getPayments(params: {
    count?: number;
    skip?: number;
    from?: number;
    to?: number;
  } = {}): Promise<{ count: number; items: RazorpayPayment[] }> {
    const query = new URLSearchParams();
    if (params.count) query.set('count', params.count.toString());
    if (params.skip) query.set('skip', params.skip.toString());
    if (params.from) query.set('from', params.from.toString());
    if (params.to) query.set('to', params.to.toString());

    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<{ count: number; items: RazorpayPayment[] }>(`/payments${qs}`);
  }

  /**
   * Fetches payment detail by ID.
   */
  async getPayment(paymentId: string): Promise<RazorpayPayment> {
    return this.request<RazorpayPayment>(`/payments/${paymentId}`);
  }

  /**
   * Lists settlements.
   */
  async getSettlements(params: { count?: number; skip?: number } = {}): Promise<{
    count: number;
    items: RazorpaySettlement[];
  }> {
    const query = new URLSearchParams();
    if (params.count) query.set('count', params.count.toString());
    if (params.skip) query.set('skip', params.skip.toString());

    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<{ count: number; items: RazorpaySettlement[] }>(`/settlements${qs}`);
  }

  /**
   * Lists Razorpay orders.
   */
  async getOrders(params: { count?: number; skip?: number } = {}): Promise<{
    count: number;
    items: Array<Record<string, unknown>>;
  }> {
    const query = new URLSearchParams();
    if (params.count) query.set('count', params.count.toString());
    if (params.skip) query.set('skip', params.skip.toString());
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<{ count: number; items: Array<Record<string, unknown>> }>(`/orders${qs}`);
  }

  /**
   * Lists Razorpay refunds.
   */
  async getRefunds(params: { count?: number; skip?: number } = {}): Promise<{
    count: number;
    items: Array<Record<string, unknown>>;
  }> {
    const query = new URLSearchParams();
    if (params.count) query.set('count', params.count.toString());
    if (params.skip) query.set('skip', params.skip.toString());
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<{ count: number; items: Array<Record<string, unknown>> }>(`/refunds${qs}`);
  }

  /**
   * Initiates a refund for a captured payment.
   */
  async createRefund(paymentId: string, amountPaise?: number, notes?: Record<string, string>) {
    return this.request<Record<string, unknown>>(`/payments/${paymentId}/refund`, {
      method: 'POST',
      body: JSON.stringify({
        ...(amountPaise ? { amount: amountPaise } : {}),
        ...(notes ? { notes } : {}),
      }),
    });
  }

  /**
   * Verifies Razorpay Webhook signature using HMAC-SHA256.
   */
  static verifyWebhookSignature(
    rawBody: string,
    signature: string,
    secret: string
  ): boolean {
    if (!signature || !secret || !rawBody) return false;
    try {
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(rawBody)
        .digest('hex');
      return crypto.timingSafeEqual(
        Buffer.from(signature, 'utf8'),
        Buffer.from(expectedSignature, 'utf8')
      );
    } catch (_) {
      return false;
    }
  }
}
