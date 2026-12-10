# NexoraPad — Implementation Gap Analysis

**Date:** 2026-12-02  
**Scope:** Missing functionality, missing APIs, missing database structures, security vulnerabilities, technical limitations, and external dependencies requiring user action.

---

## 1. Critical Security Problems (Fix Immediately in P0)

1. **Unauthenticated Admin-Client Bypass in ETL Routes (`/api/etl/export`, `/api/etl/import`):**
   - Both routes do `const client = user ? supabase : createAdminClient();`.
   - Any unauthenticated caller can export **all tenants' data** from `products`, `orders`, or `marketing_spends`, or insert arbitrary rows using the service-role client.
2. **Unauthenticated Webhook Signature Bypass (`/api/webhooks/razorpay`):**
   - `if (signature && !matchedIntegration)` only rejects when `x-razorpay-signature` is present. Omitting the header skips signature verification completely and mutates `integrations[0].user_id` orders/payments.
3. **Unauthenticated Logistics Webhook (`/api/webhooks/logistics-tracking`, `/api/webhooks/shiprocket`):**
   - Reads `x-api-key` / `authorization` header but **never validates it**. Any external caller can forge `DELIVERED` or `RTO_DELIVERED` events for any AWB/order across all tenants.
4. **Unauthenticated Global Sync Trigger (`/api/integrations/shopify/sync/auto`):**
   - If neither `CRON_SECRET` nor `SHOPIFY_API_SECRET` is set in env, the auth check is skipped and anyone can trigger a sync across all tenants. Also only exports `POST`, whereas Vercel Cron / `event-stream` UI expects `GET`.
5. **Client-Writable `subscription_status` Privilege Escalation:**
   - `middleware.ts` trusts `user.user_metadata?.subscription_status === 'active'`. Any authenticated user can call `supabase.auth.updateUser({ data: { subscription_status: 'active' } })` from browser DevTools to bypass billing.
6. **Demo Mode Cookie Bypass on `/dashboard/*`:**
   - `middleware.ts` and `dashboard/layout.tsx` allow `nexora_demo_mode=true` cookie to access `/dashboard/*` without authentication.
7. **Plaintext Secrets in `store_integrations`:**
   - Shopify `access_token` is AES-256-GCM encrypted (`encryptToken`), but Razorpay (`api_key`, `api_secret`, `webhook_secret`), Shiprocket (`api_secret` password, `access_token` JWT), and Shopify `api_secret` are stored in plaintext.
8. **Cross-Tenant Global `.env` Credential Fallback:**
   - `razorpay/status`, `shiprocket/status`, and `UnifiedCommerceBridge.getConnectedPlatforms()` fall back to `process.env.RAZORPAY_*` / `process.env.SHIPROCKET_*` when a user has no DB integration, leaking the host's credentials/accounts to any logged-in user.
9. **Hardcoded Admin Passkey in `/api/admin/migrate`:**
   - Accepts hardcoded `'nexora_schema_migrate_20261011'` in query string or Bearer header.
10. **Unauthenticated Store Status Leak (`/api/integrations/shopify/status`):**
    - Uses `createAdminClient()` without user auth and exposes connection status, counts, and missing scopes for any `?shop=` domain.
11. **`createAdminClient()` Silent Fallback (`src/lib/supabase/admin.ts`):**
    - Silently falls back to `anonKey` if `SUPABASE_SERVICE_ROLE_KEY` is missing, causing silent RLS failures in webhooks/cron jobs.

---

## 2. Missing Database Structures (`supabase/migrations/`)

1. **Migration Schema Drift (`20260924` vs `20261007`):**
   - `20261007` uses `CREATE TABLE IF NOT EXISTS products` / `orders` with `external_id TEXT`, instead of `ALTER TABLE ... ADD COLUMN IF NOT EXISTS external_id TEXT`. If `20260924` ran first, `external_id` does not exist, breaking Shopify sync & webhooks.
2. **Missing `UNIQUE(user_id, order_id)` on `public.shipments`:**
   - `UnifiedCommerceBridge.reconcile()` calls `.upsert(..., { onConflict: 'user_id,order_id' })`, which fails with PostgreSQL `42P10` because no unique constraint exists on `(user_id, order_id)`.
3. **Missing Core Operational Tables:**
   - `notifications` — Persistent notification storage (severity, category, read/unread, deduplication key, metadata, timestamps).
   - `automation_rules` — Persistent rules for Ops Autopilot & Rule Engine (name, trigger_type, condition_config, action_config, is_enabled, last_triggered_at, execution_count).
   - `activity_logs` — Persistent audit trail for user & automation actions.
   - `webhook_logs` — Persistent log of received webhooks (platform, topic, status_code, payload_summary, error_message, processed_at).
   - `simulator_events` — Isolated test event log for **NexoraPad Event Simulator** (`is_test: true`), ensuring zero contamination of real merchant reporting.
   - `leads` — Standardized lead model for Facebook/Instagram lead ads & WhatsApp follow-ups.
   - `whatsapp_otps` — OTP generation, expiration, retry count, and delivery status tracking.
   - `etl_jobs` — Persistent CSV/XLSX import & export audit history.
   - `subscriptions` — Server-side subscription & billing state (not client-writable `user_metadata`).
   - `organizations` & `organization_members` / `invitations` — Multi-tenant team/org RBAC (per `AGENTS.md`).

---

## 3. Missing Functionality & Broken Workflows

1. **Global Notification System (Phase 5):**
   - Only transient `ToastProvider` exists; no persistent `notifications` DB table, no event-driven notification generator, no deduplication, no unread badge, and no Notification Center UI/filters.
2. **Pause Rule / Resume Rule & Automation Execution (Phase 3):**
   - Both `/dashboard/ops-autopilot` and `/dashboard/rule-engine` are 100% hardcoded client-side state. Clicking Pause/Enable does not call any API, persist to DB, stop automation execution, or write to `activity_logs`.
3. **Fulfillment & Returns QC Actions (Phase 3 & 6):**
   - `ShiprocketClient` has `createCustomOrder`, `generateAWB`, `requestPickup`, `trackByAwb`, `getNDROrders`, but **none** are exposed via API routes or wired to `/dashboard/fulfillment` or `/dashboard/logistics`.
   - `/dashboard/returns-qc` `Pass QC & Restock` button is a complete no-op.
4. **Product Catalog Gaps (Phase 3):**
   - `/dashboard/products` lacks search, category filter, sorting, pagination, product detail view, and product edit/delete APIs.
5. **Analytics Time-Range Bug (Phase 3):**
   - `/dashboard/analytics` `7d` / `30d` / `90d` / `all` buttons update `timeRange` state without filtering orders or recalculating metrics.
6. **Finance Reconciliation (Phase 3 & 6):**
   - `/dashboard/finance` does not query `public.payments` for Razorpay payment statuses, refunds, or actual gateway fees.
7. **Live Commerce Event Simulator (Phase 4):**
   - Does not exist yet. Needs an isolated simulator module (`NexoraPad Event Simulator`) with a prominent `TEST MODE` indicator that dispatches Inventory, Order, Payment, Return/Logistics, and Integration events through real backend processing & notification pipelines without contaminating merchant metrics.
8. **Razorpay & Shiprocket Gaps (Phase 6):**
   - **Razorpay:** Missing `getRefunds()` / `createRefund()` / `getOrders()` methods in `RazorpayClient`; `UnifiedCommerceBridge` only fetches `/payments?count=50` without refunds or pagination; webhook handler fails on `id.eq.` empty UUID syntax when `notes.order_id` is absent.
   - **Shiprocket:** Missing dedicated API routes for shipment creation, AWB generation, pickup scheduling, live AWB tracking, and NDR actions; `UnifiedCommerceBridge` fails `shipments` upsert due to missing unique constraint.
9. **WhatsApp OTP Confirmation (Phase 3 & 8):**
   - No backend OTP generation, hashing, expiry, retry limits, verification endpoint, or WhatsApp Cloud API connector.
10. **Meta Marketing API & Lead Management (Phase 8):**
    - No Meta connector (`src/lib/integrations/meta/`), no webhook verification (`GET`/`POST /api/webhooks/meta`), no lead ingestion pipeline, no documentation of required permissions/app review.
11. **Google Ads Connector Architecture (Phase 9):**
    - UI shows `In Development` (needs clear `COMING SOON` badge and clean connector architecture + documentation without fabricated stats).

---

## 3.5 Hardcoded / Mock Data Inventory (To Eliminate in Phase 2)

- `src/lib/services/commerce-service.ts`: `FALLBACK_METRICS`, `FALLBACK_ORDERS`, `FALLBACK_PRODUCTS` returned on empty DB or errors.
- `src/app/(dashboard)/dashboard/activity-log/page.tsx`: 4 static `AuditEntry` objects.
- `src/app/(dashboard)/dashboard/api-webhooks/page.tsx`: 4 static `WebhookLog` objects + hardcoded `100.0%` / `107 ms`.
- `src/app/(dashboard)/dashboard/assets/page.tsx`: 3 static `MediaAsset` objects.
- `src/app/(dashboard)/dashboard/brand-health/page.tsx`: Hardcoded `+58` NPS, `4.7` stars, `2.1%` refund rate, `92.8%` CSAT.
- `src/app/(dashboard)/dashboard/communications/page.tsx`: 3 hardcoded WhatsApp templates.
- `src/app/(dashboard)/dashboard/credentials/page.tsx`: 5 hardcoded `CredentialItem` objects.
- `src/app/(dashboard)/dashboard/data-import-export/page.tsx`: 3 hardcoded `importHistory` rows.
- `src/app/(dashboard)/dashboard/event-stream/page.tsx`: 4 static telemetry events.
- `src/app/(dashboard)/dashboard/feature-requests/page.tsx`: 5 hardcoded feature requests in `useState`.
- `src/app/(dashboard)/dashboard/influencer-collab/page.tsx`: 3 hardcoded `CreatorCampaign` objects.
- `src/app/(dashboard)/dashboard/market-intelligence/page.tsx`: Hardcoded `26.4%`, `2.40x`, `42%` benchmarks.
- `src/app/(dashboard)/dashboard/ops-autopilot/page.tsx`: 4 hardcoded `AutopilotRule` objects.
- `src/app/(dashboard)/dashboard/ops-insights/page.tsx`: Hardcoded `18.4 hrs`, `3.2 days`, and `Courier Performance Matrix` table.
- `src/app/(dashboard)/dashboard/purchase-orders/page.tsx`: 3 hardcoded `PurchaseOrder` objects + `800 units`.
- `src/app/(dashboard)/dashboard/referrals/page.tsx`: 3 hardcoded advocates + `₹45,900`, `1.24`, `29`.
- `src/app/(dashboard)/dashboard/returns-qc/page.tsx`: Hardcoded `91.4%` QC recovery rate + `"Customer Refused at Doorstep"`.
- `src/app/(dashboard)/dashboard/rule-engine/page.tsx`: 3 hardcoded rules in `useState`.
- `src/app/(dashboard)/dashboard/subscriptions/page.tsx`: Hardcoded plan cards + `17 / Unlimited`, `1 / 5 Seats`.
- `src/app/(dashboard)/dashboard/support/page.tsx`: 3 hardcoded `SupportTicket` objects + `99.99%` health.
- `src/app/(dashboard)/dashboard/users/page.tsx`: Hardcoded `George Kennedy` + 5 fake invites.
- `src/app/(dashboard)/dashboard/warehouses/page.tsx`: 2 hardcoded warehouse objects.

---

## 4. Missing Environment Variables & External Dependencies (Requiring User Action)

| Dependency | Current State | Why Needed | How User Can Provide / Resolve |
| :--- | :--- | :--- | :--- |
| **Supabase Project (`slivwfvsnchqdumljppj`)** | **PAUSED** (DNS `slivwfvsnchqdumljppj.supabase.co` does not exist) | All PostgreSQL queries, Auth, RLS, migrations, and end-to-end DB tests require the database to be online. | Open [Supabase Project Dashboard](https://supabase.com/dashboard/project/slivwfvsnchqdumljppj) and click **Restore project** / **Unpause project**. |
| **`SUPABASE_SERVICE_ROLE_KEY`** | **MISSING** in `.env.local` | Required by `createAdminClient()` for webhooks, cron syncs, and applying migrations cleanly. | Copy the `service_role` secret key from Supabase Dashboard → Project Settings → API and add to `.env.local` & Vercel env. |
| **`TOKEN_ENCRYPTION_KEY`** | **MISSING** in `.env.local` (uses dev fallback) | Required for AES-256-GCM encryption of Shopify/Razorpay/Shiprocket secrets in production. | Set a 32-byte (64 hex chars) key in `.env.local` & Vercel env. |
| **`CRON_SECRET`** | **MISSING** in `.env.local` | Required to secure `/api/integrations/shopify/sync/auto` and `/api/admin/migrate`. | Set a random secret string in `.env.local` & Vercel env. |
| **Existing Chrome CDP Access (Phase 7)** | Chrome PID `22728` is running **without** `--remote-debugging-port=9222` (only `127.0.0.1:63415` is open) | To attach to your existing authenticated Chrome session without launching a new browser, Chrome must expose a debugging port or authorized extension bridge. | Either enable remote debugging on your existing Chrome shortcut (`--remote-debugging-port=9222`) or confirm manual browser steps when needed. |
| **WhatsApp Business API (WABA)** | **MISSING** (`WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_VERIFY_TOKEN`) | Needed to send real WhatsApp OTP confirmations and order alerts. | Provide Meta WhatsApp Cloud API Phone Number ID & System User Access Token when ready. |
| **Meta Marketing API** | **MISSING** (`META_APP_ID`, `META_APP_SECRET`, `META_ACCESS_TOKEN`, `META_AD_ACCOUNT_ID`) | Needed to fetch live Meta Ads campaigns, spend, impressions, ROAS, and Facebook/Instagram leads. | Provide Meta App credentials & Marketing API token when ready (Phase 8). |
| **Google Ads API** | **Not Active (Coming Soon)** | Marked `COMING SOON` per Phase 9. | No immediate action required. |

---

## 5. Phased Implementation Plan

1. **P0 — Critical Security, DB Schema, & Cleanup:**
   - Fix all critical security vulnerabilities (`/api/etl/*` auth, `/api/webhooks/razorpay` signature enforcement, `/api/webhooks/logistics-tracking` API key verification, `/api/integrations/shopify/sync/auto` auth + `GET` support, `admin.ts` service key guard, encrypt Razorpay/Shiprocket/Shopify secrets, remove global `.env` credential leak, remove hardcoded migration backdoor).
   - Author additive SQL migration (`supabase/migrations/20261202_audit_completion_schema.sql`) adding: `external_id` on `products`/`orders` (`IF NOT EXISTS`), `UNIQUE(user_id, order_id)` on `shipments`, `notifications`, `automation_rules`, `activity_logs`, `webhook_logs`, `simulator_events`, `leads`, `whatsapp_otps`, `etl_jobs`.
   - Eliminate hardcoded/mock data from production pages & `commerce-service.ts` (keep Demo Mode strictly isolated to `/preview/dashboard` or explicit preview banner, never masking empty real DBs).
2. **P1 — Core Operational Workflows, Notifications, Event Simulator & Integrations:**
   - Implement Global Notification System (DB-backed `/api/notifications`, bottom-right toast popups, Notification Center UI with category/unread filters, deduplication).
   - Implement Rule Engine & Ops Autopilot CRUD + Pause/Resume + activity logging (`/api/rules`, `/api/rules/[id]`, `/api/activity-logs`).
   - Implement Product Catalog search/filter/sort/pagination/edit/delete (`/api/products/[id]`).
   - Implement Returns QC restock endpoint (`/api/returns-qc/restock`) and fix Analytics time-range filtering & Finance `payments` ledger.
   - Complete Razorpay (refunds, orders, reconciliation) & Shiprocket (AWB generation, pickup request, live tracking, NDR sync) API routes and wire to Fulfillment & Logistics UI.
   - Build independent **NexoraPad Event Simulator** (`/simulator` or `/dashboard/event-simulator` with prominent `TEST MODE` badge, isolated `simulator_events` table, triggering real backend event pipeline + notifications for all 5 categories: Inventory, Order, Payment, Return/Logistics, Integration).
3. **P2 — Marketing & Messaging Architecture:**
   - Implement WhatsApp OTP backend (`/api/communications/whatsapp-otp` + verification + expiry + retry limits + WABA Cloud API adapter).
   - Implement Meta Marketing API connector (`src/lib/integrations/meta/`) + Facebook/Instagram Lead ingestion (`/api/webhooks/meta`, `/api/integrations/meta/*`).
4. **P3 — Google Ads Coming Soon & Tracking Docs:**
   - Mark Google Ads cleanly as `COMING SOON` with documented connector architecture (`src/lib/integrations/google-ads/`).
   - Update all 8 tracking documents in `docs/` and run full verification (`tsc`, `npm test`, `npm run build`, live endpoint/UI tests).
