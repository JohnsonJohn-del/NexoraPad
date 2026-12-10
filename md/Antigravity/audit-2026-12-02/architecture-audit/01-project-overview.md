# NexoraPad — Project Overview

## Mission
NexoraPad is a multi-tenant **Unified Commerce Intelligence SaaS and D2C Growth OS** that solves the fragmentation of D2C e-commerce data across Shopify, Meta Ads, payment gateways (Razorpay/Stripe), couriers (Shiprocket/Delhivery), and ERPs. It serves as a centralized ingestion, normalization, and intelligence layer presenting real-time operational metrics, actionable AI recommendations, and profit intelligence.

**Core Problem:** Brand owners lose visibility into true net profit, marketing waste, inventory stockouts, and RTO (Return to Origin) bleed.

**Core Solution:** Centralized ingestion → normalization → unified PostgreSQL schema → real-time metrics + AI recommendations.

**Source of Truth Principle:** External platforms remain the source of truth for raw transaction data. NexoraPad normalizes, aggregates, and enriches.

---

## Architecture Summary

| Layer | Technology | Key Details |
|-------|------------|-------------|
| **Framework** | Next.js 16.3.5 (App Router), React 19.3.0, TypeScript 5 (Strict) | Server Components, Server Actions, Route Handlers |
| **Styling** | Tailwind CSS v4, Motion (v14.0.0), Lucide Icons | Design token system, dark/light parity, WCAG 2.2 AA |
| **Database** | Supabase PostgreSQL 17.6 (Project `slivwfvsnchqdumljppj`, Tokyo `ap-northeast-1`) | Row Level Security (RLS) per `org_id`/`user_id` |
| **Auth** | Supabase Auth (`@supabase/ssr` 0.12.7) | Email/Password, Magic Link, Google OAuth PKCE, SSR cookie sync |
| **Package Manager** | npm 11.6.1 / Node v24.11.0 | Clean lockfile discipline |
| **Integrations** | Shopify Admin API (REST/GraphQL), Razorpay, Shiprocket | Webhook HMAC verification (P0) |

---

## Application Structure

```
src/
├── app/
│   ├── (auth)/           # Login, Signup, Forgot/Reset Password
│   ├── (dashboard)/      # 38-module authenticated workspace
│   │   └── dashboard/    # Executive overview + 37 sub-pages
│   ├── (onboarding)/     # 4-step progressive merchant onboarding
│   ├── (subscription)/   # Plan selection + payment checkout
│   ├── api/              # Webhooks, integrations, ETL, auth
│   └── auth/callback/    # Shopify OAuth callback
├── components/
│   ├── dashboard/        # Sidebar, headers, Bento Grid, Intelligence Hub
│   ├── ui/               # Button, Card, Badge, Input, Toast, Skeleton
│   ├── auth/             # AuthCard, GoogleButton, PasswordStrength
│   ├── onboarding/       # StepContact, StepBusiness, StepIdentity, StepReview
│   └── shopify/          # ShopifyEmbeddedBridge
├── lib/
│   ├── supabase/         # Client, Server, Admin singletons
│   ├── integrations/     # Shopify, Razorpay, Shiprocket clients
│   ├── services/         # CommerceService, UnifiedCommerceBridge
│   ├── etl/              # TransformationEngine (CSV/Excel)
│   ├── security/         # Encryption, OAuth state, Rate limiting
│   ├── validation/       # Auth, Onboarding, Shopify validators
│   └── registry/         # ModuleRequirementsRegistry (38 modules)
├── types/
│   └── commerce.ts       # Strict TS contracts for all domain models
└── middleware.ts         # Stage-based access control (Auth→Onboarding→Sub→Payment→Dashboard)
```

---

## Key Features Implemented

### ✅ Authentication & Onboarding
- Complete auth flow: Login, Sign-Up (3-step email confirmation), Forgot Password, Reset Password (strength indicator)
- Google OAuth PKCE hardened: SSR cookie sync, multi-tenant profile query fix, auto-provisioning fallback
- Progressive merchant onboarding wizard (4 steps: Contact, Category, Store URL, GSTIN/PAN verification)

### ✅ Dashboard & Intelligence (38 Modules)
- **Operations** (7): Overview, Orders, Fulfillment, Returns/QC, Ops Autopilot, Ops Insights, Comms, CRM
- **Catalogue & Stock** (7): Products, Inventory, Warehouses, Retail Stores, POs, Product Intelligence, Assets
- **Finance & Commerce** (3): Pricing Calculator, Finance & Settlements, SaaS Subscriptions
- **Growth & Analytics** (9): Marketing Ad Spend, Blended Analytics, Business Reports, Influencer, Referrals, Market Intel, Brand Health, What-If Simulator, AI Co-founder
- **Data & ETL** (2): ETL Studio, Import/Export Hub
- **Channels & Automation** (3): Integrations, API/Webhooks, Rule Engine
- **Workspace & Admin** (7): Team/Access, Security Audit Logs, Credentials Vault, Event Stream, Feature Requests, Support, Profile

### ✅ Shopify Integration (P0)
- 3-field connection: Store Domain, Client ID, Client API (no dual-tab UI)
- 20 mandatory scopes enforced via set-based validation (147 total verified)
- OAuth 2.0 with HMAC SHA-256 webhook verification
- Webhook ingestion: orders/create, orders/updated, orders/cancelled, products/create, products/update, app/uninstalled, app/scopes_update
- On-demand catalog sync (250 products) + orders sync (50 recent)
- Shopify Embedded Bridge for iframe status card

### ✅ Razorpay Integration
- Payment reconciliation, settlement tracking, HMAC webhook verification
- Live credentials handshake via `/v1/payments?count=1`
- Unified Commerce Bridge correlates Shopify Orders ↔ Razorpay Payments

### ✅ Shiprocket Integration
- JWT Bearer auth with 9-day token cache
- AWB tracking, NDR detection, multi-courier dispatch
- Logistics webhook (`/api/webhooks/logistics-tracking`) with 2.5s timeout + graceful 200 fallback

### ✅ Commerce Intelligence Engine
- **True Net Profit Waterfall**: Gross Revenue − COGS − Shipping − Ad Spend − Gateway Fees (2% digital)
- **Blended ROAS**: Total Revenue ÷ Total Ad Spend (Meta + Google + Influencer + Other)
- **Break-Even ROAS**: Gross Margin reciprocal benchmark
- **RTO Bleed Monitor**: Revenue & shipping loss from failed deliveries
- **Predictive Inventory Velocity**: 30-day run-rate, Days of Inventory Remaining (DIR), stockout risk (CRITICAL/WARNING/HEALTHY)
- **Capital Allocation Bar**: Animated visual breakdown of revenue allocation

### ✅ ETL Studio
- Universal CSV/Excel parser (XLSX) with multi-sheet selection
- Auto column mapping with fuzzy synonym matching
- Type casting, validation, duplicate detection
- Batch insert with provenance tagging (CSV_IMPORT/EXCEL_IMPORT)

### ✅ Security & Multi-Tenancy
- Row Level Security on all 10 tables via `user_id` isolation
- AES-256-GCM encryption for credentials at rest
- Signed OAuth state tokens for CSRF protection
- In-memory rate limiting on all webhook/connect/sync endpoints
- Stage-based middleware: Auth → Onboarding → Subscription → Payment → Dashboard
- Content-Security-Policy for Shopify Admin iframe embedding

---

## Data Model (10 Tables)

| Table | Purpose | Key Fields | RLS |
|-------|---------|------------|-----|
| `profiles` | User profile 1:1 with auth.users | `id`, `email`, `full_name`, `onboarding_status`, `current_step` | `auth.uid() = id` |
| `business_profiles` | Merchant business identity | `user_id`, `brand_name`, `category`, `store_url`, `id_type` (GSTIN/PAN), `id_number` | `auth.uid() = user_id` |
| `products` | Product catalog | `user_id`, `sku`, `title`, `cost_price`, `selling_price`, `current_stock`, `reorder_point`, `external_id` | `auth.uid() = user_id` |
| `inventory_logs` | Immutable stock audit trail | `product_id`, `change_qty`, `previous_qty`, `new_qty`, `reason` | `auth.uid() = user_id` |
| `orders` | Customer orders | `user_id`, `order_number`, `customer_name`, `total_amount`, `payment_method`, `status`, `external_id` | `auth.uid() = user_id` |
| `order_items` | Order line items | `order_id`, `product_id`, `quantity`, `unit_price`, `unit_cost`, `total_price` | `auth.uid() = user_id` |
| `shipments` | Courier shipments | `order_id`, `courier`, `tracking_awb`, `shipping_fee`, `status`, `shiprocket_*` fields | `auth.uid() = user_id` |
| `marketing_spends` | Ad spend ledger | `user_id`, `date`, `platform` (META/GOOGLE/INFLUENCER/OTHER), `campaign_name`, `spend_amount` | `auth.uid() = user_id` |
| `store_integrations` | Platform connections | `user_id`, `platform`, `shop_domain`, `access_token` (encrypted), `api_key/secret`, `status`, `scopes_granted[]`, `missing_scopes[]`, `webhook_secret` | `auth.uid() = user_id` |
| `payments` | Payment reconciliation | `order_id`, `gateway`, `payment_id`, `amount`, `fee`, `tax`, `net_amount` (generated), `status`, `raw_payload` | `auth.uid() = user_id` |

**Triggers:**
- `deduct_inventory_on_order_item()` — AFTER INSERT on `order_items` → updates `products.current_stock` + writes `inventory_logs`

---

## External Integrations Status

| Integration | Status | Implementation Details |
|-------------|--------|------------------------|
| **Shopify** | ✅ Complete | OAuth 2.0, 20 mandatory scopes, 7 webhook topics, catalog/orders sync, embedded bridge |
| **Razorpay** | ✅ Complete | Basic Auth, payment capture/webhooks, settlement tracking, verification handshake |
| **Shiprocket** | ✅ Complete | JWT Bearer (9-day cache), AWB tracking, NDR, logistics webhook with 2.5s timeout |
| **Meta Marketing API** | ⚠️ Missing Config | Requires WhatsApp Business Cloud API credentials (WABA ID, Phone Number ID, PAT) |
| **Google Ads** | ⚠️ Missing Config | Coming Soon — Search/Shopping/PMax campaign spend tracking |

---

## Deployment & Infrastructure

| Component | Details |
|-----------|---------|
| **Frontend Hosting** | Vercel (`https://nexorapad.vercel.app`) |
| **Database** | Supabase PostgreSQL 17.6, Tokyo (`ap-northeast-1`), Project `slivwfvsnchqdumljppj` |
| **CI/CD** | GitHub Actions (`.github/workflows/validate.yml`) |
| **Tests** | 22/22 passing (Node.js native test runner) |
| **Build** | Next.js 16.3.5 Turbopack production build (75/75 routes) |
| **Type Safety** | TypeScript strict mode (0 errors) |

---

## Environment Variables Required

```env
NEXT_PUBLIC_SUPABASE_URL=https://slivwfvsnchqdumljppj.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=***
SHOPIFY_API_SECRET=***
RAZORPAY_KEY_ID=***
RAZORPAY_KEY_SECRET=***
SHIPROCKET_API_USER=***
SHIPROCKET_API_PASSWORD=***
# Optional for Meta/WhatsApp (when implemented)
META_WABA_ID=***
META_PHONE_NUMBER_ID=***
META_PERMANENT_ACCESS_TOKEN=***
```