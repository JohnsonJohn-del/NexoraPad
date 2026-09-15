# NexoraPad — Master Project Context & Knowledge Base

> **Document Type:** Master Architectural & Operational Context  
> **Location:** `md/Antigravity/PROJECT_CONTEXT.md`  
> **Last Updated:** 2026-09-15 03:45 IST  
> **Status:** Active & Continuously Updated  
> **Maintainers:** Johnson (Intern), Edison (Intern), George (Owner / CEO)  
> **Repository:** `https://github.com/JohnsonJohn-del/NexoraPad.git`

---

## 1. Executive Summary & Vision

**NexoraPad** is a multi-tenant **Unified Commerce Intelligence SaaS and D2C Growth OS** built specifically for direct-to-consumer brands (initial focus: India and global D2C merchants).

### The Core Problem
Modern D2C operators suffer from severe operational fragmentation:
1. **Shopify / Storefronts:** Report top-line gross sales and GMV without reflecting true cancellations, returns, gateway fees, or advertising costs.
2. **Meta & Google Ads:** Report siloed platform ROAS based on flawed attribution models that ignore fulfillment delivery failure rates.
3. **Payment Gateways (Razorpay / Stripe):** Track payment failures, COD collections, and processing fees in isolation.
4. **Logistics & Couriers (Shiprocket, Delhivery):** Manage RTO (Return to Origin) and NDR (Non-Delivery Reports) without direct correlation to ad spend by SKU.

### The Solution
NexoraPad connects these external APIs and webhooks into a **centralized ingestion, normalization, and intelligence layer** atop a multi-tenant PostgreSQL database. It provides founders and operators with real-time operational metrics, automated leak detection, inventory stockout warnings, and a definitive **True Net Profit** calculation.

```
┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐
│  Shopify Admin  │   │    Meta Ads     │   │ Razorpay/Stripe │   │ Shiprocket / 3PL│
│ (Orders/Catalog)│   │ (Spend/Metrics) │   │ (Payments/Fees) │   │(Logistics / RTO)│
└────────┬────────┘   └────────┬────────┘   └────────┬────────┘   └────────┬────────┘
         │                     │                     │                     │
         └─────────────────────┼─────────────────────┼─────────────────────┘
                               │
                               ▼
               ┌───────────────────────────────┐
               │  NexoraPad Ingestion Layer    │
               │  - HMAC Webhook Verification  │
               │  - Rate-Limited Sync Workers  │
               │  - Idempotent Event Processor │
               └───────────────┬───────────────┘
                               │
                               ▼
               ┌───────────────────────────────┐
               │ Data Normalization Engine     │
               │  - Canonical Entity Models    │
               │  - Indian Tax (GST) & PAN     │
               │  - COGS & Landed Cost Linking │
               └───────────────┬───────────────┘
                               │
                               ▼
               ┌───────────────────────────────┐
               │   PostgreSQL 17 (Supabase)    │
               │  - Multi-Tenant RLS by org_id │
               │  - Hourly/Daily Metric Rollups│
               └───────────────┬───────────────┘
                               │
                               ▼
               ┌───────────────────────────────┐
               │   Next.js 16 App Router UI    │
               │  - Executive Profit Dashboard │
               │  - SKU Profitability Matrix   │
               │  - AI-Driven Profit Leak Rule │
               └───────────────────────────────┘
```

---

## 2. Core Business Principles & Domain Logic

### 2.1 The "Source of Truth" Rule
* **External platforms remain the authoritative source of truth** for raw transaction events (Shopify for order status, Meta for ad spend, Razorpay for settlement, Shiprocket for delivery state).
* NexoraPad **never overwrites external data**; it ingests, normalizes, stores raw payloads, calculates derived metrics, and enriches records.

### 2.2 Multi-Tenant Identity Model (1 GST = 1 Brand = 1 Account)
* In the Indian D2C ecosystem, business entities operate under a Goods and Services Tax Identification Number (GSTIN).
* **Rule:** `1 GST Number = 1 Brand / Organization = 1 Tenant Account`.
* Every tenant entity is strictly isolated by `org_id UUID REFERENCES organizations(id)` enforced via database Row Level Security (RLS).

### 2.3 True Net Profit Formula
Unlike conventional dashboards that display inflated top-line GMV, NexoraPad computes actual commercial profit:
$$\text{True Net Profit} = \text{Gross Sales} - \text{Discounts} - \text{Returns/Refunds} - \text{COGS} - \text{Ad Spend} - \text{Shipping/Logistics} - \text{RTO Losses} - \text{Payment Gateway Fees} - \text{Taxes}$$

### 2.4 RTO (Return to Origin) & NDR Intelligence
* In high-COD (Cash on Delivery) markets like India, up to 25–35% of orders can become RTO bleed.
* NexoraPad actively correlates courier NDR status with customer profiles and ad campaigns to flag repeat RTO offenders and ad fatigue before delivery failure occurs.

---

## 3. Technology Stack & Architectural Baseline

| Layer | Component | Version / Standard | Purpose |
| :--- | :--- | :--- | :--- |
| **Framework** | [Next.js](https://nextjs.org/) | `^16.3.5` (App Router) | Server Components, Server Actions, Route Handlers |
| **UI Library** | [React](https://react.dev/) | `^19.3.0` | React 19 Core & Server Runtime |
| **Language** | [TypeScript](https://www.typescriptlang.org/) | `^5.0.0` (Strict Mode) | `noImplicitAny`, strict null checks, full type safety |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) | `^4.0.0` (`@tailwindcss/postcss`) | Token-driven CSS variables, single Commerce Rail theme (`#008060` / `#FFFFFF`) |
| **Typography** | [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) & [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) | `next/font/google` | Production typography: high legibility sans-serif + tabular monospace for metrics |
| **Icons** | [Lucide React](https://lucide.dev/) | `^1.46.0` | Production UI iconography |
| **Database** | PostgreSQL 17.6 | Supabase Managed | Project ID: `slivwfvsnchqdumljppj` (`ap-northeast-1`) |
| **Auth & SSR** | `@supabase/ssr` / `@supabase/supabase-js` | `^0.12.7` / `^2.116.0` | Cookie-based session sync across Server/Client |
| **Linter / Format** | ESLint 9 / Prettier | Flat Config (`eslint.config.mjs`) | Zero-warning build standard |
| **Hosting Target** | Vercel | Production Edge | Serverless Route Handlers & Edge Rendering |

---

## 4. Repository Structure & Directory Organization

```
NexoraPad/
├── .agents/                      # AI Agent tooling & skills configuration
├── .developer_identity.example.json # Developer identity template
├── .developer_identity.json      # Local active developer identity (git-ignored)
├── .env.example                  # Environment variable reference
├── .env.local                    # Local environment secrets (git-ignored)
├── .github/                      # GitHub workflows and PR templates
│   ├── workflows/validate.yml    # CI syntax and integrity checks
│   └── pull_request_template.md  # Standardized PR checklist
├── md/                           # CENTRALIZED MARKDOWN REPOSITORY
│   ├── Antigravity/              # Product Specs, Architecture, Research & Master Context
│   │   ├── PROJECT_CONTEXT.md    # [This file] Complete system context
│   │   ├── requirements.md       # Supabase keys and initial setup checklist
│   │   ├── Technical Requirements — D2C Growth OS.md # Technical spec v1.0
│   │   └── Unified Commerce Intelligence SaaS — PRD v0.1.md # PRD draft
│   └── Governance/               # 6 Core Governance Documents
│       ├── PROJECT_STATE.md      # Non-chronological single source of truth
│       ├── HANDOFF.md            # Reverse-chronological session continuity log
│       ├── CHANGELOG.md          # Reverse-chronological change log
│       ├── DECISIONS.md          # Architectural Decision Records (ADR-001 to ADR-005)
│       ├── TODO.md               # Prioritized engineering work queue
│       └── CONTRIBUTORS.md       # Team roster (Johnson, Edison, George)
├── src/                          # Application source code
│   ├── app/                      # Next.js App Router
│   │   ├── globals.css           # Global design tokens and theme variables
│   │   ├── layout.tsx            # Root layout
│   │   └── page.tsx              # Application entry / landing page
│   └── lib/                      # Core infrastructure and utilities
│       ├── supabase/             # Supabase client and server SSR instances
│       │   ├── client.ts         # Browser client singleton
│       │   └── server.ts         # Server Component / Server Action client
│       ├── validation/           # Domain validation utilities
│       │   ├── auth.ts           # Email & password strength validation
│       │   └── onboarding.ts     # Indian Mobile, GSTIN, PAN, and URL validators
│       └── utils.ts              # Class name joining & data masking helpers
├── supabase/                     # Supabase schema definitions and migrations
│   └── migrations/               # Local SQL migration scripts
│       └── 20260915_auth_onboarding_schema.sql # User auth & business profile DDL
├── AGENTS.md                     # Engineering Constitution & Multi-Team Governance
├── package.json                  # Project dependencies and run scripts
└── tsconfig.json                 # TypeScript strict compiler configuration
```

---

## 5. Database Schema & Data Modeling

### 5.1 Authentication & Profile Architecture
* `public.profiles`: 1:1 link with `auth.users(id)` via automated trigger `on_auth_user_created`. Tracks `email`, `full_name`, `phone`, `role_title`, `onboarding_status`, `current_step`.
* `public.business_profiles`: Stores business identity (`brand_name`, `business_type`, `category`, `store_url`, `id_type` ['GSTIN', 'PAN'], `id_number`).

### 5.2 Core Multi-Tenant Tables (Blueprint)
* `organizations`: Root tenant boundary (`id`, `name`, `gst_number`, `currency`, `plan`).
* `organization_members`: User-to-organization membership map with roles.
* `integrations`: External API credentials, webhook secrets, and sync timestamps.
* `products` & `product_variants`: Normalized catalog with SKU, COGS, and stock levels.
* `orders` & `order_items`: Normalized transactions with fulfillment and financial statuses.
* `ad_campaigns` & `ad_metrics_daily`: Daily marketing spend, impressions, clicks, ROAS.
* `shipments`: Courier dispatch, NDR status, and RTO tracking.
* `daily_metrics_rollup`: Aggregated daily rollups for instant dashboard hydration.
* `system_insights`: AI-generated alerts on profit leaks and stockout risks.

---

## 6. Multi-Team Governance Protocol

1. **Constitutional Enforcement:** All AI agents and developers must adhere to [`AGENTS.md`](file:///d:/StartUp/NexoraPad/AGENTS.md).
2. **Local Identity Isolation:** Always read `.developer_identity.json` on session boot. Never overwrite another developer's uncommitted work.
3. **Reverse-Chronological Ordering:** `HANDOFF.md`, `CHANGELOG.md`, and `DECISIONS.md` must ALWAYS have the newest entry placed at the **TOP**.
4. **Safety Gates:** Hard resets (`git reset --hard`), force pushes, table drops, and committing `.env` secrets are strictly forbidden without human consent.
5. **Definition of Done (DoD):** Clean TypeScript compilation (`tsc --noEmit`), zero linter errors, RLS security verified, governance files updated, atomic Git commit.

---

## 7. Current Project Roadmap & Active Priorities

```
[Phase 1: Foundation & Auth] ──> [Phase 2: Database & Seed] ──> [Phase 3: Shopify Ingestion] ──> [Phase 4: Dashboard UI]
         (Current)                         (Next)                          (P0)                         (P0)
```

| Task Code | Priority | Description | Status |
| :--- | :--- | :--- | :--- |
| **APP-01** | P0 | Scaffold Next.js App Router with TypeScript & Tailwind CSS v4 | ✅ Completed |
| **APP-02** | P0 | Configure `@supabase/ssr` client and server singletons | ✅ Completed |
| **DOC-01** | P0 | Establish 2-folder Markdown architecture and master context | ✅ Completed |
| **DB-01** | P0 | Apply Supabase PostgreSQL schema migrations for profiles & multi-tenancy | 🔄 In Progress |
| **AUTH-01** | P0 | Build complete Authentication UI (Login, Register, Callback) | 📋 Ready to start |
| **ONBD-01** | P0 | Implement Multi-Step Business Onboarding (GST/PAN capture) | 📋 Ready to start |
| **INTEG-01**| P0 | Implement Shopify Custom App connection & webhook endpoints | 📋 Ready to start |
| **UI-01** | P0 | Build Executive Summary Dashboard with True Net Profit KPI cards | 📋 Ready to start |

---

## 8. Continuous Context Update Protocol

To ensure this context document remains the single continuous source of knowledge:
1. **On New Features / Endpoints:** Update Section 4 (Repository Structure) and Section 7 (Roadmap).
2. **On Architectural Decisions:** Record the ADR in `md/Governance/DECISIONS.md` and summarize the architectural shift in Section 3 and Section 5 of this file.
3. **On Database Migrations:** Append newly created tables, columns, or RLS policies to Section 5.
4. **On Session Close:** Verify that this context file accurately reflects all modifications before updating `HANDOFF.md`.
