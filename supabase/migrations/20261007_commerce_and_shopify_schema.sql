-- NexoraPad: Commerce Operations & Shopify Integrations Schema
-- Migration Date: 2026-10-07

-- 1. Products Table
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  sku TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  cost_price NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  selling_price NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  current_stock INTEGER NOT NULL DEFAULT 0,
  reorder_point INTEGER NOT NULL DEFAULT 5,
  external_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_sku UNIQUE(user_id, sku)
);

-- 2. Inventory Logs Table
CREATE TABLE IF NOT EXISTS public.inventory_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  change_qty INTEGER NOT NULL,
  previous_qty INTEGER NOT NULL,
  new_qty INTEGER NOT NULL,
  reason TEXT NOT NULL DEFAULT 'Manual Adjustment',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  order_number TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  customer_phone TEXT,
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  payment_method TEXT NOT NULL DEFAULT 'COD' CHECK (payment_method IN ('COD', 'PREPAID', 'UPI', 'CARD')),
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RTO')),
  external_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_order_number UNIQUE(user_id, order_number)
);

-- 4. Order Items Table
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  unit_cost NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  total_price NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Shipments Table
CREATE TABLE IF NOT EXISTS public.shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  courier TEXT NOT NULL,
  tracking_awb TEXT NOT NULL,
  shipping_fee NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  status TEXT NOT NULL DEFAULT 'SHIPPED' CHECK (status IN ('SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'NDR_FLAGGED', 'RTO_INITIATED', 'RTO_DELIVERED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Marketing Spends Table
CREATE TABLE IF NOT EXISTS public.marketing_spends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  platform TEXT NOT NULL CHECK (platform IN ('META', 'GOOGLE', 'INFLUENCER', 'OTHER')),
  campaign_name TEXT NOT NULL,
  spend_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Store Integrations Table
CREATE TABLE IF NOT EXISTS public.store_integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  platform TEXT NOT NULL DEFAULT 'shopify',
  shop_domain TEXT NOT NULL,
  access_token TEXT NOT NULL,
  api_key TEXT,
  api_secret TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_platform_shop UNIQUE(user_id, platform, shop_domain)
);

-- 8. Enable Row Level Security (RLS) on all tables
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketing_spends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_integrations ENABLE ROW LEVEL SECURITY;

-- 9. RLS Policies
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can view own products') THEN
    CREATE POLICY "Users can view own products" ON public.products FOR SELECT USING (auth.uid() = user_id);
    CREATE POLICY "Users can insert own products" ON public.products FOR INSERT WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "Users can update own products" ON public.products FOR UPDATE USING (auth.uid() = user_id);
    CREATE POLICY "Users can delete own products" ON public.products FOR DELETE USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can view own inventory logs') THEN
    CREATE POLICY "Users can view own inventory logs" ON public.inventory_logs FOR SELECT USING (auth.uid() = user_id);
    CREATE POLICY "Users can insert own inventory logs" ON public.inventory_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can view own orders') THEN
    CREATE POLICY "Users can view own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id);
    CREATE POLICY "Users can insert own orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "Users can update own orders" ON public.orders FOR UPDATE USING (auth.uid() = user_id);
    CREATE POLICY "Users can delete own orders" ON public.orders FOR DELETE USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can view own order items') THEN
    CREATE POLICY "Users can view own order items" ON public.order_items FOR SELECT USING (auth.uid() = user_id);
    CREATE POLICY "Users can insert own order items" ON public.order_items FOR INSERT WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "Users can update own order items" ON public.order_items FOR UPDATE USING (auth.uid() = user_id);
    CREATE POLICY "Users can delete own order items" ON public.order_items FOR DELETE USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can view own shipments') THEN
    CREATE POLICY "Users can view own shipments" ON public.shipments FOR SELECT USING (auth.uid() = user_id);
    CREATE POLICY "Users can insert own shipments" ON public.shipments FOR INSERT WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "Users can update own shipments" ON public.shipments FOR UPDATE USING (auth.uid() = user_id);
    CREATE POLICY "Users can delete own shipments" ON public.shipments FOR DELETE USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can view own marketing spends') THEN
    CREATE POLICY "Users can view own marketing spends" ON public.marketing_spends FOR SELECT USING (auth.uid() = user_id);
    CREATE POLICY "Users can insert own marketing spends" ON public.marketing_spends FOR INSERT WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "Users can update own marketing spends" ON public.marketing_spends FOR UPDATE USING (auth.uid() = user_id);
    CREATE POLICY "Users can delete own marketing spends" ON public.marketing_spends FOR DELETE USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can view own store integrations') THEN
    CREATE POLICY "Users can view own store integrations" ON public.store_integrations FOR SELECT USING (auth.uid() = user_id);
    CREATE POLICY "Users can insert own store integrations" ON public.store_integrations FOR INSERT WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "Users can update own store integrations" ON public.store_integrations FOR UPDATE USING (auth.uid() = user_id);
    CREATE POLICY "Users can delete own store integrations" ON public.store_integrations FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

-- 10. Automated Inventory Deduction Trigger Function
CREATE OR REPLACE FUNCTION public.deduct_inventory_on_order_item()
RETURNS TRIGGER AS $$
DECLARE
  v_current_stock INTEGER;
BEGIN
  SELECT current_stock INTO v_current_stock
  FROM public.products
  WHERE id = NEW.product_id;

  IF FOUND THEN
    UPDATE public.products
    SET current_stock = GREATEST(0, current_stock - NEW.quantity),
        updated_at = NOW()
    WHERE id = NEW.product_id;

    INSERT INTO public.inventory_logs (product_id, user_id, change_qty, previous_qty, new_qty, reason)
    VALUES (
      NEW.product_id,
      NEW.user_id,
      -NEW.quantity,
      v_current_stock,
      GREATEST(0, v_current_stock - NEW.quantity),
      'Order #' || COALESCE((SELECT order_number FROM public.orders WHERE id = NEW.order_id), NEW.order_id::text)
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_deduct_inventory_on_order_item ON public.order_items;
CREATE TRIGGER trigger_deduct_inventory_on_order_item
  AFTER INSERT ON public.order_items
  FOR EACH ROW
  EXECUTE FUNCTION public.deduct_inventory_on_order_item();
