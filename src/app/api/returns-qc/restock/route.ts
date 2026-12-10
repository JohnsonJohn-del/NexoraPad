import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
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

    const { orderId } = (await request.json()) as { orderId?: string };
    if (!orderId) {
      return NextResponse.json({ error: 'orderId is required' }, { status: 400 });
    }

    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .select('id, order_number, status, order_items(product_id, quantity)')
      .eq('id', orderId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (orderErr || !order) {
      return NextResponse.json({ error: 'RTO order not found' }, { status: 404 });
    }

    const items = (order.order_items || []) as Array<{ product_id: string; quantity: number }>;
    let restockedUnits = 0;

    for (const item of items) {
      const { data: prod } = await supabase
        .from('products')
        .select('id, current_stock')
        .eq('id', item.product_id)
        .eq('user_id', user.id)
        .maybeSingle();

      if (prod) {
        const prevQty = Number(prod.current_stock || 0);
        const newQty = prevQty + Number(item.quantity || 0);
        await supabase
          .from('products')
          .update({ current_stock: newQty, updated_at: new Date().toISOString() })
          .eq('id', prod.id)
          .eq('user_id', user.id);

        await supabase.from('inventory_logs').insert({
          product_id: prod.id,
          user_id: user.id,
          change_qty: Number(item.quantity || 0),
          previous_qty: prevQty,
          new_qty: newQty,
          reason: `QC Passed & Restocked (${order.order_number})`,
        });
        restockedUnits += Number(item.quantity || 0);
      }
    }

    await supabase
      .from('orders')
      .update({ status: 'CANCELLED', updated_at: new Date().toISOString() })
      .eq('id', order.id)
      .eq('user_id', user.id);

    await recordActivityLog(supabase, {
      userId: user.id,
      actor: user.email || 'merchant',
      action: `Passed QC & restocked ${restockedUnits} unit(s) from ${order.order_number}`,
      entityType: 'returns_qc',
      entityId: order.id,
      status: 'success',
    });

    await createNotification(supabase, {
      userId: user.id,
      category: 'inventory',
      severity: 'success',
      title: `RTO QC Restocked (${order.order_number})`,
      message: `${restockedUnits} unit(s) returned to sellable warehouse stock after passing QC.`,
      dedupeKey: `qc_restock_${order.id}`,
    });

    return NextResponse.json({
      success: true,
      orderId: order.id,
      restockedUnits,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'QC restock failed' },
      { status: 500 }
    );
  }
}
