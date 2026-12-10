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

    if (typeof body.is_enabled === 'boolean') {
      updates.is_enabled = body.is_enabled;
    }
    if (typeof body.name === 'string' && body.name.trim()) {
      updates.name = body.name.trim();
    }
    if (typeof body.description === 'string') {
      updates.description = body.description.trim();
    }

    const { data, error } = await supabase
      .from('automation_rules')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || 'Automation rule not found' },
        { status: error ? 500 : 404 }
      );
    }

    if (typeof body.is_enabled === 'boolean') {
      await recordActivityLog(supabase, {
        userId: user.id,
        actor: user.email || 'merchant',
        action: `${body.is_enabled ? 'Resumed' : 'Paused'} rule "${data.name}"`,
        entityType: 'automation_rule',
        entityId: data.id,
        status: body.is_enabled ? 'success' : 'warning',
        details: { is_enabled: body.is_enabled },
      });
    }

    return NextResponse.json({ rule: data });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update rule' },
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
      .from('automation_rules')
      .select('id, name')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ error: 'Rule not found' }, { status: 404 });
    }

    const { error } = await supabase
      .from('automation_rules')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await recordActivityLog(supabase, {
      userId: user.id,
      actor: user.email || 'merchant',
      action: `Deleted rule "${existing.name}"`,
      entityType: 'automation_rule',
      entityId: id,
      status: 'warning',
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete rule' },
      { status: 500 }
    );
  }
}
