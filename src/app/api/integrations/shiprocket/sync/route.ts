import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { UnifiedCommerceBridge } from '@/lib/services/unified-commerce-bridge';

export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized user session.' }, { status: 401 });
    }

    const bridge = new UnifiedCommerceBridge(supabase, user.id);
    const summary = await bridge.reconcile();

    // Update last_synced_at on store_integrations
    await supabase
      .from('store_integrations')
      .update({ last_synced_at: new Date().toISOString() })
      .eq('user_id', user.id)
      .eq('platform', 'shiprocket');

    return NextResponse.json({
      success: true,
      message: 'Shiprocket logistics and tracking reconciled with commerce ledger.',
      summary,
    });
  } catch (err: any) {
    console.error('[Shiprocket Sync] Error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to synchronize Shiprocket logistics.' },
      { status: 500 }
    );
  }
}

