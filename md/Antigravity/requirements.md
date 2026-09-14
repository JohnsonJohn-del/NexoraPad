# NexoraPad — Supabase Setup & Technical Requirements Checklist

**Project:** NexoraPad (Unified Commerce Intelligence SaaS / D2C Growth OS)  
**Database Engine:** PostgreSQL 17.6 (Supabase)  
**Date:** September 2026  
**Status:** In Progress / Setup Phase  

---

## 1. Live Supabase Project Details (Auto-Configured)

| Parameter | Value / Status | Notes |
| :--- | :--- | :--- |
| **Project Name** | `NexoraPad` | Connected via Supabase MCP |
| **Project Reference (`project_id`)** | `slivwfvsnchqdumljppj` | Active & Healthy |
| **Database Host** | `db.slivwfvsnchqdumljppj.supabase.co` | PostgreSQL 17.6 |
| **Region** | `ap-northeast-1` (Tokyo) | |
| **Project URL** | `https://slivwfvsnchqdumljppj.supabase.co` | Active |
| **Publishable Key (Modern)** | `sb_publishable_kggRxt-2dpCIhnjL7BkfNQ_FarTzLU1` | Ready for Client-Side SDK |
| **Anon Key (Legacy JWT)** | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` | Available for fallback compatibility |

---

## 2. Supabase Data Architecture Blueprint

Based on the [PRD v0.1](file:///d:/StartUp/NexoraPad/md/Antigravity/Unified%20Commerce%20Intelligence%20SaaS%20%E2%80%94%20Product%20Requirements%20Document%20v0.1.md) and [Technical Requirements](file:///d:/StartUp/NexoraPad/md/Antigravity/Technical%20Requirements%20%E2%80%94%20D2C%20Growth%20OS.md), the database schema will be structured into the following domains:

```text
                               ┌─────────────────────────┐
                               │  organizations / brands │ (1 GST / 1 Brand)
                               └────────────┬────────────┘
                                            │
            ┌───────────────────────────────┼───────────────────────────────┐
            │                               │                               │
 ┌──────────▼──────────┐         ┌──────────▼──────────┐         ┌──────────▼──────────┐
 │     Storefront      │         │     Advertising     │         │      Logistics      │
 │  (Shopify Stores)   │         │ (Meta / Google Ads) │         │ (Shiprocket/Courier)│
 └──────────┬──────────┘         └──────────┬──────────┘         └──────────┬──────────┘
            │                               │                               │
 ┌──────────▼──────────┐         ┌──────────▼──────────┐         ┌──────────▼──────────┐
 │  products & orders  │         │  campaigns & spend  │         │ shipments, RTO, NDR │
 └──────────┬──────────┘         └──────────┬──────────┘         └──────────┬──────────┘
            │                               │                               │
            └───────────────────────────────┼───────────────────────────────┘
                                            │
                               ┌────────────▼────────────┐
                               │  analytics_snapshots    │ (Hourly / Daily rollups)
                               │  insights_and_alerts    │ (AI-driven alerts)
                               └─────────────────────────┘
```

### Planned Database Tables:
1. **Tenancy & Access:**
   - `organizations` (id, name, gst_number, currency, timezone, plan, created_at)
   - `organization_members` (id, org_id, user_id, role, created_at)
   - `user_profiles` (id -> auth.users.id, full_name, email, phone, avatar_url)
2. **Platform Integrations:**
   - `integrations` (id, org_id, provider ['shopify', 'meta_ads', 'razorpay', 'shiprocket', etc.], status, credentials_encrypted, webhook_secret, sync_status, last_synced_at)
3. **Commerce & Inventory:**
   - `products` (id, org_id, integration_id, external_product_id, title, handle, vendor, product_type, status, tags, cogs_amount)
   - `product_variants` (id, product_id, org_id, sku, barcode, price, compare_at_price, cogs, stock_quantity, inventory_item_id)
   - `orders` (id, org_id, integration_id, external_order_id, order_number, processed_at, financial_status, fulfillment_status, currency, total_price, subtotal_price, total_discounts, total_tax, total_shipping, customer_email, customer_phone, shipping_pincode, cancellation_reason, cancelled_at)
   - `order_items` (id, order_id, product_id, variant_id, org_id, sku, quantity, unit_price, total_discount, total_tax, cogs_total)
4. **Marketing & Ad Spend:**
   - `ad_campaigns` (id, org_id, platform ['meta', 'google'], campaign_id, name, status, daily_budget)
   - `ad_metrics_daily` (id, org_id, campaign_id, date, spend, impressions, clicks, ctr, cpc, purchases, purchase_value, roas)
5. **Logistics & Fulfillment:**
   - `shipments` (id, org_id, order_id, courier_name, tracking_number, status, shipping_cost, dispatched_at, delivered_at, rto_initiated_at, rto_delivered_at, ndr_reason)
6. **Payments & Cashflow:**
   - `payment_transactions` (id, org_id, order_id, gateway, transaction_id, amount, fee, status, error_code, failure_reason)
7. **Intelligence & Insights:**
   - `daily_metrics_rollup` (id, org_id, date, gross_revenue, net_revenue, total_ad_spend, blended_roas, cogs_total, shipping_cost_total, rto_loss, net_profit, order_count, rto_count)
   - `system_insights` (id, org_id, category ['profit_leak', 'inventory_stockout', 'ad_waste', 'rto_spike'], severity ['info', 'warning', 'critical'], title, description, recommended_action, is_resolved)

---

## 3. Required Inputs & Setup Items From You

Please review and provide inputs for the following items so we can complete configuration:

### 🔑 A. Supabase Service Role Key (Backend Ingestion & Migrations)
- [ ] **Service Role Key (`SUPABASE_SERVICE_ROLE_KEY`)**:
  * *Where to find:* Supabase Dashboard $\rightarrow$ **Project Settings** $\rightarrow$ **API** $\rightarrow$ `service_role` (secret) key.
  * *Needed for:* Webhook handlers (e.g. Shopify incoming webhooks), backend sync workers, and bypass-RLS operations.

---

### 🔐 B. Authentication & Access Settings
- [ ] **Auth Providers Required**:
  - [x] Email + Password (Default)
  - [ ] Magic Link (Passwordless OTP)
  - [ ] Google OAuth *(Requires Google Cloud OAuth Client ID & Secret)*
  - [ ] Shopify OAuth *(For Shopify App Store embedded login)*
- [ ] **Site URL & Redirect URLs**:
  - Local: `http://localhost:3000` (and `http://localhost:3000/auth/callback`)
  - Production: *(Pending domain assignment)*

---

### 🛍️ C. Shopify Integration Credentials (P0 Integration)
- [ ] **Shopify App Type**:
  - **Option 1 (Recommended for Custom Brand):** Shopify Custom App / Admin API Access Token (Direct store connection).
  - **Option 2 (Public Multi-Tenant App):** Shopify Partner App (Client ID, Client Secret, App URL, Scopes: `read_products`, `read_orders`, `read_inventory`, `read_fulfillments`).
- [ ] **Test Shopify Store URL** (e.g. `your-brand-dev.myshopify.com`) to run initial sync and test webhooks.

---

### 📊 D. Future Integration Credentials (P1 / P2)
- [ ] **Meta Marketing API**: System User Access Token / Ad Account ID *(Can be configured later)*
- [ ] **Razorpay / Stripe**: Key ID & Secret *(Can be configured later)*
- [ ] **Logistics (Shiprocket / Delhivery / Bluedart)**: API Token / Webhook Secret *(Can be configured later)*

---

## 4. Next Implementation Actions (Ready to Execute)

Once you confirm the preferences:
1. **Apply Initial PostgreSQL Migrations**: Create tables, constraints, foreign keys, indexes, and RLS policies using Supabase MCP.
2. **Configure Database Triggers & Extensions**: Enable `pgcrypto`, `uuid-ossp`, and automated `updated_at` triggers.
3. **Scaffold Next.js 15 Web Application**: Initialize repository with App Router, TypeScript, Tailwind CSS, `@supabase/ssr`, and `@supabase/supabase-js`.
4. **Create Seed Data Generator**: Populate the database with realistic D2C brand sample data (products, orders, Meta ad campaigns, logistics, and profit metrics) for immediate dashboard visualization.
