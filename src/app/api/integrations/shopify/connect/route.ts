import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { encryptToken } from '@/lib/security/encryption';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';
import {
  validateAndSanitizeShopifyDomain,
  validateShopifyAccessToken,
} from '@/lib/validation/shopify';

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
    const clientIp = getClientIp(request);
    const rl = checkRateLimit(`connect:${clientIp}`, { limit: 15, windowMs: 60 * 1000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Too many connection attempts. Please wait a minute and retry.' },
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
    const rawShopDomain = (body.shopDomain || '').trim();
    const accessToken = (body.accessToken || '').trim();
    const apiKey = (body.apiKey || '').trim();
    const apiSecret = (body.apiSecret || '').trim();

    // 1. Strict SSRF and Domain Format Validation
    const domainValidation = validateAndSanitizeShopifyDomain(rawShopDomain);
    if (!domainValidation.isValid || !domainValidation.sanitizedDomain) {
      return NextResponse.json(
        { error: domainValidation.error || 'Invalid Shopify store domain.' },
        { status: 400 }
      );
    }
    const shopDomain = domainValidation.sanitizedDomain;

    // 2. Validate Access Token Format
    const tokenValidation = validateShopifyAccessToken(accessToken);
    if (!tokenValidation.isValid) {
      return NextResponse.json(
        { error: tokenValidation.error || 'Invalid Admin API access token.' },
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

    // 2. Validate mandatory scopes via GET /admin/oauth/access_scopes.json
    const grantedScopes: string[] = [];
    try {
      const scopesRes = await fetch(`https://${shopDomain}/admin/oauth/access_scopes.json`, {
        headers: {
          'X-Shopify-Access-Token': accessToken,
          'Content-Type': 'application/json',
        },
      });
      if (scopesRes.ok) {
        const scopesData = await scopesRes.json();
        if (Array.isArray(scopesData.access_scopes)) {
          scopesData.access_scopes.forEach((s: { handle?: string }) => {
            if (s.handle) grantedScopes.push(s.handle);
          });
        }
      }
    } catch (e) {
      console.warn('[Direct Connect] Failed to retrieve access_scopes.json:', e);
    }

    const { validateGrantedScopes } = await import('@/lib/integrations/shopify/scopes');
    const scopeValidation = validateGrantedScopes(grantedScopes);

    if (!scopeValidation.isValid) {
      return NextResponse.json(
        {
          error: `Connection rejected: Missing ${scopeValidation.missingMandatory.length} mandatory permission scopes: ${scopeValidation.missingMandatory.join(', ')}. Please grant all required scopes.`,
          missingScopes: scopeValidation.missingMandatory,
          grantedScopes,
        },
        { status: 400 }
      );
    }

    // Encrypt token at rest using AES-256-GCM
    const encryptedPayload = encryptToken(accessToken);
    const encryptedTokenString = JSON.stringify(encryptedPayload);

    // 3. Atomic UPSERT into public.store_integrations to eliminate TOCTOU race conditions
    const cleanDomain = shopDomain.toLowerCase();
    const { data: upserted, error: upsertErr } = await supabase
      .from('store_integrations')
      .upsert(
        {
          user_id: user.id,
          platform: 'shopify',
          shop_domain: cleanDomain,
          access_token: encryptedTokenString,
          api_key: apiKey || null,
          api_secret: apiSecret || null,
          is_active: true,
          status: 'connected',
          scopes_granted: grantedScopes,
          missing_scopes: [],
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,platform,shop_domain' }
      )
      .select('id')
      .single();

    if (upsertErr) {
      // Fallback if status columns are not present in schema
      const fallback = await supabase
        .from('store_integrations')
        .upsert(
          {
            user_id: user.id,
            platform: 'shopify',
            shop_domain: cleanDomain,
            access_token: encryptedTokenString,
            api_key: apiKey || null,
            api_secret: apiSecret || null,
            is_active: true,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,platform,shop_domain' }
        )
        .select('id')
        .single();

      if (fallback.error) {
        return NextResponse.json({ error: fallback.error.message }, { status: 500 });
      }
    }

    const integrationId = upserted?.id;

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
