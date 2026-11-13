import { SupabaseClient } from '@supabase/supabase-js';
import { RazorpayClient } from '@/lib/integrations/razorpay/client';
import { ShiprocketClient } from '@/lib/integrations/shiprocket/client';

export interface TriPlatformReconciliationSummary {
  totalOrders: number;
  reconciledOrders: number;
  prepaidCaptured: number;
  totalGatewayFees: number;
  netRealizedRevenue: number;
  activeShipments: number;
  deliveredShipments: number;
  ndrFlagged: number;
  rtoBleedRevenue: number;
  syncedAt: string;
}

export class UnifiedCommerceBridge {
  private supabase: SupabaseClient;
  private userId: string;

  constructor(supabase: SupabaseClient, userId: string) {
    this.supabase = supabase;
    this.userId = userId;
  }

  /**
   * Fetches active credentials for all connected platforms.
   */
  async getConnectedPlatforms(): Promise<{
    shopify: any | null;
    razorpay: any | null;
    shiprocket: any | null;
  }> {
    const { data: integrations, error } = await this.supabase
      .from('store_integrations')
      .select('*')
      .eq('user_id', this.userId)
      .eq('is_active', true);

    if (error || !integrations) {
      return { shopify: null, razorpay: null, shiprocket: null };
    }

    const shopify = integrations?.find((i) => i.platform === 'shopify') || null;
    const razorpay =
      integrations?.find((i) => i.platform === 'razorpay') ||
      (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
        ? {
            platform: 'razorpay',
            api_key: process.env.RAZORPAY_KEY_ID,
            api_secret: process.env.RAZORPAY_KEY_SECRET,
            is_active: true,
          }
        : null);

    const shiprocket =
      integrations?.find((i) => i.platform === 'shiprocket') ||
      (process.env.SHIPROCKET_API_EMAIL && process.env.SHIPROCKET_API_PASSWORD
        ? {
            platform: 'shiprocket',
            api_key: process.env.SHIPROCKET_API_EMAIL,
            api_secret: process.env.SHIPROCKET_API_PASSWORD,
            is_active: true,
          }
        : null);

    return { shopify, razorpay, shiprocket };
  }

  /**
   * Reconciles all three platforms:
   * 1. Fetches recent Shopify orders
   * 2. Correlates prepaid orders with Razorpay payments (exact fees & net revenue)
   * 3. Correlates orders with Shiprocket shipments & AWB tracking
   */
  async reconcile(): Promise<TriPlatformReconciliationSummary> {
    const { razorpay, shiprocket } = await this.getConnectedPlatforms();

    // 1. Fetch user orders
    const { data: orders } = await this.supabase
      .from('orders')
      .select('*')
      .eq('user_id', this.userId)
      .order('created_at', { ascending: false })
      .limit(200);

    const safeOrders = orders || [];
    let prepaidCaptured = 0;
    let totalGatewayFees = 0;
    let netRealizedRevenue = 0;
    let activeShipments = 0;
    let deliveredShipments = 0;
    let ndrFlagged = 0;
    let rtoBleedRevenue = 0;

    // 2. If Razorpay is connected, sync recent payments
    if (razorpay?.api_key && razorpay?.api_secret) {
      try {
        const rzp = new RazorpayClient({
          keyId: razorpay.api_key,
          keySecret: razorpay.api_secret,
        });

        const paymentsData = await rzp.getPayments({ count: 50 });
        const payments = paymentsData.items || [];

        for (const p of payments) {
          const amountInr = p.amount / 100;
          const feeInr = (p.fee || 0) / 100;
          const taxInr = (p.tax || 0) / 100;

          // Attempt to match payment to an order by receipt/order_id or notes
          let matchedOrder = safeOrders.find(
            (o) =>
              (p.notes?.order_number && o.order_number === p.notes.order_number) ||
              (p.notes?.order_id && o.id === p.notes.order_id) ||
              (p.description && p.description.includes(o.order_number))
          );

          if (p.status === 'captured') {
            prepaidCaptured += amountInr;
            totalGatewayFees += feeInr + taxInr;
            netRealizedRevenue += amountInr - (feeInr + taxInr);
          }

          // Insert or update payment record
          await this.supabase.from('payments').upsert(
            {
              user_id: this.userId,
              order_id: matchedOrder?.id || null,
              gateway: 'razorpay',
              payment_id: p.id,
              razorpay_order_id: p.order_id,
              amount: amountInr,
              currency: p.currency,
              status: p.status,
              method: p.method,
              bank: p.bank,
              wallet: p.wallet,
              vpa: p.vpa,
              fee: feeInr,
              tax: taxInr,
              error_code: p.error_code,
              error_description: p.error_description,
              raw_payload: p,
              settled_at: p.status === 'captured' ? new Date(p.created_at * 1000).toISOString() : null,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id,payment_id' }
          );

          // Update order payment method & status if matched
          if (matchedOrder && p.status === 'captured') {
            await this.supabase
              .from('orders')
              .update({
                payment_method: 'PREPAID',
                status: matchedOrder.status === 'PENDING' ? 'CONFIRMED' : matchedOrder.status,
                updated_at: new Date().toISOString(),
              })
              .eq('id', matchedOrder.id);
          }
        }
      } catch (err) {
        console.warn('[UnifiedCommerceBridge] Razorpay sync warning:', err);
      }
    }

    // 3. If Shiprocket is connected, sync recent shipments
    if (shiprocket?.api_key && shiprocket?.api_secret) {
      try {
        const sr = new ShiprocketClient({
          email: shiprocket.api_key,
          password: shiprocket.api_secret,
          token: shiprocket.access_token,
        });

        const srOrders = await sr.getOrders({ perPage: 50 });
        const ordersList = srOrders.data || [];

        for (const srOrder of ordersList) {
          const matchedOrder = safeOrders.find(
            (o) =>
              o.order_number === srOrder.channel_order_id ||
              o.order_number === srOrder.order_id ||
              o.id === srOrder.channel_order_id
          );

          if (matchedOrder && srOrder.shipments && srOrder.shipments.length > 0) {
            const shipment = srOrder.shipments[0];
            const awb = shipment.awb || shipment.awb_code || '';
            const status = (shipment.status || srOrder.status || '').toUpperCase();

            let mappedStatus = 'SHIPPED';
            if (status.includes('DELIVERED')) {
              mappedStatus = 'DELIVERED';
              deliveredShipments++;
            } else if (status.includes('RTO') || status.includes('RETURN')) {
              mappedStatus = 'RTO_DELIVERED';
              rtoBleedRevenue += parseFloat(matchedOrder.total_amount || 0);
            } else if (status.includes('NDR') || status.includes('UNDELIVERED')) {
              mappedStatus = 'NDR_FLAGGED';
              ndrFlagged++;
            } else if (status.includes('TRANSIT') || status.includes('OUT FOR DELIVERY')) {
              mappedStatus = 'IN_TRANSIT';
              activeShipments++;
            }

            await this.supabase.from('shipments').upsert(
              {
                user_id: this.userId,
                order_id: matchedOrder.id,
                courier: shipment.courier_name || 'Shiprocket Xpress',
                tracking_awb: awb || `SR-${shipment.id}`,
                shipping_fee: parseFloat(shipment.freight_charges || srOrder.total_shipping_charges || 0),
                status: mappedStatus,
                shiprocket_shipment_id: shipment.id?.toString(),
                shiprocket_order_id: srOrder.id?.toString(),
                tracking_url: shipment.tracking_url || (awb ? `https://shiprocket.co/tracking/${awb}` : null),
                updated_at: new Date().toISOString(),
              },
              { onConflict: 'user_id,order_id' }
            );

            // Update order status if shipment indicates delivery or RTO
            if (mappedStatus === 'DELIVERED' && matchedOrder.status !== 'DELIVERED') {
              await this.supabase
                .from('orders')
                .update({ status: 'DELIVERED', updated_at: new Date().toISOString() })
                .eq('id', matchedOrder.id);
            } else if (mappedStatus === 'RTO_DELIVERED' && matchedOrder.status !== 'RTO') {
              await this.supabase
                .from('orders')
                .update({ status: 'RTO', updated_at: new Date().toISOString() })
                .eq('id', matchedOrder.id);
            }
          }
        }
      } catch (err) {
        console.warn('[UnifiedCommerceBridge] Shiprocket sync warning:', err);
      }
    }

    return {
      totalOrders: safeOrders.length,
      reconciledOrders: safeOrders.length,
      prepaidCaptured,
      totalGatewayFees,
      netRealizedRevenue,
      activeShipments,
      deliveredShipments,
      ndrFlagged,
      rtoBleedRevenue,
      syncedAt: new Date().toISOString(),
    };
  }
}

