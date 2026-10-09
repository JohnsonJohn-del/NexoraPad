import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { SUPABASE_CONFIG } from '@/lib/supabase/config';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

export async function GET(request: Request) {
  // Rate limit check: 20 auth callbacks per IP per minute
  const clientIp = getClientIp(request);
  const rl = checkRateLimit(`auth_callback:${clientIp}`, { limit: 20, windowMs: 60 * 1000 });
  if (!rl.success) {
    const origin = new URL(request.url).origin;
    return NextResponse.redirect(`${origin}/login?error=rate_limited_try_again_later`);
  }

  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const origin = requestUrl.origin;
  const errorParam = requestUrl.searchParams.get('error_description') || requestUrl.searchParams.get('error');

  // Handle explicit OAuth errors from Google
  if (errorParam) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(errorParam)}`);
  }

  if (code) {
    const cookieStore = await cookies();
    let redirectUrl = `${origin}/onboarding`;
    let response = NextResponse.redirect(redirectUrl);

    const supabase = createServerClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
            response.cookies.set(name, value, options);
          });
        },
      },
    });

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data?.user) {
      // Query specific user profile by user ID
      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarding_status, current_step')
        .eq('id', data.user.id)
        .maybeSingle();

      // Ensure profile row exists (defensive fallback if trigger delayed)
      if (!profile) {
        await supabase.from('profiles').upsert(
          {
            id: data.user.id,
            email: data.user.email || '',
            full_name: data.user.user_metadata?.full_name || data.user.user_metadata?.name || '',
            onboarding_status: 'in_progress',
            current_step: 1,
          },
          { onConflict: 'id' }
        );
      }

      // Check onboarding state and subscription state
      if (profile && profile.onboarding_status === 'completed') {
        if (data.user.user_metadata?.onboarding_status !== 'completed') {
          await supabase.auth.updateUser({
            data: { onboarding_status: 'completed' },
          });
        }

        if (data.user.user_metadata?.subscription_status === 'active') {
          redirectUrl = `${origin}/dashboard`;
        } else {
          redirectUrl = `${origin}/subscription`;
        }
      } else {
        redirectUrl = `${origin}/onboarding`;
      }

      response = NextResponse.redirect(redirectUrl);
      // Ensure all cookies from cookieStore are attached to the outgoing redirect response
      cookieStore.getAll().forEach((cookie) => {
        response.cookies.set(cookie.name, cookie.value);
      });

      return response;
    }
  }

  // Return the user to login with failure indicator
  return NextResponse.redirect(`${origin}/login?error=oauth_exchange_failed`);
}
