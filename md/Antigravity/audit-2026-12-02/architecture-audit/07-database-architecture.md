# Database Architecture

## Overview
PostgreSQL 17.6 on Supabase (Tokyo `ap-northeast-1`, Project `slivwfvsnchqdumljppj`) with Row Level Security (RLS) enforcing multi-tenant isolation via `user_id` (references `profiles.id` → `auth.users.id`).

---

## Tables (10 Total)

### 1. `profiles` — User Profile (1:1 with auth.users)
```sql
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  role_title TEXT,
  onboarding_status TEXT NOT NULL DEFAULT 'in_progress', -- 'in_progress', 'completed'
  current_step INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```
**RLS Policies:**
- `Users can view own profile` — SELECT USING (auth.uid() = id)
- `Users can update own profile` — UPDATE USING (auth.uid() = id)
- `Users can insert own profile` — INSERT WITH CHECK (auth.uid() = id)
- `Users can delete own profile` — DELETE USING (auth.uid() = id)

**Trigger:** `handle_new_user()` — AFTER INSERT OR UPDATE on `auth.users` → auto-creates/updates profile

---

### 2. `business_profiles` — Merchant Business Identity
```sql
CREATE TABLE public.business_profiles (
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
```
**RLS Policies:** All operations restricted to `auth.uid() = user_id`

---

### 3. `products` — Product Catalog
```sql
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  sku TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  cost_price NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  selling_price NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  current_stock INTEGER NOT NULL DEFAULT 0,
  reorder_point INTEGER NOT NULL DEFAULT 5,
  external_id TEXT, -- Shopify product_id mapping
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_sku UNIQUE(user_id, sku)
);
```
**RLS Policies:** All operations restricted to `auth.uid() = user_id`

---

### 4. `inventory_logs` — Immutable Stock Audit Trail
```sql
CREATE TABLE public.inventory_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  change_qty INTEGER NOT NULL,
  previous_qty INTEGER NOT NULL,
  new_qty INTEGER NOT NULL,
  reason TEXT NOT NULL DEFAULT 'Manual Adjustment',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```
**RLS Policies:** SELECT/INSERT restricted to `auth.uid() = user_id`

---

### 5. `orders` — Customer Orders
```sql
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  order_number TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  customer_phone TEXT,
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  payment_method TEXT NOT NULL DEFAULT 'COD' CHECK (payment_method IN ('COD', 'PREPAID', 'UPI', 'CARD')),
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RTO')),
  external_id TEXT, -- Shopify order_id mapping
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_order_number UNIQUE(user_id, order_number)
);
```
**RLS Policies:** All operations restricted to `auth.uid() = user_id`

---

### 6. `order_items` — Order Line Items
```sql
CREATE TABLE public.order_items (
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
```
**RLS Policies:** All operations restricted to `auth.uid() = user_id`

**Trigger:** `deduct_inventory_on_order_item()` — AFTER INSERT → updates `products.current_stock` + writes `inventory_logs`

---

### 7. `shipments` — Courier Shipments
```sql
CREATE TABLE public.shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  courier TEXT NOT NULL,
  tracking_awb TEXT NOT NULL,
  shipping_fee NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  status TEXT NOT NULL DEFAULT 'SHIPPED' CHECK (status IN ('SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'NDR_FLAGGED', 'RTO_INITIATED', 'RTO_DELIVERED')),
  -- Shiprocket extensions:
  shiprocket_shipment_id TEXT,
  shiprocket_order_id TEXT,
  courier_company_id INTEGER,
  tracking_url TEXT,
  estimated_delivery TIMESTAMPTZ,
  pickup_scheduled_date TIMESTAMPTZ,
  delivered_date TIMESTAMPTZ,
  ndr_status TEXT,
  ndr_reason TEXT,
  rto_reason TEXT,
  raw_tracking_data JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```
**RLS Policies:** All operations restricted to `auth.uid() = user_id`

---

### 8. `marketing_spends` — Ad Spend Ledger
```sql
CREATE TABLE public.marketing_spends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  platform TEXT NOT NULL CHECK (platform IN ('META', 'GOOGLE', 'INFLUENCER', 'OTHER')),
  campaign_name TEXT NOT NULL,
  spend_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```
**RLS Policies:** All operations restricted to `auth.uid() = user_id`

---

### 9. `store_integrations` — Platform Connections
```sql
CREATE TABLE public.store_integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  platform TEXT NOT NULL DEFAULT 'shopify', -- 'shopify', 'razorpay', 'shiprocket'
  shop_domain TEXT NOT NULL, -- Shopify domain
  access_token TEXT NOT NULL, -- Encrypted JSON: {cipherText, iv, authTag, salt}
  api_key TEXT, -- Shopify Client ID / Razorpay Key ID / Shiprocket email
  api_secret TEXT, -- Shopify Client Secret / Razorpay Key Secret / Shiprocket password (encrypted)
  is_active BOOLEAN NOT NULL DEFAULT true,
  status TEXT NOT NULL DEFAULT 'connected', -- 'connected', 'incomplete_scopes'
  scopes_granted TEXT[] DEFAULT '{}', -- Granted OAuth scopes
  missing_scopes TEXT[] DEFAULT '{}', -- Missing mandatory scopes
  last_synced_at TIMESTAMPTZ,
  webhook_secret TEXT, -- Razorpay/Shiprocket webhook secret
  metadata JSONB DEFAULT '{}'::jsonb, -- Extensible platform-specific data
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_platform_shop UNIQUE(user_id, platform, shop_domain)
);
```
**RLS Policies:** All operations restricted to `auth.uid() = user_id`

**Indexes:**
- `idx_store_integrations_status` ON (user_id, status)
- `idx_store_integrations_platform` ON (user_id, platform)

---

### 10. `payments` — Payment Reconciliation
```sql
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  gateway TEXT NOT NULL DEFAULT 'razorpay' CHECK (gateway IN ('razorpay', 'stripe', 'cashfree', 'cod', 'manual')),
  payment_id TEXT NOT NULL, -- Razorpay payment_id
  razorpay_order_id TEXT,
  amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL CHECK (status IN ('authorized', 'captured', 'refunded', 'failed')),
  method TEXT, -- card, netbanking, upi, wallet
  bank TEXT,
  wallet TEXT,
  vpa TEXT, -- UPI VPA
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
```
**RLS Policies:** All operations restricted to `auth.uid() = user_id`

**Indexes:**
- `idx_payments_user_id` ON (user_id)
- `idx_payments_order_id` ON (order_id)
- `idx_payments_payment_id` ON (payment_id)
- `idx_payments_status` ON (status)

---

## Relationships (ER Diagram)

```
profiles (1) ──────< (1) business_profiles
profiles (1) ──────< (M) products
profiles (1) ──────< (M) inventory_logs
profiles (1) ──────< (M) orders
profiles (1) ──────< (M) order_items
profiles (1) ──────< (M) shipments
profiles (1) ──────< (M) marketing_spends
profiles (1) ──────< (M) store_integrations
profiles (1) ──────< (M) payments

products (1) ──────< (M) order_items [FK: product_id, ON DELETE RESTRICT]
products (1) ──────< (M) inventory_logs [FK: product_id, ON DELETE CASCADE]

orders (1) ──────< (M) order_items [FK: order_id, ON DELETE CASCADE]
orders (1) ──────< (1) shipments [FK: order_id, ON DELETE CASCADE]
orders (1) ──────< (M) payments [FK: order_id, ON DELETE SET NULL]

store_integrations (M) ──────> (1) profiles [FK: user_id]
payments (M) ──────> (1) orders [FK: order_id]
payments (M) ──────> (1) profiles [FK: user_id]
```

---

## Row Level Security (RLS) Enforcement

**Pattern:** Every table has 4 policies (SELECT, INSERT, UPDATE, DELETE) all using `auth.uid() = user_id` (or `id` for profiles).

**Verification:** 
- All 10 tables have `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`
- All 10 tables have 4 policies each (40 total)
- Middleware ensures `auth.uid()` is set before protected routes
- Admin client (service role) bypasses RLS for webhooks

**Cross-Tenant Protection:**
- `store_integrations` unique constraint on `(user_id, platform, shop_domain)` prevents duplicate connections
- `ShopifyContextEnforcer.forStore()` validates ownership before GraphQL queries
- All service functions accept `SupabaseClient` with user context

---

## Triggers & Functions

### `handle_new_user()` — Auth User Provisioning
```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (new.id, new.email, COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''))
  ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email,
      full_name = CASE WHEN profiles.full_name IS NULL OR profiles.full_name = '' THEN EXCLUDED.full_name ELSE profiles.full_name END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE OF email, raw_user_meta_data ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### `deduct_inventory_on_order_item()` — Automated Stock Deduction
```sql
CREATE OR REPLACE FUNCTION public.deduct_inventory_on_order_item()
RETURNS TRIGGER AS $$
DECLARE v_current_stock INTEGER;
BEGIN
  SELECT current_stock INTO v_current_stock FROM public.products WHERE id = NEW.product_id;
  IF FOUND THEN
    UPDATE public.products
    SET current_stock = GREATEST(0, current_stock - NEW.quantity), updated_at = NOW()
    WHERE id = NEW.product_id;
    INSERT INTO public.inventory_logs (product_id, user_id, change_qty, previous_qty, new_qty, reason)
    VALUES (NEW.product_id, NEW.user_id, -NEW.quantity, v_current_stock, GREATEST(0, v_current_stock - NEW.quantity), 'Order #' || COALESCE((SELECT order_number FROM public.orders WHERE id = NEW.order_id), NEW.order_id::text));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_deduct_inventory_on_order_item
  AFTER INSERT ON public.order_items
  FOR EACH ROW EXECUTE FUNCTION public.deduct_inventory_on_order_item();
```

---

## Migrations History

| Migration File | Date | Description |
|----------------|------|-------------|
| `20260915_auth_onboarding_schema.sql` | 2026-09-15 | profiles, business_profiles, RLS, auth trigger |
| `20260924_commerce_operations_schema.sql` | 2026-09-24 | products, inventory_logs, orders, order_items, shipments, marketing_spends, RLS, inventory trigger |
| `20261007_commerce_and_shopify_schema.sql` | 2026-10-07 | Extended schema: external_id fields, store_integrations, RLS policies (idempotent) |
| `20261011_shopify_scopes_and_connection_states.sql` | 2026-10-11 | Added status, scopes_granted, missing_scopes to store_integrations |
| `20261113_razorpay_shiprocket_integration.sql` | 2026-11-13 | payments table, Shiprocket extensions to shipments, store_integrations webhook_secret/metadata |

---

## Indexes Summary

| Table | Indexes |
|-------|---------|
| `profiles` | PK (id), FK (auth.users) |
| `business_profiles` | PK (id), UNIQUE (user_id), FK (profiles) |
| `products` | PK (id), UNIQUE (user_id, sku), FK (profiles) |
| `inventory_logs` | PK (id), FK (products, profiles) |
| `orders` | PK (id), UNIQUE (user_id, order_number), FK (profiles) |
| `order_items` | PK (id), FK (orders CASCADE, products RESTRICT, profiles) |
| `shipments` | PK (id), FK (orders CASCADE, profiles), idx_shipments_awb (tracking_awb), idx_shipments_shiprocket_id (shiprocket_shipment_id) |
| `marketing_spends` | PK (id), FK (profiles) |
| `store_integrations` | PK (id), UNIQUE (user_id, platform, shop_domain), FK (profiles), idx_store_integrations_status (user_id, status), idx_store_integrations_platform (user_id, platform) |
| `payments` | PK (id), UNIQUE (user_id, payment_id), FK (orders SET NULL, profiles), idx_payments_user_id, idx_payments_order_id, idx_payments_payment_id, idx_payments_status |

---

## Generated Columns

| Table | Column | Expression |
|-------|--------|------------|
| `payments` | `net_amount` | `GENERATED ALWAYS AS (amount - fee - tax) STORED` |

---

## Data Types & Constraints

### Enums (CHECK Constraints)
| Table | Column | Allowed Values |
|-------|--------|----------------|
| `orders` | `payment_method` | 'COD', 'PREPAID', 'UPI', 'CARD' |
| `orders` | `status` | 'PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RTO' |
| `order_items` | `quantity` | > 0 |
| `shipments` | `status` | 'SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'NDR_FLAGGED', 'RTO_INITIATED', 'RTO_DELIVERED' |
| `marketing_spends` | `platform` | 'META', 'GOOGLE', 'INFLUENCER', 'OTHER' |
| `store_integrations` | `platform` | 'shopify', 'razorpay', 'shiprocket' (enforced by convention) |
| `payments` | `gateway` | 'razorpay', 'stripe', 'cashfree', 'cod', 'manual' |
| `payments` | `status` | 'authorized', 'captured', 'refunded', 'failed' |
| `business_profiles` | `id_type` | 'GSTIN', 'PAN' |

---

## JSONB Columns

| Table | Column | Purpose |
|-------|--------|---------|
| `store_integrations` | `metadata` | Extensible platform-specific data (Razorpay/Shiprocket config) |
| `shipments` | `raw_tracking_data` | Full Shiprocket webhook payload for audit |
| `payments` | `raw_payload` | Full Razorpay payment object for reconciliation |

---

## Connection & Performance

| Aspect | Configuration |
|--------|---------------|
| **Pooling** | Supabase PgBouncer (transaction mode) |
| **Region** | Tokyo (ap-northeast-1) |
| **Max Connections** | 100 (Supabase managed) |
| **RLS Overhead** | ~1-2ms per query (auth.uid() index lookup) |
| **Query Timeouts** | 2.5-4.5s via Promise.race in service layer |
| **Fallback Latency** | <50ms (demo mode returns static data) |

---

## Backup & Recovery

| Aspect | Configuration |
|--------|---------------|
| **Backups** | Supabase daily automated (7-day retention on free tier) |
| **Point-in-Time Recovery** | Available on paid plans |
| **Manual Dump** | `pg_dump` via Supabase CLI |
| **Migration Safety** | All migrations idempotent (IF NOT EXISTS, DO $$ BEGIN ... END $$) |

---

## Known Database Limitations

1. **No Read Replicas** — Single-region (Tokyo) only
2. **Free Tier Pause** — DB pauses after 7 days inactivity (handled by 4.5s timeout + demo mode)
3. **No Partitioning** — Tables small enough currently (<10k rows expected per tenant)
4. **Service Role in Webhooks** — Admin client bypasses RLS (necessary for webhook processing)
5. **Generated Column** — `payments.net_amount` stored (good for queries, uses disk)