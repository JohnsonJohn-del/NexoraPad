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
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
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

  // Verify authenticated user from token
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Helper to create redirect response while preserving all refreshed auth cookies
  const createRedirect = (destination: string) => {
    const redirectUrl = new URL(destination, request.url);
    const redirectResponse = NextResponse.redirect(redirectUrl);
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value);
    });
    return redirectResponse;
  };

  // Skip middleware authorization on webhook endpoints, API routes, and OAuth callbacks
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/auth/callback')
  ) {
    return supabaseResponse;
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

    // Allow unauthenticated access to public routes (/login, /signup, /forgot-password, /reset-password, /)
    return supabaseResponse;
  }

  // --------------------------------------------------------------------------
  // STAGE 2: AUTHENTICATED USERS — VALIDATE APPLICATION STATE
  // --------------------------------------------------------------------------

  // 1. Resolve onboarding status: check metadata first, fallback to profiles query
  let isOnboarded = user.user_metadata?.onboarding_status === 'completed';
  if (!isOnboarded) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('onboarding_status')
      .eq('id', user.id)
      .maybeSingle();

    if (profile?.onboarding_status === 'completed') {
      isOnboarded = true;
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
