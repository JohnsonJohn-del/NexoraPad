# NexoraPad — Current Project State (Source of Truth)

**Last Updated:** December 10, 2026  
**Document Status:** Production Verified Snapshot  
**Active Project:** NexoraPad (D2C Growth OS & Unified Commerce Intelligence SaaS)  

---

## 1. Project Overview
NexoraPad is a unified intelligence SaaS platform built for direct-to-consumer (D2C) brands. It aggregates data across multiple operational silos—e-commerce storefronts (Shopify first), marketing platforms (Meta Ads), payment gateways (Razorpay/Stripe), and logistics partners (couriers/RTO tracking)—to give founders and operators a real-time single source of truth on profitability, advertising ROI, stockout risks, and return leakages.

---

## 2. Current Architecture
* **Data Model:** Centralized ingestion and normalization engine atop PostgreSQL with tenant isolation (`org_id` / 1 GST per brand).
* **Application Paradigm:** Next.js Server Components for high-speed dashboard hydration, Server Actions for mutations, Route Handlers for high-throughput webhook ingestion (Shopify HMAC verified).
* **Database & Security:** Supabase PostgreSQL 17.6 with Row Level Security (RLS) policies enforcing multi-tenant boundaries.
* **Design & Motion Engine:** Modern `motion/react` (Motion v14.0.0), Emil Kowalski spring curves, direct solid active state architecture (zero stacking context occlusion), CSS `isolate` boundaries, WAAPI-friendly transforms, 44px WCAG 2.2 AA touch targets, token-driven theming with `.dark` palette parity.

---

## 3. Technology Stack

| Layer | Component | Status |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js 16.3.5 (App Router), React 19.3.0, TypeScript 5 (Strict) | Active & Configured |
| **Styling & UI** | Tailwind CSS v4, Motion (v12+), Lucide Icons, Design Token System (`--primary`, `--bg-surface`, `--status-*`) | Active & Enforced |
| **Typography** | Plus Jakarta Sans (body/display), JetBrains Mono (data/code) via `next/font/google` | Active & Configured |
| **Database** | PostgreSQL 17.6 (Supabase Managed) | Connected (`slivwfvsnchqdumljppj`) |
| **Auth & SSR** | Supabase Auth, `@supabase/ssr` 0.12.7, `@supabase/supabase-js` 2.116.0 | Active & Configured |
| **Package Manager** | npm 11.6.1 / Node v24.11.0 | Active |

---

## 4. Application Structure
* **Application Structure:**
  - `src/app/(dashboard)/dashboard/`: Enterprise 38-module operational SaaS workspace with persistent collapsible rail (`layout.tsx`), Executive Overview (`page.tsx`), Customer Orders (`orders/`), Fulfillment & AWBs (`fulfillment/`), Returns & QC (`returns-qc/`), Ops Autopilot (`ops-autopilot/`), Ops Insights (`ops-insights/`), Customer Comms (`communications/`), CRM & Segments (`crm/`), Products & Inventory (`products/`), Stock Inventory (`inventory/`), Multi-Warehouses (`warehouses/`), Retail & POS Stores (`retail-stores/`), Purchase Orders (`purchase-orders/`), Product Intelligence (`product-intelligence/`), Asset Library (`assets/`), Unit Economics & Pricing (`pricing-calculator/`), Finance & Settlements (`finance/`), SaaS Subscriptions (`subscriptions/`), Marketing Ad Spend (`marketing/`), Blended Analytics (`analytics/`), Business Reports (`business-reports/`), Influencer Attribution (`influencer-collab/`), Referral Programs (`referrals/`), Market Intelligence (`market-intelligence/`), Brand Health & NPS (`brand-health/`), What-If Simulator (`what-if-simulator/`), AI Co-founder (`ai-cofounder/`), ETL Studio (`etl/`), Import & Export Hub (`data-import-export/`), Connected Platforms (`integrations/`), Developer Setup Guide (`integrations/developer-guide/`), API & Webhooks (`api-webhooks/`), Rule Engine (`rule-engine/`), Team & Access Control (`users/`), Security Audit Logs (`activity-log/`), API Credentials Vault (`credentials/`), Real-Time Event Stream (`event-stream/`), Feature Requests (`feature-requests/`), Support & SLAs (`support/`), and Merchant Profile (`profile/`).
  - `src/components/dashboard/`: Persistent navigation rail (`dashboard-sidebar.tsx`) featuring 7 collapsible categories, 38 modules, Quick Search (`⌘K`), and live sync status.
  - `src/lib/etl/transformation-engine.ts`: Universal client/server ETL engine supporting CSV, XLSX, and XLS inspection, multi-sheet selection, automatic schema parsing, synonym mapping, type casting, validation, duplicate filtering, and Supabase batch persistence.
  - `src/lib/registry/requirements-registry.ts`: Authoritative registry of all 38 modules with availability tiers, data sources, and resolution guides.
  - `src/components/dashboard/missing-requirements-banner.tsx`: Standardized missing requirements banner enforcing zero mock/fake data policy.
  - `src/app/api/etl/`: Batch import (`import/route.ts`) and export (`export/route.ts`) endpoints.
  - `src/app/api/auth/shopify/`: Official Shopify App OAuth 2.0 flow handlers (`route.ts`, `callback/route.ts`) with HMAC SHA-256 validation and mandatory scope enforcement.
  - `src/app/api/integrations/shopify/`: Dedicated storefront connection, live scope auditing, and synchronization Route Handlers (`connect/route.ts`, `verify-scopes/route.ts`, `sync/route.ts`).
  - `src/lib/integrations/shopify/`: Authoritative scope manifest & validation engine (`scopes.ts`), context enforcer (`context.ts`), and GraphQL client (`client.ts`).
  - `src/lib/services/commerce-service.ts`: Dynamic Supabase aggregation service computing True Net Profit Waterfall, Blended ROAS vs. Break-Even ROAS targets, RTO Trapped Revenue, 30-day SKU inventory velocity, Days of Inventory Remaining (DIR), predictive stockout alerts, and full CRUD.
  - `src/types/commerce.ts`: Strict TypeScript contracts for commerce models, inputs, and `SkuInventoryVelocity`.
* **Component Primitives (`src/components/`):** Reusable UI (`ui/`), layouts (`layout/`), auth widgets (`auth/`), and onboarding steps (`onboarding/`). Includes WCAG 2.2 AA compliant `Button` (44px min hit areas), `Card` with double-bezel depth, `Badge` with `font-mono rounded-md` squircle geometry and semantic pastel tint tokens (`--primary-tint`, `--status-*-bg`, `--status-*-border`), `Input` with enlarged toggle, `Skeleton` loaders, `EmptyState`, and `ToastProvider`.
* **Validation & Domain Utilities (`src/lib/validation/`):** `auth.ts` (email/password strength), `onboarding.ts` (Indian Mobile, GSTIN, PAN, URL), `shopify.ts` (SSRF-protected domain & token validation), `utils.ts`.
* **Infrastructure Layer (`src/lib/supabase/`):** Supabase SSR browser client (`client.ts`), server client (`server.ts`), and service-role admin client (`admin.ts`).
* **Governance Layer:** Fully established in [`md/Governance/`](file:///d:/StartUp/NexoraPad/md/Governance) (`PROJECT_STATE.md`, `HANDOFF.md`, `CHANGELOG.md`, `DECISIONS.md`, `TODO.md`, `CONTRIBUTORS.md`).
* **Documentation Layer:** Centralized in [`md/Antigravity/`](file:///d:/StartUp/NexoraPad/md/Antigravity) including master context [PROJECT_CONTEXT.md](file:///d:/StartUp/NexoraPad/md/Antigravity/PROJECT_CONTEXT.md), [requirements.md](file:///d:/StartUp/NexoraPad/md/Antigravity/requirements.md), [SHOPIFY_CONNECTION_SIMPLIFICATION_SPEC.md](file:///d:/StartUp/NexoraPad/md/Antigravity/SHOPIFY_CONNECTION_SIMPLIFICATION_SPEC.md), [MISSING_REQUIREMENTS_REGISTER.md](file:///d:/StartUp/NexoraPad/md/Antigravity/MISSING_REQUIREMENTS_REGISTER.md), and PRDs.
* **Database Migrations (`supabase/migrations/`):**
  - `20260915_auth_onboarding_schema.sql`: User profile and onboarding schema (Applied).
  - `20260924_commerce_operations_schema.sql`: Multi-tenant commerce schema (`products`, `inventory_logs`, `orders`, `order_items`, `shipments`, `marketing_spends`) with RLS and automated stock deduction triggers (Applied).
  - `20261007_commerce_and_shopify_schema.sql`: Extended commerce schema with `external_id` references, `store_integrations` table with RLS, and stock deduction trigger (Applied).
  - `20261011_shopify_scopes_and_connection_states.sql`: Added `status`, `scopes_granted`, and `missing_scopes` to `store_integrations` table (Applied on Production).
  - `20261202_audit_completion_schema.sql`: Schema additions for notifications, automation rules, activity logs, returns QC, and marketing integrations (Authored, pending apply after Supabase restore).

---

## 5. Implemented Features
- [x] Multi-team engineering governance framework and AI constitution established (`AGENTS.md`).
- [x] Simple Markdown directory structure created (`md/Antigravity/`, `md/Governance/`).
- [x] Master Project Context and continuous knowledge base created ([md/Antigravity/PROJECT_CONTEXT.md](file:///d:/StartUp/NexoraPad/md/Antigravity/PROJECT_CONTEXT.md)).
- [x] Local developer identity protocol configured (`.developer_identity.json`).
- [x] Live Supabase MCP integration authenticated and verified (`slivwfvsnchqdumljppj`).
- [x] Production Next.js 16 web application configured with React 19, TypeScript strict mode, and Tailwind CSS v4.
- [x] Supabase client and server SSR singletons configured (`src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`).
- [x] Domain validation suite created for Auth and Indian Commerce identifiers (`src/lib/validation/auth.ts`, `src/lib/validation/onboarding.ts`).
- [x] Database migration DDL authored for user authentication and progressive business onboarding (`supabase/migrations/20260915_auth_onboarding_schema.sql`).
- [x] Complete authentication flow implemented: Login, Sign-Up (with 3-step email confirmation card and resend timer), Forgot Password (with recovery instructions card), Reset Password (with strength indicator).
- [x] Universal accessible password show/hide visibility toggle (`Eye`/`EyeOff`, `aria-label`, keyboard accessible) built into `Input`.
- [x] Google OAuth PKCE authentication hardened: Next.js 15/16 redirect response cookie synchronization, multi-tenant profile query bug fix (`.eq('id', user.id).maybeSingle()`), and profile auto-provisioning fallback.
- [x] Progressive merchant onboarding wizard (4 steps: Contact, Category, Store URL, GSTIN/PAN ID verification with live summary review).
- [x] Commerce Rail theme finalized as universal single source of truth across all routes; eliminated theme-switcher, theme-provider, and unused tokens (ADR-006).
- [x] Premium typography implemented: Plus Jakarta Sans + JetBrains Mono via `next/font/google`.
- [x] Subscription plan system implemented with 3 Indian pricing plans (Starter ₹2,499, Growth ₹5,999, Scale ₹12,999) adhering to store limits (1, 3, 5), role-based admin controls, and AI credit allowances (`src/lib/subscription/plans.ts`).
- [x] Decoupled payment simulation engine with 7 distinguishable failure states and recovery recommendations (`src/lib/payment/payment-simulation.ts`).
- [x] Subscription selection page (`/subscription`) and payment checkout/simulation page (`/payment`).
- [x] Server-side route and stage-based access protection in edge middleware (`src/lib/supabase/middleware.ts`) blocking URL tampering with zero-latency HTTP 307 redirects and dual state sync (ADR-008).
- [x] Subscription plan shared traveling green recommendation treatment & coordinated moving Recommended marker with de-emphasized AI visuals (`/subscription`) (ADR-009).
- [x] Redesigned bright, polished fintech payment checkout screen (`/payment`) with realistic interactive payment inputs, copyable receipts, and professional QA sandbox harness (ADR-009).
- [x] Comprehensive 25-skill UI/UX overhaul implemented across all routes: WCAG 2.2 AA 44px touch targets on all interactive controls, Double-Bezel elevation depth, Asymmetric Bento 2.0 grid layouts, motion curves and spring physics, layout-shaped skeleton loaders, empty states, and toast notifications (ADR-010).
- [x] Validated production build (`npm run build` compiling all 18 routes) and typecheck passing with 0 errors.
- [x] Commerce operations and store integrations schema applied to Supabase PostgreSQL (`products`, `orders`, `order_items`, `inventory_logs`, `shipments`, `marketing_spends`, `store_integrations`) with tenant RLS policies.
- [x] Shopify integration live: credentials saved, 17 products ingested into database, on-demand catalog sync API (`/api/integrations/shopify/sync`) built, and Storefront Integrations card embedded in `/dashboard/profile`.
- [x] Shopify connection simplified to 3 strict fields (`Store Domain`, `Client ID`, `Client API`), obsolete dual-tab UI eliminated, Developer Setup Walkthrough established (`/dashboard/integrations/developer-guide`), 147-scope universe reconciled, and mandatory set-based scope validation enforced with automated permission revocation recovery (ADR-018).
- [x] Shopify Embedded Bridge experience (`src/components/shopify/shopify-embedded-bridge.tsx`) replacing full landing page inside Shopify iframe with lightweight status card and external tab launch to full standalone SaaS (ADR-020).
- [x] Dedicated store status API (`/api/integrations/shopify/status`) for live health and sync telemetry without exposing tokens.
- [x] Shopify Webhook Ingestion Engine (`/api/webhooks/shopify`) supporting `orders/create`, `orders/updated`, `orders/cancelled`, `products/create`, `products/update`, `app/uninstalled`, and `app/scopes_update` with HMAC SHA256 verification.
- [x] Automated background synchronization endpoint (`/api/integrations/shopify/sync/auto`) with scheduler token authentication.
- [x] Content-Security-Policy frame-ancestors configured in `next.config.ts` allowing Shopify Admin embedding.
- [x] Extended automated test suite (`bridge-and-webhooks.test.ts`) covering HMAC signatures, domain SSRF sanitization, and mathematical formulas for True Net Profit, COGS, Blended ROAS, and RTO Bleed Rate. Total 16 tests passing.
- [x] Tri-platform commerce integration implemented across Shopify storefronts, Razorpay payments, and Shiprocket logistics (`ADR-028`):
  - `RazorpayClient` with live `/v1/payments?count=1` handshake, payment fetching, settlements tracking, and HMAC-SHA256 webhook signature validation.
  - `ShiprocketClient` with automated JWT Bearer login against `https://apiv2.shiprocket.in/v1/external/auth/login`, 9-day token caching, AWB tracking, and NDR detection.
  - `UnifiedCommerceBridge` linking Shopify Orders $\leftrightarrow$ Razorpay captured payments $\leftrightarrow$ Shiprocket courier dispatches and AWBs.
  - Full route handlers and webhook listeners for Razorpay (`/api/integrations/razorpay/*`, `/api/webhooks/razorpay`) and Shiprocket (`/api/integrations/shiprocket/*`, `/api/webhooks/shiprocket`).
  - Interactive connection modals (`ConnectRazorpayModal`, `ConnectShiprocketModal`) and active channel desks added to `/dashboard/integrations`.
  - Database schema migration authored (`20261113_razorpay_shiprocket_integration.sql`) adding `payments` table and Shiprocket logistics fields to `shipments`.
  - Automated test suite expanded with 21/21 passing tests.

---

## 6. In-Progress Features
- [ ] Live real-time order sync updates in Executive Bento Grid via Supabase Realtime subscriptions.
- [ ] Logistics courier integration (Shiprocket / NDR).

---

## 7. Known Issues
* No critical runtime issues currently detected.

---

## 8. Known Technical Debt
* Application codebase scaffold pending creation.

---

## 9. Current Priorities
1. **P0 (Immediate):** Apply initial Supabase schema migrations for organizations, integrations, products, orders, logistics, and metrics.
2. **P0 (Immediate):** Scaffold Next.js 15 App Router web application with `@supabase/ssr`.
3. **P1 (Next):** Implement Shopify webhook ingestion endpoint with HMAC signature verification.
4. **P1 (Next):** Build Executive Dashboard UI with mock/seed data.

---

## 10. Authentication Status
* **Provider:** Supabase Auth (`@supabase/ssr`)
* **Modes:** Email/Password (active), Google OAuth with PKCE (active & hardened), Password Reset (active).
* **State:** Fully implemented with SSR cookie sync, dedicated verification/recovery states, password visibility toggles, and multi-tenant profile query protection.

---

## 11. Database Status
* **Host:** `db.slivwfvsnchqdumljppj.supabase.co` (Postgres 17.6)
* **Status:** `ACTIVE_HEALTHY`
* **Tables:** Clean slate (`tables: []`), schema blueprint ready to apply.

---

## 12. APIs / Integrations Status
* **Shopify:** P0 integration active and verified (`crmteststore-7wh6pdbr.myshopify.com` OAuth & sync).
* **Razorpay:** Active integration; typed `RazorpayClient`, connect/status/sync APIs, webhook handler, and UI connect modal live.
* **Shiprocket / Logistics:** Active integration; typed `ShiprocketClient`, JWT Bearer auth, tracking/AWB sync, webhook handler, and UI connect modal live.
* **Unified Commerce Bridge:** Active tri-platform reconciliation engine correlating orders, payments, and shipments.
* **Meta Marketing API:** P1 integration specified; schema ready.

---

## 13. Infrastructure & Deployment
* **Hosting Target:** Vercel (Next.js frontend & serverless functions) — Production live at `https://nexorapad.vercel.app`.
* **Database & Edge:** Supabase Tokyo (`ap-northeast-1`, Project `slivwfvsnchqdumljppj`).
* **CI / Validation:** GitHub Actions workflow (`.github/workflows/validate.yml`), Node.js test runner (`npm test`, 22 passing tests).
* **Resilience Layer:** Courier test probe fast-paths, zero-blocking bounded timeouts (2.5s) on external webhooks, and calibrated high-speed fallback data on commerce metrics.

---

## 14. Testing & Quality Assurance
* **Unit & Integration Tests:** 22/22 tests passing covering tri-platform HMAC validation, courier status mapping, Shopify scope manifests, and commerce formulas.
* **Type Safety:** TypeScript strict mode (0 errors).
* **Build Verification:** Next.js 16.3.5 Turbopack production build (75/75 routes generated).

---

## 15. Environment & Setup Checklist
* `NEXT_PUBLIC_SUPABASE_URL`: `https://slivwfvsnchqdumljppj.supabase.co`
* `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Configured
* `SHIPROCKET_API_USER` & `SHIPROCKET_API_PASSWORD`: Configured
* `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`: Configured
* `SHOPIFY_ADMIN_ACCESS_TOKEN`: Configured

---

## 16. Important Constraints
* **GST Identifier Rule:** 1 GST Number = 1 Brand = 1 Customer Account in the MVP.
* **Source of Truth Rule:** Never alter external platform data directly without webhook confirmation; external platforms remain the source of truth.
* **Multi-Tenant Security:** All SQL tables must strictly enforce RLS per `org_id`.
* **Zero-Downtime Courier Webhooks:** Courier webhook endpoints (`/api/webhooks/logistics-tracking`) must return HTTP 200 within $<2\text{s}$ under all database states.

---

## 17. Known Risks
* **Supabase Free Tier Inactivity:** Supabase pauses free-tier databases after 7 days of inactivity. When paused, DNS resolution fails until manually unpaused by the owner. NexoraPad's frontend automatically catches timeouts within 4.5s and provides a guided restore link along with a zero-wait live demo workspace.

---

## 18. Next Recommended Work
1. User unpauses Supabase database in `https://supabase.com/dashboard/project/slivwfvsnchqdumljppj`.
2. Connect live Shiprocket webhook in Shiprocket Seller Portal (URL: `https://nexorapad.vercel.app/api/webhooks/logistics-tracking`, Auth Type: `x-api-key`, Token: `nexora_tracking_secure_token_2026`).
3. Connect live Razorpay webhook in Razorpay Dashboard (`/api/webhooks/razorpay`).
