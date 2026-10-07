import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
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
    let accessToken = (body.accessToken || '').trim();

    // 1. Fetch user's Shopify store integration if not explicitly provided
    let integrationId: string | null = null;
    if (!shopDomain || !accessToken) {
      const { data: integration, error: intError } = await supabase
        .from('store_integrations')
        .select('*')
        .eq('user_id', user.id)
        .eq('platform', 'shopify')
        .eq('is_active', true)
        .maybeSingle();

      if (intError || !integration) {
        return NextResponse.json(
          {
            error:
              'No active Shopify store integration found for this account. Please connect your store in Profile settings first.',
          },
          { status: 404 }
        );
      }

      shopDomain = integration.shop_domain;
      accessToken = integration.access_token;
      integrationId = integration.id;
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

    // 3. Map to NexoraPad schema
    const upsertRows = products.map((p: any) => {
      const firstVariant = p.variants?.[0] || {};
      const sellingPrice = parseFloat(firstVariant.price || '0');
      // Default standard D2C gross margin ~60% (COGS ~40%)
      const estimatedCost = Math.round(sellingPrice * 0.4 * 100) / 100;
      const totalStock = (p.variants || []).reduce(
        (acc: number, v: any) => acc + (v.inventory_quantity || 0),
        0
      );

      return {
        user_id: user.id,
        title: p.title || 'Untitled Product',
        sku: firstVariant.sku || `SHOPIFY-${p.id}`,
        category: p.product_type || 'General',
        cost_price: estimatedCost,
        selling_price: sellingPrice,
        current_stock: totalStock,
        reorder_point: 5,
        external_id: p.id.toString(),
        updated_at: new Date().toISOString(),
      };
    });

    // 4. Resilient update or insert for each product (no ON CONFLICT error risk)
    for (const row of upsertRows) {
      const { data: existingProd } = await supabase
        .from('products')
        .select('id')
        .eq('user_id', user.id)
        .eq('sku', row.sku)
        .maybeSingle();

      if (existingProd) {
        await supabase.from('products').update(row).eq('id', existingProd.id);
      } else {
        await supabase.from('products').insert(row);
      }
    }

    // 5. Update last_synced_at timestamp
    if (integrationId) {
      await supabase
        .from('store_integrations')
        .update({ last_synced_at: new Date().toISOString() })
        .eq('id', integrationId);
    } else {
      await supabase
        .from('store_integrations')
        .update({ last_synced_at: new Date().toISOString() })
        .eq('user_id', user.id)
        .eq('shop_domain', shopDomain);
    }

    return NextResponse.json({
      success: true,
      syncedCount: upsertRows.length,
      shopDomain,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to sync Shopify products.' },
      { status: 500 }
    );
  }
}
