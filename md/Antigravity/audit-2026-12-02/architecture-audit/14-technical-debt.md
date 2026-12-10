# Technical Debt Audit

## Classification Framework

| Severity | Definition | Timeline |
|----------|------------|----------|
| **Critical** | Production risk, security vulnerability, data loss | Immediate |
| **High** | Significant maintenance burden, blocks features | Next 2 sprints |
| **Medium** | Code quality, performance, developer experience | Next quarter |
| **Low** | Nice-to-have improvements, consistency | Backlog |

---

## Critical (0 Found)
No critical technical debt identified in current codebase.

---

## High Severity

### 1. Demo Mode Logic in Service Layer
**Location**: `src/lib/services/commerce-service.ts:331-339, 574-578, 777-781`
**Issue**: Business logic (`fetchDashboardMetrics`, `fetchProducts`, `fetchOrders`) contains client-side demo mode detection (`typeof window !== 'undefined'`, `localStorage`, `document.cookie`)
**Impact**: 
- Violates separation of concerns (service layer shouldn't know about browser APIs)
- Prevents server-side usage (Next.js Server Components)
- Couples data layer to demo feature
**Fix**: Move demo mode detection to API route handlers; service functions accept `isDemo: boolean` parameter
**Effort**: Medium (refactor 3 functions + update 10 call sites)

### 2. In-Memory Rate Limiting (Single Instance)
**Location**: `src/lib/security/rate-limit.ts`
**Issue**: Uses `Map<string, {count, resetTime}>` — not shared across instances
**Impact**: Rate limits reset on deployment; ineffective in multi-instance Vercel deployments
**Fix**: Migrate to Redis (Upstash) or Vercel KV
**Effort**: Low-Medium (replace Map with Redis client)

### 3. Service Role Key in Webhook Handlers
**Location**: All webhook routes use `createAdminClient()` (service role key)
**Issue**: Service role bypasses RLS entirely; if webhook handler compromised, full DB access
**Impact**: Elevated privilege surface; webhook handlers process untrusted input
**Fix**: 
- Create dedicated webhook role with minimal privileges
- Or use RLS with `auth.uid()` by setting `request.headers['x-supabase-user-id']` (Supabase supports this via `options.headers`)
**Effort**: Medium (requires Supabase role configuration)

### 4. No Structured Logging / Observability
**Location**: Throughout codebase — `console.log`, `console.warn`, `console.error`
**Issue**: No correlation IDs, log levels, structured format (JSON), sampling
**Impact**: Debugging production issues requires manual log correlation; no alerting
**Fix**: Integrate structured logger (Pino/Winston) + Sentry/Datadog
**Effort**: Medium (logger setup + instrumentation)

---

## Medium Severity

### 5. COGS Estimation Heuristic Hardcoded (Multiple Locations)
**Locations**: 
- `src/app/api/integrations/shopify/connect/route.ts:225` — `* 0.42`
- `src/app/api/integrations/shopify/sync/route.ts:103` — `* 0.4`
- `src/app/api/webhooks/shopify/route.ts:162` — `* 0.42`
**Issue**: Three different values (40%, 42%) for same heuristic; not configurable
**Impact**: Inconsistent COGS calculation across sync paths; not adaptable per product/category
**Fix**: Move to `store_integrations.metadata.cogs_heuristic_pct` or `business_profiles.default_cogs_pct`
**Effort**: Low (single config + 3 replacements)

### 6. Payment Gateway Fee Hardcoded (2%)
**Location**: `src/lib/services/commerce-service.ts:428-430`
```typescript
const gatewayFees = validOrders
  .filter((o) => o.payment_method !== 'COD')
  .reduce((acc, o) => acc + Number(o.total_amount || 0) * 0.02, 0);
```
**Issue**: Assumes 2% for all digital payments; Razorpay/Stripe/Cashfree have different rates
**Impact**: Inaccurate True Net Profit for non-Razorpay gateways
**Fix**: Per-gateway fee in `store_integrations.metadata.gateway_fee_pct`
**Effort**: Low

### 7. Demo Mode Fallback Data in Service File
**Location**: `src/lib/services/commerce-service.ts:22-326` (300+ lines)
**Issue**: `FALLBACK_METRICS`, `FALLBACK_ORDERS`, `FALLBACK_PRODUCTS` defined in service layer
**Impact**: Pollutes service layer with demo concerns; large file size
**Fix**: Move to `src/lib/services/fallback-data.ts`; import conditionally
**Effort**: Low

### 8. No Background Job Infrastructure
**Evidence**: All sync/reconcile triggered manually via API; no `pg_cron` or scheduler
**Impact**: 
- No nightly catalog sync
- No hourly payment reconciliation
- No daily metric rollups
- Manual "Sync Now" required
**Fix**: Enable `pg_cron` extension + define cron jobs in migration
**Effort**: Medium (pg_cron setup + job definitions)

### 9. Failed Webhook Retry Queue Missing
**Evidence**: Webhooks return 200/401/500 but no retry mechanism
**Impact**: Transient failures (network, timeout) lose data permanently
**Fix**: 
- `webhook_logs` table (id, topic, payload, status, attempts, next_retry, error)
- Cron job with exponential backoff (1m, 5m, 15m, 1h, 6h)
- Dead letter queue for manual replay
**Effort**: Medium

### 10. No Real-time Updates (Supabase Realtime)
**Status**: In-progress (noted in `PROJECT_STATE.md`)
**Impact**: Dashboard requires manual refresh; no live order notifications
**Fix**: 
- Enable Realtime on `orders`, `order_items`, `shipments`, `marketing_spends`
- Client subscriptions with optimistic UI
- Connection state indicator
**Effort**: Medium

### 11. Duplicate COGS Heuristic Values
**Locations**: 
- Shopify Connect: `sellingPrice * 0.42`
- Shopify Sync: `sellingPrice * 0.4`
- Shopify Webhook: `sellingPrice * 0.42`
**Issue**: Two different values (40% vs 42%) for same business rule
**Fix**: Centralize in config
**Effort**: Low

### 12. No API Versioning Strategy
**Evidence**: All routes at `/api/*` with no version prefix
**Impact**: Breaking changes require coordinated deploy; no backward compatibility
**Fix**: Adopt `/api/v1/*` prefix; deprecation headers
**Effort**: Low-Medium

### 13. Magic Numbers in Commerce Calculations
**Location**: `src/lib/services/commerce-service.ts`
- Gateway fee: `0.02` (2%)
- COGS estimation: `0.42` / `0.4`
- Velocity window: `30` days
- Stockout thresholds: `7`, `14` days
- Reorder multiplier: `2` (reorder_point * 2)
**Fix**: Move to configuration constants
**Effort**: Low

### 14. No Optimistic UI Updates
**Evidence**: All mutations wait for server response before `loadData()` refresh
**Impact**: Perceived latency on create/update actions
**Fix**: Implement optimistic updates with rollback on error
**Effort**: Medium (state management refactor)

### 15. Inconsistent Error Handling Patterns
**Patterns Found**:
- Try/catch + `console.warn` + return fallback (service layer)
- Try/catch + `NextResponse.json({error})` (API routes)
- Try/catch + `setAuthError` + toast (components)
- Some missing error boundaries
**Fix**: Standardize on Result type (`{success, data, error}`) + global error boundary
**Effort**: Medium

### 16. Demo Mode Detection in Service Layer
**Location**: `src/lib/services/commerce-service.ts:331-339, 574-578, 777-781`
```typescript
if (typeof window !== 'undefined') {
  const isDemo = localStorage.getItem('nexora_demo_mode') === 'true' || 
                 document.cookie.includes('nexora_demo_mode=true');
  if (isDemo) return FALLBACK_DATA;
}
```
**Issue**: Service layer imports browser APIs (`window`, `localStorage`, `document`)
**Fix**: Pass `isDemo` from API route handlers
**Effort**: Medium

### 17. No Request Validation Middleware
**Evidence**: Validation duplicated in each API route (`validateAndSanitizeShopifyDomain`, etc.)
**Fix**: Centralized validation middleware or Zod schemas per route
**Effort**: Low-Medium

### 18. Hardcoded Fallback Data in Service File (300+ lines)
**Location**: `src/lib/services/commerce-service.ts:22-326`
**Issue**: `FALLBACK_METRICS`, `FALLBACK_ORDERS`, `FALLBACK_PRODUCTS` in service file
**Fix**: Extract to `src/lib/services/fallback-data.ts`
**Effort**: Low

### 19. No Health Check Endpoint for Load Balancer
**Evidence**: Only `/api/webhooks/logistics-tracking` has GET/HEAD for health
**Fix**: Add `/api/health` with DB connectivity check
**Effort**: Low

### 20. No Request/Response Logging Middleware
**Evidence**: No structured access logs with latency, status, user ID
**Fix**: Middleware logging request/response with correlation ID
**Effort**: Low

---

## Low Severity

### 21. TypeScript `any` Usage (Minimal)
**Locations**: Few `any` in webhook payload parsing
**Fix**: Define proper types for webhook payloads

### 22. Console Statements in Production Code
**Count**: ~15 `console.log/warn/error` statements
**Fix**: Replace with structured logger

### 23. No Test Coverage for Components
**Evidence**: Tests only in `src/lib/integrations/__tests__/` (integration tests)
**Fix**: Add React Testing Library + Jest/Vitest for component tests

### 24. No Storybook / Component Documentation
**Impact**: Component reuse difficult for new developers
**Fix**: Add Storybook or component gallery

### 25. Inconsistent Import Paths
**Patterns**: Mix of `@/lib/...` and relative `../../../lib/...`
**Fix**: Enforce `@/` alias in ESLint

### 26. No Bundle Size Analysis
**Impact**: Unknown production bundle size; potential bloat
**Fix**: Add `@next/bundle-analyzer` to CI

### 27. No Accessibility Testing in CI
**Evidence**: Manual WCAG 2.2 AA compliance only
**Fix**: Add `axe-core` + `jest-axe` to CI

### 28. No Performance Budgets
**Impact**: No alerts on bundle size, FCP, LCP regressions
**Fix**: Add Lighthouse CI budgets

### 29. Missing `robots.txt` / `sitemap.xml` Generation
**Evidence**: Not in `public/` or generated
**Fix**: Add `next-sitemap` or generate in build

### 30. No Feature Flag System
**Impact**: All features always on; no gradual rollout
**Fix**: Add feature flag library (LaunchDarkly/Unleash/self-hosted)

---

## Debt Paydown Plan

### Sprint 1 (High Impact, Low Effort)
1. Extract fallback data to separate file (#7, #18)
2. Centralize COGS/gateway fee config (#5, #6, #11, #13)
3. Move demo mode detection out of service layer (#1, #16)
4. Add structured logging foundation (#4)

### Sprint 2 (Medium Effort, High Impact)
5. Migrate rate limiting to Redis (#2)
6. Implement webhook retry queue (#9)
7. Enable pg_cron for background jobs (#8)
8. Standardize error handling (#15)

### Sprint 3 (Architecture)
9. Supabase Realtime integration (#10)
10. Optimistic UI updates (#14)
11. API versioning strategy (#12)
12. Health check endpoint (#19)

### Sprint 4+ (Quality)
13. Structured logging + Sentry (#4)
14. Component test coverage (#23)
15. Accessibility CI (#27)
15. Performance budgets (#28)
16. Feature flags (#30)

---

## Debt Metrics

| Metric | Current | Target |
|--------|---------|--------|
| **Files with `any`** | ~5 | 0 |
| **Console statements** | ~15 | 0 (structured logger) |
| **Service layer browser APIs** | 3 functions | 0 |
| **Hardcoded magic numbers** | ~10 | 0 (config) |
| **Duplicate business logic** | 3 locations | 1 (centralized) |
| **Test coverage (components)** | 0% | >80% |
| **Bundle size (gzipped)** | Unknown | <200KB |
| **Lighthouse Performance** | Unknown | >90 |
| **Accessibility (axe)** | Manual only | 0 violations in CI |