import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ShiprocketClient } from '@/lib/integrations/shiprocket/client';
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
      .eq('platform', 'shiprocket')
      .maybeSingle();

    if (error || !integration) {
      return NextResponse.json({
        configured: false,
        isActive: false,
      });
    }

    return NextResponse.json({
      configured: true,
      isActive: integration.is_active,
      email: integration.api_key,
      lastSyncedAt: integration.last_synced_at,
      metadata: integration.metadata,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to check Shiprocket status.' },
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
      .select('api_key, api_secret, access_token')
      .eq('user_id', user.id)
      .eq('platform', 'shiprocket')
      .maybeSingle();

    const email = integration?.api_key;
    const password = decryptSecretString(integration?.api_secret);
    const token = decryptSecretString(integration?.access_token);

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Shiprocket is not yet configured for this workspace.' },
        { status: 404 }
      );
    }

    const client = new ShiprocketClient({
      email,
      password,
      token,
    });

    const verification = await client.verifyCredentials();
    return NextResponse.json(verification);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Shiprocket verification failed.' },
      { status: 500 }
    );
  }
}

