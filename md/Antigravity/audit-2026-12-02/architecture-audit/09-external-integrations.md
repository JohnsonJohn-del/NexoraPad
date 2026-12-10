# External Integrations Audit

## Integration Status Matrix

| Integration | Status | Implementation Level | Auth Method | Webhook Support | Sync API | Frontend UI | Last Verified |
|-------------|--------|---------------------|-------------|-----------------|----------|-------------|---------------|
| **Shopify** | ✅ Complete | P0 — Full bidirectional | OAuth 2.0 (20 mandatory scopes) | 7 topics, HMAC SHA-256 | Catalog + Orders (250/50) | 3-field connect, status cards, sync/verify | 2026-12-02 |
| **Razorpay** | ✅ Complete | P0 — Payment reconciliation | Basic Auth (Key ID:Secret) | payment.captured, failed, order.paid | Reconcile via Bridge | Connect modal, status card, verify/sync | 2026-12-02 |
| **Shiprocket** | ✅ Complete | P0 — Logistics tracking | JWT Bearer (9-day cache) | Tracking webhook (x-api-key, 2.5s) | Reconcile via Bridge | Connect modal, status card, verify/sync | 2026-12-02 |
| **Meta Marketing API** | ⚠️ Missing Config | Planned — Ad spend ingestion | WhatsApp Business Cloud API | Not implemented | Not implemented | "Coming Soon" card | — |
| **Google Ads API** | ⚠️ Missing Config | Planned — Ad spend ingestion | OAuth 2.0 | Not implemented | Not implemented | "Coming Soon" card | — |

---

## Shopify (Primary Integration)

### Architecture
```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         SHOPIFY INTEGRATION ARCHITECTURE                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  USER ACTION                    BACKEND PROCESS                            │
│  ─────────────                  ─────────────────                           │
│  1. Connect (3 fields)          → POST /api/auth/shopify                   │
│     └─ Store Domain                                                          │
│     └─ Client ID                                                             │
│     └─ Client API (Secret)                                                  │
│         │                                                                    │
│         ▼                                                                    │
│  2. OAuth Redirect              → createSignedOAuthState()                 │
│     └─ 28 scopes requested       → Redirect to Shopify                     │
│         │                                                                    │
│         ▼                                                                    │
│  3. User Grants Permission       → Shopify redirects to callback           │
│         │                                                                    │
│         ▼                                                                    │
│  4. Callback Processing          → Verify state cookie                     │
│     └─ Code Exchange             → POST /admin/oauth/access_token          │
│     └─ Scope Verification        → GET /admin/oauth/access_scopes.json     │
│     └─ Mandatory Check           → validateGrantedScopes() (20 scopes)     │
│     └─ Encrypt & Store           → encryptToken() + UPSERT store_integrations│
│         │                                                                    │
│         ▼                                                                    │
│  5. Initial Sync                 → GET /admin/api/2024-01/products.json    │
│     └─ 250 products              → UPSERT products (external_id mapping)   │
│         │                                                                    │
│  ─────────────────────────────────────────────────────────────────────────   │
│                                                                             │
│  WEBHOOK INGESTION (Real-time)                                             │
│  ─────────────────────────────────────────────────────────────────────────   │
│  Shopify Event → POST /api/webhooks/shopify                                │
│    │                                                                       │
│    ├─ HMAC SHA-256 Verification (api_secret from store_integrations)      │
│    │                                                                       │
│    ├─ orders/create → UPSERT orders + order_items + inventory deduction   │
│    ├─ orders/updated → Map fulfillment_status + RTO tags → status         │
│    ├─ orders/cancelled → status = CANCELLED                               │
│    ├─ products/create/update → UPSERT products (COGS = 42% of price)      │
│    ├─ app/uninstalled → is_active=false, access_token='DEACTIVATED'       │
│    └─ app/scopes_update → validateGrantedScopes() → auto-deactivate       │
│                                                                             │
│  ON-DEMAND SYNC (Manual)                                                   │
│  ─────────────────────────────────────────────────────────────────────────   │
│  POST /api/integrations/shopify/sync                                       │
│    ├─ Decrypt access_token (if encrypted JSON)                             │
│    ├─ GET products (250) → UPSERT products                                │
│    ├─ GET orders (50) → UPSERT orders + order_items                       │
│    └─ UPDATE last_synced_at                                                │
│                                                                             │
│  SCOPE VERIFICATION (Live Audit)                                           │
│  ─────────────────────────────────────────────────────────────────────────   │
│  POST /api/integrations/shopify/verify-scopes                              │
│    ├─ GraphQL currentAppInstallation query                                 │
│    ├─ validateGrantedScopes() — set-based                                  │
│    └─ UPDATE store_integrations (status, scopes_granted, missing_scopes)  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Scope Manifest (20 Mandatory)
| Scope | Category | Purpose |
|-------|----------|---------|
| `read_products` | products | Catalog sync, SKU reconciliation |
| `write_products` | products | Bidirectional metadata sync |
| `read_orders` | orders | Revenue, orders ledger, AOV |
| `write_orders` | orders | Order state reconciliation |
| `read_inventory` | inventory | Stock levels, stockout alerts |
| `write_inventory` | inventory | Automated stock deduction |
| `read_customers` | customers | LTV, repeat purchase rate |
| `write_customers` | customers | Customer enrichment |
| `read_fulfillments` | logistics | Dispatch velocity, tracking |
| `read_assigned_fulfillment_orders` | logistics | 3PL tracking |
| `read_merchant_managed_fulfillment_orders` | logistics | Self-fulfillment tracking |
| `read_shipping` | logistics | Freight margin analysis |
| `read_analytics` | analytics | Conversion rates, benchmarks |
| `read_marketing_events` | marketing | Blended ROAS, CAC |
| `read_reports` | analytics | Executive reporting |
| `read_draft_orders` | orders | Pipeline revenue forecasting |
| `read_price_rules` | discounts | Margin leakage analysis |
| `read_discounts` | discounts | Net revenue calculation |
| `read_returns` | logistics | RTO bleed calculation |
| `read_locations` | inventory | Multi-location tracking |

### Security Features
- **SSRF Protection**: `validateAndSanitizeShopifyDomain` rejects custom ports, validates `.myshopify.com` format
- **Token Encryption**: AES-256-GCM for `access_token` at rest
- **Scope Enforcement**: Set-based validation — missing mandatory = auto-deactivate
- **CSRF Protection**: Signed OAuth state tokens (10-min TTL, HttpOnly cookie)
- **Rate Limiting**: 120/min/IP (webhooks), 15/min/IP (connect/verify), 10/min/IP (sync)

### Data Mapping
| Shopify Field | NexoraPad Field | Transformation |
|---------------|-----------------|----------------|
| `order.name` / `#{order_number}` | `orders.order_number` | Direct |
| `order.total_price` | `orders.total_amount` | ParseFloat |
| `order.financial_status` | `orders.payment_method` | 'paid'→PREPAID, else COD |
| `order.fulfillment_status` | `orders.status` | fulfilled→DELIVERED, partial→SHIPPED |
| `order.tags` (RTO/return) | `orders.status` | RTO detection |
| `product.variants[0].price` | `products.selling_price` | ParseFloat |
| `product.variants[0].price * 0.42` | `products.cost_price` | 42% heuristic |
| `product.variants[0].inventory_quantity` | `products.current_stock` | Sum across variants |
| `product.variants[0].sku` | `products.sku` | Direct (fallback: `SKU-{id}`) |
| `product.id` | `products.external_id` | String |

---

## Razorpay (Payment Gateway)

### Architecture
```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         RAZORPAY INTEGRATION ARCHITECTURE                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  CONNECTION                                                                 │
│  ────────                                                                   │
│  User → ConnectRazorpayModal                                               │
│    ├─ keyId (rzp_live_... / rzp_test_...)                                  │
│    ├─ keySecret                                                             │
│    ├─ webhookSecret (optional)                                             │
│    └─ environment (live/test)                                              │
│        │                                                                    │
│        ▼                                                                    │
│  POST /api/integrations/razorpay/connect                                   │
│    ├─ RazorpayClient.verifyCredentials() → GET /v1/payments?count=1        │
│    └─ UPSERT store_integrations (platform='razorpay')                      │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────   │
│                                                                             │
│  WEBHOOK INGESTION                                                          │
│  ─────────────────────────────────────────────────────────────────────────   │
│  POST /api/webhooks/razorpay (HMAC SHA-256)                                │
│    │                                                                       │
│    ├─ payment.captured / order.paid:                                       │
│    │   ├─ Match order via notes.order_number / notes.order_id             │
│    │   ├─ UPSERT payments (captured, fee, tax, net_amount, settled_at)    │
│    │   └─ UPDATE orders: payment_method='PREPAID', status='CONFIRMED'     │
│    │                                                                       │
│    └─ payment.failed:                                                      │
│        └─ UPSERT payments (status='failed', error_code, error_description) │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────   │
│                                                                             │
│  MANUAL RECONCILIATION (Unified Commerce Bridge)                           │
│  ─────────────────────────────────────────────────────────────────────────   │
│  POST /api/integrations/razorpay/sync                                      │
│    ├─ UnifiedCommerceBridge.reconcile()                                    │
│    │   ├─ RazorpayClient.getPayments({count: 50})                         │
│    │   ├─ Match payments to orders via notes                              │
│    │   ├─ UPSERT payments table (captured + fee/tax)                      │
│    │   └─ UPDATE orders payment_method/status                             │
│    └─ Returns: prepaidCaptured, gatewayFees, netRealizedRevenue           │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Data Mapping
| Razorpay Field | NexoraPad Field | Transformation |
|----------------|-----------------|----------------|
| `payment.id` | `payments.payment_id` | Direct |
| `payment.order_id` | `payments.razorpay_order_id` | Direct |
| `payment.amount / 100` | `payments.amount` | Paise → INR |
| `payment.fee / 100` | `payments.fee` | Paise → INR |
| `payment.tax / 100` | `payments.tax` | Paise → INR |
| `payment.amount - fee - tax` | `payments.net_amount` | Generated column |
| `payment.status` | `payments.status` | Direct (captured/failed) |
| `payment.method` | `payments.method` | Direct |
| `payment.bank` | `payments.bank` | Direct |
| `payment.wallet` | `payments.wallet` | Direct |
| `payment.vpa` | `payments.vpa` | Direct |
| `payment.created_at * 1000` | `payments.settled_at` | Unix ms → ISO |
| `payment.notes.order_number` | `orders` match key | String match |

### Security
- **Basic Auth**: `Authorization: Basic base64(keyId:keySecret)`
- **Webhook HMAC**: SHA-256 with timing-safe comparison
- **Credential Storage**: `keySecret` encrypted with AES-256-GCM
- **Rate Limiting**: Not explicitly rate limited (verifyCredentials fetches 1 payment)

---

## Shiprocket (Logistics)

### Architecture
```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        SHIPROCKET INTEGRATION ARCHITECTURE                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  CONNECTION                                                                 │
│  ────────                                                                   │
│  User → ConnectShiprocketModal                                             │
│    ├─ API User Email (not account login)                                   │
│    └─ API User Password                                                    │
│        │                                                                    │
│        ▼                                                                    │
│  POST /api/integrations/shiprocket/connect                                 │
│    ├─ ShiprocketClient.verifyCredentials() → POST /v1/external/auth/login │
│    │   └─ Returns JWT token (cached 9 days)                               │
│    └─ UPSERT store_integrations (platform='shiprocket')                   │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────   │
│                                                                             │
│  WEBHOOK INGESTION (2.5s SLA Guarantee)                                   │
│  ─────────────────────────────────────────────────────────────────────────   │
│  POST /api/webhooks/logistics-tracking                                     │
│    ├─ x-api-key or Authorization header                                    │
│    ├─ Payload: awb, current_status, channel_order_id, order_id, etc.      │
│    ├─ Test Probe Detection (known test IDs) → 200 OK immediately          │
│    ├─ Promise.race([DB ops (2.5s), Timeout fallback (2.5s)])              │
│    ├─ Status Mapping:                                                      │
│    │   DELIVERED → DELIVERED                                               │
│    │   RTO DELIVERED → RTO_DELIVERED                                       │
│    │   RTO* → RTO_INITIATED                                                │
│    │   NDR/UNDELIVERED → NDR_FLAGGED                                       │
│    │   IN_TRANSIT/OUT_FOR_DELIVERY → IN_TRANSIT                           │
│    ├─ UPSERT shipments by AWB/shiprocket_id                               │
│    ├─ If order matched: UPDATE orders (DELIVERED/RTO)                     │
│    └─ ALWAYS returns 200 (prevents courier flagging)                      │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────   │
│                                                                             │
│  MANUAL RECONCILIATION                                                     │
│  ─────────────────────────────────────────────────────────────────────────   │
│  POST /api/integrations/shiprocket/sync                                    │
│    ├─ UnifiedCommerceBridge.reconcile()                                    │
│    │   ├─ ShiprocketClient.getOrders({perPage: 50})                       │
│    │   ├─ Match to orders via channel_order_id / order_id                 │
│    │   ├─ UPSERT shipments with Shiprocket fields                         │
│    │   └─ UPDATE orders status on DELIVERED/RTO                           │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Data Mapping
| Shiprocket Field | NexoraPad Field | Transformation |
|------------------|-----------------|----------------|
| `awb` / `awb_code` | `shipments.tracking_awb` | Direct |
| `courier_name` | `shipments.courier` | Direct |
| `freight_charges` / `total_shipping_charges` | `shipments.shipping_fee` | ParseFloat |
| `shipment.status` | `shipments.status` | Mapping (see above) |
| `shipment.id` | `shipments.shiprocket_shipment_id` | String |
| `order.id` | `shipments.shiprocket_order_id` | String |
| `shipment.tracking_url` | `shipments.tracking_url` | Direct |
| `channel_order_id` | `orders` match key | `#{id}` format |
| `order_id` | `orders` match key | Direct |

### Security
- **JWT Bearer**: 9-day token cache with auto-refresh
- **Webhook Auth**: `x-api-key` header (configured in Shiprocket dashboard)
- **Credential Storage**: Password encrypted with AES-256-GCM
- **Rate Limiting**: Not explicitly limited (webhook has 2.5s timeout guarantee)

### Test Probe Handling
The webhook explicitly detects and acknowledges Shiprocket test probes:
- Empty payload or known test values (`awb=59629792084`, `order_id=13905312`)
- Channel name/order ID containing "enter your..."
- Returns `200 OK` with `success: true, message: 'Shiprocket webhook connection verified'`

---

## Meta Marketing API (Planned)

### Required Configuration
| Credential | Source | Purpose |
|------------|--------|---------|
| WABA ID | Meta for Developers | WhatsApp Business Account identifier |
| Phone Number ID | Meta for Developers | Business phone number for messaging |
| Permanent Access Token | Meta for Developers | Long-lived token for API access |
| App Secret | Meta for Developers | Webhook signature verification |

### Planned Features
- Ad spend ingestion (Facebook/Instagram campaigns) → `marketing_spends` table
- Blended ROAS calculation with Meta spend data
- WhatsApp Business Cloud API for customer communications (`/dashboard/communications`)
- NDR address recovery via WhatsApp interactive messages
- COD-to-Prepaid conversion links in WhatsApp

### Current Status
- Module status: `MISSING_CONFIGURATION` in `MODULE_REQUIREMENTS_REGISTRY`
- Frontend: "Coming Soon" card on `/dashboard/integrations`
- Backend: No API routes or clients implemented
- Blocking: WhatsApp Business Cloud API credentials

---

## Google Ads API (Planned)

### Required Configuration
| Credential | Source | Purpose |
|------------|--------|---------|
| Developer Token | Google Ads API Center | API access approval |
| Client ID / Secret | Google Cloud Console | OAuth 2.0 credentials |
| Refresh Token | OAuth 2.0 flow | Long-lived access |
| Login Customer ID | Google Ads Manager | MCC account access |

### Planned Features
- Search/Shopping/PMax campaign spend tracking
- Automatic blended profitability attribution
- Keyword-level ROAS analysis
- Budget pacing alerts

### Current Status
- Module status: `MISSING_CONFIGURATION` in `MODULE_REQUIREMENTS_REGISTRY`
- Frontend: "Coming Soon" card on `/dashboard/integrations`
- Backend: No API routes or clients implemented

---

## Integration Health Monitoring

### Dashboard Indicators
| Integration | Status Display | Last Sync | Verification |
|-------------|----------------|-----------|--------------|
| Shopify | Connected & Authorized (LIVE badge) | Timestamp + "Sync Now" | "Verify Scopes" button (GraphQL audit) |
| Razorpay | Live Payment Rail badge | Timestamp + masked Key ID | "Verify" button (live handshake) |
| Shiprocket | Active Courier Dispatch badge | Timestamp + email | "Verify" button (live handshake) |
| Meta | Coming Soon badge | — | Disabled |
| Google Ads | Coming Soon badge | — | Disabled |

### Incomplete Scope Detection
- Shopify `app/scopes_update` webhook → auto-deactivates on mandatory scope revocation
- Manual "Verify Scopes" button triggers live GraphQL audit
- Banner on Integrations page shows missing scopes with resolution guide
- Developer Setup Walkthrough linked for scope configuration

---

## Webhook Reliability Guarantees

| Provider | Verification | Timeout | Retry Policy | Idempotency |
|----------|--------------|---------|--------------|-------------|
| Shopify | HMAC SHA-256 | 2.5s | Shopify retries (exponential) | `external_id` upsert |
| Razorpay | HMAC SHA-256 | 2.5s | Razorpay retries | `payment_id` upsert |
| Shiprocket | x-api-key | **2.5s hard guarantee** | Courier retries | `tracking_awb` upsert |

### Shiprocket 2.5s Guarantee Implementation
```typescript
const dbPromise = (async () => { /* DB operations */ })();
const timeoutPromise = new Promise((resolve) => 
  setTimeout(() => resolve({ success: true, action: 'acknowledged_fast_fallback' }), 2500)
);
const result = await Promise.race([dbPromise, timeoutPromise]);
return NextResponse.json(result, { status: 200 });
```

---

## Known Integration Gaps

1. **Meta/WhatsApp** — No backend implementation; blocks `/dashboard/communications` and NDR recovery
2. **Google Ads** — No backend implementation; blocks blended ROAS completeness
3. **Shopify Realtime** — No Supabase Realtime subscriptions for live order updates (in-progress)
4. **Multi-location Inventory** — Requires `read_locations` scope not in mandatory set
5. **Shopify POS** — No retail store integration for omnichannel sync
6. **Historical Orders** — `read_all_orders` scope restricted (requires Partner approval)