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
    let apiKey = (body.apiKey || '').trim();
    let apiSecret = (body.apiSecret || '').trim();

    // Clean up domain
    shopDomain = shopDomain.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    if (!shopDomain.includes('.')) {
      shopDomain = `${shopDomain}.myshopify.com`;
    }

    if (!shopDomain || !accessToken) {
      return NextResponse.json(
        { error: 'Shop domain and Admin API Access Token are required.' },
        { status: 400 }
      );
    }

    // 1. Verify credentials by calling Shopify Admin REST API /shop.json
    const shopifyVerifyUrl = `https://${shopDomain}/admin/api/2024-01/shop.json`;
    let shopName = shopDomain;
    try {
      const verifyRes = await fetch(shopifyVerifyUrl, {
        headers: {
          'X-Shopify-Access-Token': accessToken,
          'Content-Type': 'application/json',
        },
      });

      if (!verifyRes.ok) {
        const errText = await verifyRes.text();
        return NextResponse.json(
          {
            error: `Shopify authentication failed (${verifyRes.status}): Please verify the access token and store domain. Details: ${errText.slice(0, 150)}`,
          },
          { status: 400 }
        );
      }

      const shopData = await verifyRes.json();
      shopName = shopData?.shop?.name || shopDomain;
    } catch (networkErr: any) {
      return NextResponse.json(
        { error: `Network error connecting to Shopify: ${networkErr?.message}` },
        { status: 502 }
      );
    }

    // 2. Safely persist integration record into public.store_integrations (no ON CONFLICT dependency)
    const { data: existingIntegration } = await supabase
      .from('store_integrations')
      .select('id')
      .eq('user_id', user.id)
      .eq('platform', 'shopify')
      .maybeSingle();

    let integration: any = null;
    const integrationPayload = {
      user_id: user.id,
      platform: 'shopify',
      shop_domain: shopDomain,
      access_token: accessToken,
      api_key: apiKey || null,
      api_secret: apiSecret || null,
      is_active: true,
      updated_at: new Date().toISOString(),
    };

    if (existingIntegration) {
      const { data: updated, error: updateErr } = await supabase
        .from('store_integrations')
        .update(integrationPayload)
        .eq('id', existingIntegration.id)
        .select()
        .single();

      if (updateErr) {
        return NextResponse.json(
          { error: `Failed to update store integration: ${updateErr.message}` },
          { status: 500 }
        );
      }
      integration = updated;
    } else {
      const { data: inserted, error: insertErr } = await supabase
        .from('store_integrations')
        .insert(integrationPayload)
        .select()
        .single();

      if (insertErr) {
        return NextResponse.json(
          { error: `Failed to persist store integration: ${insertErr.message}` },
          { status: 500 }
        );
      }
      integration = inserted;
    }

    // 3. Immediately run product ingestion pipeline
    let syncedCount = 0;
    try {
      const pUrl = `https://${shopDomain}/admin/api/2024-01/products.json?limit=250`;
      const pRes = await fetch(pUrl, {
        headers: {
          'X-Shopify-Access-Token': accessToken,
          'Content-Type': 'application/json',
        },
      });

      if (pRes.ok) {
        const pData = await pRes.json();
        const rawProducts = pData.products || [];

        const upsertRows = rawProducts.map((p: any) => {
          const firstVariant = p.variants?.[0] || {};
          const sellingPrice = parseFloat(firstVariant.price || '0');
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

        syncedCount = upsertRows.length;

        if (integration?.id) {
          await supabase
            .from('store_integrations')
            .update({ last_synced_at: new Date().toISOString() })
            .eq('id', integration.id);
        }
      }
    } catch (syncErr) {
      console.error('Error during initial product sync:', syncErr);
    }

    return NextResponse.json({
      success: true,
      shopDomain,
      shopName,
      syncedCount,
      integration,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Internal server error while connecting store.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { error: deleteErr } = await supabase
      .from('store_integrations')
      .delete()
      .eq('user_id', user.id)
      .eq('platform', 'shopify');

    if (deleteErr) {
      return NextResponse.json({ error: deleteErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'Shopify integration disconnected.' });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to disconnect.' }, { status: 500 });
  }
}
