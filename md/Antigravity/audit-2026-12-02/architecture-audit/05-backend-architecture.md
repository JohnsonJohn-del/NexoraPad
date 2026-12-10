# Backend Architecture

## Overview
Backend implemented as Next.js 16 Route Handlers (App Router) + Supabase PostgreSQL with Row Level Security. No separate API server — all backend logic runs in Next.js serverless functions on Vercel Edge/Node.js runtime.

---

## API Layer (Route Handlers)

### Authentication & OAuth (`src/app/api/auth/`)
| Route | Method | Purpose | Key Logic |
|-------|--------|---------|-----------|
| `/api/auth/shopify` | GET/POST | Initiate Shopify OAuth 2.0 | Validates 3-field input, creates signed state token, builds authorize URL with 28 scopes, sets HttpOnly cookie |
| `/api/auth/shopify/callback` | GET | OAuth callback | Verifies state cookie, exchanges code for token, fetches scopes via GraphQL, validates 20 mandatory scopes, encrypts & stores credentials |

### Shopify Integrations (`src/app/api/integrations/shopify/`)
| Route | Method | Purpose | Key Logic |
|-------|--------|---------|-----------|
| `/connect` | GET | List user's Shopify integrations | Queries `store_integrations` with RLS |
| `/connect` | POST | Connect new store | SSRF-protected domain validation, live verification via `/admin/api/2024-01/shop.json` + `/admin/oauth/access_scopes.json`, mandatory scope enforcement, AES-256 token encryption, atomic UPSERT, initial 250-product sync |
| `/connect` | DELETE | Disconnect store | Deletes `store_integrations` row |
| `/sync` | POST | On-demand catalog + orders sync | Rate limited (10/min), decrypts token, fetches 250 products + 50 orders, upserts with product matching (external_id/sku), updates `last_synced_at` |
| `/verify-scopes` | POST | Live scope audit | GraphQL `currentAppInstallation` query, set-based validation, updates `status`, `scopes_granted`, `missing_scopes` |

### Razorpay Integrations (`src/app/api/integrations/razorpay/`)
| Route | Method | Purpose |
|-------|--------|---------|
| `/connect` | POST | Connect Razorpay account (keyId, keySecret, webhookSecret, env) |
| `/status` | GET | Returns masked keyId, isActive, lastSyncedAt, metadata |
| `/status` | POST | Live handshake via `RazorpayClient.verifyCredentials()` (fetches 1 payment) |
| `/sync` | POST | Triggers `UnifiedCommerceBridge.reconcile()` for payment reconciliation |

### Shiprocket Integrations (`src/app/api/integrations/shiprocket/`)
| Route | Method | Purpose |
|-------|--------|---------|
| `/connect` | POST | Connect Shiprocket API User (email/password) |
| `/status` | GET | Returns email, isActive, lastSyncedAt |
| `/status` | POST | Live handshake via `ShiprocketClient.verifyCredentials()` |
| `/sync` | POST | Triggers `UnifiedCommerceBridge.reconcile()` for logistics sync |

### Webhooks (`src/app/api/webhooks/`)
| Route | Method | Provider | Key Logic |
|-------|--------|----------|-----------|
| `/shopify` | POST | Shopify | HMAC SHA-256 verification (resolves secret from `store_integrations` or env), handles 7 topics: orders/create, orders/updated, orders/cancelled, products/create, products/update, app/uninstalled, app/scopes_update; rate limited 120/min/IP |
| `/razorpay` | POST | Razorpay | HMAC SHA-256 verification, handles payment.captured, order.paid, payment.failed; matches to orders via notes |
| `/logistics-tracking` | POST | Shiprocket | x-api-key auth, 2.5s DB timeout + graceful 200 fallback, test probe detection, maps carrier status to unified schema, upserts shipments by AWB/shiprocket_id |

### ETL (`src/app/api/etl/`)
| Route | Method | Purpose |
|-------|--------|---------|
| `/import` | POST | CSV/Excel upload → `transformation-engine` inspection → validation → batch insert with provenance |
| `/export` | GET | CSV export of products/orders/marketing_spends with tenant isolation |

---

## Service Layer (`src/lib/services/`)

### CommerceService (`commerce-service.ts`)
**Core aggregation & mutation service** — All functions accept `SupabaseClient`, enforce RLS via user context.

| Function | Purpose | Tables Accessed | Key Calculations |
|----------|---------|-----------------|------------------|
| `fetchDashboardMetrics` | 10 KPIs + SKU velocity | `orders`, `order_items`, `shipments`, `marketing_spends`, `products` | Gross Revenue, COGS, Shipping, Marketing Spend, Gateway Fees (2%), True Net Profit, Net Margin %, Blended ROAS, Break-Even ROAS, RTO Bleed Rate, RTO Revenue/Shipping Bleed, Net Delivered Revenue, Ad Spend by Platform, Inventory Velocity (DIR, stockout risk) |
| `fetchProducts` | Product catalog | `products` | — |
| `fetchProductsWithVelocity` | Products + velocity | `products`, `order_items` | 30-day run-rate, DIR, stockout risk, reorder qty, capital required |
| `fetchOrders` | Orders with line items + shipment | `orders`, `order_items`, `shipments`, `products` | — |
| `fetchShipments` | Shipments with order info | `shipments`, `orders` | — |
| `fetchMarketingSpends` | Ad spend ledger | `marketing_spends` | — |
| `createProduct` | Insert product + initial inventory_log | `products`, `inventory_logs` | — |
| `createOrder` | Insert order + order_items (triggers inventory deduction) | `orders`, `order_items` | — |
| `createShipment` | Insert shipment + update order status | `shipments`, `orders` | — |
| `adjustInventory` | Update stock + audit log | `products`, `inventory_logs` | — |
| `createMarketingSpend` | Insert ad spend | `marketing_spends` | — |

**Fallback Data**: `FALLBACK_METRICS`, `FALLBACK_ORDERS` (5), `FALLBACK_PRODUCTS` (3) — used when DB paused, demo mode, or query fails.

### UnifiedCommerceBridge (`unified-commerce-bridge.ts`)
**Tri-platform reconciliation engine** — Correlates Shopify Orders ↔ Razorpay Payments ↔ Shiprocket Shipments.

```typescript
class UnifiedCommerceBridge {
  async getConnectedPlatforms(): Promise<{shopify, razorpay, shiprocket}>
  async reconcile(): Promise<TriPlatformReconciliationSummary>
}
```

**Reconciliation Flow:**
1. Fetches active integrations from `store_integrations` (with env fallbacks)
2. **Razorpay**: `GET /v1/payments?count=50` → matches to orders via `notes.order_number`/`order_id` → upserts `payments` table → updates order `payment_method`/`status`
3. **Shiprocket**: `GET /v1/external/orders` → maps carrier status (DELIVERED/RTO/NDR/IN_TRANSIT) → upserts `shipments` with Shiprocket fields → updates order status on DELIVERED/RTO
4. Returns summary: totalOrders, prepaidCaptured, totalGatewayFees, netRealizedRevenue, activeShipments, deliveredShipments, ndrFlagged, rtoBleedRevenue

---

## Middleware (`src/lib/supabase/middleware.ts`)

**Stage-based access control** — Runs on every request (except `/api/*`, `/auth/callback`).

```typescript
// Stage progression: Auth → Onboarding → Subscription → Payment → Dashboard
const protectedRoutes = ['/onboarding', '/subscription', '/payment', '/dashboard'];

// Fast-path: cookie check before network calls
const hasAuthCookie = cookies.some(c => c.name.startsWith('sb-') || c.name.includes('auth-token'));

// 2.5s Supabase auth.getUser() timeout with fail-safe redirect
// Resolves onboarding_status from user_metadata + profiles fallback
// Resolves subscription_status from user_metadata
// createRedirect preserves refreshed auth cookies
```

**Stage Gates:**
| User State | Redirect |
|------------|----------|
| No auth cookie + protected route | `/login` |
| Authenticated, onboarding incomplete | `/onboarding` |
| Onboarded, not subscribed | `/subscription` |
| Subscribed, payment incomplete | `/payment` |
| Fully authorized | Proceed |

---

## Supabase Client Architecture (`src/lib/supabase/`)

| Client | File | Use Case |
|--------|------|----------|
| **Browser Client** | `client.ts` | Client Components — `createBrowserClient` with `@supabase/ssr` |
| **Server Client** | `server.ts` | Server Components/Actions — `createServerClient` with `cookies()` from `next/headers` |
| **Admin Client** | `admin.ts` | Webhooks, RLS-bypass — Service role key (env) |

**Config** (`config.ts`): Centralized `SUPABASE_CONFIG` with `NEXT_PUBLIC_SUPABASE_URL` + `ANON_KEY` validation.

---

## Integration Clients (`src/lib/integrations/`)

### Shopify
| Client | File | Purpose |
|--------|------|---------|
| **GraphQL Client** | `shopify/graphql-client.ts` | Tenant-isolated GraphQL queries for scope verification |
| **Scopes Manifest** | `shopify/scopes.ts` | 147 verified scopes, 20 mandatory, set-based validation engine |
| **Context Enforcer** | `shopify/context.ts` | Tenant isolation guard — verifies store ownership, active status, valid scopes, decrypts token |

### Razorpay
| Client | File | Purpose |
|--------|------|---------|
| **RazorpayClient** | `razorpay/client.ts` | Basic Auth REST client, `verifyCredentials()` (fetches 1 payment), `getPayments()`, `getSettlements()`, `verifyWebhookSignature()` (HMAC-SHA256) |

### Shiprocket
| Client | File | Purpose |
|--------|------|---------|
| **ShiprocketClient** | `shiprocket/client.ts` | JWT Bearer auth (9-day cache), `trackByAwb()`, `getOrders()`, `createCustomOrder()`, `generateAWB()`, `requestPickup()`, `getNDROrders()`, `verifyCredentials()` |

---

## Security Utilities (`src/lib/security/`)

| Utility | File | Purpose |
|---------|------|---------|
| **Encryption** | `encryption.ts` | AES-256-GCM `encryptToken`/`decryptToken` for credential storage |
| **OAuth State** | `oauth-state.ts` | Signed state tokens for Shopify OAuth CSRF protection (embeds userId, shopDomain, clientId, clientApi) |
| **Rate Limiting** | `rate-limit.ts` | In-memory `checkRateLimit(key, {limit, windowMs})` — used on all webhook/connect/sync endpoints |

---

## Validation (`src/lib/validation/`)

| Validator | File | Purpose |
|-----------|------|---------|
| **Shopify** | `shopify.ts` | `validateAndSanitizeShopifyDomain` (SSRF protection), `validateShopifyAccessToken` |
| **Auth** | `auth.ts` | `validateEmail`, `evaluatePasswordStrength` |
| **Onboarding** | `onboarding.ts` | Indian Mobile, GSTIN, PAN, URL validation |

---

## Registry (`src/lib/registry/`)

### Requirements Registry (`requirements-registry.ts`)
**Authoritative registry of 38 modules** with `ModuleRequirement` type (22 fields):

```typescript
interface ModuleRequirement {
  moduleId: string;
  moduleName: string;
  category: 'OPERATIONS' | 'CATALOGUE' | 'FINANCE' | 'GROWTH' | 'DATA_ETL' | 'CHANNELS_TOOLS' | 'WORKSPACE';
  status: ModuleStatus; // AVAILABLE, PARTIALLY_AVAILABLE, MISSING_CONFIGURATION, etc.
  authoritativeDataSources: string[];
  requiredCapabilities: string[];
  requiredDataEntities: string[];
  requiredFields: string[];
  requiredApiEndpoints?: string[];
  requiredOAuthScopes?: string[];
  requiredWebhooks?: string[];
  requiredDatabaseTables: string[];
  requiredBusinessRules: string[];
  requiredKpiDefinitions: string[];
  requiredEnvVars?: string[];
  dependencies: string[];
  missingInformation?: string;
  whyItMatters?: string;
  whereToObtain?: string;
  howToResolve?: string;
  verificationMethod?: string;
}
```

**Used by:** `MissingRequirementsBanner` component for standardized UI banners.

---

## ETL Engine (`src/lib/etl/transformation-engine.ts`)

**Universal CSV/Excel processor** using `xlsx` library.

| Function | Purpose |
|----------|---------|
| `inspectSpreadsheetBuffer` | Reads sheets, headers, sample rows (10), total rows |
| `autoSuggestMappings` | Fuzzy header matching with synonyms (e.g., "price" → "selling_price") |
| `transformAndValidateRow` | Type casting (number/date/enum), colloquial aliases (COD/CASH → COD), duplicate detection |
| `validateFullSpreadsheet` | Batch validation with valid/invalid/duplicate counts |

**Supported Entities:** `products`, `orders`, `marketing_spends`, `inventory_logs`

---

## Database Triggers & Functions

### `deduct_inventory_on_order_item()` 
**Trigger:** AFTER INSERT on `order_items`
**Action:** 
1. Reads `products.current_stock`
2. Updates `products.current_stock = GREATEST(0, current_stock - NEW.quantity)`
3. Inserts `inventory_logs` entry with `change_qty = -quantity`, reason = "Order #..."

---

## Error Handling Patterns

1. **Promise.race timeouts** — All external calls wrapped with 2.5-4.5s timeouts
2. **Graceful fallbacks** — Demo/fallback data returned on timeout/error
3. **Webhook 200 guarantee** — Logistics webhook always returns 200 within 2.5s (Promise.race)
4. **Structured error responses** — `{ error: string, status: number }` from all Route Handlers
5. **Console warnings** — Non-blocking fallbacks logged for debugging

---

## Performance Characteristics

| Aspect | Implementation |
|--------|----------------|
| **Parallel Fetches** | `Promise.all([fetchX, fetchY])` in service layer |
| **Connection Pooling** | Supabase handles (serverless-friendly) |
| **RLS Overhead** | Minimal — policies use `auth.uid()` index |
| **Timeout Budget** | 2.5s (webhooks), 3-4.5s (dashboard queries) |
| **Fallback Latency** | <50ms (demo mode returns immediately) |
| **Rate Limits** | 120/min/IP (Shopify webhooks), 10-20/min/IP (connect/sync) |

---

## Known Backend Limitations

1. **No Background Jobs** — All sync/reconcile triggered on-demand via API (no cron/queue)
2. **In-Memory Rate Limiting** — Not distributed (single-instance only)
3. **Demo Mode in Service Layer** — Business logic coupled with demo detection
4. **No Structured Logging** — `console.log`/`warn` only (no correlation IDs, log levels)
5. **Single-Region** — Supabase Tokyo only (no read replicas)
6. **No API Versioning** — Route handlers at fixed paths