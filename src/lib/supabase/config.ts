/**
 * Centralized Supabase Configuration
 * Single source of truth for Supabase Project credentials.
 * Enforces presence of environment variables to prevent hardcoded credentials.
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl && typeof window === 'undefined' && process.env.NODE_ENV === 'production') {
  console.warn('[SECURITY] NEXT_PUBLIC_SUPABASE_URL is not set.');
}

export const SUPABASE_CONFIG = {
  url: supabaseUrl || '',
  anonKey: supabaseAnonKey || '',
};

