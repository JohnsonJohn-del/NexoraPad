import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createSignedOAuthState } from '@/lib/security/oauth-state';

const SHOPIFY_DOMAIN_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9\-]*\.myshopify\.com$/;

const DEFAULT_SCOPES = [
  'read_products',
  'write_products',
  'read_orders',
  'write_orders',
  'read_inventory',
  'write_inventory',
  'read_customers',
  'write_customers',
  'read_analytics',
  'read_draft_orders',
  'read_fulfillments',
  'read_marketing_events',
  'read_reports',
].join(',');

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let shop = (searchParams.get('shop') || '').trim().toLowerCase();
    const apiKeyParam = (searchParams.get('apiKey') || '').trim();
    const apiSecretParam = (searchParams.get('apiSecret') || '').trim();

    // 1. Validate Store Domain (NO FALLBACK)
    if (!shop) {
      return NextResponse.json(
        { error: 'Shopify store domain is required. Please provide your store domain (e.g. your-store.myshopify.com).' },
        { status: 400 }
      );
    }

    // Clean domain format
    shop = shop.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    if (!shop.includes('.')) {
      shop = `${shop}.myshopify.com`;
    }

    if (!SHOPIFY_DOMAIN_REGEX.test(shop)) {
      return NextResponse.json(
        { error: 'Invalid Shopify domain format. Expected: your-store.myshopify.com' },
        { status: 400 }
      );
    }

    // 2. Validate API Key / Client ID (NO FALLBACK)
    const apiKey = apiKeyParam || process.env.SHOPIFY_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'Shopify API Key / Client ID is required. Please provide your Client ID or API Key from your Shopify Dev/Partner Dashboard.',
        },
        { status: 400 }
      );
    }

    // Optional user-supplied API Secret
    const apiSecret = apiSecretParam || process.env.SHOPIFY_API_SECRET;

    // 3. Authenticate current user session
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const userId = user?.id || 'anonymous_pending_auth';

    // 4. Generate cryptographically signed state token embedding user, shop, and app keys
    const state = createSignedOAuthState(userId, shop, apiKey, apiSecret);

    // 5. Resolve canonical whitelisted callback URL
    const originParam = (searchParams.get('origin') || '').trim();
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || '';

    let appUrl = 'https://nexorapad.vercel.app';
    if (originParam && (originParam.includes('localhost') || originParam.includes('127.0.0.1'))) {
      appUrl = originParam.replace(/\/+$/, '');
    } else if (host.includes('localhost') || host.includes('127.0.0.1')) {
      const port = host.includes(':') ? host.split(':')[1] : '3000';
      appUrl = `http://localhost:${port}`;
    } else if (host.includes('nexorapad-git-main')) {
      appUrl = 'https://nexorapad-git-main-johnsonjohns-projects.vercel.app';
    } else if (process.env.NEXT_PUBLIC_APP_URL) {
      appUrl = process.env.NEXT_PUBLIC_APP_URL.replace(/\/+$/, '');
    }

    const redirectUri = `${appUrl}/api/auth/shopify/callback`;

    const authUrl = `https://${shop}/admin/oauth/authorize?client_id=${apiKey}&scope=${DEFAULT_SCOPES}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&state=${encodeURIComponent(state)}`;

    const response = NextResponse.redirect(authUrl);

    // Store state in secure HTTP-only cookie
    response.cookies.set('shopify_oauth_state', state, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 10, // 10 minutes
    });

    return response;
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to initiate Shopify OAuth flow.' },
      { status: 500 }
    );
  }
}
