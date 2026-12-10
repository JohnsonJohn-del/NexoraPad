import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { RazorpayClient } from '@/lib/integrations/razorpay/client';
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
    const { keyId, keySecret, webhookSecret, environment = 'live' } = body;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: 'Both Razorpay Key ID and Key Secret are required.' },
        { status: 400 }
      );
    }

    // Perform live handshake test against Razorpay API
    const client = new RazorpayClient({
      keyId,
      keySecret,
    });

    const verification = await client.verifyCredentials();
    if (!verification.valid) {
      return NextResponse.json(
        { error: `Razorpay Verification Failed: ${verification.message}` },
        { status: 400 }
      );
    }

    // Upsert into store_integrations table
    const { data, error: dbError } = await supabase
      .from('store_integrations')
      .upsert(
        {
          user_id: user.id,
          platform: 'razorpay',
          shop_domain: 'razorpay.com',
          api_key: keyId.trim(),
          api_secret: encryptSecretString(keySecret.trim()),
          access_token: keyId.trim(), // standard token identifier
          webhook_secret: webhookSecret ? encryptSecretString(webhookSecret.trim()) : null,
          metadata: {
            environment,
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
      console.error('[Razorpay Connect] Database error:', dbError);
      return NextResponse.json(
        { error: 'Failed to persist Razorpay integration credentials.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Razorpay connected and verified successfully.',
      integrationId: data?.id,
    });
  } catch (err: any) {
    console.error('[Razorpay Connect] Handler error:', err);
    return NextResponse.json(
      { error: err.message || 'Internal server error while connecting Razorpay.' },
      { status: 500 }
    );
  }
}

