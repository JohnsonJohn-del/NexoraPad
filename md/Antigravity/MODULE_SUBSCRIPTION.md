# Subscription & Monetization Module — Technical Specification

**Document Type:** Module Technical Specification  
**Location:** `md/Antigravity/MODULE_SUBSCRIPTION.md`  
**Status:** Implemented & Verified in Production  
**Version:** 1.0  
**Target Systems:** Next.js 16 (App Router) • Supabase PostgreSQL 17.6  
**Theme Standard:** Commerce Rail (`#008060` / `#FFFFFF`)  
**Related ADRs:** ADR-006, ADR-007, ADR-008, ADR-009  

---

## 1. Executive Summary & Business Objective

The **Subscription & Monetization Module** governs the plan selection tier and operational entitlement quotas for D2C brands. Positioned immediately following onboarding completion (`/onboarding → /subscription`), it establishes clear monetization gates before workspace access.

### Core Objectives
1. **Tiered Indian Pricing in INR (₹):** Present 3 structured pricing plans tailored to Indian commerce scales with 18% GST tax invoice calculation.
2. **Strict Operational Constraints:** Enforce project rules on maximum store connections (1 store, up to 3 stores, up to 5 stores) and team seat allocations.
3. **Fluid Shared Traveling Highlight:** Deliver a responsive, hardware-accelerated recommendation highlight and coordinated "Recommended" marker that glides seamlessly across plan cards on hover or keyboard focus.
4. **Commerce-First Visual Hierarchy:** Emphasize store limits and team seat capacities as hero metrics while de-emphasizing AI credits to prevent AI-gimmick dominance.

---

## 2. Subscription Plans Specification

All plan definitions are codified in [`src/lib/subscription/plans.ts`](file:///d:/StartUp/NexoraPad/src/lib/subscription/plans.ts):

| Plan ID | Plan Name | Price (INR ₹) | 18% GST | Total Payable | Store Capacity | Team Seats | Monthly AI Credits | Target Merchant Scale |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `starter` | **Starter** | ₹2,499 / mo | ₹450 | ₹2,949 | **1 Store** | 2 Users | 50 credits | Single-store emerging brands. |
| `growth` | **Growth** *(Recommended)* | ₹5,999 / mo | ₹1,080 | ₹7,079 | **Up to 3 Stores** | 5 Users | 250 credits | Scaling brands fighting marketing waste & RTO. |
| `scale` | **Scale** | ₹12,999 / mo | ₹2,340 | ₹15,339 | **Up to 5 Stores** | Unlimited | 1,000 credits | High-volume merchants requiring cross-store rollups. |

### Business Rules Codified
- **Founder Master Access:** The founding user is permanently configured as the master administrator with non-revocable permissions.
- **Store Slot Entitlements:** The subscribed plan directly dictates the maximum active stores in `organizations.max_stores`.
- **Tax Compliance:** Automatically applies 18% GST (CGST 9% + SGST 9%) for B2B input tax credit invoices.

---

## 3. Data Contracts & Database Modeling

### 3.1 TypeScript Domain Models (`src/lib/subscription/plans.ts`)

```typescript
export interface SubscriptionPlan {
  id: 'starter' | 'growth' | 'scale';
  name: string;
  tagline: string;
  priceMonthlyINR: number;
  storesAllowed: number;
  usersAllowed: number | 'Unlimited';
  aiCreditsMonthly: number;
  isPopular?: boolean;
  badge?: string;
  features: string[];
  description: string;
}

export interface BillingBreakdown {
  subtotalINR: number;
  gstRate: string; // '18%'
  gstAmountINR: number;
  totalAmountINR: number;
}
```

### 3.2 Relational Database Schema Blueprint (`public.subscriptions` & `public.organizations`)

While active subscription state is synchronized to `auth.users.raw_user_meta_data` for edge speed, the persistent multi-tenant schema is modeled in PostgreSQL:

```sql
-- 1. Organizations Table (Root Tenant Entity)
CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  brand_id UUID REFERENCES public.business_profiles(id) ON DELETE CASCADE,
  gst_number TEXT,
  max_stores INTEGER NOT NULL DEFAULT 1,
  max_users INTEGER NOT NULL DEFAULT 2,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Subscriptions Table (Active Commercial Contracts)
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL CHECK (plan_id IN ('starter', 'growth', 'scale')),
  status TEXT NOT NULL CHECK (status IN ('active', 'past_due', 'canceled', 'trialing')),
  price_monthly_inr INTEGER NOT NULL,
  stores_allowed INTEGER NOT NULL,
  users_allowed INTEGER, -- NULL denotes Unlimited
  ai_credits_monthly INTEGER NOT NULL,
  current_period_start TIMESTAMPTZ NOT NULL,
  current_period_end TIMESTAMPTZ NOT NULL,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_org_subscription UNIQUE(org_id)
);

-- RLS Policies for Tenant Protection
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view own organization subscription" ON public.subscriptions
  FOR SELECT USING (
    org_id IN (
      SELECT id FROM public.organizations WHERE brand_id IN (
        SELECT id FROM public.business_profiles WHERE user_id = auth.uid()
      )
    )
  );
```

---

## 4. UI/UX Interaction & Shared Animation Architecture

The subscription page is located at [`src/app/(subscription)/subscription/page.tsx`](file:///d:/StartUp/NexoraPad/src/app/(subscription)/subscription/page.tsx).

```mermaid
graph LR
    Plan1["Plan 1: Starter<br/>(1 Store • ₹2,499)"]
    Plan2["Plan 2: Growth<br/>(Default Choice • ₹5,999)"]
    Plan3["Plan 3: Scale<br/>(5 Stores • ₹12,999)"]
    
    Frame["Shared Traveling Highlight Frame<br/>[border-2 border-#008060 + Recommended Marker]"]
    
    Frame -.->|Hover / Focus| Plan1
    Frame ===>|Default State| Plan2
    Frame -.->|Hover / Focus| Plan3
```

### 4.1 Shared Traveling Highlight Engine
- **Hardware Acceleration:** Instead of abrupt CSS class additions on individual cards, an absolutely positioned shared element wraps the active card:
  ```tsx
  <div
    className="hidden md:block absolute pointer-events-none z-20 rounded-[var(--radius-lg)] border-2 border-[var(--primary)] shadow-[0_12px_32px_rgba(0,128,96,0.16)] transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
    style={{
      transform: `translate3d(${frameStyle.left}px, ${frameStyle.top}px, 0)`,
      width: `${frameStyle.width}px`,
      height: `${frameStyle.height}px`,
    }}
  >
    {/* Dynamic Recommended Marker */}
    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[var(--primary)] text-white text-[11px] font-bold tracking-wider uppercase shadow-sm flex items-center gap-1.5">
      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
      <span>Recommended</span>
    </div>
  </div>
  ```
- **Coordinated Marker Movement:** The "Recommended" marker is attached to the moving frame, gliding synchronously with the green border between cards.
- **Receded Default Marker:** When hovering Plan 1 or Plan 3, Plan 2 renders a subtle receded badge (`opacity-70 scale-90 bg-[#FAFBFB] text-muted`), preserving its identity as the baseline recommended tier.
- **Keyboard Navigation:** Each card has `tabIndex={0}` and triggers `setActivePlanId(plan.id)` on `onFocus`.
- **Button Synchronization:** The active card's CTA transitions to `variant="primary"` while inactive cards remain `variant="outline"`.

---

## 5. Security & Route Access Rules

Enforced via Next.js Edge Middleware ([`src/lib/supabase/middleware.ts`](file:///d:/StartUp/NexoraPad/src/lib/supabase/middleware.ts)):
- **Unauthenticated Users:** 307-redirected to `/login?redirect=%2Fsubscription`.
- **Incomplete Onboarding:** 307-redirected to `/onboarding`.
- **Active Subscribed Users:** Directed forward to `/dashboard`.
- Clicking **"Select Plan"** navigates directly to [`/payment?plan=[id]`](file:///d:/StartUp/NexoraPad/src/app/(subscription)/payment/page.tsx).
