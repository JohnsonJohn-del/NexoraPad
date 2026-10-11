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
            reorder_point: 5,
            external_id: p.id.toString(),
          });
      }
      syncedCount++;
    }

    // 4. Update last_synced_at
    await supabase
      .from('store_integrations')
      .update({ last_synced_at: new Date().toISOString() })
      .eq('id', integrationId);

    return NextResponse.json({
      success: true,
      syncedCount,
      shopDomain,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to sync Shopify products.' },
      { status: 500 }
    );
  }
}
