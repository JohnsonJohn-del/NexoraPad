import { NextResponse } from 'next/server';
import crypto from 'crypto';

const SHOPIFY_DOMAIN_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9\-]*\.myshopify\.com$/;

// All access scopes supported by CrmTestApp in Shopify Dev Dashboard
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

    // Default to test store if none provided
    if (!shop) {
      shop = 'crmteststore-7wh6pdbr.myshopify.com';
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

    // CrmTestApp Client ID from Shopify Dev Dashboard
    const apiKey = process.env.SHOPIFY_API_KEY || '6046d3b398c4c535951dad0428e680a2';
    
    // Resolve callback URL matching whitelisted redirect URLs in Shopify Dev Dashboard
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

    // Generate cryptographic state nonce for CSRF protection
    const state = crypto.randomBytes(16).toString('hex');

    const authUrl = `https://${shop}/admin/oauth/authorize?client_id=${apiKey}&scope=${DEFAULT_SCOPES}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&state=${state}`;

    const response = NextResponse.redirect(authUrl);

    // Store state and shop domain in secure HTTP-only cookies
    response.cookies.set('shopify_oauth_state', state, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 10, // 10 minutes
    });

    response.cookies.set('shopify_oauth_shop', shop, {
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
