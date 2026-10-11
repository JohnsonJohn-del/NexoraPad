import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@/lib/supabase/server';
import { verifySignedOAuthState } from '@/lib/security/oauth-state';
import { encryptToken } from '@/lib/security/encryption';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';
import { validateAndSanitizeShopifyDomain } from '@/lib/validation/shopify';
import { validateGrantedScopes } from '@/lib/integrations/shopify/scopes';

function resolveAppUrl(request: Request): string {
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || '';
  if (host.includes('localhost') || host.includes('127.0.0.1')) {
    const port = host.includes(':') ? host.split(':')[1] : '3000';
    return `http://localhost:${port}`;
  }
  if (host.includes('nexorapad-git-main')) {
    return 'https://nexorapad-git-main-johnsonjohns-projects.vercel.app';
  }
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/+$/, '');
  }
  return 'https://nexorapad.vercel.app';
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const searchParams = url.searchParams;
  const appUrl = resolveAppUrl(request);

  // Check for authorization denial by merchant
  const errorParam = searchParams.get('error');
  if (errorParam === 'access_denied') {
    return NextResponse.redirect(
      `${appUrl}/dashboard/integrations?error=access_denied&shop=${encodeURIComponent(
        searchParams.get('shop') || ''
      )}`
    );
  }

  const code = searchParams.get('code');
  const rawShop = searchParams.get('shop') || '';
  const state = searchParams.get('state');
  const hmac = searchParams.get('hmac');

  // Rate limit: 30 callback attempts per IP per minute
  const clientIp = getClientIp(request);
  const rl = checkRateLimit(`oauth_callback:${clientIp}`, { limit: 30, windowMs: 60 * 1000 });
  if (!rl.success) {
    return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=rate_limited_try_again_later`);
  }

  // 1. Verify required OAuth parameters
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
    console.error('[Shopify OAuth] State verification failed:', stateVerification.error);
    return NextResponse.redirect(
      `${appUrl}/dashboard/integrations?error=${encodeURIComponent(stateVerification.error || 'invalid_state')}`
    );
  }

  // 4. Resolve API credentials strictly from user-supplied signed state (NO ENVIRONMENT/HARDCODED FALLBACKS)
  const apiKey = (stateVerification.apiKey || '').trim();
  const apiSecret = (stateVerification.apiSecret || '').trim();

  if (!apiKey || !apiSecret) {
    return NextResponse.redirect(
      `${appUrl}/dashboard/integrations?error=missing_user_credentials_please_input_client_id_and_api`
    );
  }

  // 5. Verify HMAC signature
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
    console.error('[Shopify OAuth] HMAC validation error:', hmacErr);
    return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=hmac_verification_failed`);
  }

  // 6. Exchange temporary authorization code for permanent access token
  let accessToken = '';
  let returnedScopeString = '';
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
      console.error('[Shopify OAuth] Token exchange failed:', errText);
      return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=token_exchange_failed`);
    }

    const tokenData = await tokenRes.json();
    accessToken = tokenData.access_token;
    returnedScopeString = tokenData.scope || '';
  } catch (err) {
    console.error('[Shopify OAuth] Error contacting Shopify access token endpoint:', err);
    return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=token_request_exception`);
  }

  // 7. Retrieve granted scopes via GET /admin/oauth/access_scopes.json
  const grantedScopeHandles: string[] = [];
  try {
    const scopesRes = await fetch(`https://${shop}/admin/oauth/access_scopes.json`, {
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': accessToken,
      },
    });

    if (scopesRes.ok) {
      const scopesData = await scopesRes.json();
      if (Array.isArray(scopesData.access_scopes)) {
        scopesData.access_scopes.forEach((s: { handle?: string }) => {
          if (s.handle) grantedScopeHandles.push(s.handle);
        });
      }
    }
  } catch (scopeErr) {
    console.warn('[Shopify OAuth] Could not fetch access_scopes.json, falling back to token scope string:', scopeErr);
  }

  // Fallback or union with returnedScopeString from access_token endpoint
  if (returnedScopeString) {
    returnedScopeString.split(',').forEach((s) => {
      const trimmed = s.trim();
      if (trimmed && !grantedScopeHandles.includes(trimmed)) {
        grantedScopeHandles.push(trimmed);
      }
    });
  }

  // 8. MANDATORY SCOPE VALIDATION (Non-Negotiable Integration Requirement)
  const scopeValidation = validateGrantedScopes(grantedScopeHandles);

  // Authenticate current user session for multi-tenant persistence
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const targetUserId =
    user?.id || (stateVerification.userId !== 'anonymous_pending_auth' ? stateVerification.userId : null);

  if (!targetUserId) {
    return NextResponse.redirect(`${appUrl}/dashboard/integrations?error=unauthenticated_session`);
  }

  const cleanDomain = shop.toLowerCase();

  // If ANY mandatory scope is missing, BLOCK CONNECTION
  if (!scopeValidation.isValid) {
    console.error(
      `[Shopify OAuth] Scope validation REJECTED for store ${shop}. Missing ${scopeValidation.missingMandatory.length} mandatory scopes:`,
      scopeValidation.missingMandatory
    );

    // Persist as incomplete / inactive integration for auditability
    try {
      const encryptedPayload = encryptToken(accessToken);
      const encryptedTokenString = JSON.stringify(encryptedPayload);

      const record: Record<string, any> = {
        user_id: targetUserId,
        platform: 'shopify',
        shop_domain: cleanDomain,
        access_token: encryptedTokenString,
        api_key: apiKey,
        api_secret: apiSecret,
        is_active: false, // EXPLICITLY INACTIVE
        status: 'incomplete_scopes',
        scopes_granted: grantedScopeHandles,
        missing_scopes: scopeValidation.missingMandatory,
        updated_at: new Date().toISOString(),
      };

      // Upsert using available columns
      const { error: incompleteErr } = await supabase
        .from('store_integrations')
        .upsert(record, { onConflict: 'user_id,platform,shop_domain' })
        .select('id');

      if (incompleteErr) {
        // If custom status columns don't exist yet, retry with base columns
        await supabase.from('store_integrations').upsert(
          {
            user_id: targetUserId,
            platform: 'shopify',
            shop_domain: cleanDomain,
            access_token: encryptedTokenString,
            api_key: apiKey,
            api_secret: apiSecret,
            is_active: false,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,platform,shop_domain' }
        );
      }
    } catch (saveErr) {
      console.warn('[Shopify OAuth] Failed to persist incomplete integration state:', saveErr);
    }

    const missingParam = encodeURIComponent(scopeValidation.missingMandatory.join(','));
    const response = NextResponse.redirect(
      `${appUrl}/dashboard/integrations?error=incomplete_scopes&missing=${missingParam}&shop=${encodeURIComponent(
        shop
      )}`
    );
    response.cookies.delete('shopify_oauth_state');
    return response;
  }

  // 9. All mandatory scopes verified! Encrypt token and activate store
  const encryptedPayload = encryptToken(accessToken);
  const encryptedTokenString = JSON.stringify(encryptedPayload);

  try {
    const successRecord: Record<string, any> = {
      user_id: targetUserId,
      platform: 'shopify',
      shop_domain: cleanDomain,
      access_token: encryptedTokenString,
      api_key: apiKey,
      api_secret: apiSecret,
      is_active: true,
      status: 'connected',
      scopes_granted: grantedScopeHandles,
      missing_scopes: [],
      last_synced_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { error: upsertErr } = await supabase
      .from('store_integrations')
      .upsert(successRecord, { onConflict: 'user_id,platform,shop_domain' })
      .select('id');

    if (upsertErr) {
      // Fallback if status columns are not present in schema
      await supabase.from('store_integrations').upsert({
        user_id: targetUserId,
        platform: 'shopify',
        shop_domain: cleanDomain,
        access_token: encryptedTokenString,
        api_key: apiKey,
        api_secret: apiSecret,
        is_active: true,
        last_synced_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,platform,shop_domain' });
    }

    // 10. Initial Catalog Ingestion via Shopify Admin REST API
    try {
      const prodRes = await fetch(`https://${shop}/admin/api/2024-01/products.json?limit=50`, {
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': accessToken,
        },
      });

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
            await supabase.from('products').insert({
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
      console.error('[Shopify OAuth] Catalog auto-sync error in OAuth callback:', ingestErr);
    }
  } catch (dbErr) {
    console.error('[Shopify OAuth] Database persistence error during OAuth callback:', dbErr);
  }

  // 11. Redirect merchant back to Integrations Hub with verified scope count
  const response = NextResponse.redirect(
    `${appUrl}/dashboard/integrations?connected=shopify&shop=${encodeURIComponent(
      shop
    )}&scopes=${scopeValidation.totalGranted}`
  );

  response.cookies.delete('shopify_oauth_state');
  return response;
}
