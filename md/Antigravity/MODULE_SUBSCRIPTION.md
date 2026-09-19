# Subscription Plans & Tiering Module

> **Executive Summary:** The commercial hub where merchants choose their plan. Features 3 tailored D2C tiers in Indian Rupees (₹ INR), store and seat quota limits, an interactive traveling hover animation, transparent GST billing, and stage gating.

---

## 1. What is this Module? (Plain English)

The **Subscription Plans & Tiering Module** is where brand founders choose the service tier that matches the scale of their e-commerce business.

Direct-to-consumer (D2C) brands come in all sizes:
- A new boutique brand usually has **1 Shopify store** and a small founding team.
- A growing venture might operate **2 to 3 stores** (e.g., separate apparel and accessories brands) with a dedicated marketing team.
- A mature holding company might run **up to 5 stores** with regional warehouses and multiple agencies.

This module makes pricing crystal clear. Founders can compare what is included in each plan, see transparent Indian Rupee (₹) pricing, and select the tier that fits their business before moving to payment.

---

## 2. What Does It Do for the User?

Here is the founder's journey through this module:

```text
[ Onboarding Finished ] ──> [ Compare 3 Tiers ] ──> [ Smooth Interactive Hover ] ──> [ Select Plan ] ──> [ Next: Payment Checkout ]
```

### The 3 Subscription Tiers at a Glance

| Plan Name | Price (₹ / Month) | Stores Allowed | Team Seats | Key Capabilities Included |
| :--- | :--- | :--- | :--- | :--- |
| **Starter** | **₹2,499** | **1 Store** | 2 Seats | • Daily Shopify order & inventory sync<br>• Core gross & net profit dashboard<br>• Standard courier RTO tracking<br>• 500 AI Intelligence credits |
| **Growth** *(Recommended)* | **₹5,999** | **Up to 3 Stores** | 5 Seats | • Hourly sync frequency<br>• Blended Meta/Google ROAS tracking<br>• Customer cohort retention analysis<br>• Automated RTO risk alerts<br>• 2,500 AI Intelligence credits |
| **Scale** | **₹12,999** | **Up to 5 Stores** | 15 Seats | • Real-time live webhook ingestion<br>• Multi-store unified holding consolidation<br>• Custom COGS allocation matrices<br>• Priority Slack/WhatsApp tech support<br>• 10,000 AI Intelligence credits |

---

## 3. User Experience & Interactive Highlights

1. **Fluid Traveling Green Selection Highlight:**
   - Instead of abruptly blinking when a user hovers between plans, a smooth green border and "Recommended" indicator glide continuously between the cards.
   - It feels like a single physical badge traveling smoothly across the screen, creating a premium fintech feel.
2. **De-Emphasized AI Visuals:**
   - Rather than overwhelming founders with confusing AI terminology, the plans focus on real D2C business fundamentals: **store limits, user seats, and profit visibility**. AI capabilities are presented cleanly as credits.
3. **Transparent Indian GST Calculation:**
   - All prices clearly state `+ 18% GST applicable at checkout`. Brand owners with a valid GSTIN know they can claim full Input Tax Credit (ITC).

---

## 4. Under the Hood: Technical Architecture

### 4.1 Plan Selection & State Transition Flow

```mermaid
sequenceDiagram
    autonumber
    actor Founder as Brand Founder
    participant UI as Subscription Page (/subscription)
    participant State as Client State (activePlanId)
    participant Edge as Edge Middleware
    participant Payment as Payment Checkout (/payment)

    Founder->>UI: Hovers or focuses on a plan card
    UI->>State: Updates activePlanId (starter | growth | scale)
    State-->>UI: Smooth hardware-accelerated glide to target card
    Founder->>UI: Clicks "Select Plan" CTA button
    UI->>Payment: Navigates to /payment?plan={planId}
    Payment->>Edge: Inspects session & onboarding status
    Edge-->>Payment: Allows access to payment checkout
```

### 4.2 Shared Traveling Highlight Engine
The dynamic recommendation treatment uses an absolutely positioned HTML element with hardware-accelerated CSS transforms:
- Tracks `activePlanId` ('starter', 'growth', or 'scale').
- Calculates target position using CSS grid coordinates.
- Uses `translate3d()` and custom easing curve `cubic-bezier(0.2, 0.8, 0.2, 1)` for 60fps performance without DOM repaints.
- When the cursor leaves the cards, the highlight smoothly returns to the default **Growth (Recommended)** plan.

---

## 5. Database Schema & Data Blueprint

Subscription states and allocations are tracked in `public.subscriptions`:

### 5.1 Subscriptions Table DDL (`public.subscriptions`)

```sql
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL,                     -- 'starter' | 'growth' | 'scale'
  status TEXT NOT NULL DEFAULT 'inactive',  -- 'inactive' | 'active' | 'past_due' | 'canceled'
  billing_cycle TEXT NOT NULL DEFAULT 'monthly',
  base_price_inr NUMERIC(10, 2) NOT NULL,
  gst_tax_inr NUMERIC(10, 2) NOT NULL,
  total_price_inr NUMERIC(10, 2) NOT NULL,
  store_limit INTEGER NOT NULL,              -- 1, 3, or 5
  team_seats INTEGER NOT NULL,               -- 2, 5, or 15
  ai_credits_monthly INTEGER NOT NULL,       -- 500, 2500, or 10000
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Search Indexes
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON public.subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON public.subscriptions(status);
```

### 5.2 Plan Specification Constants
The pricing matrix is codified in `src/lib/constants/subscriptions.ts`:

```typescript
export interface SubscriptionPlan {
  id: 'starter' | 'growth' | 'scale';
  name: string;
  monthlyPrice: number; // in INR (₹)
  storeLimit: number;
  userLimit: number;
  aiCredits: number;
  isRecommended: boolean;
  features: string[];
}
```

---

## 6. Security, RLS & Edge Route Protection

### Row Level Security (RLS)
The `public.subscriptions` table protects customer subscription data:

```sql
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can only view their own subscription status
CREATE POLICY "Users can view own subscription" ON public.subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- Only backend system services can insert or modify subscriptions
CREATE POLICY "System service can manage subscriptions" ON public.subscriptions
  FOR ALL USING (auth.role() = 'service_role');
```

### Edge Route Guarding Rules
- **Prerequisite Gate:** An authenticated user who has NOT completed onboarding (`onboarding_status != 'completed'`) cannot access `/subscription`. Edge Middleware automatically redirects them to `/onboarding`.
- **Skip Protection:** A user on `/subscription` cannot skip straight to `/dashboard` by manually typing the URL. If `status != 'active'`, Edge Middleware blocks dashboard entry.

---

## 7. Key Files & Code Locations

| Component | File Path | Role |
| :--- | :--- | :--- |
| **Subscription Page** | `src/app/(subscription)/subscription/page.tsx` | Main pricing presentation and interactive plan cards |
| **Plan Constants** | `src/lib/constants/subscriptions.ts` | Source of truth for tier prices, quotas, and capabilities |
| **Edge Guard** | `src/lib/supabase/middleware.ts` | Enforces onboarding completion before accessing plans |
