import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createSignedOAuthState } from '@/lib/security/oauth-state';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';
import { validateAndSanitizeShopifyDomain } from '@/lib/validation/shopify';
import { getOAuthRequestedScopes } from '@/lib/integrations/shopify/scopes';

function resolveAppUrl(request: Request, originParam?: string): string {
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || '';

  if (originParam && (originParam.includes('localhost') || originParam.includes('127.0.0.1'))) {
    return originParam.replace(/\/+$/, '');
  }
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

/**
 * POST /api/auth/shopify
 * Secure OAuth initiation endpoint.
 * Accepts credentials in request body over HTTPS to prevent secret leaks in URL query strings.
 */
export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rl = checkRateLimit(`oauth_init:${clientIp}`, { limit: 20, windowMs: 60 * 1000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Too many connection attempts. Please wait a moment and try again.' },
        { status: 429, headers: { 'Retry-After': '60' } }
      );
    }

    const body = await request.json().catch(() => ({}));
    const rawShop = (body.shop || body.storeDomain || '').trim();
    const clientId = (body.clientId || body.apiKey || '').trim();
    const clientApi = (body.clientApi || body.apiSecret || '').trim();
    const originParam = (body.origin || '').trim();

    // 1. Validate Store Domain with strict SSRF defense
    const domainValidation = validateAndSanitizeShopifyDomain(rawShop);
    if (!domainValidation.isValid || !domainValidation.sanitizedDomain) {
      return NextResponse.json(
        { error: domainValidation.error || 'Invalid Shopify store domain.' },
        { status: 400 }
      );
    }
    const shop = domainValidation.sanitizedDomain;

    // 2. Validate Client ID
    if (!clientId) {
      return NextResponse.json(
        { error: 'Client ID is required. Please provide your Shopify App Client ID.' },
        { status: 400 }
      );
    }

    // 3. Validate Client API (Confidential Secret)
    if (!clientApi) {
      return NextResponse.json(
        {
          error:
            'Client API credential is required. Please provide your Shopify App Client Secret for secure HMAC validation.',
        },
        { status: 400 }
      );
    }

    // 4. Authenticate current user session
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const userId = user?.id || 'anonymous_pending_auth';

    // 5. Generate cryptographically signed state token embedding user, shop, and app keys
    const state = createSignedOAuthState(userId, shop, clientId, clientApi);

    // 6. Build canonical OAuth authorization URL
    const appUrl = resolveAppUrl(request, originParam);
    const redirectUri = `${appUrl}/api/auth/shopify/callback`;
    const requestedScopes = getOAuthRequestedScopes();

    const authUrl = `https://${shop}/admin/oauth/authorize?client_id=${encodeURIComponent(
      clientId
    )}&scope=${encodeURIComponent(requestedScopes)}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&state=${encodeURIComponent(state)}`;

    const response = NextResponse.json({
      success: true,
      authUrl,
      shop,
    });

    // Store state in secure HTTP-only cookie with 10-minute TTL
    response.cookies.set('shopify_oauth_state', state, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 10,
    });

    return response;
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to initiate secure Shopify connection.' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/auth/shopify
 * Backward-compatible initiation endpoint with canonical requested scopes.
 */
export async function GET(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rl = checkRateLimit(`oauth_init:${clientIp}`, { limit: 20, windowMs: 60 * 1000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Too many connection attempts. Please wait a moment and try again.' },
        { status: 429, headers: { 'Retry-After': '60' } }
      );
    }

    const { searchParams } = new URL(request.url);
    const rawShop = searchParams.get('shop') || searchParams.get('storeDomain') || '';
    const clientId = (searchParams.get('clientId') || searchParams.get('apiKey') || '').trim();
    const clientApi = (searchParams.get('clientApi') || searchParams.get('apiSecret') || '').trim();
    const originParam = (searchParams.get('origin') || '').trim();

    // 1. Validate Store Domain with strict SSRF defense
    const domainValidation = validateAndSanitizeShopifyDomain(rawShop);
    if (!domainValidation.isValid || !domainValidation.sanitizedDomain) {
      return NextResponse.json(
        { error: domainValidation.error || 'Invalid Shopify store domain.' },
        { status: 400 }
      );
    }
    const shop = domainValidation.sanitizedDomain;

    if (!clientId) {
      return NextResponse.json(
        { error: 'Client ID is required.' },
        { status: 400 }
      );
    }

    if (!clientApi) {
      return NextResponse.json(
        { error: 'Client API is required.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const userId = user?.id || 'anonymous_pending_auth';
    const state = createSignedOAuthState(userId, shop, clientId, clientApi);

    const appUrl = resolveAppUrl(request, originParam);
    const redirectUri = `${appUrl}/api/auth/shopify/callback`;
    const requestedScopes = getOAuthRequestedScopes();

    const authUrl = `https://${shop}/admin/oauth/authorize?client_id=${encodeURIComponent(
      clientId
    )}&scope=${encodeURIComponent(requestedScopes)}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&state=${encodeURIComponent(state)}`;

    const response = NextResponse.redirect(authUrl);

    response.cookies.set('shopify_oauth_state', state, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 10,
    });

    return response;
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to initiate Shopify OAuth flow.' },
      { status: 500 }
    );
  }
}
