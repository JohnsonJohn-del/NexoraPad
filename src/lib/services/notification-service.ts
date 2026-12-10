import { SupabaseClient } from '@supabase/supabase-js';

export type NotificationCategory =
  | 'inventory'
  | 'orders'
  | 'payments'
  | 'logistics'
  | 'integrations'
  | 'system';

export type NotificationSeverity = 'success' | 'warning' | 'error' | 'info';

export interface NotificationRecord {
  id: string;
  user_id: string;
  category: NotificationCategory;
  severity: NotificationSeverity;
  title: string;
  message: string;
  dedupe_key: string | null;
  is_read: boolean;
  is_test: boolean;
  metadata: Record<string, unknown>;
  created_at: string;
  read_at: string | null;
}

export interface CreateNotificationInput {
  userId: string;
  category: NotificationCategory;
  severity: NotificationSeverity;
  title: string;
  message: string;
  dedupeKey?: string;
  isTest?: boolean;
  metadata?: Record<string, unknown>;
}

/**
 * Inserts a persistent notification into `public.notifications` with optional deduplication.
 */
export async function createNotification(
  supabase: SupabaseClient,
  input: CreateNotificationInput
): Promise<{ success: boolean; notification?: NotificationRecord; deduplicated?: boolean; error?: string }> {
  try {
    if (input.dedupeKey) {
      const { data: existing } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', input.userId)
        .eq('dedupe_key', input.dedupeKey)
        .maybeSingle();

      if (existing) {
        return { success: true, notification: existing as NotificationRecord, deduplicated: true };
      }
    }

    const { data, error } = await supabase
      .from('notifications')
      .insert({
        user_id: input.userId,
        category: input.category,
        severity: input.severity,
        title: input.title,
        message: input.message,
        dedupe_key: input.dedupeKey || null,
        is_read: false,
        is_test: Boolean(input.isTest),
        metadata: input.metadata || {},
      })
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, notification: data as NotificationRecord };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to create notification',
    };
  }
}

/**
 * Records an operational or user action into `public.activity_logs`.
 */
export async function recordActivityLog(
  supabase: SupabaseClient,
  params: {
    userId: string;
    actor: string;
    action: string;
    entityType: string;
    entityId?: string;
    status?: 'success' | 'warning' | 'error';
    details?: Record<string, unknown>;
  }
): Promise<void> {
  try {
    await supabase.from('activity_logs').insert({
      user_id: params.userId,
      actor: params.actor,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId || null,
      status: params.status || 'success',
      details: params.details || {},
    });
  } catch {
    // Non-blocking audit log write
  }
}
