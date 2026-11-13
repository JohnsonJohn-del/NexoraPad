import type {
  ShiprocketCredentials,
  ShiprocketAuthResponse,
  ShiprocketTrackingData,
  ShiprocketCreateOrderPayload,
} from './types';

export class ShiprocketClient {
  private email: string;
  private password: string;
  private token: string | null = null;
  private tokenExpiresAt: number = 0;
  private baseUrl = 'https://apiv2.shiprocket.in/v1/external';

  constructor(credentials: ShiprocketCredentials) {
    this.email = credentials.email.trim();
    this.password = credentials.password.trim();
    if (credentials.token) {
      this.token = credentials.token;
      this.tokenExpiresAt = credentials.tokenExpiresAt || Date.now() + 9 * 24 * 3600 * 1000;
    }
  }

  /**
   * Authenticates against Shiprocket to obtain or refresh JWT Bearer token.
   * Tokens are typically valid for 10 days.
   */
  async authenticate(): Promise<ShiprocketAuthResponse> {
    const url = `${this.baseUrl}/auth/login`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: this.email,
        password: this.password,
      }),
    });

    if (!response.ok) {
      let errMsg = `Shiprocket Auth failed (${response.status})`;
      try {
        const errorJson = await response.json();
        errMsg = errorJson.message || errMsg;
      } catch (_) {}
      throw new Error(errMsg);
    }

    const data: ShiprocketAuthResponse = await response.json();
    this.token = data.token;
    // Set expiry 9 days from now to be safe
    this.tokenExpiresAt = Date.now() + 9 * 24 * 60 * 60 * 1000;
    return data;
  }

  /**
   * Ensures an active, non-expired Bearer token.
   */
  async getValidToken(): Promise<string> {
    if (this.token && Date.now() < this.tokenExpiresAt) {
      return this.token;
    }
    const authData = await this.authenticate();
    return authData.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = await this.getValidToken();
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errMsg = `Shiprocket API error (${response.status})`;
      try {
        const errJson = await response.json();
        errMsg = errJson.message || errMsg;
      } catch (_) {}
      throw new Error(errMsg);
    }

    return response.json();
  }

  /**
   * Performs live authentication handshake to verify credentials.
   */
  async verifyCredentials(): Promise<{
    valid: boolean;
    message: string;
    token?: string;
    companyId?: number;
    email?: string;
  }> {
    try {
      const authData = await this.authenticate();
      return {
        valid: true,
        message: 'Shiprocket account authenticated successfully.',
        token: authData.token,
        companyId: authData.company_id,
        email: authData.email,
      };
    } catch (err: any) {
      return {
        valid: false,
        message: err.message || 'Failed to authenticate with Shiprocket API.',
      };
    }
  }

  /**
   * Tracks shipment by AWB code.
   */
  async trackByAwb(awbCode: string): Promise<ShiprocketTrackingData> {
    const cleanAwb = encodeURIComponent(awbCode.trim());
    return this.request<ShiprocketTrackingData>(`/courier/track/awb/${cleanAwb}`);
  }

  /**
   * Fetches orders list from Shiprocket.
   */
  async getOrders(params: { page?: number; perPage?: number; filter_by?: string } = {}): Promise<any> {
    const qs = new URLSearchParams();
    if (params.page) qs.set('page', params.page.toString());
    if (params.perPage) qs.set('per_page', params.perPage.toString());
    if (params.filter_by) qs.set('filter_by', params.filter_by);

    const query = qs.toString() ? `?${qs.toString()}` : '';
    return this.request(`/orders${query}`);
  }

  /**
   * Creates a custom fulfillment order in Shiprocket.
   */
  async createCustomOrder(payload: ShiprocketCreateOrderPayload): Promise<any> {
    return this.request('/orders/create/adhoc', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  /**
   * Assigns courier & generates an AWB code for a shipment.
   */
  async generateAWB(shipmentId: number, courierId?: number): Promise<any> {
    return this.request('/courier/assign/awb', {
      method: 'POST',
      body: JSON.stringify({
        shipment_id: shipmentId,
        courier_id: courierId,
      }),
    });
  }

  /**
   * Requests courier pickup for a shipment.
   */
  async requestPickup(shipmentId: number): Promise<any> {
    return this.request('/courier/generate/pickup', {
      method: 'POST',
      body: JSON.stringify({
        shipment_id: [shipmentId],
      }),
    });
  }

  /**
   * Fetches Non-Delivery Reports (NDR) for intervention.
   */
  async getNDROrders(): Promise<any> {
    return this.request('/ndr/all');
  }
}
