# Merchant Lifecycle Architecture & Module Suite — Overview

**Document Type:** Architecture Overview & Module Index  
**Location:** `md/Antigravity/MERCHANT_LIFECYCLE_OVERVIEW.md`  
**Status:** Baseline Active  
**Version:** 1.0  
**Target Systems:** Next.js 16 (App Router) • Supabase PostgreSQL 17.6  
**Theme Standard:** Commerce Rail (`#008060` / `#FFFFFF`)  

---

## 1. System Overview

The **Merchant Lifecycle** forms the operational onboarding and commercial monetization foundation of NexoraPad. It manages brand founders from initial registration through business identity verification, plan selection, and payment authorization to live dashboard access.

```mermaid
graph TD
    Auth["1. Authentication Module<br/>(/login, /signup, /auth/callback)"]
    Onboarding["2. Onboarding Module<br/>(/onboarding)"]
    Sub["3. Subscription Module<br/>(/subscription)"]
    Pay["4. Payment Module<br/>(/payment)"]
    Dash["5. Live Merchant Workspace<br/>(/dashboard)"]
    
    Auth -->|Auth Session Validated| Onboarding
    Onboarding -->|Business & GST/PAN Verified| Sub
    Sub -->|Plan Selected (Starter / Growth / Scale)| Pay
    Pay -->|Simulated / Authorized Payment| Dash
```

---

## 2. Module Specifications Index

| Module | Specification File | Key Responsibilities | Primary Data Entities |
| :--- | :--- | :--- | :--- |
| **Authentication** | [`MODULE_AUTH.md`](file:///d:/StartUp/NexoraPad/md/Antigravity/MODULE_AUTH.md) | Supabase Auth, Google OAuth (PKCE), Email/Password, accessible password toggle, and session sync. | `auth.users`, `public.profiles` |
| **Onboarding** | [`MODULE_ONBOARDING.md`](file:///d:/StartUp/NexoraPad/md/Antigravity/MODULE_ONBOARDING.md) | 4-step progressive wizard: Contact, Category, Store URL, Indian Tax ID (GSTIN/PAN) verification, live summary review. | `public.business_profiles` |
| **Subscription** | [`MODULE_SUBSCRIPTION.md`](file:///d:/StartUp/NexoraPad/md/Antigravity/MODULE_SUBSCRIPTION.md) | 3-tier Indian pricing (₹2,499, ₹5,999, ₹12,999), 18% GST calculation, store capacity limits, shared continuous traveling green highlight. | `public.organizations`, `public.subscriptions` |
| **Payment** | [`MODULE_PAYMENT.md`](file:///d:/StartUp/NexoraPad/md/Antigravity/MODULE_PAYMENT.md) | Decoupled payment simulation layer with 7 distinguishable failure states, UPI/QR, Cards, Net Banking, and copyable digital tax receipt. | `public.transactions`, user metadata |

---

## 3. End-to-End Database Schema & Entity Relationship

```mermaid
erDiagram
    auth_users ||--|| profiles : "1:1 identity trigger"
    profiles ||--|| business_profiles : "1:1 user business"
    business_profiles ||--|| organizations : "1 GST = 1 Brand = 1 Org"
    organizations ||--|| subscriptions : "active plan contract"
    organizations ||--o{ transactions : "ledger invoices"

    profiles {
        uuid id PK
        text email
        text full_name
        text phone
        text role_title
        text onboarding_status
        integer current_step
        timestamptz created_at
    }

    business_profiles {
        uuid id PK
        uuid user_id FK
        text brand_name
        text business_type
        text category
        text store_url
        text id_type
        text id_number
        timestamptz created_at
    }

    organizations {
        uuid id PK
        uuid brand_id FK
        text name
        text gst_number
        integer max_stores
        integer max_users
    }

    subscriptions {
        uuid id PK
        uuid org_id FK
        text plan_id
        text status
        integer price_monthly_inr
        integer stores_allowed
        integer users_allowed
        timestamptz current_period_end
    }

    transactions {
        uuid id PK
        uuid org_id FK
        text transaction_ref
        integer total_amount_inr
        text payment_method
        text status
        timestamptz paid_at
    }
```

---

## 4. Universal Access Protection Matrix

All 4 modules are governed by Next.js Edge Middleware ([`src/lib/supabase/middleware.ts`](file:///d:/StartUp/NexoraPad/src/lib/supabase/middleware.ts)) to prevent stage skipping via manual URL tampering:

| User Application State | Allowed Routes | Blocked Protected Routes | Redirect Action |
| :--- | :--- | :--- | :--- |
| **Unauthenticated** | `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/` | `/onboarding`, `/subscription`, `/payment`, `/dashboard` | `HTTP 307` $\rightarrow$ `/login?redirect=[target]` |
| **Authenticated (Onboarding Incomplete)** | `/onboarding`, `/reset-password` | `/subscription`, `/payment`, `/dashboard` | `HTTP 307` $\rightarrow$ `/onboarding` |
| **Authenticated (Onboarded, Unsubscribed)** | `/subscription`, `/payment` | `/dashboard` | `HTTP 307` $\rightarrow$ `/subscription` |
| **Authenticated (Subscribed)** | `/dashboard`, `/` | `/onboarding`, `/subscription`, `/payment`, `/login`, `/signup` | `HTTP 307` $\rightarrow$ `/dashboard` |
