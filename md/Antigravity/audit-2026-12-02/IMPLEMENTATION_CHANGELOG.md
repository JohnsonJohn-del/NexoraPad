# NexoraPad — Implementation Changelog

## 2026-12-02 — Full Audit, P0 Security Hardening, Core Workflows & Event Simulator
- **Audit & Gap Analysis (Phase 1):** Created `docs/PROJECT_FUNCTIONALITY_AUDIT.md` and `docs/IMPLEMENTATION_GAP_ANALYSIS.md` covering all 41 dashboard routes, 20 API routes, 8 modals, and 5 migrations.
- **P0 Security & Fallback Removal (Phase 2):**
  - Enforced `401 Unauthorized` in `/api/etl/export` and `/api/etl/import` (removed unauthenticated `createAdminClient()` bypass).
  - Enforced `x-razorpay-signature` header requirement in `/api/webhooks/razorpay` and fixed empty UUID `id.eq.` filter error.
  - Enforced `LOGISTICS_WEBHOOK_SECRET` `x-api-key` validation in `/api/webhooks/logistics-tracking`.
  - Made `/api/integrations/shopify/sync/auto` fail-closed on missing `CRON_SECRET` and added `GET` handler.
  - Removed hardcoded migration passkey from `/api/admin/migrate`.
  - Encrypted Razorpay & Shiprocket secrets at rest via `encryptSecretString` / `decryptSecretString` (`src/lib/security/encryption.ts`) and removed cross-tenant `.env` credential leakage.
  - Removed `nexora_demo_mode` middleware bypass on `/dashboard/*`; routed Demo Desk button on `/login` to `/preview/dashboard`.
  - Removed `FALLBACK_METRICS`, `FALLBACK_ORDERS`, and `FALLBACK_PRODUCTS` from `src/lib/services/commerce-service.ts`; wired `gatewayFees` to real `public.payments` rows.
- **Database Schema (Phase 3/4/5/8):** Authored `supabase/migrations/20261202_audit_completion_schema.sql`.
- **Core Workflows & Notifications (Phase 3/5/6):**
  - Built `src/lib/services/notification-service.ts`, `/api/notifications`, `/dashboard/notifications`, and `NotificationLiveBridge` (bottom-right live toasts + unread counter).
  - Built `/api/rules`, `/api/rules/[id]`, `/api/activity-logs` and rewired `/dashboard/ops-autopilot`, `/dashboard/rule-engine`, and `/dashboard/activity-log` to real Supabase persistence.
  - Built `/api/returns-qc/restock` and wired `Pass QC & Restock` in `/dashboard/returns-qc`.
  - Fixed `timeRange` (`7d`/`30d`/`90d`/`all`) filtering in `/dashboard/analytics`.
  - Built `/api/products/[id]` (`PATCH`/`DELETE`) and `/api/integrations/shiprocket/fulfill` (`generate_awb`, `request_pickup`, `track_awb`), plus `getOrders`/`getRefunds`/`createRefund` on `RazorpayClient`.
- **Event Simulator & Marketing Prep (Phase 4/8/9):**
  - Built isolated **NexoraPad Event Simulator** (`/simulator` + `/api/simulator/events`) covering all 30 scenarios across Inventory, Order, Payment, Logistics, and Integration.
  - Built `/api/communications/whatsapp-otp`, `src/lib/integrations/meta/client.ts`, `/api/webhooks/meta`, and `src/lib/integrations/google-ads/client.ts` (`COMING_SOON`).
