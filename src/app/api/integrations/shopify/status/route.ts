import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { validateAndSanitizeShopifyDomain } from '@/lib/validation/shopify';
import { MANDATORY_SCOPES } from '@/lib/integrations/shopify/scopes';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const rawShop = url.searchParams.get('shop') || '';

    if (!rawShop) {
      return NextResponse.json(
        { error: 'Missing required query parameter: shop' },
        { status: 400 }
      );
    }

    const domainValidation = validateAndSanitizeShopifyDomain(rawShop);
    if (!domainValidation.isValid || !domainValidation.sanitizedDomain) {
      return NextResponse.json(
        { error: 'Invalid Shopify domain format' },
        { status: 400 }
      );
    }

    const cleanDomain = domainValidation.sanitizedDomain.toLowerCase();
    const supabase = createAdminClient();

    // Query store_integrations for this shop domain
    let integration: any = null;

    // Try selecting with modern scope auditing columns first
    const { data: fullData, error: fullError } = await supabase
      .from('store_integrations')
      .select('id, user_id, platform, shop_domain, is_active, status, scopes_granted, missing_scopes, last_synced_at, created_at, updated_at')
      .eq('shop_domain', cleanDomain)
      .eq('platform', 'shopify')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (fullError) {
      // Fallback query if status columns have not yet migrated
      const { data: baseData } = await supabase
        .from('store_integrations')
        .select('id, user_id, platform, shop_domain, is_active, last_synced_at, created_at, updated_at')
        .eq('shop_domain', cleanDomain)
        .eq('platform', 'shopify')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      integration = baseData;
    } else {
      integration = fullData;
    }

    // If no integration is found or inactive, return not_connected state gracefully (200 OK)
    if (!integration) {
      return NextResponse.json({
        connected: false,
        status: 'not_connected',
        shopDomain: cleanDomain,
        message: 'No integration record found for this store domain.',
      });
    }

    // If integration exists, count products and orders for this user
    let productsCount = 0;
    let ordersCount = 0;

    if (integration.user_id) {
      const [prodRes, ordersRes] = await Promise.all([
        supabase
          .from('products')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', integration.user_id),
        supabase
          .from('orders')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', integration.user_id),
      ]);
      productsCount = prodRes.count || 0;
      ordersCount = ordersRes.count || 0;
    }

    const scopesGranted = Array.isArray(integration.scopes_granted)
      ? integration.scopes_granted
      : [];
    const missingScopes = Array.isArray(integration.missing_scopes)
      ? integration.missing_scopes
      : [];

    const isFullyConnected =
      integration.is_active === true &&
      (integration.status === 'connected' || (integration.status == null && missingScopes.length === 0));

    return NextResponse.json({
      connected: isFullyConnected,
      status: integration.status || (isFullyConnected ? 'connected' : 'incomplete_scopes'),
      shopDomain: cleanDomain,
      lastSyncedAt: integration.last_synced_at,
      updatedAt: integration.updated_at,
      productsCount,
      ordersCount,
      scopesGrantedCount: scopesGranted.length,
      mandatoryTotal: MANDATORY_SCOPES.length,
      missingScopes,
    });
  } catch (err: any) {
    console.error('[Shopify Status API] Unexpected error:', err);
    return NextResponse.json(
      { error: err?.message || 'Internal server error checking status' },
      { status: 500 }
    );
  }
}
