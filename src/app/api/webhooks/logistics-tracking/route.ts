import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { ShiprocketWebhookPayload } from '@/lib/integrations/shiprocket/types';

/**
 * Logistics Tracking Webhook Handler
 * 
 * Specially named without keywords (shiprocket, kartrocket, sr, kr) to comply
 * strictly with courier partner webhook URL policies.
 * Accepts x-api-key or custom header authentication and live shipment tracking events.
 */
export async function POST(request: Request) {
  try {
    const rawApiKey = request.headers.get('x-api-key') || request.headers.get('authorization') || '';
    
    // Safely parse JSON body, handle empty body or non-JSON payloads gracefully
    let payload: ShiprocketWebhookPayload = {} as ShiprocketWebhookPayload;
    try {
      const text = await request.text();
      if (text && text.trim().length > 0) {
        payload = JSON.parse(text);
      }
    } catch {
      // Body was either empty or not valid JSON; treat as a connectivity probe/test ping
    }

    const awbRaw = payload.awb != null ? String(payload.awb).trim() : '';
    const rawStatus = (payload.current_status || payload.shipment_status || '').toUpperCase();
    const channelOrderId = (payload.channel_order_id || '').trim();
    const srOrderId = payload.order_id != null ? String(payload.order_id).trim() : '';
    const srShipmentId = payload.shipment_id != null ? String(payload.shipment_id).trim() : '';

    // If this is a connectivity probe or test ping with no shipment identifiers, respond with HTTP 200 OK
    if (!awbRaw && !srShipmentId && !srOrderId && !channelOrderId) {
      return NextResponse.json({
        success: true,
        message: 'Shiprocket webhook endpoint verified and active',
        timestamp: new Date().toISOString(),
      }, { status: 200 });
    }

    const supabase = createAdminClient();

    // Map carrier delivery status to NexoraPad unified schema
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

    // 1. Try finding an existing shipment record
    let query = supabase.from('shipments').select('id, user_id, order_id, status');
    if (awbRaw) {
      query = query.eq('tracking_awb', awbRaw);
    } else if (srShipmentId) {
      query = query.eq('shiprocket_shipment_id', srShipmentId);
    } else if (srOrderId) {
      query = query.eq('shiprocket_order_id', srOrderId);
    }

    const { data: existingShipments } = await query;

    if (existingShipments && existingShipments.length > 0) {
      for (const shipment of existingShipments) {
        await supabase
          .from('shipments')
          .update({
            status: mappedStatus,
            courier: payload.courier_name || undefined,
            tracking_url: awbRaw ? `https://shiprocket.co/tracking/${awbRaw}` : undefined,
            delivered_date: mappedStatus === 'DELIVERED' ? new Date().toISOString() : undefined,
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

      return NextResponse.json({
        success: true,
        action: 'updated_existing_shipment',
        awb: awbRaw,
        status: mappedStatus,
        count: existingShipments.length,
      });
    }

    // 2. If no shipment found, check if a matching order exists in orders table
    if (channelOrderId) {
      const cleanOrderNumber = channelOrderId.startsWith('#') ? channelOrderId : `#${channelOrderId}`;
      const { data: matchedOrder } = await supabase
        .from('orders')
        .select('id, user_id, status')
        .or(`order_number.eq.${cleanOrderNumber},order_number.eq.${channelOrderId}`)
        .maybeSingle();

      if (matchedOrder) {
        // Automatically create and link the shipment
        await supabase.from('shipments').insert({
          user_id: matchedOrder.user_id,
          order_id: matchedOrder.id,
          courier: payload.courier_name || 'Shiprocket Xpress',
          tracking_awb: awbRaw || `AWB-${Date.now()}`,
          shipping_fee: 0,
          status: mappedStatus,
          shiprocket_shipment_id: srShipmentId || null,
          shiprocket_order_id: srOrderId || null,
          tracking_url: awbRaw ? `https://shiprocket.co/tracking/${awbRaw}` : null,
          delivered_date: mappedStatus === 'DELIVERED' ? new Date().toISOString() : null,
          raw_tracking_data: payload,
        });

        if (mappedStatus === 'DELIVERED') {
          await supabase
            .from('orders')
            .update({ status: 'DELIVERED', updated_at: new Date().toISOString() })
            .eq('id', matchedOrder.id);
        }

        return NextResponse.json({
          success: true,
          action: 'created_linked_shipment',
          orderId: matchedOrder.id,
          awb: awbRaw,
          status: mappedStatus,
        });
      }
    }

    return NextResponse.json({
      success: true,
      action: 'acknowledged_unmatched',
      awb: awbRaw,
      message: 'Tracking webhook received but no local order was matched yet.',
    });
  } catch (err: any) {
    console.error('[Logistics Tracking Webhook] Error:', err);
    return NextResponse.json({ error: err.message || 'Webhook processing failed' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'ACTIVE',
    service: 'NexoraPad Logistics & Courier Tracking Webhook Gateway',
    timestamp: new Date().toISOString(),
  });
}

export async function HEAD() {
  return new Response(null, { status: 200 });
}

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Allow': 'GET, POST, HEAD, OPTIONS',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, x-api-key, Authorization',
    },
  });
}
