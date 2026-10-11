import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@/lib/supabase/server';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

export async function POST(request: Request) {
  try {
    // Rate limit: 120 webhooks per minute per IP to prevent flood DoS
    const clientIp = getClientIp(request);
    const rl = checkRateLimit(`webhook:${clientIp}`, { limit: 120, windowMs: 60 * 1000 });
    if (!rl.success) {
      return NextResponse.json({ error: 'Too many webhook requests' }, { status: 429 });
    }

    const rawBody = await request.text();
    const hmacHeader = request.headers.get('x-shopify-hmac-sha256') || '';
    const topic = request.headers.get('x-shopify-topic') || '';
    const shopDomain = request.headers.get('x-shopify-shop-domain') || '';
    const webhookId = request.headers.get('x-shopify-webhook-id') || '';

    if (!hmacHeader || !rawBody) {
      return NextResponse.json({ error: 'Missing webhook signature or payload' }, { status: 401 });
    }

    const cleanDomain = shopDomain.trim().toLowerCase();
    const supabase = await createClient();

    // 1. Resolve API Secret for this store (check store_integrations or env)
    let apiSecret = process.env.SHOPIFY_API_SECRET || '';
    if (!apiSecret && cleanDomain) {
      const { data: storeInteg } = await supabase
        .from('store_integrations')
        .select('api_secret')
        .eq('shop_domain', cleanDomain)
        .eq('platform', 'shopify')
        .single();
      if (storeInteg?.api_secret) {
        apiSecret = storeInteg.api_secret;
      }
    }

    if (!apiSecret) {
      console.warn(`[Shopify Webhook] No API secret found to verify webhook for shop: ${shopDomain}`);
      return NextResponse.json({ error: 'Webhook verification secret not configured' }, { status: 401 });
    }

    // 2. Verify HMAC SHA-256 signature
    const generatedHash = crypto
      .createHmac('sha256', apiSecret)
      .update(rawBody, 'utf8')
      .digest('base64');

    const sigBuffer = Buffer.from(hmacHeader, 'utf8');
    const genBuffer = Buffer.from(generatedHash, 'utf8');

    if (sigBuffer.length !== genBuffer.length || !crypto.timingSafeEqual(sigBuffer, genBuffer)) {
      console.warn(`[Shopify Webhook] Invalid HMAC signature for shop: ${shopDomain}, topic: ${topic}`);
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
    }

    // 2. Handle specific webhook topics
    switch (topic) {
      case 'app/uninstalled': {
        console.log(`[Shopify Webhook] Store uninstalled: ${cleanDomain}`);
        // Deactivate store integration and invalidate credentials
        await supabase
          .from('store_integrations')
          .update({
            is_active: false,
            access_token: 'DEACTIVATED_ON_UNINSTALL',
            updated_at: new Date().toISOString(),
          })
          .eq('shop_domain', cleanDomain)
          .eq('platform', 'shopify');
        break;
      }

      case 'app/scopes_update': {
        console.log(`[Shopify Webhook] Scopes updated for store: ${cleanDomain}`);
        try {
          const payload = JSON.parse(rawBody);
          const currentScopes: string[] = Array.isArray(payload.current) ? payload.current : [];
          
          if (currentScopes.length > 0) {
            const { validateGrantedScopes } = await import('@/lib/integrations/shopify/scopes');
            const validation = validateGrantedScopes(currentScopes);

            if (!validation.isValid) {
              console.warn(
                `[Shopify Webhook] Store ${cleanDomain} revoked mandatory scopes:`,
                validation.missingMandatory
              );
              // Revocation detected: Deactivate store immediately
              await supabase
                .from('store_integrations')
                .update({
                  is_active: false,
                  status: 'incomplete_scopes',
                  missing_scopes: validation.missingMandatory,
                  scopes_granted: currentScopes,
                  updated_at: new Date().toISOString(),
                })
                .eq('shop_domain', cleanDomain)
                .eq('platform', 'shopify');
            } else {
              // Valid update: Keep store active and refresh granted scopes
              await supabase
                .from('store_integrations')
                .update({
                  is_active: true,
                  status: 'connected',
                  scopes_granted: currentScopes,
                  missing_scopes: [],
                  updated_at: new Date().toISOString(),
                })
                .eq('shop_domain', cleanDomain)
                .eq('platform', 'shopify');
            }
          }
        } catch (scopesErr) {
          console.error('[Shopify Webhook] Error processing app/scopes_update:', scopesErr);
        }
        break;
      }

      case 'orders/create': {
        try {
          const orderData = JSON.parse(rawBody);
          // Find the tenant owning this store
          const { data: storeIntegration } = await supabase
            .from('store_integrations')
            .select('user_id')
            .eq('shop_domain', cleanDomain)
            .eq('platform', 'shopify')
            .eq('is_active', true)
            .maybeSingle();

          if (storeIntegration?.user_id) {
            const userId = storeIntegration.user_id;
            const orderNumber = orderData.name || `#${orderData.order_number}`;
            const totalAmount = parseFloat(orderData.total_price || '0.00');

            // Ingest order
            await supabase.from('orders').upsert({
              user_id: userId,
              order_number: orderNumber,
              customer_name: orderData.customer ? `${orderData.customer.first_name || ''} ${orderData.customer.last_name || ''}`.trim() : 'Guest Customer',
              customer_email: orderData.email || null,
              customer_phone: orderData.phone || null,
              total_amount: totalAmount,
              payment_method: orderData.financial_status === 'paid' ? 'PREPAID' : 'COD',
              status: 'CONFIRMED',
              external_id: orderData.id?.toString(),
            }, { onConflict: 'user_id,order_number' });
          }
        } catch (orderParseErr) {
          console.error('[Shopify Webhook] Error parsing order payload:', orderParseErr);
        }
        break;
      }

      default:
        console.log(`[Shopify Webhook] Unhandled topic '${topic}' from ${cleanDomain}`);
        break;
    }

    // Always acknowledge receipt to Shopify within 2000ms
    return NextResponse.json({ received: true, webhookId, topic }, { status: 200 });
  } catch (err: any) {
    console.error('[Shopify Webhook Error]:', err);
    return NextResponse.json({ error: 'Internal server error processing webhook' }, { status: 500 });
  }
}
