# Merchant Setup & Onboarding Module

> **Executive Summary:** A frictionless 4-step progressive onboarding wizard that collects brand identity, Indian business tax details (GSTIN/PAN), and operational scale. Powers accurate tax calculations, order syncs, and personalized analytics.

---

## 1. What is this Module? (Plain English)

The **Merchant Setup & Onboarding Module** is the welcoming concierge for every new brand founder joining NexoraPad.

Imagine signing up for an e-commerce intelligence system. Before the platform can show your true profit, calculate your GST liabilities, or sync your Shopify orders, it needs to know the basics of your business:
- What is your brand name?
- What industry do you sell in (e.g., Fashion, Beauty, Electronics)?
- What is your official Indian business tax registration (GSTIN & PAN)?
- What is your current monthly sales volume?

This module guides the founder step-by-step through a clean, fast questionnaire so their account is fully customized and legally compliant from day one.

---

## 2. What Does It Do for the User?

Here is the step-by-step onboarding journey:

```text
[ Sign Up Complete ] ──> [ Step 1: Founder Info ] ──> [ Step 2: Brand Identity ] ──> [ Step 3: Indian GSTIN & PAN ] ──> [ Step 4: Scale & Store URL ] ──> [ Next: Subscription ]
```

### The 4 Guided Steps

1. **Step 1 — Founder & Role:**
   - The founder enters their full name, mobile number, and role (e.g., Founder, CEO, Head of Growth).
   - Establishes who has primary administrative ownership of the account.

2. **Step 2 — Brand Details:**
   - The user enters their brand name, main website, and selects their retail industry category (Apparel, Health & Wellness, Electronics, Home Decor, etc.).
   - This sets up the workspace branding and allows NexoraPad to benchmark metrics against industry averages.

3. **Step 3 — Tax & Legal Registration:**
   - In India, e-commerce brands must comply with GST regulations.
   - The founder enters their 15-character **GSTIN** and 10-character **PAN**.
   - As they type, the system checks the format in real time. If there is a typo, an alert explains the mistake before they submit.

4. **Step 4 — Operations & Store Integration:**
   - The user selects their monthly revenue tier (e.g., Under ₹5 Lakhs, ₹5L–₹25L, ₹25L–₹1 Crore, ₹1 Crore+) and team size.
   - They enter their primary Shopify store domain (e.g., `mybrand.myshopify.com`).
   - Upon clicking "Complete Setup", the system saves the profile and unlocks access to the **Subscription Plan Selection**.

---

## 3. User Experience & Screen Highlights

- **Visual Step Progress Bar:** A prominent 4-step tracker at the top of the card shows current progress (Step 1 of 4) so users know exactly how little time setup will take.
- **Save & Resume Anytime:** Every step saves immediately to the database. If a founder closes their browser and logs back in later, they are returned to their exact step.
- **Friendly Error Guidance:** Instead of cryptic code errors, the UI provides plain-English tips like:
  - *"GSTIN must be 15 characters (e.g., 27ABCDE1234F1Z5)."*
  - *"PAN must be 10 characters (e.g., ABCDE1234F)."*

---

## 4. Under the Hood: Technical Architecture

### 4.1 Onboarding State Sync Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Founder as Brand Founder
    participant Wizard as Onboarding Wizard UI (/onboarding)
    participant Action as Server Action (saveOnboardingStep)
    participant DB as PostgreSQL Database
    participant Edge as Edge Middleware

    Founder->>Wizard: Enters Step Data & clicks "Save & Continue"
    Wizard->>Action: Invokes saveOnboardingStep(stepNumber, formData)
    Action->>Action: Validates inputs via Zod (GSTIN, PAN regex)
    Action->>DB: UPSERT INTO public.business_profiles
    Action->>DB: UPDATE public.profiles SET current_step = stepNumber + 1
    
    alt Completed Step 4
        Action->>DB: UPDATE public.profiles SET onboarding_status = 'completed'
        Action-->>Wizard: Success (redirect to /subscription)
    else Steps 1 to 3
        Action-->>Wizard: Success (advance to next step in UI)
    end
    
    Wizard->>Edge: Requests next route
    Edge->>DB: Confirms onboarding_status == 'completed'
    Edge-->>Wizard: Permits access to /subscription
```

---

## 5. Database Schema & Data Blueprint

All business attributes collected during onboarding are persisted in the `public.business_profiles` table, linked 1:1 with the founder's account:

### 5.1 Business Profiles Table DDL (`public.business_profiles`)

```sql
CREATE TABLE IF NOT EXISTS public.business_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  brand_name TEXT NOT NULL,
  website TEXT,
  industry_category TEXT NOT NULL,
  gstin TEXT,
  pan TEXT,
  monthly_revenue_range TEXT,
  team_size TEXT,
  store_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Search Indexes
CREATE INDEX IF NOT EXISTS idx_business_profiles_user_id ON public.business_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_business_profiles_gstin ON public.business_profiles(gstin);
```

### 5.2 Strict Indian Tax Validation (Regex Engine)
NexoraPad verifies statutory formats using the following validation rules:

```typescript
// Indian GSTIN: 2-digit state code + 10-digit PAN + 1 entity num + 'Z' + 1 checksum
export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

// Indian PAN: 5 uppercase letters + 4 digits + 1 uppercase letter
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
```

---

## 6. Security, RLS & Edge Route Protection

### Row Level Security (RLS)
The `public.business_profiles` table enforces strict Row Level Security. Only the authenticated founder can view or modify their business profile:

```sql
ALTER TABLE public.business_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own business profile" ON public.business_profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own business profile" ON public.business_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own business profile" ON public.business_profiles
  FOR UPDATE USING (auth.uid() = user_id);
```

### Edge Route Guarding
Next.js Edge Middleware (`src/lib/supabase/middleware.ts`) enforces the following transition rules:
1. **Cannot Skip Ahead:** If an authenticated user attempts to open `/subscription`, `/payment`, or `/dashboard` while their `onboarding_status` is still `'in_progress'`, Edge Middleware immediately intercepts the request and redirects them to `/onboarding`.
2. **Cannot Fall Behind:** If a user who has already completed onboarding attempts to navigate back to `/onboarding`, Edge Middleware redirects them forward to `/subscription` (or `/dashboard` if subscribed).

---

## 7. Key Files & Code Locations

| Component | File Path | Role |
| :--- | :--- | :--- |
| **Onboarding Wizard** | `src/app/(onboarding)/onboarding/page.tsx` | Main multi-step wizard component |
| **Step 1: Founder** | `src/components/modules/onboarding/step-founder.tsx` | Name, phone, and role form |
| **Step 2: Brand** | `src/components/modules/onboarding/step-brand.tsx` | Brand name, website, and industry selection |
| **Step 3: Tax** | `src/components/modules/onboarding/step-tax.tsx` | GSTIN and PAN inputs with format validators |
| **Step 4: Operations** | `src/components/modules/onboarding/step-scale.tsx` | Monthly revenue, team seats, and Shopify URL |
| **Server Actions** | `src/app/(onboarding)/onboarding/actions.ts` | Server-side validation and database persistence |
| **Tax Validators** | `src/lib/validation/onboarding.ts` | Zod schemas and GSTIN/PAN regex definitions |
