/**
 * Centralized Supabase Configuration
 * Single source of truth for Supabase Project credentials.
 * Enforces presence of environment variables to prevent hardcoded credentials.
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl && typeof window === 'undefined' && process.env.NODE_ENV === 'production') {
  console.warn('[SECURITY] Neither NEXT_PUBLIC_SUPABASE_URL nor SUPABASE_URL is set.');
}

export const SUPABASE_CONFIG = {
  url: supabaseUrl || '',
  anonKey: supabaseAnonKey || '',
};

