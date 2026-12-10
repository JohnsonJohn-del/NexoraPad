import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ShiprocketClient } from '@/lib/integrations/shiprocket/client';
import { decryptSecretString } from '@/lib/security/encryption';
import { createNotification, recordActivityLog } from '@/lib/services/notification-service';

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

    const body = await request.json();
    const { action, shipmentId, awb, courierId } = body as {
      action?: 'generate_awb' | 'request_pickup' | 'track_awb';
      shipmentId?: string;
      awb?: string;
      courierId?: number;
    };

    if (!action) {
      return NextResponse.json({ error: 'action is required' }, { status: 400 });
    }

    const { data: srIntegration } = await supabase
      .from('store_integrations')
      .select('api_key, api_secret, access_token')
      .eq('user_id', user.id)
      .eq('platform', 'shiprocket')
      .eq('is_active', true)
      .maybeSingle();

    if (!srIntegration?.api_key || !srIntegration?.api_secret) {
      return NextResponse.json(
        { error: 'Shiprocket is not connected for this workspace.' },
        { status: 404 }
      );
    }

    const srClient = new ShiprocketClient({
      email: srIntegration.api_key,
      password: decryptSecretString(srIntegration.api_secret),
      token: decryptSecretString(srIntegration.access_token) || undefined,
    });

    if (action === 'track_awb') {
      const targetAwb = awb?.trim();
      if (!targetAwb) {
        return NextResponse.json({ error: 'AWB is required for tracking' }, { status: 400 });
      }
      const tracking = await srClient.trackByAwb(targetAwb);
      return NextResponse.json({ success: true, tracking });
    }

    if (!shipmentId) {
      return NextResponse.json({ error: 'shipmentId is required' }, { status: 400 });
    }

    const { data: shipment } = await supabase
      .from('shipments')
      .select('*')
      .eq('id', shipmentId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (!shipment) {
      return NextResponse.json({ error: 'Shipment not found' }, { status: 404 });
    }

    if (!shipment.shiprocket_shipment_id) {
      return NextResponse.json(
        { error: 'Shipment does not have a linked Shiprocket shipment ID yet.' },
        { status: 400 }
      );
    }

    if (action === 'generate_awb') {
      const res = await srClient.generateAWB(Number(shipment.shiprocket_shipment_id), courierId);
      const assignedAwb = res?.response?.data?.awb_code || shipment.tracking_awb;
      const assignedCourier = res?.response?.data?.courier_name || shipment.courier;

      await supabase
        .from('shipments')
        .update({
          tracking_awb: assignedAwb,
          courier: assignedCourier,
          tracking_url: assignedAwb ? `https://shiprocket.co/tracking/${assignedAwb}` : shipment.tracking_url,
          updated_at: new Date().toISOString(),
        })
        .eq('id', shipment.id)
        .eq('user_id', user.id);

      await recordActivityLog(supabase, {
        userId: user.id,
        actor: user.email || 'merchant',
        action: `Generated AWB ${assignedAwb} via Shiprocket`,
        entityType: 'shipment',
        entityId: shipment.id,
      });

      return NextResponse.json({ success: true, awb: assignedAwb, courier: assignedCourier, raw: res });
    }

    if (action === 'request_pickup') {
      const res = await srClient.requestPickup(Number(shipment.shiprocket_shipment_id));
      await supabase
        .from('shipments')
        .update({
          pickup_scheduled_date: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', shipment.id)
        .eq('user_id', user.id);

      await recordActivityLog(supabase, {
        userId: user.id,
        actor: user.email || 'merchant',
        action: `Scheduled Shiprocket pickup for shipment ${shipment.tracking_awb}`,
        entityType: 'shipment',
        entityId: shipment.id,
      });

      await createNotification(supabase, {
        userId: user.id,
        category: 'logistics',
        severity: 'success',
        title: `Pickup Scheduled (${shipment.tracking_awb})`,
        message: `Courier pickup requested on Shiprocket for ${shipment.courier}.`,
        dedupeKey: `pickup_${shipment.id}`,
      });

      return NextResponse.json({ success: true, raw: res });
    }

    return NextResponse.json({ error: 'Unsupported fulfillment action' }, { status: 400 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Shiprocket fulfillment action failed' },
      { status: 500 }
    );
  }
}
