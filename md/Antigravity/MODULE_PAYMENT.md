# Payment Checkout & Failure Simulation Module

> **Executive Summary:** A resilient fintech checkout interface supporting India’s major payment rails (UPI/QR, Cards, Net Banking). Includes itemized 18% GST invoicing, an automated test harness covering 7 real-world banking failures, and state-locked access control.

---

## 1. What is this Module? (Plain English)

The **Payment Checkout & Failure Simulation Module** is the cashier desk and transaction verification center of NexoraPad.

When a brand founder chooses a subscription plan, they need a fast, secure, and trustworthy checkout experience to activate their account. In Indian e-commerce, payments are unique:
- Over 70% of digital transactions happen over **UPI** (Google Pay, PhonePe, Paytm).
- Banks frequently experience temporary network drops, invalid OTP entries, or server timeouts.

If a checkout system fails silently with a confusing error message, merchants get frustrated and abandon the platform. 

This module provides a polished checkout interface that accepts India's top payment methods, breaks down taxes transparently, and—if a bank happens to decline a transaction—explains exactly why in plain English with a 1-click way to recover.

---

## 2. What Does It Do for the User?

Here is the founder's checkout experience:

```text
[ Select Plan ] ──> [ Review GST Invoice ] ──> [ Choose UPI, Card, or Bank ] ──> [ Click Pay / Simulate ]
                                                                                         │
                       ┌─────────────────────────────────────────────────────────────────┴───────────────────┐
                       ▼                                                                                     ▼
           [ SUCCESSFUL PAYMENT ]                                                                [ FAILED PAYMENT ]
       • Itemized tax invoice receipt                                                        • Plain-English reason
       • Copyable transaction ID                                                             • Recommended recovery step
       • 3-second auto-redirect to Dashboard                                                 • 1-click retry or switch method
```

### Key Payment Rails Supported

1. **UPI & Instant QR Code:**
   - Pay via standard UPI VPA (`founder@okhdfcbank`, `brand@paytm`) or click **Show QR Code** to scan and pay directly with any mobile banking app.
   - Popular handle chips allow fast typing without errors.
2. **Debit & Credit Cards:**
   - Supports Visa, MasterCard, and India's domestic **RuPay** network.
   - Clean 16-digit card formatting, MM/YY expiry auto-slash, and a CVV field with a security shield icon.
3. **Net Banking:**
   - 1-click quick-select for India's top retail banks: **HDFC Bank, ICICI Bank, State Bank of India (SBI), and Axis Bank**.
   - Dropdown access to over 50+ additional Indian scheduled banks.

---

## 3. User Experience & Failure Recovery

### Transparent Indian Tax Invoice
Before entering payment details, the merchant sees an itemized financial summary:
- **Base Plan:** ₹5,999.00
- **Goods & Services Tax (18% GST):** ₹1,079.82
- **Total Payable:** **₹7,078.82**
- *Tax Invoice note:* GSTIN registered merchants can claim 100% Input Tax Credit (ITC).

### The 7 Real-World Failure Scenarios
To ensure NexoraPad never crashes or leaves a merchant stranded during a bank outage, the module includes a built-in simulation harness that tests 7 distinct failure states:

| Error State | What Happened at the Bank? | What the User Sees on Screen | Actionable Recovery Advice |
| :--- | :--- | :--- | :--- |
| **Insufficient Funds** | Account has less balance than the plan cost. | *"Transaction declined due to insufficient funds."* | Try another bank account or select a smaller tier. |
| **Card Expired** | The card\\'s expiry month/year is in the past. | *"Your card has passed its expiration date."* | Please enter a valid, active card. |
| **Bank Server Timeout** | The issuing bank\\'s servers did not reply within 30s. | *"Your bank servers took too long to respond."* | Switch to UPI or try again in a few minutes. |
| **UPI App Timeout** | The user did not approve the UPI collect request in time. | *"UPI payment request timed out on your phone."* | Re-send request or pay with Instant QR code. |
| **Bank Security Decline** | Bank flagged international/recurring mandate. | *"Declined by bank fraud risk engine."* | Contact your bank to enable online D2C transactions. |
| **Invalid OTP** | The 6-digit one-time password was entered incorrectly. | *"The OTP entered was incorrect or expired."* | Click resend OTP or try another method. |
| **Network Dropped** | Merchant\\'s internet disconnected mid-handshake. | *"Connection dropped while securing transaction."* | Check internet connection and tap retry. |

---

## 4. Under the Hood: Technical Architecture

### 4.1 Payment Lifecycle & Fulfillment Flow

```mermaid
sequenceDiagram
    autonumber
    actor Founder as Brand Founder
    participant UI as Payment Checkout (/payment)
    participant Engine as Simulation / Gateway Engine
    participant DB as PostgreSQL Database
    participant Edge as Edge Middleware

    Founder->>UI: Selects Payment Rail & clicks "Pay ₹7,078.82"
    UI->>Engine: Dispatches transaction payload (planId, method, scenario)
    Engine->>Engine: Evaluates scenario (success vs 1 of 7 failure codes)
    
    alt Payment Succeeded
        Engine->>DB: INSERT INTO public.transactions (status = 'success')
        Engine->>DB: UPDATE public.subscriptions (status = 'active')
        Engine-->>UI: Returns { success: true, txnId: 'NEX-TXN-...' }
        UI->>UI: Displays invoice receipt & starts 3-second auto-redirect
        UI->>Edge: Navigates to /dashboard
        Edge->>DB: Verifies active subscription
        Edge-->>UI: Authorizes access to Live Dashboard!
    else Payment Failed
        Engine->>DB: INSERT INTO public.transactions (status = 'failed', error_code = '...')
        Engine-->>UI: Returns { success: false, code: '...', message: '...' }
        UI->>UI: Displays high-contrast failure card with recovery actions
    end
```

---

## 5. Database Schema & Data Blueprint

All financial records and attempts are permanently logged in `public.transactions`:

### 5.1 Transactions Table DDL (`public.transactions`)

```sql
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE SET NULL,
  payment_method TEXT NOT NULL,              -- 'upi' | 'card' | 'netbanking'
  amount_inr NUMERIC(10, 2) NOT NULL,
  gst_tax_inr NUMERIC(10, 2) NOT NULL,
  total_inr NUMERIC(10, 2) NOT NULL,
  status TEXT NOT NULL,                      -- 'success' | 'failed' | 'pending'
  error_code TEXT,                           -- e.g. 'INSUFFICIENT_FUNDS', 'BANK_TIMEOUT'
  error_message TEXT,
  gateway_reference TEXT NOT NULL UNIQUE,     -- 'NEX-TXN-...'
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Search Indexes
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_gateway_ref ON public.transactions(gateway_reference);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON public.transactions(status);
```

---

## 6. Security, RLS & Edge Route Protection

### Row Level Security (RLS)
The `public.transactions` table guarantees financial privacy:

```sql
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Users can only view their own transactions
CREATE POLICY "Users can view own transactions" ON public.transactions
  FOR SELECT USING (auth.uid() = user_id);

-- System services manage transaction records
CREATE POLICY "System service can manage transactions" ON public.transactions
  FOR ALL USING (auth.role() = 'service_role');
```

### Edge Route Guarding Rules
- **No Direct Access Without a Plan:** A user cannot jump directly to `/payment` without selecting a plan. If no plan is detected, Edge Middleware redirects them back to `/subscription`.
- **No URL Tampering to Dashboard:** An unpaid user attempting to bypass checkout by typing `/dashboard` in their browser is caught by Edge Middleware and directed back to `/subscription`.

---

## 7. Key Files & Code Locations

| Component | File Path | Role |
| :--- | :--- | :--- |
| **Payment Page** | `src/app/(subscription)/payment/page.tsx` | Main checkout UI, method tabs, and simulation controls |
| **Invoice Receipt** | `src/app/(subscription)/payment/page.tsx` | Post-payment invoice summary and auto-redirect bar |
| **Failure Card** | `src/app/(subscription)/payment/page.tsx` | Contextual failure alert with recovery buttons |
| **Edge Guard** | `src/lib/supabase/middleware.ts` | Edge route guard enforcing active payment before dashboard entry |
