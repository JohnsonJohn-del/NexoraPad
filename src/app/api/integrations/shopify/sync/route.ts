import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 1. Fetch user's Shopify store integration
    const { data: integration, error: intError } = await supabase
      .from('store_integrations')
      .select('*')
      .eq('user_id', user.id)
      .eq('platform', 'shopify')
      .eq('is_active', true)
      .maybeSingle();

    if (intError || !integration) {
      return NextResponse.json(
        { error: 'No active Shopify store integration found for this account.' },
        { status: 404 }
      );
    }

    const { shop_domain, access_token } = integration;

    // 2. Query Shopify Admin REST API for products
    const shopifyUrl = `https://${shop_domain}/admin/api/2024-01/products.json?limit=250`;
    const res = await fetch(shopifyUrl, {
      headers: {
        'X-Shopify-Access-Token': access_token,
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      const errorText = await res.text();
      return NextResponse.json(
        { error: `Shopify API returned error status ${res.status}: ${errorText}` },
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

    if (upsertRows.length > 0) {
      const { error: upsertError } = await supabase
        .from('products')
        .upsert(upsertRows, { onConflict: 'user_id,sku' });

      if (upsertError) {
        return NextResponse.json({ error: upsertError.message }, { status: 500 });
      }
    }

    // 4. Update last_synced_at
    await supabase
      .from('store_integrations')
      .update({ last_synced_at: new Date().toISOString() })
      .eq('id', integration.id);

    return NextResponse.json({
      success: true,
      syncedCount: upsertRows.length,
      shopDomain: shop_domain,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to sync Shopify products.' },
      { status: 500 }
    );
  }
}
