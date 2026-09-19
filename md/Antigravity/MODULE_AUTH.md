# Authentication & Identity Module

> **Executive Summary:** The digital front door and security checkpoint for NexoraPad. Ensures that every direct-to-consumer (D2C) brand founder and team member logs in securely, keeps financial figures strictly confidential, and guides users directly to where they need to be.

---

## 1. What is this Module? (Plain English)

The **Authentication & Identity Module** is responsible for verifying who you are when you open NexoraPad.

Imagine running a high-growth e-commerce brand. Your dashboard contains sensitive business figures: your daily gross sales, actual product manufacturing costs (COGS), Meta ad budgets, customer phone numbers, and true net profit margins. You would never want a competitor or unauthorized person to peek into that data.

This module acts like the security officer at the entrance of a private corporate office:
- It checks badges (passwords or Google accounts).
- It opens the door only to verified members of your business.
- It remembers your session so you do not have to type your password on every single click.
- It checks what stage of setup you are in and escorts you to the right room.

---

## 2. What Does It Do for the User?

Here is what happens when someone interacts with this module:

```text
[ New Visitor ] --------> [ Sign Up / Register ] --------> [ Auto-Created Profile ] --------> [ Onboarding Step 1 ]
                                 |
[ Returning Founder ] ---> [ Sign In (Email or Google) ] -> [ Status Check ] ---------------> [ Live Dashboard ]
```

### Key User Features
1. **Quick Account Signup (`/signup`):**
   - Brand owners register using their work email address.
   - A real-time password strength meter provides immediate visual guidance (checking minimum 8 characters, mixed case, numbers, and symbols) so accounts stay protected.
2. **Fast & Flexible Login (`/login`):**
   - **Email & Password:** Enter credentials with a one-click password visibility eye toggle to check for typing errors.
   - **Continue with Google:** 1-click login using your Google account without needing to remember a separate password.
3. **Hassle-Free Password Recovery (`/forgot-password` & `/reset-password`):**
   - Forgot your password? Enter your email to receive a secure, time-limited reset link.
   - Set a new password with interactive validation checkmarks that confirm when all security criteria are met.
4. **Intelligent Stage Navigation:**
   - NexoraPad automatically remembers where a merchant left off:
     - Just signed up? Taken straight to **Onboarding Step 1**.
     - Completed business setup but haven't chosen a plan? Directed to the **Subscription Plan Selection**.
     - Subscribed merchant? Taken directly to the **Live Dashboard**.

---

## 3. User Experience & Screen Overview

| Screen | Web URL | What the User Sees & Experiences |
| :--- | :--- | :--- |
| **Login Page** | `/login` | Modern, clean white card on a light canvas. Features email and password fields, show/hide password toggle, "Remember me" checkbox, "Forgot password?" link, and a prominent "Continue with Google" button. |
| **Registration** | `/signup` | Clean registration card with email, password, and live strength indicator (Weak / Good / Strong) to ensure strong account protection. |
| **Password Request** | `/forgot-password` | Single-input card asking for the user's registered email with instant delivery confirmation. |
| **Password Reset** | `/reset-password` | Protected screen where the user enters a new password with interactive validation checkmarks. |
| **OAuth Callback** | `/auth/callback` | Headless verification checkpoint that exchanges Google login tokens securely before redirecting the founder. |

---

## 4. Under the Hood: Technical Architecture

### 4.1 Login & Profile Sync Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Founder as Brand Founder
    participant App as Next.js Web App
    participant Edge as Edge Middleware
    participant SupaAuth as Supabase Auth (GoTrue)
    participant DB as PostgreSQL Database

    Founder->>App: Enters email & password, clicks "Sign In"
    App->>SupaAuth: signInWithPassword({ email, password })
    SupaAuth-->>App: Issues access_token & refresh_token (secure HTTP cookies)
    App->>Edge: Requests protected route (/dashboard or /onboarding)
    Edge->>SupaAuth: Validates session via getUser()
    Edge->>DB: SELECT onboarding_status FROM public.profiles WHERE id = user.id
    DB-->>Edge: Returns profile record
    Edge-->>App: Grants access OR executes 307 Redirect to required stage
```

### 4.2 Google OAuth with PKCE
NexoraPad implements **PKCE (Proof Key for Code Exchange)** for Google authentication to eliminate the risk of authorization code interception:
1. The browser calls `supabase.auth.signInWithOAuth({ provider: 'google', redirectTo: '/auth/callback' })`.
2. A high-entropy cryptographic code verifier is stored securely in temporary cookies.
3. The user authenticates and grants consent on Google.
4. Google redirects back to `/auth/callback?code=AUTH_CODE`.
5. The server route handler exchanges the code for a verified session and immediately triggers or verifies the relational profile in PostgreSQL.

---

## 5. Database Schema & Data Blueprint

Authentication records are split into two complementary layers:
1. **`auth.users` (Managed by Supabase Auth):** Handles passwords, salt hashes, email verification tokens, and Google provider metadata.
2. **`public.profiles` (NexoraPad Application Table):** Stores merchant application state, onboarding status, and role.

### 5.1 Profiles Table DDL (`public.profiles`)

```sql
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  role_title TEXT,
  onboarding_status TEXT NOT NULL DEFAULT 'in_progress', -- 'in_progress' | 'completed'
  current_step INTEGER NOT NULL DEFAULT 1,              -- Step 1 to 4
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Search Indexes for rapid Edge Middleware checks
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_onboarding_status ON public.profiles(onboarding_status);
```

### 5.2 Automatic Profile Creation Trigger
To prevent race conditions where a user registers but lacks an application profile, a PostgreSQL trigger fires automatically on user creation:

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

CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE OF email, raw_user_meta_data ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

---

## 6. Security, Row Level Security & Edge Protection

### Row Level Security (RLS)
The `public.profiles` table enforces strict Row Level Security. A user can only inspect or modify their own record:

```sql
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);
```

### Edge Middleware URL Tampering Protection
Next.js Edge Middleware (`src/lib/supabase/middleware.ts`) intercepts every request at the network boundary:
- **No Manual URL Skipping:** An unauthenticated visitor attempting to manually enter `/onboarding`, `/subscription`, `/payment`, or `/dashboard` in their address bar is immediately redirected to `/login?redirect=[target]`.
- **Cookie Preservation:** Auth cookies and session tokens are preserved on redirect responses to prevent authentication loss.

---

## 7. Key Files & Code Locations

| Component | File Path | Role |
| :--- | :--- | :--- |
| **Login Page** | `src/app/(auth)/login/page.tsx` | UI form with email/password and Google OAuth |
| **Signup Page** | `src/app/(auth)/signup/page.tsx` | UI form with real-time password strength meter |
| **Forgot Password** | `src/app/(auth)/forgot-password/page.tsx` | Password recovery request UI |
| **Reset Password** | `src/app/(auth)/reset-password/page.tsx` | Password update UI |
| **OAuth Callback** | `src/app/auth/callback/route.ts` | Server-side PKCE code exchange handler |
| **Password Validation** | `src/lib/validation/auth.ts` | Zod schema & complexity validation rules |
| **Edge Middleware** | `src/lib/supabase/middleware.ts` | Edge route guard and session verification |
