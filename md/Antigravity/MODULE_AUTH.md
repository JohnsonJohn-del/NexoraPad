# Authentication & Identity Module — Technical Specification

**Document Type:** Module Technical Specification  
**Location:** `md/Antigravity/MODULE_AUTH.md`  
**Status:** Implemented & Verified in Production  
**Version:** 1.0  
**Target Systems:** Next.js 16 (App Router) • Supabase Auth • PostgreSQL 17.6  
**Theme Standard:** Commerce Rail (`#008060` / `#FFFFFF`)  
**Related ADRs:** ADR-001, ADR-002, ADR-006, ADR-008  

---

## 1. Executive Summary & Business Objective

The **Authentication & Identity Module** provides secure, tenant-scoped identity management for direct-to-consumer (D2C) brand founders and team members. It governs access to NexoraPad's data ingestion pipelines, financial analytics, and order streams.

### Core Objectives
1. **Zero-Trust Access Control:** Prevent unauthorized access to proprietary merchant data (sales, COGS, ad spend, and courier RTO metrics).
2. **Seamless Multi-Method Sign-In:** Support Email/Password, Google OAuth 2.0 with PKCE (Proof Key for Code Exchange), and Magic Link session restoration.
3. **Automated User Provisioning:** Immediately map authenticated identities to relational `public.profiles` records using PostgreSQL database triggers.
4. **Resilient Session Cookie Synchronization:** Preserve PKCE verifiers and auth tokens across Next.js Server Components, Server Actions, and Edge Middleware without session dropping or redirect loops.

---

## 2. System Architecture & Flow Diagrams

### 2.1 Password Authentication & Profile Sync Flow

```mermaid
sequenceDiagram
    autonumber
    actor Founder as Brand Founder
    participant UI as Next.js Client (Login/Signup)
    participant Edge as Edge Middleware
    participant SupaAuth as Supabase Auth (GoTrue)
    participant Postgres as PostgreSQL (slivwfvsnchqdumljppj)
    
    Founder->>UI: Submit Email & Password
    UI->>SupaAuth: signInWithPassword({ email, password })
    SupaAuth-->>UI: Auth Session (access_token, refresh_token)
    UI->>Edge: Request /onboarding or /dashboard
    Edge->>SupaAuth: getUser()
    Edge->>Postgres: SELECT onboarding_status FROM profiles WHERE id = user.id
    Postgres-->>Edge: profile record
    Edge-->>UI: Authorize or 307 Redirect based on Onboarding/Subscription state
```

### 2.2 Google OAuth PKCE Flow

```mermaid
sequenceDiagram
    autonumber
    actor Founder as Brand Founder
    participant UI as Browser
    participant Google as Google Identity Provider
    participant Callback as /auth/callback (Route Handler)
    participant SupaAuth as Supabase Auth
    participant DB as PostgreSQL public.profiles
    
    Founder->>UI: Click "Continue with Google"
    UI->>SupaAuth: signInWithOAuth({ provider: 'google', redirectTo: '/auth/callback' })
    SupaAuth-->>UI: Redirect to Google Accounts with code_challenge
    UI->>Google: Authenticate & Consent
    Google-->>UI: Redirect to /auth/callback?code=AUTH_CODE
    UI->>Callback: GET /auth/callback?code=AUTH_CODE
    Callback->>SupaAuth: exchangeCodeForSession(AUTH_CODE)
    SupaAuth-->>Callback: Session Established (set-cookie headers)
    Callback->>DB: Verify profile exists (auto-provision fallback if trigger delayed)
    Callback-->>UI: 307 Redirect to /onboarding (new) or /dashboard (subscribed)
```

---

## 3. Database Schema & Data Modeling

The authentication data model bridges Supabase's managed `auth.users` table with NexoraPad's application-level `public.profiles` table.

### 3.1 Profiles Table DDL (`public.profiles`)

```sql
-- 1. Profiles Table (1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  role_title TEXT,
  onboarding_status TEXT NOT NULL DEFAULT 'in_progress', -- 'in_progress' | 'completed'
  current_step INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast lookup in Middleware & Route Handlers
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_onboarding_status ON public.profiles(onboarding_status);
```

### 3.2 Automated Profile Provisioning Trigger

To prevent race conditions where a user signs up but has no corresponding application profile, a database trigger executes immediately upon `auth.users` row creation:

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', '')
  )
  ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email,
      full_name = CASE 
        WHEN profiles.full_name IS NULL OR profiles.full_name = '' 
        THEN EXCLUDED.full_name 
        ELSE profiles.full_name 
      END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE OF email, raw_user_meta_data ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### 3.3 Row Level Security (RLS) Policies

Strict Row Level Security guarantees that no merchant can query, modify, or delete another user's authentication profile:

```sql
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can delete own profile" ON public.profiles
  FOR DELETE USING (auth.uid() = id);
```

---

## 4. Application Architecture & Routes

All authentication routes reside within the isolated route group `src/app/(auth)/`:

| Path | File | Purpose |
| :--- | :--- | :--- |
| `/login` | [`src/app/(auth)/login/page.tsx`](file:///d:/StartUp/NexoraPad/src/app/(auth)/login/page.tsx) | Merchant login with Email/Password and Google OAuth. |
| `/signup` | [`src/app/(auth)/signup/page.tsx`](file:///d:/StartUp/NexoraPad/src/app/(auth)/signup/page.tsx) | New merchant account registration with email validation. |
| `/forgot-password` | [`src/app/(auth)/forgot-password/page.tsx`](file:///d:/StartUp/NexoraPad/src/app/(auth)/forgot-password/page.tsx) | Self-service password reset request card. |
| `/reset-password` | [`src/app/(auth)/reset-password/page.tsx`](file:///d:/StartUp/NexoraPad/src/app/(auth)/reset-password/page.tsx) | Password update card with real-time strength meter. |
| `/auth/callback` | [`src/app/auth/callback/route.ts`](file:///d:/StartUp/NexoraPad/src/app/auth/callback/route.ts) | Server-side PKCE code exchange endpoint for OAuth & magic links. |

---

## 5. UI/UX, Design Standards & Accessibility

1. **Commerce Rail Theme Tokens:**
   - Background Canvas: `var(--bg-canvas)` (`#F6F6F7`)
   - Surface Cards: Pure white `var(--bg-surface)` (`#FFFFFF`) with subtle border `var(--border-subtle)` (`#E1E3E5`)
   - Primary Accent: Commerce Rail green `var(--primary)` (`#008060`)
   - Primary Hover: `var(--primary-hover)` (`#006e52`)
2. **Accessible Password Visibility Toggle:**
   - Universal show/hide toggle integrated directly into the `Input` component ([`src/components/ui/input.tsx`](file:///d:/StartUp/NexoraPad/src/components/ui/input.tsx)).
   - Features `aria-label="Show password"` / `aria-label="Hide password"`, keyboard navigable via tab order, using `Eye` and `EyeOff` icons.
3. **Password Strength Analysis:**
   - Built into [`src/lib/validation/auth.ts`](file:///d:/StartUp/NexoraPad/src/lib/validation/auth.ts).
   - Validates minimum 8 characters, upper/lower case letters, numbers, and special characters.

---

## 6. Edge Security & Route Protection

Authentication gating is executed at the HTTP layer by Next.js Edge Middleware ([`src/lib/supabase/middleware.ts`](file:///d:/StartUp/NexoraPad/src/lib/supabase/middleware.ts)):
- Unauthenticated requests to protected paths (`/onboarding`, `/subscription`, `/payment`, `/dashboard`) immediately receive an `HTTP 307 Temporary Redirect` to `/login?redirect=[path]`.
- All response headers preserve session cookies via `redirectResponse.cookies.set(...)` so sessions are never lost during redirects.
