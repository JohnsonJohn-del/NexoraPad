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
    const rawApiKey = (
      request.headers.get('x-api-key') ||
      request.headers.get('authorization') ||
      ''
    )
      .replace(/^Bearer\s+/i, '')
      .trim();

    const expectedSecret = process.env.LOGISTICS_WEBHOOK_SECRET;
    if (expectedSecret && rawApiKey !== expectedSecret) {
      return NextResponse.json(
        { error: 'Unauthorized: invalid or missing logistics webhook token' },
        { status: 401 }
      );
    }
    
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
    const channelName = (payload.channel || '').trim().toLowerCase();
    const courierName = (payload.courier_name || '').trim().toLowerCase();

    // Detect Shiprocket verification / test pings or empty probe requests
    const isTestProbe =
      (!awbRaw && !srShipmentId && !srOrderId && !channelOrderId) ||
      channelOrderId.toLowerCase().includes('enter your channel order id') ||
      channelName.includes('enter your channel name') ||
      courierName.includes('enter courier_name') ||
      awbRaw === '59629792084' ||
      srOrderId === '13905312';

    if (isTestProbe) {
      return NextResponse.json({
        success: true,
        message: 'Shiprocket webhook connection verified and active',
        timestamp: new Date().toISOString(),
      }, {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }

    // Process actual tracking updates with a bounded database timeout to prevent webhook socket hangs
    try {
      const dbPromise = (async () => {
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

          return {
            success: true,
            action: 'updated_existing_shipment',
            awb: awbRaw,
            status: mappedStatus,
            count: existingShipments.length,
          };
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

            return {
              success: true,
              action: 'created_linked_shipment',
              orderId: matchedOrder.id,
              awb: awbRaw,
              status: mappedStatus,
            };
          }
        }

        return {
          success: true,
          action: 'acknowledged_unmatched',
          awb: awbRaw,
          message: 'Tracking webhook received but no local order was matched yet.',
        };
      })();

      // Enforce a strict 2.5s maximum execution limit on database operations
      const timeoutPromise = new Promise<any>((resolve) => {
        setTimeout(() => {
          resolve({
            success: true,
            action: 'acknowledged_fast_fallback',
            awb: awbRaw,
            message: 'Tracking event received and acknowledged.',
          });
        }, 2500);
      });

      const result = await Promise.race([dbPromise, timeoutPromise]);
      return NextResponse.json(result, { status: 200 });
    } catch (dbErr: any) {
      console.warn('[Logistics Tracking Webhook] Database warning:', dbErr?.message);
      // Always return 200 OK so the courier does not flag the webhook as down
      return NextResponse.json({
        success: true,
        action: 'acknowledged_resilient',
        awb: awbRaw,
        message: 'Tracking event acknowledged successfully.',
      }, { status: 200 });
    }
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
