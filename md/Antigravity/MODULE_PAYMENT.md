# Payment & Checkout Simulation Module — Technical Specification

**Document Type:** Module Technical Specification  
**Location:** `md/Antigravity/MODULE_PAYMENT.md`  
**Status:** Implemented & Verified in Production  
**Version:** 1.0  
**Target Systems:** Next.js 16 (App Router) • Supabase PostgreSQL 17.6  
**Theme Standard:** Commerce Rail (`#008060` / `#FFFFFF`)  
**Related ADRs:** ADR-007, ADR-008, ADR-009  

---

## 1. Executive Summary & Business Objective

The **Payment & Checkout Simulation Module** handles transaction authorization, billing calculations, and subscription activation for D2C brand founders. It bridges plan selection (`/subscription`) with the merchant dashboard (`/dashboard`).

### Core Objectives
1. **Decoupled Gateway Abstraction:** Implement a modular simulation layer that mirrors production payment gateways (Razorpay, Stripe) with realistic latency, transaction IDs, and failure recovery paths.
2. **7 Distinguishable Banking Failure Scenarios:** Prevent generic "Payment Failed" dead-ends by diagnosing the exact banking root cause and providing actionable recovery triggers.
3. **High-Trust Fintech UI:** Deliver a bright, polished checkout interface adhering to Commerce Rail standards with realistic payment inputs for Indian commerce (UPI/QR, Cards, Net Banking).
4. **Official Digital Tax Invoices:** Provide itemized B2B receipts with CGST and SGST breakdowns, transaction reference IDs, and instant activation.

---

## 2. Decoupled Payment Simulation Architecture

The simulation engine is completely isolated in [`src/lib/payment/payment-simulation.ts`](file:///d:/StartUp/NexoraPad/src/lib/payment/payment-simulation.ts). Production gateways can replace this simulator without altering any subscription UI components.

```mermaid
sequenceDiagram
    autonumber
    actor Founder as Merchant Founder
    participant UI as /payment (Checkout Page)
    participant Engine as processPayment() (Simulation Engine)
    participant SupaAuth as Supabase Auth (Metadata)
    participant Postgres as PostgreSQL (Slivwfvsnchqdumljppj)
    
    Founder->>UI: Select Payment Method & Click "Pay ₹7,079"
    UI->>Engine: processPayment(request)
    Note over Engine: Simulated 1,200ms Network & Gateway Latency
    
    alt Simulation Mode: success
        Engine-->>UI: { success: true, transactionId: "NX-PAY-XXXXXX", paidAt }
        UI->>SupaAuth: updateUser({ data: { subscription_status: 'active', ... } })
        UI-->>Founder: Show Digital Tax Receipt & Start 3s Auto-Redirect
        UI->>UI: Redirect to /dashboard
    else Simulation Mode: failure (e.g. payment_declined, insufficient_funds)
        Engine-->>UI: { success: false, error: PaymentErrorInfo }
        UI-->>Founder: Render Contextual Error Alert with Action Button
    end
```

---

## 3. Catalog of Distinguishable Failure Modes

The module codifies 7 distinct, real-world banking edge cases:

| Error Key | Display Title | Merchant-Facing Message | Suggested Action CTA |
| :--- | :--- | :--- | :--- |
| `payment_declined` | **Payment Declined by Bank** | Your issuing bank or UPI application declined the transaction. Check card limits or try UPI. | *Try Another Payment Method* |
| `insufficient_funds` | **Insufficient Account Balance** | The account does not have sufficient balance to authorize this subscription fee. | *Try Another Payment Method* |
| `network_error` | **Network Connection Lost** | Network connection dropped during gateway transmission. No money was deducted. | *Retry Payment* |
| `gateway_error` | **Payment Gateway Unavailable** | The payment processor is undergoing scheduled banking settlement. | *Try Again Later* |
| `timeout` | **Transaction Timed Out** | Banking authorization window timed out before 2-factor OTP verification. | *Retry Verification* |
| `cancelled` | **Payment Cancelled by User** | The payment authorization window was closed before completion. | *Return to Payment* |
| `unknown` | **General Processing Exception** | An unexpected error occurred while communicating with the banking network. | *Retry Payment* |

---

## 4. Database Schema & Data Modeling

### 4.1 TypeScript Data Contracts (`src/lib/payment/payment-simulation.ts`)

```typescript
export type PaymentErrorReason =
  | 'payment_declined'
  | 'insufficient_funds'
  | 'network_error'
  | 'gateway_error'
  | 'timeout'
  | 'cancelled'
  | 'unknown';

export interface PaymentSimulationRequest {
  planId: string;
  planName: string;
  amountINR: number;
  paymentMethod: 'upi' | 'card' | 'netbanking';
  customerEmail: string;
  customerName?: string;
  simulationMode?: 'success' | PaymentErrorReason;
}

export interface PaymentSimulationResponse {
  success: boolean;
  transactionId?: string;
  paidAt?: string;
  planId?: string;
  amountINR?: number;
  paymentMethod?: string;
  error?: PaymentErrorInfo;
}
```

### 4.2 Relational Database Schema Blueprint (`public.transactions`)

Persistent transaction records and billing history are modeled in PostgreSQL:

```sql
-- 3. Transactions Table (Commercial Invoices & Ledger)
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_ref TEXT NOT NULL UNIQUE, -- e.g. 'NX-PAY-B2A8C1'
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  plan_id TEXT NOT NULL CHECK (plan_id IN ('starter', 'growth', 'scale')),
  subtotal_inr INTEGER NOT NULL,
  tax_inr INTEGER NOT NULL, -- 18% GST
  total_amount_inr INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  payment_method TEXT NOT NULL CHECK (payment_method IN ('upi', 'card', 'netbanking')),
  gateway_provider TEXT NOT NULL DEFAULT 'simulation', -- 'simulation' | 'razorpay' | 'stripe'
  status TEXT NOT NULL CHECK (status IN ('success', 'failed', 'pending', 'refunded')),
  error_code TEXT,
  error_message TEXT,
  invoice_url TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- B-Tree Indexes for Billing Audits & Customer Support Lookups
CREATE INDEX IF NOT EXISTS idx_transactions_org_id ON public.transactions(org_id);
CREATE INDEX IF NOT EXISTS idx_transactions_transaction_ref ON public.transactions(transaction_ref);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON public.transactions(status);

-- RLS Tenant Security
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view transactions for their organization" ON public.transactions
  FOR SELECT USING (
    org_id IN (
      SELECT id FROM public.organizations WHERE brand_id IN (
        SELECT id FROM public.business_profiles WHERE user_id = auth.uid()
      )
    )
  );
```

---

## 5. UI/UX & Fintech Checkout Architecture

Implemented at [`src/app/(subscription)/payment/page.tsx`](file:///d:/StartUp/NexoraPad/src/app/(subscription)/payment/page.tsx):

### 5.1 Interactive Payment Methods
1. **UPI / QR:**
   - Input for Virtual Payment Address (VPA) with real-time "Verified" indicator.
   - Quick-select pill chips for popular Indian handles: `@okhdfcbank`, `@okicici`, `@paytm`, `@ybl`.
   - Dynamic QR Code view with high-density visual simulation for PhonePe/GPay scanning.
2. **Debit & Credit Cards:**
   - 16-digit formatted card input with Visa / RuPay / MasterCard badges.
   - Expiry date (`MM/YY`) and security CVV with lock icon.
3. **Net Banking:**
   - Quick-select cards for top Indian retail banks: **HDFC Bank**, **ICICI Bank**, **State Bank of India (SBI)**, and **Axis Bank**.
   - Searchable select for 50+ secondary Indian banks.

### 5.2 Sandbox Simulation Controls
- Embedded QA control panel allowing manual selection of `✅ Simulate Successful Payment` or any of the 7 specific failure states.
- Authorizes instantly without storing or exposing real payment credentials.

### 5.3 High-Trust Confirmation Receipt (Success State)
- Itemized receipt card displaying Transaction Reference ID with **1-click clipboard copy**.
- Itemized breakdown: Plan Fee + CGST (9%) + SGST (9%) = Total Amount Paid.
- Visual countdown progress bar with 3-second auto-redirection to [`/dashboard`](file:///d:/StartUp/NexoraPad/src/app/(dashboard)/dashboard/page.tsx).

---

## 6. Edge Route Protection & Middleware Enforcement

Enforced by Next.js Edge Middleware ([`src/lib/supabase/middleware.ts`](file:///d:/StartUp/NexoraPad/src/lib/supabase/middleware.ts)):
- **Direct URL Access Blocked:** Users without active authentication are immediately 307-redirected to `/login?redirect=%2Fpayment`.
- **Incomplete Onboarding Blocked:** Users who have not completed business profile setup are 307-redirected to `/onboarding`.
- **Active Subscription State:** When payment succeeds, `subscription_status: 'active'` is synced to `auth.users.raw_user_meta_data`, granting instant, permanent access to `/dashboard`.
