# Data Flow Mapping

## Overview
End-to-end trace of information from source → transformation → storage → consumption across all system boundaries.

---

## 1. Shopify → NexoraPad (Ingestion)

### 1.1 Initial Connection (OAuth)
```
User → ConnectShopifyModal (3 fields) 
  → POST /api/auth/shopify (credentials in body)
  → createSignedOAuthState (userId, shop, clientId, clientApi)
  → Shopify OAuth authorize URL (28 scopes)
  → User grants permission on Shopify
  → Shopify redirects to /api/auth/shopify/callback?code=...&state=...
  → Callback verifies state cookie
  → POST /admin/oauth/access_token (code exchange)
  → GET /admin/oauth/access_scopes.json (fetch granted scopes)
  → validateGrantedScopes() — 20 mandatory scopes enforced
  → encryptToken(access_token) → AES-256-GCM
  → UPSERT store_integrations (encrypted token, scopes_granted, status=connected)
  → Initial sync: GET /admin/api/2024-01/products.json (250 products)
  → UPSERT products (external_id mapping, estimated COGS 42%)
```

### 1.2 Webhook Ingestion (Real-time)
```
Shopify Event (orders/create, orders/updated, etc.)
  → POST /api/webhooks/shopify
  → Rate limit check (120/min/IP)
  → HMAC SHA-256 verification (resolves api_secret from store_integrations or env)
  → Switch on x-shopify-topic:
  
  orders/create:
    → Parse order JSON
    → Resolve tenant via store_integrations (shop_domain)
    → UPSERT orders (external_id = Shopify order_id)
    → For each line_item:
      → Match product via external_id OR sku
      → INSERT order_items (triggers inventory deduction via DB trigger)
  
  orders/updated:
    → Map fulfillment_status + tags → status (RTO detection via tags)
    → UPDATE orders (status, total_amount, payment_method)
  
  orders/cancelled:
    → UPDATE orders SET status = 'CANCELLED'
  
  products/create + products/update:
    → UPSERT products (estimated COGS = selling_price * 0.42)
  
  app/uninstalled:
    → UPDATE store_integrations SET is_active=false, access_token='DEACTIVATED_ON_UNINSTALL'
  
  app/scopes_update:
    → validateGrantedScopes(granted)
    → If invalid: UPDATE store_integrations SET is_active=false, status='incomplete_scopes'
    → If valid: UPDATE store_integrations SET scopes_granted, missing_scopes=[]
```

### 1.3 On-Demand Sync (Manual)
```
User clicks "Sync Now" on Integrations page
  → POST /api/integrations/shopify/sync {shopDomain}
  → Rate limit (10/min/IP)
  → Decrypt access_token if encrypted JSON
  → GET /admin/api/2024-01/products.json?limit=250
  → For each product: UPSERT products (external_id mapping)
  → GET /admin/api/2024-01/orders.json?status=any&limit=50
  → For each order: UPSERT orders + order_items (product matching)
  → UPDATE store_integrations SET last_synced_at = NOW()
```

---

## 2. Razorpay → NexoraPad (Payment Reconciliation)

### 2.1 Connection
```
User → ConnectRazorpayModal (keyId, keySecret, webhookSecret, env)
  → POST /api/integrations/razorpay/connect
  → RazorpayClient.verifyCredentials() → GET /v1/payments?count=1
  → UPSERT store_integrations (platform='razorpay', api_key=keyId, api_secret=encrypted)
```

### 2.2 Webhook Ingestion
```
Razorpay Event (payment.captured, payment.failed)
  → POST /api/webhooks/razorpay
  → HMAC SHA-256 verification (webhook_secret or api_secret from store_integrations)
  → payment.captured:
    → Match to order via notes.order_number / notes.order_id
    → UPSERT payments (captured, fee, tax, net_amount, settled_at)
    → UPDATE orders SET payment_method='PREPAID', status='CONFIRMED' (if PENDING)
  → payment.failed:
    → UPSERT payments (status='failed', error_code, error_description)
```

### 2.3 Manual Reconciliation (Unified Commerce Bridge)
```
User clicks "Sync Payments" on Integrations page
  → POST /api/integrations/razorpay/sync
  → UnifiedCommerceBridge.reconcile():
    → GET active razorpay integration from store_integrations
    → RazorpayClient.getPayments({count: 50})
    → For each payment:
      → Match to order via notes
      → UPSERT payments table
      → UPDATE orders payment_method/status
    → Returns summary (prepaidCaptured, gatewayFees, netRealizedRevenue)
  → UPDATE store_integrations SET last_synced_at = NOW()
```

---

## 3. Shiprocket → NexoraPad (Logistics Sync)

### 3.1 Connection
```
User → ConnectShiprocketModal (email, password)
  → POST /api/integrations/shiprocket/connect
  → ShiprocketClient.verifyCredentials() → POST /v1/external/auth/login (JWT, 9-day cache)
  → UPSERT store_integrations (platform='shiprocket', api_key=email, api_secret=encrypted password)
```

### 3.2 Webhook Ingestion (2.5s Timeout Guarantee)
```
Shiprocket Tracking Event
  → POST /api/webhooks/logistics-tracking (x-api-key auth)
  → Parse payload (awb, current_status, channel_order_id, order_id, shipment_id)
  → Test probe detection (known test AWB/order IDs) → returns 200 OK immediately
  → Promise.race([
      DB operations (2.5s timeout),
      Timeout fallback (2.5s) → returns 200 acknowledged_fast_fallback
    ])
  → Map carrier status → unified schema:
    DELIVERED → DELIVERED
    RTO DELIVERED → RTO_DELIVERED
    RTO* → RTO_INITIATED
    NDR/UNDELIVERED → NDR_FLAGGED
    IN_TRANSIT/OUT_FOR_DELIVERY → IN_TRANSIT
  → UPSERT shipments by AWB/shiprocket_id
  → If order matched: UPDATE orders status (DELIVERED/RTO)
  → ALWAYS returns 200 to prevent courier webhook flagging
```

### 3.3 Manual Reconciliation
```
User clicks "Sync Logistics" on Integrations page
  → POST /api/integrations/shiprocket/sync
  → UnifiedCommerceBridge.reconcile():
    → ShiprocketClient.getOrders({perPage: 50})
    → Match to orders via channel_order_id/order_id
    → UPSERT shipments with Shiprocket fields
    → UPDATE orders status on DELIVERED/RTO
```

---

## 4. Internal Data Flows (Frontend ↔ Backend ↔ Database)

### 4.1 Dashboard Metrics Calculation
```
Dashboard Page Load
  → fetchDashboardMetrics(supabase)
  → Promise.all([
      orders (id, total_amount, payment_method, status, created_at),
      order_items (product_id, quantity, unit_cost, total_price),
      shipments (id, shipping_fee, status),
      marketing_spends (platform, spend_amount),
      products (id, title, sku, category, current_stock, reorder_point, cost_price, selling_price)
    ]) with 3s timeout
  → If timeout/error/no data → return FALLBACK_METRICS
  → Calculate:
    Gross Revenue = Σ orders.total_amount (status ≠ CANCELLED)
    COGS = Σ order_items.quantity * unit_cost
    Shipping Fees = Σ shipments.shipping_fee
    Marketing Spend = Σ marketing_spends.spend_amount (by platform)
    Gateway Fees = Σ orders.total_amount * 0.02 (payment_method ≠ COD)
    True Net Profit = Gross - COGS - Shipping - Marketing - Gateway
    Blended ROAS = Gross / Marketing Spend
    Break-Even ROAS = Gross / (Gross - COGS)
    RTO Bleed Rate = RTO orders / Total orders * 100
    RTO Revenue Bleed = Σ RTO orders.total_amount
    RTO Shipping Bleed = Σ RTO shipments.shipping_fee
    Inventory Velocity = For each product: units_sold_30d / 30 = daily_velocity
      DIR = current_stock / daily_velocity (or 999 if no velocity)
      Stockout Risk: CRITICAL (DIR≤7), WARNING (DIR≤14 or stock≤reorder), HEALTHY
```

### 4.2 Product Creation Flow
```
User → AddProductModal (title, sku, category, cost_price, selling_price, current_stock, reorder_point)
  → createProduct(supabase, input)
  → INSERT products (user_id from auth)
  → IF current_stock > 0:
      → INSERT inventory_logs (change_qty=current_stock, previous=0, new=current_stock, reason='Initial Product Stock')
  → onProductCreated() → loadData() → refreshes parent page
```

### 4.3 Order Creation Flow
```
User → CreateOrderModal (customer, payment_method, items[{product_id, quantity, unit_price, unit_cost}])
  → createOrder(supabase, input)
  → INSERT orders (user_id, status='CONFIRMED')
  → INSERT order_items (triggers deduct_inventory_on_order_item trigger)
    → UPDATE products SET current_stock = GREATEST(0, current_stock - quantity)
    → INSERT inventory_logs (change_qty=-quantity, reason='Order #...')
  → onOrderCreated() → loadData()
```

### 4.4 Shipment Creation Flow
```
User → AddShipmentModal (order_id, courier, tracking_awb, shipping_fee, status)
  → createShipment(supabase, input)
  → INSERT shipments
  → UPDATE orders SET status='SHIPPED', updated_at=NOW()
  → onShipmentCreated() → loadData()
```

### 4.4 Marketing Spend Logging
```
User → LogMarketingModal (date, platform, campaign_name, spend_amount)
  → createMarketingSpend(supabase, input)
  → INSERT marketing_spends (user_id from auth)
  → onSpendLogged() → loadData()
```

### 4.5 Inventory Adjustment
```
User → AdjustStockModal (product, new_stock_qty, reason)
  → adjustInventory(supabase, productId, newStockQty, reason)
  → SELECT current_stock FROM products
  → UPDATE products SET current_stock = newStockQty
  → INSERT inventory_logs (change_qty, previous_qty, new_qty, reason)
  → onStockUpdated() → loadData()
```

---

## 5. ETL Data Flows

### 5.1 Import (CSV/Excel → Database)
```
User uploads file → /api/etl/import
  → inspectSpreadsheetBuffer() → reads sheets, headers, sample rows
  → autoSuggestMappings() → fuzzy header matching with synonyms
  → User confirms/adjusts mappings
  → validateFullSpreadsheet() → transformAndValidateRow() per row:
    → Type casting (number/date/enum)
    → Colloquial aliases (COD/CASH→COD, META/FB/INSTA→META)
    → Duplicate detection (sku for products, order_number for orders)
  → Batch INSERT validated rows into target table (products/orders/marketing_spends/inventory_logs)
  → Returns report: totalRows, validRows, invalidRows, duplicateRows, row-level errors
```

### 5.2 Export (Database → CSV)
```
User requests export → /api/etl/export
  → Query user-scoped data via Supabase RLS (products/orders/marketing_spends)
  → Generate CSV with headers
  → Return file download
```

---

## 6. Demo Mode Data Flow

```
User clicks "Explore Instant Live Demo Desk" on Login page
  → localStorage.setItem('nexora_demo_mode', 'true')
  → document.cookie = 'nexora_demo_mode=true'
  → Router.push('/preview/dashboard')
  → Preview Dashboard Page:
    → createClient() → fetchDashboardMetrics()
    → Demo mode detected → returns FALLBACK_METRICS immediately
    → Same for fetchOrders(), fetchProducts() → FALLBACK_ORDERS, FALLBACK_PRODUCTS
    → All mutations (createProduct, createOrder, etc.) still hit real DB if not demo
    → But demo mode check in service functions returns fallback for READ operations
```

---

## 7. Authentication & Stage Gate Flow

```
Request → Middleware (src/middleware.ts)
  → Skip /api/*, /auth/callback
  → Fast-path: Check auth cookies (sb-* or auth-token)
  → If no cookie + protected route → 307 redirect to /login
  → Validate Supabase env vars
  → createServerClient → auth.getUser() (2.5s timeout)
  → If no user + protected → 307 redirect to /login
  → Resolve onboarding_status (user_metadata + profiles fallback, 1.5s timeout)
  → Resolve subscription_status (user_metadata)
  → Stage gates:
    /login, /signup → if onboarded → /onboarding or /dashboard
    /onboarding → if completed → /subscription or /dashboard
    /subscription, /payment → if not onboarded → /onboarding; if subscribed → /dashboard
    /dashboard → if not onboarded → /onboarding; if not subscribed → /subscription
    / → redirect to appropriate stage
  → createRedirect preserves refreshed auth cookies
```

---

## 8. Data Flow Summary Diagram

```
┌─────────────┐     Webhooks/API      ┌──────────────┐     Service Layer      ┌─────────────┐
│   Shopify   │ ─────────────────────▶ │  Webhook     │ ─────────────────────▶ │  Commerce   │
│   (Source)  │  HMAC Verified        │  Handlers    │  RLS + Triggers        │  Service    │
└─────────────┘                       └──────────────┘                        └──────┬──────┘
                                                                                   │
┌─────────────┐     Webhooks/API      ┌──────────────┐                           │
│   Razorpay  │ ─────────────────────▶ │  Webhook     │ ──────────────────────────┤
│   (Source)  │  HMAC Verified        │  Handlers    │                           │
└─────────────┘                       └──────────────┘                           │
                                                                                   │
┌─────────────┐     Webhooks/API      ┌──────────────┐                           │
│  Shiprocket │ ─────────────────────▶ │  Webhook     │ ──────────────────────────┤
│   (Source)  │  x-api-key + 2.5s     │  Handlers    │                           │
└─────────────┘                       └──────────────┘                           │
                                                                                   ▼
┌─────────────┐     On-Demand Sync    ┌──────────────┐     Unified Bridge      ┌─────────────┐
│   Shopify   │ ─────────────────────▶ │  Sync API    │ ──────────────────────▶ │  Reconcile  │
│   (Source)  │  Decrypt + Fetch      │  Endpoints   │  Correlate 3 Platforms  │  Engine     │
└─────────────┘                       └──────────────┘                        └──────┬──────┘
                                                                                   │
┌─────────────┐     ETL Upload        ┌──────────────┐                           │
│   User CSV  │ ─────────────────────▶ │  ETL Import  │ ──────────────────────────┤
│   / Excel   │  Parse + Validate     │  Engine      │                           │
└─────────────┘                       └──────────────┘                           │
                                                                                   ▼
                                                                        ┌─────────────────────┐
                                                                        │  PostgreSQL + RLS   │
                                                                        │  (10 Tables)        │
                                                                        └──────────┬──────────┘
                                                                                   │
                                                                                   ▼
                                                                        ┌─────────────────────┐
                                                                        │  Frontend Dashboards │
                                                                        │  (Real-time via     │
                                                                        │   Service Layer)    │
                                                                        └─────────────────────┘
```

---

## Data Freshness & Latency

| Data Path | Latency | Freshness |
|-----------|---------|-----------|
| Shopify Webhook → DB | <500ms | Real-time |
| Razorpay Webhook → DB | <500ms | Real-time |
| Shiprocket Webhook → DB | <2.5s (guaranteed 200) | Real-time |
| On-Demand Sync | 5-30s | Manual trigger |
| Dashboard Metrics | 2.5-3s (with fallback) | Near-real-time |
| ETL Import | Seconds per 1k rows | Batch |
| Demo Mode | <50ms | Static fallback |

---

## Data Quality Guarantees

1. **Idempotency** — Webhooks use `external_id` for upserts (Shopify), `payment_id` for Razorpay, `AWB` for Shiprocket
2. **Referential Integrity** — FK constraints (CASCADE/RESTRICT/SET NULL) + triggers
3. **Audit Trail** — `inventory_logs` immutable, `payments.raw_payload`, `shipments.raw_tracking_data`
4. **Tenant Isolation** — RLS on every table, middleware stage gates, context enforcers
5. **Fallback Safety** — Demo/fallback data never written to DB (read-only)