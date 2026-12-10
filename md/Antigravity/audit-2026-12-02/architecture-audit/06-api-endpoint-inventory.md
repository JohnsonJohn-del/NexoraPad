# API Endpoint Inventory

## Complete Route Handler Catalog

### Authentication & OAuth
| Method | Route | Handler | Auth Required | Rate Limit | Description |
|--------|-------|---------|---------------|------------|-------------|
| GET | `/api/auth/shopify` | `src/app/api/auth/shopify/route.ts` | No (creates state) | 20/min/IP | Builds Shopify OAuth authorize URL with 28 scopes |
| POST | `/api/auth/shopify` | `src/app/api/auth/shopify/route.ts` | No | 20/min/IP | Secure OAuth initiation with credentials in body |
| GET | `/api/auth/shopify/callback` | `src/app/api/auth/shopify/callback/route.ts` | No (validates state cookie) | — | Exchanges code for token, verifies scopes, stores encrypted credentials |

### Shopify Integrations
| Method | Route | Handler | Auth Required | Rate Limit | Description |
|--------|-------|---------|---------------|------------|-------------|
| GET | `/api/integrations/shopify/connect` | `src/app/api/integrations/shopify/connect/route.ts` | Yes (Supabase SSR) | — | Lists user's Shopify integrations |
| POST | `/api/integrations/shopify/connect` | `src/app/api/integrations/shopify/connect/route.ts` | Yes | 15/min/IP | Connects store: validates domain/token, live verification, mandatory scopes, encrypts token, initial sync |
| DELETE | `/api/integrations/shopify/connect` | `src/app/api/integrations/shopify/connect/route.ts` | Yes | — | Disconnects store (deletes integration) |
| POST | `/api/integrations/shopify/sync` | `src/app/api/integrations/shopify/sync/route.ts` | Yes | 10/min/IP | On-demand catalog (250) + orders (50) sync |
| POST | `/api/integrations/shopify/verify-scopes` | `src/app/api/integrations/shopify/verify-scopes/route.ts` | Yes | 15/min/IP | Live scope audit via GraphQL, updates DB status |

### Razorpay Integrations
| Method | Route | Handler | Auth Required | Rate Limit | Description |
|--------|-------|---------|---------------|------------|-------------|
| POST | `/api/integrations/razorpay/connect` | `src/app/api/integrations/razorpay/connect/route.ts` | Yes | — | Connect Razorpay (keyId, keySecret, webhookSecret, env) |
| GET | `/api/integrations/razorpay/status` | `src/app/api/integrations/razorpay/status/route.ts` | Yes | — | Returns masked keyId, isActive, lastSyncedAt, metadata |
| POST | `/api/integrations/razorpay/status` | `src/app/api/integrations/razorpay/status/route.ts` | Yes | — | Live handshake via `verifyCredentials()` |
| POST | `/api/integrations/razorpay/sync` | `src/app/api/integrations/razorpay/sync/route.ts` | Yes | — | Triggers `UnifiedCommerceBridge.reconcile()` |

### Shiprocket Integrations
| Method | Route | Handler | Auth Required | Rate Limit | Description |
|--------|-------|---------|---------------|------------|-------------|
| POST | `/api/integrations/shiprocket/connect` | `src/app/api/integrations/shiprocket/connect/route.ts` | Yes | — | Connect Shiprocket API User (email/password) |
| GET | `/api/integrations/shiprocket/status` | `src/app/api/integrations/shiprocket/status/route.ts` | Yes | — | Returns email, isActive, lastSyncedAt |
| POST | `/api/integrations/shiprocket/status` | `src/app/api/integrations/shiprocket/status/route.ts` | Yes | — | Live handshake via `verifyCredentials()` |
| POST | `/api/integrations/shiprocket/sync` | `src/app/api/integrations/shiprocket/sync/route.ts` | Yes | — | Triggers `UnifiedCommerceBridge.reconcile()` |

### Webhooks
| Method | Route | Handler | Auth | Rate Limit | Description |
|--------|-------|---------|------|------------|-------------|
| POST | `/api/webhooks/shopify` | `src/app/api/webhooks/shopify/route.ts` | HMAC SHA-256 | 120/min/IP | 7 topics: orders/create, orders/updated, orders/cancelled, products/create, products/update, app/uninstalled, app/scopes_update |
| POST | `/api/webhooks/razorpay` | `src/app/api/webhooks/razorpay/route.ts` | HMAC SHA-256 | — | payment.captured, order.paid, payment.failed |
| POST | `/api/webhooks/logistics-tracking` | `src/app/api/webhooks/logistics-tracking/route.ts` | x-api-key | — | Shiprocket tracking with 2.5s timeout + graceful 200 fallback |
| GET | `/api/webhooks/logistics-tracking` | `src/app/api/webhooks/logistics-tracking/route.ts` | — | — | Health check endpoint |
| HEAD | `/api/webhooks/logistics-tracking` | `src/app/api/webhooks/logistics-tracking/route.ts` | — | — | Health check (no body) |
| OPTIONS | `/api/webhooks/logistics-tracking` | `src/app/api/webhooks/logistics-tracking/route.ts` | — | — | CORS preflight |

### ETL
| Method | Route | Handler | Auth Required | Description |
|--------|-------|---------|---------------|-------------|
| POST | `/api/etl/import` | `src/app/api/etl/import/route.ts` | Yes | CSV/Excel upload → inspection → validation → batch insert |
| GET | `/api/etl/export` | `src/app/api/etl/export/route.ts` | Yes | CSV export of products/orders/marketing_spends |

---

## Request/Response Schemas

### Shopify Connect (POST `/api/integrations/shopify/connect`)
**Request:**
```json
{
  "shopDomain": "brand.myshopify.com",
  "accessToken": "shpat_...",
  "apiKey": "abc123...",
  "apiSecret": "def456..."
}
```
**Response (Success):**
```json
{
  "success": true,
  "shopDomain": "brand.myshopify.com",
  "shopName": "Brand Store",
  "syncedCount": 147
}
```
**Response (Error - Incomplete Scopes):**
```json
{
  "error": "Connection rejected: Missing 3 mandatory permission scopes: read_customers, write_customers, read_all_orders. Please grant all required scopes.",
  "missingScopes": ["read_customers", "write_customers", "read_all_orders"],
  "grantedScopes": ["read_products", "read_orders", ...]
}
```

### Shopify Sync (POST `/api/integrations/shopify/sync`)
**Request:**
```json
{ "shopDomain": "brand.myshopify.com" }
```
**Response:**
```json
{
  "success": true,
  "syncedCount": 147,
  "syncedOrdersCount": 42,
  "shopDomain": "brand.myshopify.com"
}
```

### Shopify Verify Scopes (POST `/api/integrations/shopify/verify-scopes`)
**Request:**
```json
{ "shopDomain": "brand.myshopify.com" }
```
**Response:**
```json
{
  "success": true,
  "shopDomain": "brand.myshopify.com",
  "isValid": true,
  "status": "connected",
  "totalGranted": 45,
  "grantedMandatoryCount": 20,
  "mandatoryTotal": 20,
  "missingMandatory": [],
  "missingMandatoryDetails": [],
  "coverageRatio": 1.0,
  "verifiedAt": "2026-12-02T10:30:00.000Z"
}
```

### Razorpay Connect (POST `/api/integrations/razorpay/connect`)
**Request:**
```json
{
  "keyId": "rzp_live_...",
  "keySecret": "...",
  "webhookSecret": "optional...",
  "environment": "live"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Razorpay API credentials verified successfully.",
  "count": 1247
}
```

### Shiprocket Connect (POST `/api/integrations/shiprocket/connect`)
**Request:**
```json
{
  "email": "api-user@brand.com",
  "password": "..."
}
```
**Response:**
```json
{
  "valid": true,
  "message": "Shiprocket account authenticated successfully.",
  "token": "eyJ...",
  "companyId": 12345,
  "email": "api-user@brand.com"
}
```

### Unified Commerce Bridge Sync (POST `/api/integrations/razorpay/sync` or `/shiprocket/sync`)
**Response:**
```json
{
  "success": true,
  "message": "Razorpay payments reconciled with commerce ledger.",
  "summary": {
    "totalOrders": 89,
    "reconciledOrders": 89,
    "prepaidCaptured": 456789,
    "totalGatewayFees": 9135,
    "netRealizedRevenue": 447654,
    "activeShipments": 12,
    "deliveredShipments": 67,
    "ndrFlagged": 3,
    "rtoBleedRevenue": 12500,
    "syncedAt": "2026-12-02T10:30:00.000Z"
  }
}
```

### Webhook Payloads

#### Shopify Webhook (POST `/api/webhooks/shopify`)
**Headers:**
- `x-shopify-hmac-sha256`: Base64 HMAC
- `x-shopify-topic`: e.g., `orders/create`
- `x-shopify-shop-domain`: `brand.myshopify.com`
- `x-shopify-webhook-id`: Unique ID

**Topics Handled:**
| Topic | Action |
|-------|--------|
| `orders/create` | Upsert order + line_items, match products by external_id/sku |
| `orders/updated` | Map fulfillment_status + tags to status (RTO detection) |
| `orders/cancelled` | Update order status = CANCELLED |
| `products/create` | Upsert product with estimated COGS (42% of price) |
| `products/update` | Upsert product with estimated COGS |
| `app/uninstalled` | Deactivate integration, scrub access_token |
| `app/scopes_update` | Validate mandatory scopes, auto-deactivate on revocation |

#### Razorpay Webhook (POST `/api/webhooks/razorpay`)
**Headers:**
- `x-razorpay-signature`: Hex HMAC-SHA256

**Events:**
| Event | Action |
|-------|--------|
| `payment.captured` | Match to order via notes, upsert `payments`, update order payment_method=PREPAID |
| `order.paid` | Same as payment.captured |
| `payment.failed` | Record failed payment with error_code/description |

#### Shiprocket Webhook (POST `/api/webhooks/logistics-tracking`)
**Headers:**
- `x-api-key` or `authorization`: API key

**Payload Fields:**
- `awb`, `current_status`/`shipment_status`, `channel_order_id`, `order_id`, `shipment_id`, `channel`, `courier_name`

**Status Mapping:**
| Carrier Status | Unified Status |
|----------------|----------------|
| DELIVERED | DELIVERED |
| RTO DELIVERED | RTO_DELIVERED |
| RTO* | RTO_INITIATED |
| NDR / UNDELIVERED | NDR_FLAGGED |
| IN TRANSIT / OUT FOR DELIVERY | IN_TRANSIT |
| SHIPPED | SHIPPED |

---

## Authentication & Authorization

### Supabase SSR Auth
- **Client Components**: `createClient()` from `@/lib/supabase/client` → `createBrowserClient`
- **Server Components**: `createClient()` from `@/lib/supabase/server` → `createServerClient` with `cookies()`
- **Webhooks/Admin**: `createAdminClient()` from `@/lib/supabase/admin` → service role key (bypasses RLS)

### Middleware Stage Gates (`src/middleware.ts`)
```typescript
// Protected routes: /onboarding, /subscription, /payment, /dashboard
// Exempt: /api/*, /auth/callback
// Stage progression: Auth → Onboarding → Subscription → Payment → Dashboard
```

### API Route Auth Pattern
```typescript
const supabase = await createClient();
const { data: { user }, error: authError } = await supabase.auth.getUser();
if (authError || !user) {
  return NextResponse.json({ error: 'Unauthorized user session.' }, { status: 401 });
}
// All queries automatically scoped by RLS (user_id = auth.uid())
```

---

## Rate Limiting
All endpoints use `checkRateLimit(key, { limit, windowMs })` from `src/lib/security/rate-limit.ts` (in-memory Map).

| Endpoint | Key Prefix | Limit | Window |
|----------|------------|-------|--------|
| `/api/auth/shopify` | `oauth_init` | 20 | 60s |
| `/api/integrations/shopify/connect` | `connect` | 15 | 60s |
| `/api/integrations/shopify/sync` | `sync` | 10 | 60s |
| `/api/integrations/shopify/verify-scopes` | `verify_scopes` | 15 | 60s |
| `/api/webhooks/shopify` | `webhook:{ip}` | 120 | 60s |

---

## Error Response Format
```typescript
// Standard error response
NextResponse.json(
  { error: 'Human-readable error message' },
  { status: 400 | 401 | 403 | 404 | 429 | 500 | 502 }
)

// Validation errors
{ error: 'Field-specific message', field: 'fieldName' }

// Webhook errors (always 200 for logistics)
NextResponse.json(
  { success: true, action: 'acknowledged_fast_fallback', message: '...' },
  { status: 200 }
)
```

---

## Unused / Disconnected Endpoints

| Endpoint | Status | Notes |
|----------|--------|-------|
| `/api/integrations/shopify/status` | Not found | Referenced in frontend but no route handler exists |
| `/api/integrations/razorpay/connect` (GET) | Not found | Only POST implemented |
| `/api/integrations/shiprocket/connect` (GET) | Not found | Only POST implemented |
| `/dashboard/integrations/developer-guide` | Page exists | No API route needed (static page) |

---

## Frontend-Backend Contract Mapping

| Frontend Call | Component | Backend Endpoint | Service Function |
|---------------|-----------|------------------|------------------|
| `fetch('/api/integrations/shopify/connect')` | IntegrationsPage | GET `/api/integrations/shopify/connect` | — |
| `fetch('/api/integrations/shopify/connect', {method: 'POST'})` | ConnectShopifyModal | POST `/api/integrations/shopify/connect` | — |
| `fetch('/api/integrations/shopify/sync', {method: 'POST'})` | ProductsPage/IntegrationsPage | POST `/api/integrations/shopify/sync` | — |
| `fetch('/api/integrations/shopify/verify-scopes', {method: 'POST'})` | IntegrationsPage | POST `/api/integrations/shopify/verify-scopes` | — |
| `fetch('/api/integrations/razorpay/status')` | IntegrationsPage | GET `/api/integrations/razorpay/status` | — |
| `fetch('/api/integrations/razorpay/status', {method: 'POST'})` | IntegrationsPage | POST `/api/integrations/razorpay/status` | — |
| `fetch('/api/integrations/razorpay/sync', {method: 'POST'})` | IntegrationsPage | POST `/api/integrations/razorpay/sync` | `UnifiedCommerceBridge.reconcile()` |
| `fetch('/api/integrations/shiprocket/status')` | IntegrationsPage | GET `/api/integrations/shiprocket/status` | — |
| `fetch('/api/integrations/shiprocket/status', {method: 'POST'})` | IntegrationsPage | POST `/api/integrations/shiprocket/status` | — |
| `fetch('/api/integrations/shiprocket/sync', {method: 'POST'})` | IntegrationsPage | POST `/api/integrations/shiprocket/sync` | `UnifiedCommerceBridge.reconcile()` |
| `fetch('/api/etl/import', {method: 'POST'})` | ETL Page | POST `/api/etl/import` | `transformation-engine` |
| `fetch('/api/etl/export')` | ETL Page | GET `/api/etl/export` | — |

---

## Webhook Security

### Shopify HMAC Verification
```typescript
const generatedHash = crypto
  .createHmac('sha256', apiSecret)
  .update(rawBody, 'utf8')
  .digest('base64');
const sigBuffer = Buffer.from(hmacHeader, 'utf8');
const genBuffer = Buffer.from(generatedHash, 'utf8');
if (sigBuffer.length !== genBuffer.length || !crypto.timingSafeEqual(sigBuffer, genBuffer)) {
  return 401; // Invalid signature
}
```

### Razorpay HMAC Verification
```typescript
const expectedSignature = crypto
  .createHmac('sha256', secret)
  .update(rawBody)
  .digest('hex');
return crypto.timingSafeEqual(
  Buffer.from(signature, 'utf8'),
  Buffer.from(expectedSignature, 'utf8')
);
```

### Shiprocket API Key
```typescript
const rawApiKey = request.headers.get('x-api-key') || request.headers.get('authorization') || '';
// Validated against configured key in env/DB
```

---

## CORS & Security Headers (next.config.ts)
```typescript
const securityHeaders = [
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
  { key: 'Content-Security-Policy', value: [
    "default-src 'self'",
    "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://cdn.jsdelivr.net",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https://*.myshopify.com https://cdn.shopify.com https://*.supabase.co",
    "font-src 'self' https://fonts.gstatic.com",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.myshopify.com",
    "frame-ancestors 'self' https://*.myshopify.com https://admin.shopify.com"
  ].join('; ') }
];
```