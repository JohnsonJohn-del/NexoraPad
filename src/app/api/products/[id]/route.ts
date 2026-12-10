import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { recordActivityLog } from '@/lib/services/notification-service';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (typeof body.title === 'string' && body.title.trim()) updates.title = body.title.trim();
    if (typeof body.category === 'string' && body.category.trim()) updates.category = body.category.trim();
    if (body.cost_price !== undefined) updates.cost_price = Math.max(0, Number(body.cost_price));
    if (body.selling_price !== undefined) updates.selling_price = Math.max(0, Number(body.selling_price));
    if (body.reorder_point !== undefined) updates.reorder_point = Math.max(0, parseInt(String(body.reorder_point), 10));

    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || 'Product not found' },
        { status: error ? 500 : 404 }
      );
    }

    await recordActivityLog(supabase, {
      userId: user.id,
      actor: user.email || 'merchant',
      action: `Updated product "${data.title}" (${data.sku})`,
      entityType: 'product',
      entityId: data.id,
    });

    return NextResponse.json({ product: data });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update product' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const { data: existing } = await supabase
      .from('products')
      .select('id, title, sku')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await recordActivityLog(supabase, {
      userId: user.id,
      actor: user.email || 'merchant',
      action: `Deleted product "${existing.title}" (${existing.sku})`,
      entityType: 'product',
      entityId: id,
      status: 'warning',
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete product' },
      { status: 500 }
    );
  }
}
