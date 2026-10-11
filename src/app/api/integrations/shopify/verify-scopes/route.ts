import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ShopifyContextEnforcer } from '@/lib/integrations/shopify/context';
import { validateGrantedScopes, MANDATORY_SCOPES } from '@/lib/integrations/shopify/scopes';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rl = checkRateLimit(`verify_scopes:${clientIp}`, { limit: 15, windowMs: 60 * 1000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait a moment before re-checking scopes.' },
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
    const shopDomain = (body.shopDomain || '').trim();

    if (!shopDomain) {
      return NextResponse.json({ error: 'Shop domain is required.' }, { status: 400 });
    }

    // Resolve tenant-isolated context
    const { client, integrationId, shopDomain: cleanDomain } =
      await ShopifyContextEnforcer.forStore(user.id, shopDomain);

    // Query Shopify Admin GraphQL currentAppInstallation for access scopes
    const query = `
      query GetCurrentAccessScopes {
        currentAppInstallation {
          id
          accessScopes {
            handle
            description
          }
        }
      }
    `;

    const res = await client.query<{
      currentAppInstallation?: {
        id: string;
        accessScopes: Array<{ handle: string; description?: string }>;
      };
    }>(query);

    const grantedHandles: string[] = [];
    if (res.data?.currentAppInstallation?.accessScopes) {
      res.data.currentAppInstallation.accessScopes.forEach((s) => {
        if (s.handle) grantedHandles.push(s.handle);
      });
    }

    // Perform set-based validation
    const validation = validateGrantedScopes(grantedHandles);

    // Update database record with live verified status
    const newStatus = validation.isValid ? 'connected' : 'incomplete_scopes';
    const isActive = validation.isValid;

    const updateResult = await supabase
      .from('store_integrations')
      .update({
        is_active: isActive,
        status: newStatus,
        scopes_granted: grantedHandles,
        missing_scopes: validation.missingMandatory,
        updated_at: new Date().toISOString(),
      })
      .eq('id', integrationId);

    if (updateResult.error) {
      // Fallback update if new columns not yet in remote schema
      await supabase
        .from('store_integrations')
        .update({
          is_active: isActive,
          updated_at: new Date().toISOString(),
        })
        .eq('id', integrationId);
    }

    return NextResponse.json({
      success: true,
      shopDomain: cleanDomain,
      isValid: validation.isValid,
      status: newStatus,
      totalGranted: validation.totalGranted,
      grantedMandatoryCount: validation.grantedMandatory.length,
      mandatoryTotal: MANDATORY_SCOPES.length,
      missingMandatory: validation.missingMandatory,
      missingMandatoryDetails: validation.missingMandatoryDetails,
      coverageRatio: validation.coverageRatio,
      verifiedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to verify granted Shopify scopes.' },
      { status: 500 }
    );
  }
}
