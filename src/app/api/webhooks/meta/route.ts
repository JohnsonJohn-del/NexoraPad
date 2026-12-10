import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Meta Webhook Verification Challenge (Facebook / Instagram Lead Ads & WhatsApp)
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  const expectedToken = process.env.META_WEBHOOK_VERIFY_TOKEN || process.env.WHATSAPP_VERIFY_TOKEN;
  if (mode === 'subscribe' && expectedToken && token === expectedToken && challenge) {
    return new Response(challenge, { status: 200 });
  }

  return NextResponse.json({ error: 'Forbidden: invalid Meta verify token' }, { status: 403 });
}

/**
 * Meta Webhook Ingestion (Facebook/Instagram Leadgen & Messaging Events)
 */
export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-hub-signature-256') || '';
    const appSecret = process.env.META_APP_SECRET;

    if (!appSecret) {
      return NextResponse.json(
        { error: 'META_APP_SECRET is not configured' },
        { status: 503 }
      );
    }

    const expectedSig = 'sha256=' + crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex');
    if (
      !signature ||
      signature.length !== expectedSig.length ||
      !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig))
    ) {
      return NextResponse.json({ error: 'Invalid Meta webhook signature' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const supabase = createAdminClient();

    await supabase.from('webhook_logs').insert({
      platform: 'meta',
      topic: String(payload?.object || 'unknown'),
      status_code: 200,
      payload_summary: { entries: Array.isArray(payload?.entry) ? payload.entry.length : 0 },
    });

    return NextResponse.json({ received: true });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Meta webhook error' },
      { status: 500 }
    );
  }
}
