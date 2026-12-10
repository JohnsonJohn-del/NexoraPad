import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { RazorpayClient } from '@/lib/integrations/razorpay/client';
import { decryptSecretString } from '@/lib/security/encryption';

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized session.' }, { status: 401 });
    }

    const { data: integration, error } = await supabase
      .from('store_integrations')
      .select('id, platform, api_key, is_active, last_synced_at, updated_at, metadata')
      .eq('user_id', user.id)
      .eq('platform', 'razorpay')
      .maybeSingle();

    if (error || !integration) {
      return NextResponse.json({
        configured: false,
        isActive: false,
      });
    }

    const maskedKey = integration.api_key
      ? `${integration.api_key.slice(0, 8)}••••••••${integration.api_key.slice(-4)}`
      : 'Configured';

    return NextResponse.json({
      configured: true,
      isActive: integration.is_active,
      maskedKey,
      lastSyncedAt: integration.last_synced_at,
      metadata: integration.metadata,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to check Razorpay status.' },
      { status: 500 }
    );
  }
}

export async function POST() {
  // Triggers live verification
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized session.' }, { status: 401 });
    }

    const { data: integration } = await supabase
      .from('store_integrations')
      .select('api_key, api_secret')
      .eq('user_id', user.id)
      .eq('platform', 'razorpay')
      .maybeSingle();

    const apiKey = integration?.api_key;
    const apiSecret = decryptSecretString(integration?.api_secret);

    if (!apiKey || !apiSecret) {
      return NextResponse.json(
        { error: 'Razorpay is not yet configured for this workspace.' },
        { status: 404 }
      );
    }

    const client = new RazorpayClient({
      keyId: apiKey,
      keySecret: apiSecret,
    });

    const verification = await client.verifyCredentials();
    return NextResponse.json(verification);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Verification check failed.' },
      { status: 500 }
    );
  }
}

