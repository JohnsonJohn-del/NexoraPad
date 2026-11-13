import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { ShiprocketWebhookPayload } from '@/lib/integrations/shiprocket/types';

export async function POST(request: Request) {
  try {
    const payload: ShiprocketWebhookPayload = await request.json();

    if (!payload.awb && !payload.shipment_id) {
      return NextResponse.json({ error: 'Missing AWB or shipment ID' }, { status: 400 });
    }

    const supabase = createAdminClient();
    const awb = payload.awb;
    const rawStatus = (payload.current_status || '').toUpperCase();

    // Map Shiprocket status to NexoraPad status
    let mappedStatus = 'SHIPPED';
    if (rawStatus.includes('DELIVERED') && !rawStatus.includes('RTO')) {
      mappedStatus = 'DELIVERED';
    } else if (rawStatus.includes('RTO DELIVERED')) {
      mappedStatus = 'RTO_DELIVERED';
    } else if (rawStatus.includes('RTO')) {
      mappedStatus = 'RTO_INITIATED';
    } else if (rawStatus.includes('NDR') || rawStatus.includes('UNDELIVERED')) {
      mappedStatus = 'NDR_FLAGGED';
    } else if (rawStatus.includes('TRANSIT') || rawStatus.includes('OUT FOR DELIVERY')) {
      mappedStatus = 'IN_TRANSIT';
    }

    // Find matching shipment by AWB or shipment_id
    let query = supabase.from('shipments').select('id, user_id, order_id, status');
    if (awb) {
      query = query.eq('tracking_awb', awb);
    } else {
      query = query.eq('shiprocket_shipment_id', payload.shipment_id.toString());
    }

    const { data: shipments } = await query;

    if (shipments && shipments.length > 0) {
      for (const shipment of shipments) {
        await supabase
          .from('shipments')
          .update({
            status: mappedStatus,
            courier: payload.courier_name || undefined,
            delivered_date: payload.delivered_date ? new Date(payload.delivered_date).toISOString() : undefined,
            rto_reason: mappedStatus.startsWith('RTO') ? rawStatus : undefined,
            raw_tracking_data: payload,
            updated_at: new Date().toISOString(),
          })
          .eq('id', shipment.id);

        // Update corresponding order status
        if (mappedStatus === 'DELIVERED') {
          await supabase
            .from('orders')
            .update({ status: 'DELIVERED', updated_at: new Date().toISOString() })
            .eq('id', shipment.order_id);
        } else if (mappedStatus === 'RTO_DELIVERED') {
          await supabase
            .from('orders')
            .update({ status: 'RTO', updated_at: new Date().toISOString() })
            .eq('id', shipment.order_id);
        }
      }
    }

    return NextResponse.json({ success: true, processed: shipments?.length || 0 });
  } catch (err: any) {
    console.error('[Shiprocket Webhook] Error:', err);
    return NextResponse.json({ error: err.message || 'Webhook processing failed' }, { status: 500 });
  }
}
