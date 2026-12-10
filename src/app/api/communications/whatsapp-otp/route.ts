import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@/lib/supabase/server';
import { recordActivityLog } from '@/lib/services/notification-service';

function hashOtp(otp: string): string {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { phone, orderId } = (await request.json()) as { phone?: string; orderId?: string };
    const cleanPhone = (phone || '').replace(/[^\d+]/g, '');
    if (cleanPhone.length < 10) {
      return NextResponse.json({ error: 'Valid phone number is required' }, { status: 400 });
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;

    if (!phoneNumberId || !accessToken) {
      await supabase.from('whatsapp_otps').insert({
        user_id: user.id,
        order_id: orderId || null,
        phone: cleanPhone,
        otp_hash: hashOtp(otp),
        delivery_status: 'unconfigured',
        expires_at: expiresAt,
      });

      return NextResponse.json(
        {
          error: 'WhatsApp Business Cloud API credentials are not configured.',
          missingEnv: ['WHATSAPP_PHONE_NUMBER_ID', 'WHATSAPP_ACCESS_TOKEN'],
          deliveryStatus: 'unconfigured',
        },
        { status: 503 }
      );
    }

    const waRes = await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: cleanPhone.replace(/^\+/, ''),
        type: 'text',
        text: {
          body: `Your NexoraPad COD order confirmation OTP is ${otp}. Valid for 10 minutes.`,
        },
      }),
    });

    const waJson = await waRes.json().catch(() => ({}));
    const deliveryStatus = waRes.ok ? 'sent' : 'failed';
    const providerMessageId = waJson?.messages?.[0]?.id || null;

    await supabase.from('whatsapp_otps').insert({
      user_id: user.id,
      order_id: orderId || null,
      phone: cleanPhone,
      otp_hash: hashOtp(otp),
      delivery_status: deliveryStatus,
      provider_message_id: providerMessageId,
      expires_at: expiresAt,
    });

    await recordActivityLog(supabase, {
      userId: user.id,
      actor: user.email || 'merchant',
      action: `WhatsApp OTP ${deliveryStatus} to ${cleanPhone}`,
      entityType: 'whatsapp_otp',
      status: waRes.ok ? 'success' : 'error',
    });

    if (!waRes.ok) {
      return NextResponse.json(
        { error: waJson?.error?.message || 'WhatsApp API delivery failed', deliveryStatus: 'failed' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      deliveryStatus,
      providerMessageId,
      expiresAt,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'WhatsApp OTP failed' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { phone, otp } = (await request.json()) as { phone?: string; otp?: string };
    const cleanPhone = (phone || '').replace(/[^\d+]/g, '');
    if (!cleanPhone || !otp) {
      return NextResponse.json({ error: 'phone and otp are required' }, { status: 400 });
    }

    const { data: record } = await supabase
      .from('whatsapp_otps')
      .select('*')
      .eq('user_id', user.id)
      .eq('phone', cleanPhone)
      .eq('verified', false)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!record) {
      return NextResponse.json({ error: 'No pending OTP found for this phone' }, { status: 404 });
    }

    if (new Date(record.expires_at).getTime() < Date.now()) {
      return NextResponse.json({ error: 'OTP has expired' }, { status: 400 });
    }

    if (record.attempts >= record.max_attempts) {
      return NextResponse.json({ error: 'Maximum verification attempts exceeded' }, { status: 429 });
    }

    if (record.otp_hash !== hashOtp(otp.trim())) {
      await supabase
        .from('whatsapp_otps')
        .update({ attempts: record.attempts + 1 })
        .eq('id', record.id);
      return NextResponse.json({ error: 'Invalid OTP' }, { status: 400 });
    }

    await supabase
      .from('whatsapp_otps')
      .update({ verified: true, verified_at: new Date().toISOString() })
      .eq('id', record.id);

    return NextResponse.json({ success: true, verified: true });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'OTP verification failed' },
      { status: 500 }
    );
  }
}
