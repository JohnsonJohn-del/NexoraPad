-- NexoraPad: Razorpay Payments & Shiprocket Logistics Integration Schema
-- Migration Date: 2026-11-13
-- Enables full tri-platform commerce integration with Shopify, Razorpay, and Shiprocket

-- 1. Payments Table (Razorpay & Multi-Gateway Reconciliation)
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  gateway TEXT NOT NULL DEFAULT 'razorpay' CHECK (gateway IN ('razorpay', 'stripe', 'cashfree', 'cod', 'manual')),
  payment_id TEXT NOT NULL,
  razorpay_order_id TEXT,
  amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL CHECK (status IN ('authorized', 'captured', 'refunded', 'failed')),
  method TEXT,
  bank TEXT,
  wallet TEXT,
  vpa TEXT,
  fee NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  tax NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  net_amount NUMERIC(12,2) GENERATED ALWAYS AS (amount - fee - tax) STORED,
  error_code TEXT,
  error_description TEXT,
  raw_payload JSONB DEFAULT '{}'::jsonb,
  settled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_payment_id UNIQUE(user_id, payment_id)
);

-- 2. Extend Shipments Table for Shiprocket Courier Logistics
ALTER TABLE public.shipments 
  ADD COLUMN IF NOT EXISTS shiprocket_shipment_id TEXT,
  ADD COLUMN IF NOT EXISTS shiprocket_order_id TEXT,
  ADD COLUMN IF NOT EXISTS courier_company_id INTEGER,
  ADD COLUMN IF NOT EXISTS tracking_url TEXT,
  ADD COLUMN IF NOT EXISTS estimated_delivery TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS pickup_scheduled_date TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS delivered_date TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS ndr_status TEXT,
  ADD COLUMN IF NOT EXISTS ndr_reason TEXT,
  ADD COLUMN IF NOT EXISTS rto_reason TEXT,
  ADD COLUMN IF NOT EXISTS raw_tracking_data JSONB DEFAULT '{}'::jsonb;

-- 3. Extend Store Integrations Table for Multi-Platform Storage (Razorpay & Shiprocket)
ALTER TABLE public.store_integrations
  ADD COLUMN IF NOT EXISTS webhook_secret TEXT,
  ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

-- 4. Enable Row Level Security (RLS) on Payments Table
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for Payments
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can view own payments') THEN
    CREATE POLICY "Users can view own payments" ON public.payments FOR SELECT USING (auth.uid() = user_id);
    CREATE POLICY "Users can insert own payments" ON public.payments FOR INSERT WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "Users can update own payments" ON public.payments FOR UPDATE USING (auth.uid() = user_id);
    CREATE POLICY "Users can delete own payments" ON public.payments FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

-- 6. Indexes for High-Speed Operational Lookups & Reconciliation
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON public.payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON public.payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_payment_id ON public.payments(payment_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);
CREATE INDEX IF NOT EXISTS idx_shipments_awb ON public.shipments(tracking_awb);
CREATE INDEX IF NOT EXISTS idx_shipments_shiprocket_id ON public.shipments(shiprocket_shipment_id);
CREATE INDEX IF NOT EXISTS idx_store_integrations_platform ON public.store_integrations(user_id, platform);

