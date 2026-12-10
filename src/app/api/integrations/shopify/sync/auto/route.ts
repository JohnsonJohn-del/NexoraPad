import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { decryptToken } from '@/lib/security/encryption';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rl = checkRateLimit(`auto_sync:${clientIp}`, { limit: 12, windowMs: 60 * 1000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded for automated synchronization.' },
        { status: 429 }
      );
    }

    // Verify Authorization Bearer token (fail-closed)
    const authHeader = request.headers.get('authorization') || '';
    const cronSecret = process.env.CRON_SECRET || process.env.SHOPIFY_API_SECRET;

    if (!cronSecret) {
      return NextResponse.json({ error: 'Scheduler secret not configured' }, { status: 500 });
    }

    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (token !== cronSecret) {
      return NextResponse.json({ error: 'Unauthorized scheduler token' }, { status: 401 });
    }

    const supabase = createAdminClient();

    // Fetch all active, fully authorized Shopify store integrations
    let integrations: any[] | null = null;
    const { data: fullData, error: fullErr } = await supabase
      .from('store_integrations')
      .select('id, user_id, shop_domain, access_token, status, is_active')
      .eq('platform', 'shopify')
      .eq('is_active', true)
      .eq('status', 'connected');

    if (fullErr) {
      // Fallback if status column is not present in schema
      const { data: baseData, error: baseErr } = await supabase
        .from('store_integrations')
        .select('id, user_id, shop_domain, access_token, is_active')
        .eq('platform', 'shopify')
        .eq('is_active', true);

      if (baseErr) {
        console.error('[Auto Sync] Error fetching store integrations:', baseErr);
        return NextResponse.json({ error: 'Database query failed' }, { status: 500 });
      }
      integrations = baseData;
    } else {
      integrations = fullData;
    }

    if (!integrations || integrations.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No active stores pending background synchronization.',
        syncedStores: 0,
      });
    }

    const results: Array<{ shop: string; productsSynced: number; ordersSynced: number; error?: string }> = [];

    for (const integ of integrations) {
      const shopDomain = integ.shop_domain;
      let accessToken = integ.access_token;

      try {
        if (accessToken.startsWith('{') && accessToken.includes('cipherText')) {
          const payload = JSON.parse(accessToken);
          accessToken = decryptToken(payload);
        }
      } catch (decryptErr) {
        // Fallback to raw token
      }

      let productsSynced = 0;
      let ordersSynced = 0;

      try {
        // 1. Ingest Products
        const prodRes = await fetch(
          `https://${shopDomain}/admin/api/2024-01/products.json?limit=250`,
          {
            headers: {
              'X-Shopify-Access-Token': accessToken,
              'Content-Type': 'application/json',
            },
          }
        );

        if (prodRes.ok) {
          const prodData = await prodRes.json();
          const shopifyProducts = prodData.products || [];

          for (const p of shopifyProducts) {
            const firstVariant = p.variants?.[0] || {};
            const sellingPrice = parseFloat(firstVariant.price || '0');
            const estimatedCost = Math.round(sellingPrice * 0.42 * 100) / 100;
            const totalStock = (p.variants || []).reduce(
              (acc: number, v: any) => acc + (v.inventory_quantity || 0),
              0
            );
            const sku = firstVariant.sku || `SHOPIFY-${p.id}`;

            await supabase.from('products').upsert({
              user_id: integ.user_id,
              title: p.title || 'Untitled Product',
              sku,
              category: p.product_type || 'General',
              cost_price: estimatedCost,
              selling_price: sellingPrice,
              current_stock: totalStock,
              reorder_point: 5,
              external_id: p.id.toString(),
              updated_at: new Date().toISOString(),
            }, { onConflict: 'user_id,sku' });

            productsSynced++;
          }
        }

        // 2. Ingest Orders
        const ordersRes = await fetch(
          `https://${shopDomain}/admin/api/2024-01/orders.json?status=any&limit=50`,
          {
            headers: {
              'X-Shopify-Access-Token': accessToken,
              'Content-Type': 'application/json',
            },
          }
        );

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

            const { data: insertedOrder } = await supabase.from('orders').upsert({
              user_id: integ.user_id,
              order_number: orderNumber,
              customer_name: o.customer
                ? `${o.customer.first_name || ''} ${o.customer.last_name || ''}`.trim()
                : 'Guest Customer',
              customer_email: o.email || null,
              customer_phone: o.phone || null,
              total_amount: totalAmount,
              payment_method: o.financial_status === 'paid' ? 'PREPAID' : 'COD',
              status: mappedStatus,
              external_id: o.id?.toString(),
            }, { onConflict: 'user_id,order_number' }).select('id').maybeSingle();

            if (insertedOrder?.id && Array.isArray(o.line_items)) {
              for (const item of o.line_items) {
                const itemQty = parseInt(item.quantity || '1', 10);
                const itemPrice = parseFloat(item.price || '0.00');
                const lineTotal = itemQty * itemPrice;
                const estimatedCogs = parseFloat((itemPrice * 0.42).toFixed(2));

                const { data: matchedProduct } = await supabase
                  .from('products')
                  .select('id, cost_price')
                  .eq('user_id', integ.user_id)
                  .or(`external_id.eq.${item.product_id},sku.eq.${item.sku || ''}`)
                  .limit(1)
                  .maybeSingle();

                if (matchedProduct?.id) {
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
                      user_id: integ.user_id,
                      quantity: itemQty,
                      unit_price: itemPrice,
                      unit_cost: Number(matchedProduct.cost_price || estimatedCogs),
                      total_price: lineTotal,
                    });
                  }
                }
              }
            }
            ordersSynced++;
          }
        }

        // Update last_synced_at
        await supabase
          .from('store_integrations')
          .update({ last_synced_at: new Date().toISOString() })
          .eq('id', integ.id);

        results.push({
          shop: shopDomain,
          productsSynced,
          ordersSynced,
        });
      } catch (storeSyncErr: any) {
        console.error(`[Auto Sync] Failed to sync store ${shopDomain}:`, storeSyncErr);
        results.push({
          shop: shopDomain,
          productsSynced,
          ordersSynced,
          error: storeSyncErr?.message || 'Sync execution error',
        });
      }
    }

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      syncedStores: results.length,
      results,
    });
  } catch (err: any) {
    console.error('[Auto Sync Exception]:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to execute background synchronization' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return POST(request);
}
