# NexoraPad — Database & Data Flow

**Last Updated:** 2026-12-02

## 1. Migrations Inventory (`supabase/migrations/`)
1. `20260915_auth_onboarding_schema.sql` — `profiles`, `business_profiles`, `handle_new_user()` trigger.
2. `20260924_commerce_operations_schema.sql` — `products`, `inventory_logs`, `orders`, `order_items`, `shipments`, `marketing_spends`, `deduct_inventory_on_order_item()` trigger.
3. `20261007_commerce_and_shopify_schema.sql` — `store_integrations`, `external_id` columns.
4. `20261011_shopify_scopes_and_connection_states.sql` — `status`, `scopes_granted`, `missing_scopes` on `store_integrations`.
5. `20261113_razorpay_shiprocket_integration.sql` — `payments` table (with generated `net_amount`), Shiprocket columns on `shipments`, `webhook_secret` & `metadata` on `store_integrations`.
6. `20261202_audit_completion_schema.sql` *(New — Pending DB Restore to Apply)*:
   - Adds `external_id` (`IF NOT EXISTS`) on `products` and `orders` to resolve `20260924`/`20261007` drift.
   - Adds `UNIQUE(user_id, order_id)` constraint on `shipments` for `UnifiedCommerceBridge` upsert.
   - Creates RLS-protected tables: `notifications`, `automation_rules`, `activity_logs`, `webhook_logs`, `simulator_events`, `etl_jobs`, `leads`, `whatsapp_otps`.

## 2. Production Data Flow
- **Shopify / Manual / ETL** → `products`, `orders`, `order_items` (trigger deducts `products.current_stock` and writes `inventory_logs`).
- **Razorpay** → `/api/webhooks/razorpay` (HMAC-SHA256 verified) & `UnifiedCommerceBridge` → `payments` (actual `fee` + `tax` read by `commerce-service.ts`).
- **Shiprocket** → `/api/webhooks/logistics-tracking` (`x-api-key` verified) & `/api/integrations/shiprocket/fulfill` → `shipments` & `orders`.
- **Notifications & Audit** → `notification-service.ts` → `notifications` (polled by `NotificationLiveBridge` for bottom-right toasts) & `activity_logs`.
- **Event Simulator (Isolated)** → `/api/simulator/events` → `simulator_events` & `notifications` (`is_test: true`), isolated from merchant revenue/order metrics.
