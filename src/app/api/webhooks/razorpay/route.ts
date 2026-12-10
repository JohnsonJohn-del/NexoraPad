import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { RazorpayClient } from '@/lib/integrations/razorpay/client';
import { RazorpayWebhookPayload } from '@/lib/integrations/razorpay/types';
import { decryptSecretString } from '@/lib/security/encryption';

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature') || '';

    if (!rawBody) {
      return NextResponse.json({ error: 'Empty payload' }, { status: 400 });
    }

    if (!signature) {
      return NextResponse.json({ error: 'Missing x-razorpay-signature header' }, { status: 401 });
    }

    const payload: RazorpayWebhookPayload = JSON.parse(rawBody);
    const supabase = createAdminClient();

    // Find integration matching Razorpay platform
    const { data: integrations } = await supabase
      .from('store_integrations')
      .select('id, user_id, webhook_secret, api_secret')
      .eq('platform', 'razorpay')
      .eq('is_active', true);

    if (!integrations || integrations.length === 0) {
      return NextResponse.json({ message: 'No active Razorpay integration found' }, { status: 200 });
    }

    // Verify signature against webhook_secret or api_secret
    let matchedIntegration = null;
    for (const integ of integrations) {
      const secret = decryptSecretString(integ.webhook_secret) || decryptSecretString(integ.api_secret);
      if (secret && RazorpayClient.verifyWebhookSignature(rawBody, signature, secret)) {
        matchedIntegration = integ;
        break;
      }
    }

    if (!matchedIntegration) {
      console.warn('[Razorpay Webhook] Invalid signature match');
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
    }

    const targetUser = matchedIntegration.user_id;

    // Process event
    if (payload.event === 'payment.captured' || payload.event === 'order.paid') {
      const p = payload.payload.payment?.entity;
      if (p) {
        const amountInr = p.amount / 100;
        const feeInr = (p.fee || 0) / 100;
        const taxInr = (p.tax || 0) / 100;

        // Find matching order safely without passing empty string to UUID column
        let order: { id: string; status: string } | null = null;
        if (p.notes?.order_id) {
          const { data } = await supabase
            .from('orders')
            .select('id, status')
            .eq('user_id', targetUser)
            .eq('id', p.notes.order_id)
            .maybeSingle();
          order = data;
        }
        if (!order && p.notes?.order_number) {
          const { data } = await supabase
            .from('orders')
            .select('id, status')
            .eq('user_id', targetUser)
            .eq('order_number', p.notes.order_number)
            .maybeSingle();
          order = data;
        }

        // Upsert payment
        await supabase.from('payments').upsert(
          {
            user_id: targetUser,
            order_id: order?.id || null,
            gateway: 'razorpay',
            payment_id: p.id,
            razorpay_order_id: p.order_id,
            amount: amountInr,
            currency: p.currency,
            status: 'captured',
            method: p.method,
            bank: p.bank,
            wallet: p.wallet,
            vpa: p.vpa,
            fee: feeInr,
            tax: taxInr,
            raw_payload: p,
            settled_at: new Date(p.created_at * 1000).toISOString(),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,payment_id' }
        );

        if (order) {
          await supabase
            .from('orders')
            .update({
              payment_method: 'PREPAID',
              status: order.status === 'PENDING' ? 'CONFIRMED' : order.status,
              updated_at: new Date().toISOString(),
            })
            .eq('id', order.id);
        }
      }
    } else if (payload.event === 'payment.failed') {
      const p = payload.payload.payment?.entity;
      if (p) {
        await supabase.from('payments').upsert(
          {
            user_id: targetUser,
            gateway: 'razorpay',
            payment_id: p.id,
            amount: p.amount / 100,
            currency: p.currency,
            status: 'failed',
            error_code: p.error_code,
            error_description: p.error_description,
            raw_payload: p,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,payment_id' }
        );
      }
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error('[Razorpay Webhook] Error:', err);
    return NextResponse.json({ error: err.message || 'Webhook processing failed' }, { status: 500 });
  }
}

