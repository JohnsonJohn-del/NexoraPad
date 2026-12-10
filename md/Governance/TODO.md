# NexoraPad — Project Work Queue (TODO)

This file tracks all active, prioritized, and backlog tasks across the engineering team.

---

## 🚨 Critical (Immediate Blockers / Next Step)
- [x] **DB-01:** Apply initial PostgreSQL schema migration (`supabase/migrations/20260915_auth_onboarding_schema.sql`) via Supabase MCP.
- [x] **DB-02:** Configure Supabase RLS (Row Level Security) policies on all tables with tenant isolation.
- [x] **APP-01:** Scaffold Next.js App Router web application with TypeScript and Tailwind CSS.
- [x] **APP-02:** Set up `@supabase/ssr` client and server utility singletons in `src/lib/supabase/`.

---

## ⚡ High Priority (MVP Core Features)
- [x] **AUTH-01:** Implement authentication flows (Login, Sign-Up, Google OAuth with PKCE, Password Reset, Auth Callback).
- [x] **AUTH-02:** Implement Brand / Merchant progressive onboarding flow (Contact, Category, Store URL, GSTIN/PAN capture, live DB review).
- [x] **SUB-01:** Implement 3-tier Indian pricing subscription selection (`/subscription`), decoupled payment simulation engine with 7 failure states, and checkout page (`/payment`) (ADR-007).
- [x] **DASH-01:** Replaced temporary sample dashboard with full production commerce operations command desk (persistent sidebar shell, executive overview, products/inventory, orders, logistics, and marketing spend).
- [x] **UI-01:** Build Executive Summary Dashboard with live Asymmetric Bento Grid (Gross Revenue, COGS, Blended ROAS, Shipping/RTO Bleed, True Net Profit, and margin %).
- [x] **UI-02:** Build Product Performance & Inventory Ledger (SKU, Category, COGS, Selling Price, Margin %, Live Stock Levels, and Stock Adjustment Modal).
- [x] **OPS-01:** Build manual operational entry modals for Products, Inventory Adjustments, Customer Orders, Logistics Shipments, and Marketing Ad Spend (ADR-011).
- [x] **DB-03:** Author and apply multi-tenant PostgreSQL commerce schema migration (`20261007_commerce_and_shopify_schema.sql`) with RLS on Supabase.
- [x] **INTEG-01:** Implement Shopify Custom App connection interface & credentials extraction (`src/lib/integrations/shopify/`).
- [x] **INTEG-03:** Shopify Historical Catalog Ingestion & on-demand sync pipeline (`/api/integrations/shopify/sync`, 17 SKUs backfilled).
- [x] **UI-03:** Storefront & Platform Integrations Management card embedded in [`/dashboard/profile`](file:///d:/StartUp/NexoraPad/src/app/(dashboard)/dashboard/profile/page.tsx).
- [x] **AUDIT-01:** Comprehensive security & architecture audits across 38 domains in `md/Skill-Audits/`.
- [x] **AUDIT-02:** Frontend skill audits (`/motion`, `/design-system`, `/design-taste-frontend`, `impeccable` Pass 1 & Pass 2 in `md/Skill-Audits/039-042`).
- [x] **DESIGN-01:** Impeccable Design System Loop 1 & Loop 2 remediations (touch targets, tokens, dark mode parity, motion modernization, 25 routes clean).
- [x] **INTEG-04:** Shopify connection simplification (3 fields), redundant UI elimination, Developer Setup Walkthrough (`/dashboard/integrations/developer-guide`), 147-scope reconciliation, and mandatory set-based scope validation (ADR-018).
- [x] **INTEG-02:** Build Shopify Webhook Ingestion Engine (`/api/webhooks/shopify`) supporting orders/create, orders/updated, orders/cancelled, products/update, app/uninstalled, app/scopes_update with HMAC SHA256 verification.
- [x] **INTEG-05:** Shopify Embedded Bridge screen (`src/components/shopify/shopify-embedded-bridge.tsx`) replacing full landing page inside Shopify iframe with lightweight status bridge and external tab launch to standalone domain (ADR-020).
- [x] **INTEG-06:** Automated Background Synchronization Route (`/api/integrations/shopify/sync/auto`) supporting recurring scheduler execution (Vercel Cron / GitHub Actions).
- [x] **INTEL-01:** Implement Unified Commerce Intelligence Engine (True Net Profit waterfall with 2% payment gateway fee deduction, Blended & Break-Even ROAS targets, RTO Trapped Revenue, and SKU Inventory Velocity with Predictive Stockout Alerts) (ADR-022).
- [x] **UI-04:** Build Executive `<GrowthIntelligenceHub />` Console featuring 4 interactive pillars (Profit Waterfall, Ad Efficiency, RTO Bleed Monitor, Stockout & Velocity Engine).
- [x] **SIDEBAR-01:** Rebuild Enterprise 38-module navigation taxonomy with 7 collapsible groups and Quick Search (`⌘K`) (ADR-023).
- [x] **ETL-01:** Universal ETL Studio (`/dashboard/etl`) & Import/Export Hub (`/dashboard/data-import-export`) supporting CSV/Excel (`xlsx`, `xls`), auto-schema mapping, validation, and batch load to Supabase (ADR-023).
- [x] **REGISTRY-01:** Authoritative Data-Availability & Missing Requirements Registry (`requirements-registry.ts`) and zero-fabrication banners across all operational views.
- [x] **USERS-01:** Users & Access Control screen replica (`/dashboard/users`) matching reference design with George Kennedy as Owner and pending invitations.
- [x] **EXP-01:** Universal CSV & Excel batch export and import APIs (`/api/etl/export`, `/api/etl/import`).
- [x] **UI-05:** Impeccable & Frontend-Design Redesign for Executive Metrics Bento Grid (resolved mobile/tablet squishing, double-bezel padding, 4-pod deduction matrix, visual capital allocation bar, and zero-state elegance) (ADR-024).
- [x] **UI-06:** Harmonize all status badges and metric pills with the Live Normalization squircle reference design (squircle geometry, JetBrains Mono font, and semantic tint tokens) (ADR-025).
- [x] **UI-07:** Implement physics-based spring motion across 38-module sidebar navigation, active sliding indicators, modal dialogs, and Bento Grid KPI micro-interactions (ADR-026).
- [x] **UI-08:** Fix sidebar active link visibility and stacking context isolation ("sidebar goes white after motion") (ADR-027).

---

## 🔹 Medium Priority
- [x] **LOG-01:** Implement Shiprocket / Courier shipment status ingestion & NDR (Non-Delivery Report) tracking (ADR-028).
- [x] **PAY-01:** Implement Razorpay payment reconciliation, gateway fee deductions, and webhook ingestion (ADR-028).
- [x] **INS-01:** Build automated rule-based AI alerts & persistence (`/api/rules`, `/dashboard/rule-engine`, `/dashboard/ops-autopilot`).
- [ ] **MKT-01:** Complete live Meta Marketing API daily ad spend ingestion sync (client & webhook scaffolded; awaiting Meta credentials).
- [ ] **DB-04:** Restore paused Supabase project `slivwfvsnchqdumljppj` and apply `supabase/migrations/20261202_audit_completion_schema.sql`.

---

## 🟢 Low Priority / Enhancements
- [ ] **NOTIF-01:** WhatsApp / Telegram / Email notification alerts for critical profit leaks and inventory stockouts.
- [ ] **ACC-01:** Multi-currency formatting support (INR ₹, USD $, EUR €).

---

## 🛠️ Technical Debt
- [ ] Scaffold test suite (Vitest + Playwright) for automated regression testing.
- [ ] Setup API rate limiter on public webhook route handlers.

---

## 🐛 Bugs
*(None reported currently)*

---

## 💡 Future Ideas
- [ ] Multi-store aggregation under a single Agency / Aggregator dashboard.
- [ ] Predictive AI inventory reorder recommendations based on historical sales velocity and supplier lead times.
- [ ] Automated NDR WhatsApp follow-ups to rescue high-risk COD orders before RTO delivery.

---

## 🚫 Blocked
*(None currently blocked)*
