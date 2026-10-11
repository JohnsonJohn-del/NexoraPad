import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CONFIG } from './config';

/**
 * Creates an administrative / service-role Supabase client.
 * Bypasses RLS strictly for authorized server-side operations:
 * - Shopify Webhook event handling
 * - Automated background synchronization
 * - Public embedded bridge status verification
 *
 * When SUPABASE_SERVICE_ROLE_KEY is unavailable, gracefully falls back to the public anon key.
 */
export function createAdminClient() {
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    SUPABASE_CONFIG.anonKey;

  const url = SUPABASE_CONFIG.url || process.env.NEXT_PUBLIC_SUPABASE_URL || '';

  return createSupabaseClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
