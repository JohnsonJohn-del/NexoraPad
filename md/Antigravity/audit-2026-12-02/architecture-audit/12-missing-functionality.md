# Missing Functionality Audit

## Classification Framework

| Priority | Definition | Action |
|----------|------------|--------|
| **P0 — Critical** | Core product unusable without it; blocks launch | Immediate |
| **P1 — Core** | Major feature incomplete; significant user impact | Next sprint |
| **P2 — Important** | Enhances core workflow; competitive parity | Planned |
| **P3 — Future** | Nice-to-have; differentiation | Backlog |

---

## P0 — Critical (Blocking Launch)

### 1. Real-time Order Sync via Supabase Realtime
**Status**: 🔴 **In Progress** (noted in `PROJECT_STATE.md`)
**Impact**: Executive Bento Grid shows stale data; no live order notifications
**Location**: `src/app/(dashboard)/dashboard/page.tsx` — uses `fetchDashboardMetrics` polling only
**Required**:
- Supabase Realtime subscription on `orders` table
- Client-side state merge for new/updated orders
- Toast notifications for new orders
**Effort**: Medium (Supabase Realtime + React state management)

### 2. WhatsApp Business Cloud API Integration
**Status**: 🔴 **Missing Configuration** (Module: `communications`)
**Impact**: `/dashboard/communications` non-functional; no COD confirmation, NDR recovery, dispatch alerts
**Evidence**: `MODULE_REQUIREMENTS_REGISTRY['communications'].status = 'MISSING_CONFIGURATION'`
**Required**:
- WhatsApp Business Cloud API credentials (WABA ID, Phone Number ID, Permanent Access Token)
- Webhook endpoint `/api/webhooks/whatsapp`
- Message template management (Meta approval)
- Interactive buttons for COD confirmation, NDR address update
- Message delivery status tracking
**Effort**: High (Meta approval process + template management)

---

## P1 — Core Functionality

### 3. Multi-Location Inventory (Warehouses)
**Status**: 🟡 **Partially Available** (Module: `warehouses`)
**Impact**: Cannot track stock per fulfillment center; single aggregate stock only
**Evidence**: `MODULE_REQUIREMENTS_REGISTRY['warehouses'].status = 'PARTIALLY_AVAILABLE'`
**Missing**: Shopify `read_locations` scope not in mandatory set
**Required**:
- Add `read_locations` to mandatory Shopify scopes
- `warehouses` table with location hierarchy
- Stock per location in `products` (JSONB or separate table)
- Allocation logic for order fulfillment
**Effort**: Medium (scope addition + schema + allocation logic)

### 4. Shopify POS / Retail Stores Integration
**Status**: 🟡 **Missing Configuration** (Module: `retail-stores`)
**Impact**: Offline retail sales invisible; no omnichannel stock sync
**Evidence**: `MODULE_REQUIREMENTS_REGISTRY['retail-stores'].status = 'MISSING_CONFIGURATION'`
**Required**:
- Shopify POS channel connection
- POS webhook ingestion (`orders/create` with `source_name: 'pos'`)
- Retail location stock tracking
- Click-and-collect fulfillment flow
**Effort**: High (POS hardware integration + separate webhook handling)

### 5. Market Intelligence Data Feed
**Status**: 🟡 **Missing Data Source** (Module: `market-intelligence`)
**Impact**: No competitor benchmarks, industry ROAS/RTO percentiles
**Evidence**: `MODULE_REQUIREMENTS_REGISTRY['market-intelligence'].status = 'MISSING_DATA_SOURCE'`
**Required**:
- Commercial e-commerce intelligence API (SimilarWeb, CommerceIQ, Brand24)
- Data ingestion pipeline for benchmarks
- Percentile calculation engine
- Caching layer for API rate limits
**Effort**: High (vendor procurement + data pipeline)

### 6. Historical Order Access (`read_all_orders`)
**Status**: 🟡 **Scope Restricted** 
**Impact**: Cannot analyze multi-year cohorts, LTV beyond 60 days
**Evidence**: `read_all_orders` in `RESTRICTED_SCOPES` (requires Partner approval)
**Required**:
- Shopify Partner approval for `read_all_orders` scope
- Conditional scope request (only for Scale plan)
- Historical data backfill pipeline
**Effort**: Medium (Partner process + conditional UI)

---

## P2 — Important Enhancements

### 7. Google Ads API Integration
**Status**: 🟢 **Planned** (Module: `integrations` — "Coming Soon" card)
**Impact**: Incomplete blended ROAS (missing Search/Shopping/PMax spend)
**Evidence**: "Coming Soon" badge on `/dashboard/integrations`
**Required**:
- Google Ads API credentials (Developer Token, Client ID/Secret, Refresh Token)
- OAuth 2.0 flow for customer accounts
- Campaign spend ingestion → `marketing_spends` (platform: 'GOOGLE')
- Budget pacing alerts
**Effort**: High (Google Ads API complexity + MCC hierarchy)

### 8. Supabase Realtime for Live Metrics
**Status**: 🟢 **Planned** (Related to P0 #1)
**Impact**: Dashboard metrics refresh only on manual reload/polling
**Required**:
- Realtime subscriptions on `orders`, `order_items`, `shipments`, `marketing_spends`
- Optimistic UI updates with server reconciliation
- Connection state indicator (connected/reconnecting)
**Effort**: Medium

### 9. Automated Background Jobs (Cron)
**Status**: 🟢 **Missing** 
**Impact**: All sync/reconcile manual; no scheduled reconciliation
**Evidence**: No `pg_cron` jobs or external scheduler
**Required**:
- `pg_cron` for nightly Shopify sync
- Hourly Razorpay/Shiprocket reconciliation via `UnifiedCommerceBridge`
- Daily metric rollups for analytics
- Failed webhook retry queue processor
**Effort**: Medium (pg_cron + job definitions)

### 10. Failed Webhook Retry Queue
**Status**: 🟢 **Missing**
**Impact**: Failed webhooks (network error, timeout) lost permanently
**Evidence**: Webhooks return 200/401/500 but no retry mechanism
**Required**:
- `webhook_logs` table (topic, payload, status, attempts, next_retry)
- Exponential backoff retry processor (cron job)
- Dead letter queue for manual inspection
- Alerting on repeated failures
**Effort**: Medium

### 11. Multi-Currency Support
**Status**: 🟢 **Missing**
**Impact**: Single currency (INR) only; no international expansion
**Required**:
- `currency` field on `orders`, `products`, `marketing_spends`
- Exchange rate service (daily rates)
- Currency conversion in metrics calculations
- Display localization
**Effort**: High (schema + calculations + UI)

### 12. Advanced Rule Engine Actions
**Status**: 🟢 **Partial** (Module: `rule-engine` — "AVAILABLE" but UI only)
**Impact**: Rules defined but no automated execution
**Evidence**: Module status `AVAILABLE` but no execution engine
**Required**:
- Rule evaluation engine (trigger → condition → action)
- Actions: WhatsApp send, Order hold, Stock alert, Price update
- Rule testing sandbox
- Execution audit log
**Effort**: High

---

## P3 — Future Enhancements

### 13. AI Co-founder Autonomous Actions
**Status**: 🔵 **Module Exists** (`ai-cofounder` — "AVAILABLE")
**Impact**: Recommendations require manual execution
**Current**: Heuristic diagnostics only (stockout alerts, ROAS bleed)
**Future**: 1-click execution of recommendations (auto-create PO, adjust ad spend)

### 14. Customer Portal / Brand Dashboard
**Status**: 🔵 **Future**
**Impact**: B2B wholesale customers need self-service order tracking
**Required**: Separate customer-facing app with limited scope

### 15. Advanced Analytics (Cohort, LTV, Churn)
**Status**: 🔵 **Module Exists** (`analytics`, `brand-health` — "AVAILABLE")
**Impact**: Cohort retention, LTV curves implemented but need visualization polish

### 16. Internationalization (i18n)
**Status**: 🔵 **Future**
**Impact**: English only; Hindi/regional languages for Indian market
**Required**: `next-intl` or similar, translation management

### 17. Mobile App (React Native)
**Status**: 🔵 **Future**
**Impact**: Mobile-first merchants need native experience
**Required**: Shared types/services, React Native port

### 18. Advanced ETL (Incremental, Scheduling)
**Status**: 🔵 **Module Exists** (`etl` — "AVAILABLE")
**Impact**: Manual upload only; no incremental sync from SFTP/S3
**Future**: Scheduled pulls from cloud storage, CDC from source DBs

---

## Dependency Graph (What Blocks What)

```
P0: Real-time Orders ──blocks──▶ P2: Supabase Realtime Metrics
P0: WhatsApp API ──blocks──▶ P1: Retail Stores NDR Recovery
                              └─blocks──▶ P1: COD Confirmation Automation
P1: Multi-Location Inventory ──blocks──▶ P2: Advanced Rule Engine (stock actions)
P1: Shopify POS ──blocks──▶ P2: Omnichannel Analytics
P1: Market Intelligence ──blocks──▶ P3: AI Co-founder Benchmarks
P1: Historical Orders ──blocks──▶ P3: Multi-year Cohort Analysis
P2: Google Ads ──blocks──▶ P3: Complete Blended ROAS
P2: Background Jobs ──blocks──▶ P1: Failed Webhook Retry
                              └─blocks──▶ P2: Automated Reconciliation
```

---

## Effort vs Impact Matrix

| Feature | Effort | Impact | Priority |
|---------|--------|--------|----------|
| Real-time Orders | Medium | Critical | P0 |
| WhatsApp API | High | Critical | P0 |
| Multi-Location Inventory | Medium | High | P1 |
| Shopify POS | High | High | P1 |
| Market Intelligence | High | High | P1 |
| Historical Orders | Medium | High | P1 |
| Google Ads API | High | High | P2 |
| Supabase Realtime | Medium | High | P2 |
| Background Jobs | Medium | High | P2 |
| Failed Webhook Retry | Medium | High | P2 |
| Multi-Currency | High | Medium | P2 |
| Rule Engine Actions | High | Medium | P2 |
| AI Co-founder Actions | Medium | Medium | P3 |
| Customer Portal | High | Low | P3 |
| i18n | Medium | Low | P3 |
| Mobile App | High | Low | P3 |
| Advanced ETL | Medium | Medium | P3 |

---

## Recommended Implementation Sequence

### Sprint 1-2 (P0)
1. Supabase Realtime subscriptions for orders → live Bento Grid
2. WhatsApp Business Cloud API setup (parallel: Meta approval process)

### Sprint 3-4 (P1)
3. Add `read_locations` to Shopify mandatory scopes → warehouse module
4. Shopify POS webhook handler + retail location schema
5. Market intelligence vendor evaluation + POC

### Sprint 5-6 (P1-P2)
6. Google Ads API integration (parallel with Meta)
7. `pg_cron` jobs for nightly sync + hourly reconciliation
8. Failed webhook retry queue with `webhook_logs` table

### Sprint 7+ (P2-P3)
9. Multi-currency foundation
10. Rule engine execution layer
11. AI Co-founder 1-click actions