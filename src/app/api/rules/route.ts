import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { recordActivityLog } from '@/lib/services/notification-service';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const ruleType = searchParams.get('ruleType');

    let query = supabase
      .from('automation_rules')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (ruleType) {
      query = query.eq('rule_type', ruleType);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ rules: data || [] });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch rules' },
      { status: 500 }
    );
  }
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

    const body = await request.json();
    const {
      name,
      description = '',
      ruleType = 'rule_engine',
      triggerEvent,
      conditionConfig = {},
      actionConfig = {},
      isEnabled = true,
    } = body as {
      name?: string;
      description?: string;
      ruleType?: 'ops_autopilot' | 'rule_engine';
      triggerEvent?: string;
      conditionConfig?: Record<string, unknown>;
      actionConfig?: Record<string, unknown>;
      isEnabled?: boolean;
    };

    if (!name?.trim() || !triggerEvent?.trim()) {
      return NextResponse.json(
        { error: 'Rule name and trigger event are required.' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('automation_rules')
      .insert({
        user_id: user.id,
        name: name.trim(),
        description: description.trim() || null,
        rule_type: ruleType,
        trigger_event: triggerEvent.trim(),
        condition_config: conditionConfig,
        action_config: actionConfig,
        is_enabled: isEnabled,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await recordActivityLog(supabase, {
      userId: user.id,
      actor: user.email || 'merchant',
      action: `Created automation rule "${data.name}"`,
      entityType: 'automation_rule',
      entityId: data.id,
      status: 'success',
      details: { ruleType, triggerEvent },
    });

    return NextResponse.json({ rule: data }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create rule' },
      { status: 500 }
    );
  }
}
