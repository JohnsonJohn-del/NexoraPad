import { ShopifyClient } from './client';
import { ShopifyProduct, ShopifyOrder } from './types';

/**
 * Isolated Sync Groundwork
 * This will NOT be integrated into NexoraPad UI or webhooks until explicitly approved.
 */
export class ShopifySyncService {
  private client: ShopifyClient;
  private orgId: string;

  constructor(shopName: string, accessToken: string, orgId: string) {
    this.client = new ShopifyClient(shopName, accessToken);
    this.orgId = orgId;
  }

  /**
   * Syncs products from Shopify to NexoraPad Postgres schema.
   */
  async syncProducts() {
    console.log(`[Groundwork] Starting product sync for org ${this.orgId}`);
    const products = await this.client.getProducts();
    
    // Map Shopify Products to NexoraPad Products
    const mappedProducts = products.map(p => ({
      org_id: this.orgId,
      external_id: p.id.toString(),
      name: p.title,
      description: p.body_html,
      sku: p.variants[0]?.sku || '',
      category: p.product_type,
      // Default to picking the first variant's price
      selling_price: parseFloat(p.variants[0]?.price || '0'), 
      status: p.status === 'active' ? 'active' : 'draft',
      inventory_count: p.variants.reduce((acc, v) => acc + v.inventory_quantity, 0)
    }));

    // TODO: Insert into Supabase when integration is active
    console.log(`[Groundwork] Mapped ${mappedProducts.length} products ready for DB insertion.`);
    return mappedProducts;
  }

  /**
   * Syncs orders from Shopify to NexoraPad Postgres schema.
   */
  async syncOrders() {
    console.log(`[Groundwork] Starting order sync for org ${this.orgId}`);
    const orders = await this.client.getOrders({ status: 'any' });

    const mappedOrders = orders.map(o => ({
      org_id: this.orgId,
      external_order_id: o.id.toString(),
      customer_email: o.email,
      total_amount: parseFloat(o.total_price),
      currency: o.currency,
      status: o.financial_status === 'paid' ? 'paid' : 'pending',
      fulfillment_status: o.fulfillment_status === 'fulfilled' ? 'shipped' : 'processing',
      ordered_at: o.created_at
    }));

    // TODO: Insert into Supabase when integration is active
    console.log(`[Groundwork] Mapped ${mappedOrders.length} orders ready for DB insertion.`);
    return mappedOrders;
  }
}
