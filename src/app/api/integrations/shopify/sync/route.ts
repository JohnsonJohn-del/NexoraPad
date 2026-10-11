import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { decryptToken } from '@/lib/security/encryption';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rl = checkRateLimit(`sync:${clientIp}`, { limit: 10, windowMs: 60 * 1000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Sync frequency limit reached. Please wait a minute before re-syncing catalog.' },
        { status: 429, headers: { 'Retry-After': '60' } }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized user session.' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    let shopDomain = (body.shopDomain || '').trim();

    // 1. Fetch user's Shopify store integration
    let query = supabase
      .from('store_integrations')
      .select('*')
      .eq('user_id', user.id)
      .eq('platform', 'shopify')
      .eq('is_active', true);

    if (shopDomain) {
      query = query.eq('shop_domain', shopDomain.toLowerCase());
    }

    const { data: integrations, error: intError } = await query;

    if (intError || !integrations || integrations.length === 0) {
      return NextResponse.json(
        {
          error:
            'No active Shopify store integration found for this account. Please connect your store in Integrations settings first.',
        },
        { status: 404 }
      );
    }

    const integration = integrations[0];
    if (integration.status === 'incomplete_scopes') {
      return NextResponse.json(
        {
          error:
            'Cannot synchronize store: Mandatory permissions incomplete. Please reauthorize the app in Integrations settings.',
        },
        { status: 403 }
      );
    }
    shopDomain = integration.shop_domain;
    let accessToken = integration.access_token;
    const integrationId = integration.id;

    // Decrypt token if encrypted JSON payload
    try {
      if (accessToken.startsWith('{') && accessToken.includes('cipherText')) {
        const payload = JSON.parse(accessToken);
        accessToken = decryptToken(payload);
      }
    } catch (e) {
      // Fallback to raw token
    }

    // 2. Query Shopify Admin REST API for products
    const shopifyUrl = `https://${shopDomain}/admin/api/2024-01/products.json?limit=250`;
    const res = await fetch(shopifyUrl, {
      headers: {
        'X-Shopify-Access-Token': accessToken,
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      const errorText = await res.text();
      return NextResponse.json(
        { error: `Shopify API returned error status ${res.status}: ${errorText.slice(0, 200)}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const products = data.products || [];

    // 3. Map to NexoraPad schema and save safely
    let syncedCount = 0;
    for (const p of products) {
      const firstVariant = p.variants?.[0] || {};
      const sellingPrice = parseFloat(firstVariant.price || '0');
      const estimatedCost = Math.round(sellingPrice * 0.4 * 100) / 100;
      const totalStock = (p.variants || []).reduce(
        (acc: number, v: any) => acc + (v.inventory_quantity || 0),
        0
      );
      const sku = firstVariant.sku || `SHOPIFY-${p.id}`;

      const { data: existingProd } = await supabase
        .from('products')
        .select('id')
        .eq('user_id', user.id)
        .eq('sku', sku)
        .maybeSingle();

      if (existingProd) {
        await supabase
          .from('products')
          .update({
            title: p.title || 'Untitled Product',
            category: p.product_type || 'General',
            cost_price: estimatedCost,
            selling_price: sellingPrice,
            current_stock: totalStock,
            external_id: p.id.toString(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingProd.id);
      } else {
        await supabase
          .from('products')
          .insert({
            user_id: user.id,
            title: p.title || 'Untitled Product',
            sku: sku,
            category: p.product_type || 'General',
            cost_price: estimatedCost,
            selling_price: sellingPrice,
            current_stock: totalStock,
            external_id: p.id.toString(),
          });
      }
      syncedCount++;
    }

    // 4. Ingest recent customer orders
    let syncedOrdersCount = 0;
    try {
      const ordersUrl = `https://${shopDomain}/admin/api/2024-01/orders.json?status=any&limit=50`;
      const ordersRes = await fetch(ordersUrl, {
        headers: {
          'X-Shopify-Access-Token': accessToken,
          'Content-Type': 'application/json',
        },
      });

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        const shopifyOrders = ordersData.orders || [];

        for (const o of shopifyOrders) {
          const orderNumber = o.name || `#${o.order_number}`;
          const totalAmount = parseFloat(o.total_price || '0.00');
          let mappedStatus: 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'RTO' = 'CONFIRMED';

          if (o.cancelled_at) {
            mappedStatus = 'CANCELLED';
          } else if (o.fulfillment_status === 'fulfilled') {
            mappedStatus = 'DELIVERED';
          } else if (o.fulfillment_status === 'partial') {
            mappedStatus = 'SHIPPED';
          }

          const tags = (o.tags || '').toLowerCase();
          if (tags.includes('rto') || tags.includes('return')) {
            mappedStatus = 'RTO';
          }

          const { data: insertedOrder } = await supabase
            .from('orders')
            .upsert({
              user_id: user.id,
              order_number: orderNumber,
              customer_name: o.customer ? `${o.customer.first_name || ''} ${o.customer.last_name || ''}`.trim() : 'Guest Customer',
              customer_email: o.email || null,
              customer_phone: o.phone || null,
              total_amount: totalAmount,
              payment_method: o.financial_status === 'paid' ? 'PREPAID' : 'COD',
              status: mappedStatus,
              external_id: o.id?.toString(),
            }, { onConflict: 'user_id,order_number' })
            .select('id')
            .maybeSingle();

          if (insertedOrder?.id && Array.isArray(o.line_items)) {
            for (const item of o.line_items) {
              const itemQty = parseInt(item.quantity || '1', 10);
              const itemPrice = parseFloat(item.price || '0.00');
              const lineTotal = itemQty * itemPrice;
              const estimatedCogs = parseFloat((itemPrice * 0.42).toFixed(2));

              const { data: matchedProduct } = await supabase
                .from('products')
                .select('id, cost_price')
                .eq('user_id', user.id)
                .or(`external_id.eq.${item.product_id},sku.eq.${item.sku || ''}`)
                .limit(1)
                .maybeSingle();

              if (matchedProduct?.id) {
                // Check if line item exists
                const { data: existingItem } = await supabase
                  .from('order_items')
                  .select('id')
                  .eq('order_id', insertedOrder.id)
                  .eq('product_id', matchedProduct.id)
                  .maybeSingle();

                if (!existingItem) {
                  await supabase.from('order_items').insert({
                    order_id: insertedOrder.id,
                    product_id: matchedProduct.id,
                    user_id: user.id,
                    quantity: itemQty,
                    unit_price: itemPrice,
                    unit_cost: Number(matchedProduct.cost_price || estimatedCogs),
                    total_price: lineTotal,
                  });
                }
              }
            }
          }
          syncedOrdersCount++;
        }
      }
    } catch (orderSyncErr) {
      console.warn('[Shopify Sync] Could not sync orders:', orderSyncErr);
    }

    // 5. Update last_synced_at
    await supabase
      .from('store_integrations')
      .update({ last_synced_at: new Date().toISOString() })
      .eq('id', integrationId);

    return NextResponse.json({
      success: true,
      syncedCount,
      syncedOrdersCount,
      shopDomain,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to sync Shopify products.' },
      { status: 500 }
    );
  }
}
