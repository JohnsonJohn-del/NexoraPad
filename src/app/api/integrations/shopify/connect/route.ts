import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const TEST_STORE_DOMAIN = 'crmteststore-7wh6pdbr.myshopify.com';
const TEST_STORE_TOKEN = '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';
const TEST_STORE_API_KEY = 'ce66965d2cdb681998bcc1f023d28cfb';
const TEST_STORE_API_SECRET = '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';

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
    const isTestStore = Boolean(body.isTestStore);

    let shopDomain = (body.shopDomain || '').trim();
    let accessToken = (body.accessToken || '').trim();
    let apiKey = (body.apiKey || '').trim();
    let apiSecret = (body.apiSecret || '').trim();

    if (isTestStore || (!shopDomain && !accessToken)) {
      shopDomain = TEST_STORE_DOMAIN;
      accessToken = TEST_STORE_TOKEN;
      apiKey = TEST_STORE_API_KEY;
      apiSecret = TEST_STORE_API_SECRET;
    }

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

    // 2. Upsert integration record into public.store_integrations
    const { data: integration, error: intError } = await supabase
      .from('store_integrations')
      .upsert(
        {
          user_id: user.id,
          platform: 'shopify',
          shop_domain: shopDomain,
          access_token: accessToken,
          api_key: apiKey || null,
          api_secret: apiSecret || null,
          is_active: true,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,platform,shop_domain' }
      )
      .select()
      .single();

    if (intError) {
      return NextResponse.json(
        { error: `Failed to persist store integration: ${intError.message}` },
        { status: 500 }
      );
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

        if (upsertRows.length > 0) {
          const { error: upsertErr } = await supabase
            .from('products')
            .upsert(upsertRows, { onConflict: 'user_id,sku' });

          if (!upsertErr) {
            syncedCount = upsertRows.length;
            // Update last_synced_at
            await supabase
              .from('store_integrations')
              .update({ last_synced_at: new Date().toISOString() })
              .eq('id', integration.id);
          } else {
            console.error('Failed to upsert products during connect:', upsertErr);
          }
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
