import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@/lib/supabase/server';
import { verifySignedOAuthState } from '@/lib/security/oauth-state';
import { encryptToken } from '@/lib/security/encryption';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';
import { validateAndSanitizeShopifyDomain } from '@/lib/validation/shopify';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const searchParams = url.searchParams;

  const code = searchParams.get('code');
  const rawShop = searchParams.get('shop') || '';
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

  // Rate limit: 30 callback attempts per IP per minute
  const clientIp = getClientIp(request);
  const rl = checkRateLimit(`oauth_callback:${clientIp}`, { limit: 30, windowMs: 60 * 1000 });
  if (!rl.success) {
    return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=rate_limited_try_again_later`);
  }

  // 1. Verify required parameters
  if (!code || !rawShop || !hmac) {
    return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=missing_oauth_parameters`);
  }

  // 2. Validate domain against SSRF and strict format
  const domainValidation = validateAndSanitizeShopifyDomain(rawShop);
  if (!domainValidation.isValid || !domainValidation.sanitizedDomain) {
    return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=invalid_shop_domain`);
  }
  const shop = domainValidation.sanitizedDomain;

  // 3. Verify cryptographically signed OAuth state
  if (!state) {
    return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=missing_oauth_state`);
  }

  const stateVerification = verifySignedOAuthState(state, shop);
  if (!stateVerification.valid) {
    console.error('OAuth state verification failed:', stateVerification.error);
    return NextResponse.redirect(
      `${appUrl}/dashboard/integrations?error=${encodeURIComponent(stateVerification.error || 'invalid_state')}`
    );
  }

  // 3. Resolve API credentials strictly from user-supplied signed state (NO ENVIRONMENT/HARDCODED FALLBACKS)
  const apiKey = (stateVerification.apiKey || '').trim();
  const apiSecret = (stateVerification.apiSecret || '').trim();

  if (!apiKey || !apiSecret) {
    return NextResponse.redirect(
      `${appUrl}/dashboard/integrations?error=missing_user_credentials_please_input_api_key_and_secret`
    );
  }

  // 4. Verify HMAC signature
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

  // 5. Exchange temporary authorization code for permanent access token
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
  } catch (err) {
    console.error('Error contacting Shopify access token endpoint:', err);
    return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=token_request_exception`);
  }

  // 6. Encrypt token at rest using AES-256-GCM
  const encryptedPayload = encryptToken(accessToken);
  const encryptedTokenString = JSON.stringify(encryptedPayload);

  // 7. Persist store integration into Supabase PostgreSQL
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const targetUserId = user?.id || (stateVerification.userId !== 'anonymous_pending_auth' ? stateVerification.userId : null);

  if (targetUserId) {
    try {
      const cleanDomain = shop.toLowerCase();

      const { data: existing } = await supabase
        .from('store_integrations')
        .select('id')
        .eq('user_id', targetUserId)
        .eq('platform', 'shopify')
        .eq('shop_domain', cleanDomain)
        .maybeSingle();

      if (existing) {
        await supabase
          .from('store_integrations')
          .update({
            access_token: encryptedTokenString,
            api_key: apiKey,
            api_secret: apiSecret,
            is_active: true,
            last_synced_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);
      } else {
        await supabase
          .from('store_integrations')
          .insert({
            user_id: targetUserId,
            platform: 'shopify',
            shop_domain: cleanDomain,
            access_token: encryptedTokenString,
            api_key: apiKey,
            api_secret: apiSecret,
            is_active: true,
            last_synced_at: new Date().toISOString(),
          });
      }

      // 8. Initial Catalog Ingestion via Shopify Admin REST API
      try {
        const prodRes = await fetch(
          `https://${shop}/admin/api/2024-01/products.json?limit=50`,
          {
            headers: {
              'Content-Type': 'application/json',
              'X-Shopify-Access-Token': accessToken,
            },
          }
        );

        if (prodRes.ok) {
          const prodData = await prodRes.json();
          const shopifyProducts = prodData.products || [];

          for (const sp of shopifyProducts) {
            const firstVariant = sp.variants?.[0];
            const sellingPrice = parseFloat(firstVariant?.price || '0.00');
            const calculatedCogs = parseFloat((sellingPrice * 0.42).toFixed(2));
            const stockQty = firstVariant?.inventory_quantity || 0;
            const sku = firstVariant?.sku || `SKU-${sp.id}`;

            const { data: existingProd } = await supabase
              .from('products')
              .select('id')
              .eq('user_id', targetUserId)
              .eq('sku', sku)
              .maybeSingle();

            if (existingProd) {
              await supabase
                .from('products')
                .update({
                  title: sp.title,
                  category: sp.product_type || 'General',
                  cost_price: calculatedCogs,
                  selling_price: sellingPrice,
                  current_stock: stockQty,
                  external_id: sp.id.toString(),
                  updated_at: new Date().toISOString(),
                })
                .eq('id', existingProd.id);
            } else {
              await supabase
                .from('products')
                .insert({
                  user_id: targetUserId,
                  title: sp.title,
                  sku: sku,
                  category: sp.product_type || 'General',
                  cost_price: calculatedCogs,
                  selling_price: sellingPrice,
                  current_stock: stockQty,
                  reorder_point: 10,
                  external_id: sp.id.toString(),
                });
            }
          }
        }
      } catch (ingestErr) {
        console.error('Catalog auto-sync error in OAuth callback:', ingestErr);
      }
    } catch (dbErr) {
      console.error('Database persistence error during OAuth callback:', dbErr);
    }
  }

  // 9. Redirect merchant back to Integrations Hub with success toast
  const response = NextResponse.redirect(
    `${appUrl}/dashboard/integrations?connected=shopify&shop=${encodeURIComponent(shop)}`
  );

  response.cookies.delete('shopify_oauth_state');
  return response;
}
