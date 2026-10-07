import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const searchParams = url.searchParams;

  const code = searchParams.get('code');
  const shop = searchParams.get('shop');
  const state = searchParams.get('state');
  const hmac = searchParams.get('hmac');

  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || '';
  let appUrl = 'https://nexorapad.vercel.app';
  if (host.includes('localhost') || host.includes('127.0.0.1')) {
    const port = host.includes(':') ? host.split(':')[1] : '3000';
    appUrl = `http://localhost:${port}`;
  } else if (host.includes('nexorapad-git-main')) {
    appUrl = 'https://nexorapad-git-main-johnsonjohns-projects.vercel.app';
  } else if (process.env.NEXT_PUBLIC_APP_URL) {
    appUrl = process.env.NEXT_PUBLIC_APP_URL.replace(/\/+$/, '');
  }

  // Verify parameters
  if (!code || !shop || !hmac) {
    return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=missing_oauth_parameters`);
  }

  // 1. Verify CSRF state nonce
  const cookieHeader = request.headers.get('cookie') || '';
  const stateCookieMatch = cookieHeader.match(/shopify_oauth_state=([^;]+)/);
  const storedState = stateCookieMatch ? decodeURIComponent(stateCookieMatch[1]) : null;

  if (state && storedState && state !== storedState) {
    return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=invalid_oauth_state`);
  }

  // Support both CrmTestApp credentials and environment overrides
  const apiKey = process.env.SHOPIFY_API_KEY || '6046d3b398c4c535951dad0428e680a2';
  const apiSecret = process.env.SHOPIFY_API_SECRET || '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';

  // 2. Verify HMAC signature
  try {
    const params = Array.from(searchParams.entries())
      .filter(([key]) => key !== 'hmac' && key !== 'signature')
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, val]) => `${key}=${val}`)
      .join('&');

    const generatedHash = crypto
      .createHmac('sha256', apiSecret)
      .update(params)
      .digest('hex');

    const hashBuffer = Buffer.from(generatedHash, 'utf-8');
    const hmacBuffer = Buffer.from(hmac, 'utf-8');

    if (hashBuffer.length !== hmacBuffer.length || !crypto.timingSafeEqual(hashBuffer, hmacBuffer)) {
      return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=invalid_hmac_signature`);
    }
  } catch (hmacErr) {
    console.error('HMAC validation error:', hmacErr);
    return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=hmac_verification_failed`);
  }

  // 3. Exchange temporary authorization code for permanent access token
  let accessToken = '';
  try {
    const tokenRes = await fetch(`https://${shop}/admin/oauth/access_token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: apiKey,
        client_secret: apiSecret,
        code,
      }),
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      console.error('Shopify token exchange failed:', errText);
      return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=token_exchange_failed`);
    }

    const tokenData = await tokenRes.json();
    accessToken = tokenData.access_token;
  } catch (fetchErr) {
    console.error('Network error during token exchange:', fetchErr);
    return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=network_error`);
  }

  if (!accessToken) {
    return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=no_access_token_received`);
  }

  // 4. Safely persist store integration into Supabase (safe check then update/insert)
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: existingIntegration } = await supabase
        .from('store_integrations')
        .select('id')
        .eq('user_id', user.id)
        .eq('platform', 'shopify')
        .maybeSingle();

      let integrationId = existingIntegration?.id;

      if (existingIntegration) {
        await supabase
          .from('store_integrations')
          .update({
            shop_domain: shop,
            access_token: accessToken,
            api_key: apiKey,
            api_secret: apiSecret,
            is_active: true,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingIntegration.id);
      } else {
        const { data: inserted } = await supabase
          .from('store_integrations')
          .insert({
            user_id: user.id,
            platform: 'shopify',
            shop_domain: shop,
            access_token: accessToken,
            api_key: apiKey,
            api_secret: apiSecret,
            is_active: true,
            updated_at: new Date().toISOString(),
          })
          .select()
          .single();
        integrationId = inserted?.id;
      }

      // 5. Ingest catalog products immediately
      try {
        const pRes = await fetch(
          `https://${shop}/admin/api/2024-01/products.json?limit=250`,
          {
            headers: {
              'X-Shopify-Access-Token': accessToken,
              'Content-Type': 'application/json',
            },
          }
        );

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

          if (integrationId) {
            await supabase
              .from('store_integrations')
              .update({ last_synced_at: new Date().toISOString() })
              .eq('id', integrationId);
          }
        }
      } catch (ingestErr) {
        console.error('Error during initial catalog ingestion:', ingestErr);
      }
    }
  } catch (dbErr) {
    console.error('Supabase error during OAuth callback:', dbErr);
  }

  // 6. Clear state cookies and redirect to integrations hub
  const redirectResponse = NextResponse.redirect(
    `${appUrl}/dashboard/integrations?connected=shopify&shop=${encodeURIComponent(shop)}`
  );

  redirectResponse.cookies.delete('shopify_oauth_state');
  redirectResponse.cookies.delete('shopify_oauth_shop');

  return redirectResponse;
}
