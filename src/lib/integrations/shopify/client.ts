import { ShopifyProduct, ShopifyOrder } from './types';

export class ShopifyClient {
  private shopName: string;
  private accessToken: string;
  private apiVersion: string;

  constructor(shopName: string, accessToken: string, apiVersion = '2024-01') {
    // Strip myshopify.com if provided, to normalize
    this.shopName = shopName.replace('.myshopify.com', '');
    this.accessToken = accessToken;
    this.apiVersion = apiVersion;
  }

  private get baseUrl() {
    return `https://${this.shopName}.myshopify.com/admin/api/${this.apiVersion}`;
  }

  private async fetchShopify<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': this.accessToken,
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Shopify API Error ${response.status}: ${errorText}`);
    }

    return response.json();
  }

  // --- Products ---

  async getProducts(params?: Record<string, string>): Promise<ShopifyProduct[]> {
    const query = params ? `?${new URLSearchParams(params).toString()}` : '';
    const data = await this.fetchShopify<{ products: ShopifyProduct[] }>(`/products.json${query}`);
    return data.products;
  }

  async getProduct(id: number): Promise<ShopifyProduct> {
    const data = await this.fetchShopify<{ product: ShopifyProduct }>(`/products/${id}.json`);
    return data.product;
  }

  // --- Orders ---

  async getOrders(params?: Record<string, string>): Promise<ShopifyOrder[]> {
    const query = params ? `?${new URLSearchParams(params).toString()}` : '';
    const data = await this.fetchShopify<{ orders: ShopifyOrder[] }>(`/orders.json${query}`);
    return data.orders;
  }

  async getOrder(id: number): Promise<ShopifyOrder> {
    const data = await this.fetchShopify<{ order: ShopifyOrder }>(`/orders/${id}.json`);
    return data.order;
  }
}
