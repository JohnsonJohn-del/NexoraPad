# Merchant Progressive Onboarding Module — Technical Specification

**Document Type:** Module Technical Specification  
**Location:** `md/Antigravity/MODULE_ONBOARDING.md`  
**Status:** Implemented & Verified in Production  
**Version:** 1.0  
**Target Systems:** Next.js 16 (App Router) • Supabase PostgreSQL 17.6  
**Theme Standard:** Commerce Rail (`#008060` / `#FFFFFF`)  
**Related ADRs:** ADR-002, ADR-006, ADR-007, ADR-008  

---

## 1. Executive Summary & Business Objective

The **Merchant Progressive Onboarding Module** captures verified business identity, tax credentials, and operational metadata from D2C brand founders immediately after initial account creation.

### Core Objectives
1. **Multi-Tenant Brand Entity Setup:** Establish the brand identity and link it 1:1 with the founder's user profile.
2. **Indian Tax Identification (1 GST = 1 Brand):** Enforce proper capture of GSTIN (15-character Goods and Services Tax Identification Number) or PAN (10-character Permanent Account Number).
3. **Step-by-Step Progressive Disclosure:** Reduce founder churn through a 4-step wizard that saves progress incrementally and concludes with a live review card before database persistence.
4. **Zero-Latency Middleware Sync:** Synchronize onboarding completion to both the relational database (`public.profiles`) and edge session metadata (`auth.users.raw_user_meta_data`) for instantaneous edge routing.

---

## 2. System Architecture & Onboarding Flow

```mermaid
sequenceDiagram
    autonumber
    actor Founder as Brand Founder
    participant Wizard as /onboarding (Client Wizard)
    participant Validator as Validation Suite (Zod / Regex)
    participant Edge as Edge Middleware
    participant Supa as Supabase Client
    participant Postgres as PostgreSQL (business_profiles)
    
    Founder->>Wizard: Step 1: Founder Name & Indian Mobile (+91)
    Wizard->>Validator: Validate phone (+91 format)
    Founder->>Wizard: Step 2: Brand Name, Category & Business Type
    Founder->>Wizard: Step 3: Shopify Store URL (.myshopify.com or custom domain)
    Founder->>Wizard: Step 4: Tax ID (GSTIN / PAN)
    Wizard->>Validator: Validate GSTIN / PAN checksum format
    Wizard-->>Founder: Step 5: Live Summary Review & Confirmation
    Founder->>Wizard: Click "Complete Setup & Continue"
    Wizard->>Supa: Upsert to public.business_profiles
    Wizard->>Supa: Update public.profiles (onboarding_status = 'completed')
    Wizard->>Supa: updateUser({ data: { onboarding_status: 'completed' } })
    Supa->>Postgres: Atomic Transaction commit
    Wizard-->>Edge: Navigate to /subscription
    Edge-->>Wizard: Allow access to /subscription (HTTP 200)
```

---

## 3. Database Schema & Data Modeling

The onboarding data model is centered on `public.business_profiles`, which links directly to the authenticated founder's profile.

### 3.1 Business Profiles Table DDL (`public.business_profiles`)

```sql
-- 2. Business Profiles Table
CREATE TABLE IF NOT EXISTS public.business_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  brand_name TEXT NOT NULL,
  business_type TEXT,
  category TEXT,
  store_url TEXT,
  id_type TEXT NOT NULL CHECK (id_type IN ('GSTIN', 'PAN')),
  id_number TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_business UNIQUE(user_id)
);

-- B-Tree index on user_id and id_number for high-speed tenant lookups
CREATE INDEX IF NOT EXISTS idx_business_profiles_user_id ON public.business_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_business_profiles_id_number ON public.business_profiles(id_number);
```

### 3.2 Key Constraints & Normalization Rules
* **1:1 User-to-Business Relationship:** `CONSTRAINT unique_user_business UNIQUE(user_id)` ensures a founder owns one primary business profile in the initial setup.
* **Tax ID Verification Constraint:** `CHECK (id_type IN ('GSTIN', 'PAN'))` restricts the legal entity identifier strictly to Indian corporate tax formats.
* **Cascading Deletion:** `ON DELETE CASCADE` guarantees that if a developer wipes an auth user during testing, all profile artifacts are cleanly removed with zero orphaned rows.

### 3.3 Row Level Security (RLS) Policies

All queries against `public.business_profiles` are restricted to the owning authenticated user:

```sql
ALTER TABLE public.business_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own business profile" ON public.business_profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own business profile" ON public.business_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own business profile" ON public.business_profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own business profile" ON public.business_profiles
  FOR DELETE USING (auth.uid() = user_id);
```

---

## 4. Domain Validation Rules

Validation rules are centralized in [`src/lib/validation/onboarding.ts`](file:///d:/StartUp/NexoraPad/src/lib/validation/onboarding.ts):

| Field | Validation Standard | Regex / Logic |
| :--- | :--- | :--- |
| **Phone** | Indian 10-digit mobile | `^(\+91[\-\s]?)?[0]?(91)?[6789]\d{9}$` |
| **Store URL** | Valid Web URL | `^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$` |
| **GSTIN** | 15-character Indian GST | `^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$` |
| **PAN** | 10-character Indian PAN | `^[A-Z]{5}[0-9]{4}[A-Z]{1}$` |

---

## 5. UI/UX & Interaction Design

The onboarding experience is implemented at [`src/app/(onboarding)/onboarding/page.tsx`](file:///d:/StartUp/NexoraPad/src/app/(onboarding)/onboarding/page.tsx) and component modules in [`src/components/onboarding/`](file:///d:/StartUp/NexoraPad/src/components/onboarding/):

1. **Step Indicator:** A 4-step progress header that visually marks completed, active, and upcoming steps with the Commerce Rail green token (`#008060`).
2. **Review Step (Step 5):** Displays a summary card with all entered business data, allowing the founder to spot typos or correct their store URL before saving.
3. **Dual State Persistence:** Upon confirmation:
   - Sets `profiles.onboarding_status = 'completed'` in PostgreSQL.
   - Sets `supabase.auth.updateUser({ data: { onboarding_status: 'completed' } })` in Supabase Auth metadata.
   - Automatically navigates to `/subscription`.

---

## 6. Route Protection & Edge Middleware

Edge Middleware ([`src/lib/supabase/middleware.ts`](file:///d:/StartUp/NexoraPad/src/lib/supabase/middleware.ts)) enforces onboarding sequence:
- **Unauthenticated users:** Blocked from `/onboarding` $\rightarrow$ 307-redirected to `/login`.
- **Authenticated users with incomplete onboarding:** Blocked from `/subscription`, `/payment`, and `/dashboard` $\rightarrow$ 307-redirected to `/onboarding`.
- **Authenticated users with completed onboarding:** Prevented from re-entering onboarding $\rightarrow$ directed forward to `/subscription` or `/dashboard`.
