# Merchant Lifecycle & Master Architecture Overview

> **Executive Summary:** A comprehensive guide to the 5 progressive stages of the NexoraPad merchant journey: Authentication, Business Setup, Subscription Selection, Payment Processing, and the Live Store Dashboard. Includes universal Entity-Relationship (ER) models and Edge Middleware access rules.

---

## 1. What is the Merchant Lifecycle? (Plain English)

The **Merchant Lifecycle** is the step-by-step path every direct-to-consumer (D2C) brand founder follows from the moment they visit NexoraPad until they see their live store analytics.

Instead of throwing a brand owner into an empty, confusing dashboard with no data or context, NexoraPad guides them through a smooth, logical progression:
1. **Prove Who You Are:** Create a secure personal account so your business figures stay private.
2. **Tell Us About Your Brand:** Provide your brand name, store URL, and tax IDs (GSTIN/PAN) so taxes and order syncs work properly.
3. **Pick Your Plan:** Choose a package (Starter, Growth, or Scale) that matches your number of stores.
4. **Checkout Securely:** Pay via UPI, Card, or Net Banking with an itemized GST invoice.
5. **Unlock Your Command Center:** Access real-time gross margin, blended ROAS, courier RTO, and store revenue intelligence.

### Stage Security (No URL Tampering)
A critical rule of NexoraPad is that **you cannot skip stages by typing URLs into your browser**. If an unpaid visitor types `/dashboard`, they are automatically guided to their subscription. If an unauthenticated visitor types `/onboarding`, they are escorted to login.

---

## 2. The 5-Stage Journey Map

```text
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│   1. AUTH &     │       │ 2. ONBOARDING   │       │ 3. SUBSCRIPTION │       │   4. PAYMENT    │       │  5. LIVE STORE  │
│    IDENTITY     │ ────> │   & SETUP       │ ────> │     PLANS       │ ────> │    CHECKOUT     │ ────> │    DASHBOARD    │
│                 │       │                 │       │                 │       │                 │       │                 │
│ • Email / Pass  │       │ • Founder Info  │       │ • Starter (₹2k) │       │ • UPI / QR      │       │ • Net Profit    │
│ • Google OAuth  │       │ • Brand Profile │       │ • Growth (₹6k)  │       │ • Cards & Banks │       │ • Ad ROAS (Meta)│
│ • Password Reset│       │ • GSTIN / PAN   │       │ • Scale (₹13k)  │       │ • 18% GST Tax   │       │ • Courier RTO   │
│ • Auto Profiles │       │ • Store Domain  │       │ • Store Quotas  │       │ • Test Console  │       │ • Order Stream  │
└─────────────────┘       └─────────────────┘       └─────────────────┘       └─────────────────┘       └─────────────────┘
         │                         │                         │                         │                         │
      /login                  /onboarding              /subscription                /payment                 /dashboard
```

---

## 3. Universal Database Blueprint (Entity-Relationship Diagram)

The following relational diagram shows how all 5 modules connect in PostgreSQL:

```mermaid
erDiagram
    auth_users ||--|| profiles : "provisions (1:1)"
    auth_users ||--|| business_profiles : "owns (1:1)"
    auth_users ||--o{ subscriptions : "maintains (1:N)"
    auth_users ||--o{ transactions : "executes (1:N)"
    subscriptions ||--o{ transactions : "billed_by (1:N)"

    auth_users {
        uuid id PK
        string email
        string encrypted_password
        jsonb raw_user_meta_data
        timestamp created_at
    }

    profiles {
        uuid id PK,FK "REFERENCES auth.users(id)"
        string email
        string full_name
        string phone
        string role_title
        string onboarding_status "'in_progress' | 'completed'"
        integer current_step "1 to 4"
        timestamp created_at
        timestamp updated_at
    }

    business_profiles {
        uuid id PK
        uuid user_id FK "REFERENCES auth.users(id)"
        string brand_name
        string website
        string industry_category
        string gstin "15-char statutory format"
        string pan "10-char statutory format"
        string monthly_revenue_range
        string team_size
        string store_url
        timestamp created_at
        timestamp updated_at
    }

    subscriptions {
        uuid id PK
        uuid user_id FK "REFERENCES auth.users(id)"
        uuid org_id FK "REFERENCES organizations(id)"
        string plan_id "'starter' | 'growth' | 'scale'"
        string status "'inactive' | 'active' | 'canceled'"
        numeric base_price_inr
        numeric gst_tax_inr
        numeric total_price_inr
        integer store_limit "1, 3, or 5 stores"
        integer team_seats "2, 5, or 15 seats"
        integer ai_credits_monthly
        timestamp current_period_start
        timestamp current_period_end
    }

    transactions {
        uuid id PK
        uuid user_id FK "REFERENCES auth.users(id)"
        uuid subscription_id FK "REFERENCES subscriptions(id)"
        string payment_method "'upi' | 'card' | 'netbanking'"
        numeric amount_inr
        numeric gst_tax_inr
        numeric total_inr
        string status "'success' | 'failed' | 'pending'"
        string error_code "e.g. INSUFFICIENT_FUNDS"
        string gateway_reference "Unique reference ID"
        timestamp created_at
    }
```

---

## 4. Universal Edge Middleware Route Protection Matrix

Next.js Edge Middleware (`src/lib/supabase/middleware.ts`) enforces state boundaries on every incoming HTTP request. The table below outlines how every user state is handled:

| User Lifecycle State | `/login` or `/signup` | `/onboarding` | `/subscription` | `/payment` | `/dashboard` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Unauthenticated** (No active session) | ✅ **ALLOW** (Access login) | 🚫 **307 REDIRECT** (`/login?redirect=/onboarding`) | 🚫 **307 REDIRECT** (`/login?redirect=/subscription`) | 🚫 **307 REDIRECT** (`/login?redirect=/payment`) | 🚫 **307 REDIRECT** (`/login?redirect=/dashboard`) |
| **Authenticated: Onboarding Incomplete** (`onboarding_status = 'in_progress'`) | 🚫 **307 REDIRECT** (`/onboarding`) | ✅ **ALLOW** (Complete setup) | 🚫 **307 REDIRECT** (`/onboarding`) | 🚫 **307 REDIRECT** (`/onboarding`) | 🚫 **307 REDIRECT** (`/onboarding`) |
| **Authenticated: Onboarding Complete, Unpaid** (`status != 'active'`) | 🚫 **307 REDIRECT** (`/subscription`) | 🚫 **307 REDIRECT** (`/subscription`) | ✅ **ALLOW** (Select plan) | ✅ **ALLOW** (Checkout selected plan) | 🚫 **307 REDIRECT** (`/subscription`) |
| **Authenticated: Paid Active Subscriber** (`status = 'active'`) | 🚫 **307 REDIRECT** (`/dashboard`) | 🚫 **307 REDIRECT** (`/dashboard`) | 🚫 **307 REDIRECT** (`/dashboard`) | 🚫 **307 REDIRECT** (`/dashboard`) | ✅ **ALLOW** (Full Command Center) |

---

## 5. Summary of Module Documentation Files

For in-depth operational and technical specifications on each individual stage, refer to the companion documents:

1. [`MODULE_AUTH.md`](file:///d:/StartUp/NexoraPad/md/Antigravity/MODULE_AUTH.md) — Authentication, Passwords, Google OAuth PKCE, and Profile Provisioning.
2. [`MODULE_ONBOARDING.md`](file:///d:/StartUp/NexoraPad/md/Antigravity/MODULE_ONBOARDING.md) — 4-Step Wizard, GSTIN/PAN Validation, and Business Profiling.
3. [`MODULE_SUBSCRIPTION.md`](file:///d:/StartUp/NexoraPad/md/Antigravity/MODULE_SUBSCRIPTION.md) — D2C Tiering, Dynamic Hover Highlight, and Store Quotas.
4. [`MODULE_PAYMENT.md`](file:///d:/StartUp/NexoraPad/md/Antigravity/MODULE_PAYMENT.md) — UPI/Card/NetBanking Checkout, 18% GST Invoicing, and 7 Failure Simulations.
