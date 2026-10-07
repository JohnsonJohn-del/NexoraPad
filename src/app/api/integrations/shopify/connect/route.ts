import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { encryptToken } from '@/lib/security/encryption';

const TEST_STORE_DOMAIN = 'crmteststore-7wh6pdbr.myshopify.com';
const TEST_STORE_TOKEN = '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';
const TEST_STORE_API_KEY = '6046d3b398c4c535951dad0428e680a2';
const TEST_STORE_API_SECRET = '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';

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized user session.' }, { status: 401 });
    }

    const { data: integrations, error } = await supabase
      .from('store_integrations')
      .select('id, platform, shop_domain, is_active, last_synced_at, created_at')
      .eq('user_id', user.id)
      .eq('platform', 'shopify')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      integrations: integrations || [],
      integration: integrations?.[0] || null,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to fetch integrations' }, { status: 500 });
  }
}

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

    // Encrypt token at rest using AES-256-GCM
    const encryptedPayload = encryptToken(accessToken);
    const encryptedTokenString = JSON.stringify(encryptedPayload);

    // 2. Safe check-then-insert/update into public.store_integrations
    const cleanDomain = shopDomain.toLowerCase();
    const { data: existing } = await supabase
      .from('store_integrations')
      .select('id')
      .eq('user_id', user.id)
      .eq('platform', 'shopify')
      .eq('shop_domain', cleanDomain)
      .maybeSingle();

    let integrationId = existing?.id;

    if (existing) {
      const { data: updated, error: updErr } = await supabase
        .from('store_integrations')
        .update({
          access_token: encryptedTokenString,
          api_key: apiKey || null,
          api_secret: apiSecret || null,
          is_active: true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select()
        .single();

      if (updErr) {
        return NextResponse.json({ error: updErr.message }, { status: 500 });
      }
      integrationId = updated.id;
    } else {
      const { data: inserted, error: insErr } = await supabase
        .from('store_integrations')
        .insert({
          user_id: user.id,
          platform: 'shopify',
          shop_domain: cleanDomain,
          access_token: encryptedTokenString,
          api_key: apiKey || null,
          api_secret: apiSecret || null,
          is_active: true,
        })
        .select()
        .single();

      if (insErr) {
        return NextResponse.json({ error: insErr.message }, { status: 500 });
      }
      integrationId = inserted.id;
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

        for (const p of rawProducts) {
          const firstVariant = p.variants?.[0];
          const sellingPrice = parseFloat(firstVariant?.price || '0.00');
          const costPrice = parseFloat((sellingPrice * 0.42).toFixed(2));
          const stockQty = firstVariant?.inventory_quantity || 0;
          const sku = firstVariant?.sku || `SKU-${p.id}`;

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
                title: p.title,
                category: p.product_type || 'General',
                cost_price: costPrice,
                selling_price: sellingPrice,
                current_stock: stockQty,
                external_id: p.id.toString(),
                updated_at: new Date().toISOString(),
              })
              .eq('id', existingProd.id);
          } else {
            await supabase
              .from('products')
              .insert({
                user_id: user.id,
                title: p.title,
                sku: sku,
                category: p.product_type || 'General',
                cost_price: costPrice,
                selling_price: sellingPrice,
                current_stock: stockQty,
                reorder_point: 10,
                external_id: p.id.toString(),
              });
          }
        }

        syncedCount = rawProducts.length;

        // Update last_synced_at
        if (integrationId) {
          await supabase
            .from('store_integrations')
            .update({ last_synced_at: new Date().toISOString() })
            .eq('id', integrationId);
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

    const body = await request.json().catch(() => ({}));
    const shopDomain = (body.shopDomain || '').trim().toLowerCase();

    let query = supabase
      .from('store_integrations')
      .delete()
      .eq('user_id', user.id)
      .eq('platform', 'shopify');

    if (shopDomain) {
      query = query.eq('shop_domain', shopDomain);
    }

    const { error: deleteErr } = await query;

    if (deleteErr) {
      return NextResponse.json({ error: deleteErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'Shopify integration disconnected.' });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to disconnect.' }, { status: 500 });
  }
}
