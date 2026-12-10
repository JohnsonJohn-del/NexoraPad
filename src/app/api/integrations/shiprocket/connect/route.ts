import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ShiprocketClient } from '@/lib/integrations/shiprocket/client';
import { encryptSecretString } from '@/lib/security/encryption';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized session.' }, { status: 401 });
    }

    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Both Shiprocket API User Email and Password are required.' },
        { status: 400 }
      );
    }

    // Perform live handshake test against Shiprocket API
    const client = new ShiprocketClient({
      email,
      password,
    });

    const verification = await client.verifyCredentials();
    if (!verification.valid) {
      return NextResponse.json(
        { error: `Shiprocket Authentication Failed: ${verification.message}` },
        { status: 400 }
      );
    }

    // Upsert into store_integrations table
    const { data, error: dbError } = await supabase
      .from('store_integrations')
      .upsert(
        {
          user_id: user.id,
          platform: 'shiprocket',
          shop_domain: 'shiprocket.in',
          api_key: email.trim(),
          api_secret: encryptSecretString(password.trim()),
          access_token: verification.token ? encryptSecretString(verification.token) : '',
          metadata: {
            company_id: verification.companyId,
            verified_at: new Date().toISOString(),
          },
          is_active: true,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,platform,shop_domain' }
      )
      .select()
      .single();

    if (dbError) {
      console.error('[Shiprocket Connect] Database error:', dbError);
      return NextResponse.json(
        { error: 'Failed to persist Shiprocket integration credentials.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Shiprocket logistics connected and verified successfully.',
      companyId: verification.companyId,
      integrationId: data?.id,
    });
  } catch (err: any) {
    console.error('[Shiprocket Connect] Handler error:', err);
    return NextResponse.json(
      { error: err.message || 'Internal server error while connecting Shiprocket.' },
      { status: 500 }
    );
  }
}

