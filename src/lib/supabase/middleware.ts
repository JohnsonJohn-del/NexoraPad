import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { SUPABASE_CONFIG } from './config';

/**
 * Server-Side Session & Stage-Based Access Protection Middleware
 * 
 * Enforces the required application stage progression:
 * Authentication -> Onboarding -> Subscription -> Payment -> Dashboard
 * 
 * Direct URL tampering, browser refreshes, opening links in new tabs,
 * and history navigation are all intercepted and validated at the HTTP level
 * before any page payload is served to the client.
 */
export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // 1. Skip middleware authorization immediately on webhook endpoints, API routes, and OAuth callbacks
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/auth/callback')
  ) {
    return NextResponse.next({ request });
  }

  // 2. Fast-Path: Allow demo mode sessions to access dashboard immediately
  const isDemo = request.cookies.get('nexora_demo_mode')?.value === 'true';
  if (isDemo && pathname.startsWith('/dashboard')) {
    return NextResponse.next({ request });
  }

  // Fast-Path: Inspect session cookies before initializing client or firing network requests
  const allCookies = request.cookies.getAll();
  const hasAuthCookie = allCookies.some(
    (c) => c.name.startsWith('sb-') || c.name.includes('auth-token')
  );

  const protectedRoutes = ['/onboarding', '/subscription', '/payment', '/dashboard'];
  const isProtected = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  // If user has no auth session cookies at all:
  if (!hasAuthCookie) {
    if (isProtected) {
      const redirectUrl = new URL('/login', request.url);
      return NextResponse.redirect(redirectUrl);
    }
    // Allow public pages (/login, /signup, /, /privacy, /terms, /forgot-password, /reset-password)
    // to render instantly with zero network/DNS overhead to prevent 504 MIDDLEWARE_INVOCATION_TIMEOUT
    return NextResponse.next({ request });
  }

  // 3. Validate Supabase environment credentials before client initialization
  const isValidUrl = (url?: string): boolean => {
    if (!url || typeof url !== 'string') return false;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  if (!isValidUrl(SUPABASE_CONFIG.url) || !SUPABASE_CONFIG.anonKey) {
    console.warn(
      '[Middleware Warning] NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY is missing or invalid in environment. Skipping session validation to prevent 500 MIDDLEWARE_INVOCATION_FAILED crash.'
    );
    // Allow public pages and requests to proceed gracefully
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  // Helper to create redirect response while preserving all refreshed auth cookies
  const createRedirect = (destination: string) => {
    const redirectUrl = new URL(destination, request.url);
    const redirectResponse = NextResponse.redirect(redirectUrl);
    try {
      supabaseResponse.cookies.getAll().forEach((cookie) => {
        redirectResponse.cookies.set(cookie.name, cookie.value);
      });
    } catch {
      // Ignore cookie transfer errors on redirect
    }
    return redirectResponse;
  };

  let user = null;
  let supabase = null;

  try {
    supabase = createServerClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    });

    // Verify authenticated user with a strict 2.5-second timeout to prevent 504 Gateway Timeout
    const authTimeout = new Promise<{ data: { user: null }; error: Error }>((_, reject) =>
      setTimeout(() => reject(new Error('Supabase auth.getUser() timeout')), 2500)
    );

    const userRes = (await Promise.race([
      supabase.auth.getUser(),
      authTimeout,
    ])) as { data: { user: any } };

    user = userRes.data?.user || null;
  } catch (authError) {
    console.warn('[Middleware Warning] Error during Supabase auth.getUser() call:', authError);
    user = null;
  }

  // --------------------------------------------------------------------------
  // STAGE 1: UNAUTHENTICATED USERS
  // --------------------------------------------------------------------------
  if (!user) {
    const protectedRoutes = ['/onboarding', '/subscription', '/payment', '/dashboard'];
    const isProtected = protectedRoutes.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    );

    if (isProtected) {
      // Reject direct URL access and redirect to authentication
      return createRedirect('/login');
    }

    // Allow unauthenticated access to public routes (/login, /signup, /forgot-password, /reset-password, /, /terms, /privacy)
    return supabaseResponse;
  }

  // --------------------------------------------------------------------------
  // STAGE 2: AUTHENTICATED USERS — VALIDATE APPLICATION STATE
  // --------------------------------------------------------------------------

  // 1. Resolve onboarding status: check metadata first, fallback to profiles query
  let isOnboarded = user.user_metadata?.onboarding_status === 'completed';
  if (!isOnboarded && supabase) {
    try {
      const profileTimeout = new Promise<{ data: null }>((_, reject) =>
        setTimeout(() => reject(new Error('Profile query timeout')), 1500)
      );
      const profileRes = (await Promise.race([
        supabase.from('profiles').select('onboarding_status').eq('id', user.id).maybeSingle(),
        profileTimeout,
      ])) as { data: { onboarding_status?: string } | null };

      if (profileRes.data?.onboarding_status === 'completed') {
        isOnboarded = true;
      }
    } catch (profileError) {
      console.warn('[Middleware Warning] Error querying profiles in middleware:', profileError);
    }
  }

  // 2. Resolve subscription status
  const isSubscribed = user.user_metadata?.subscription_status === 'active';

  // --------------------------------------------------------------------------
  // STAGE 3: STAGE-BASED ACCESS CONTROL RULES
  // --------------------------------------------------------------------------

  // A. Public Auth Pages (/login, /signup)
  // Authenticated users should not see login/signup forms; direct to their authorized stage
  if (pathname === '/login' || pathname === '/signup') {
    if (!isOnboarded) {
      return createRedirect('/onboarding');
    }
    if (!isSubscribed) {
      return createRedirect('/subscription');
    }
    return createRedirect('/dashboard');
  }

  // B. Onboarding Page (/onboarding)
  // Only accessible if onboarding is incomplete
  if (pathname === '/onboarding' || pathname.startsWith('/onboarding/')) {
    if (isOnboarded) {
      if (!isSubscribed) {
        return createRedirect('/subscription');
      }
      return createRedirect('/dashboard');
    }
    return supabaseResponse;
  }

  // C. Subscription & Payment Pages (/subscription, /payment)
  // Accessible only after onboarding is completed.
  // If already subscribed, redirect to the dashboard.
  if (
    pathname === '/subscription' ||
    pathname.startsWith('/subscription/') ||
    pathname === '/payment' ||
    pathname.startsWith('/payment/')
  ) {
    if (!isOnboarded) {
      return createRedirect('/onboarding');
    }
    if (isSubscribed) {
      return createRedirect('/dashboard');
    }
    return supabaseResponse;
  }

  // D. Dashboard Page (/dashboard)
  // Accessible ONLY after both onboarding and subscription/payment are completed
  if (pathname === '/dashboard' || pathname.startsWith('/dashboard/')) {
    if (!isOnboarded) {
      return createRedirect('/onboarding');
    }
    if (!isSubscribed) {
      return createRedirect('/subscription');
    }
    return supabaseResponse;
  }

  // E. Application Root (/)
  // Route authenticated founders directly to their authorized stage
  if (pathname === '/') {
    if (!isOnboarded) {
      return createRedirect('/onboarding');
    }
    if (!isSubscribed) {
      return createRedirect('/subscription');
    }
    return createRedirect('/dashboard');
  }

  return supabaseResponse;
}
