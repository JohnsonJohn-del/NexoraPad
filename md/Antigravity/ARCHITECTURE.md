# NexoraPad — Corporate Architecture Specification

**Product:** NexoraPad (Unified Commerce Intelligence SaaS / D2C Growth OS)  
**Baseline Stack:** Next.js 15+ (App Router), React 19, TypeScript, Tailwind CSS, Supabase (PostgreSQL 17.6)  
**Status:** Living Technical Architecture Document  

---

## 1. Architectural Philosophy & Principles

NexoraPad is architected as an **enterprise-grade, domain-driven B2B SaaS application**. The codebase enforces strict separation of concerns, high discoverability, zero circular dependencies, and isolated third-party integration boundaries.

### Core Principles:
1. **Domain/Feature Isolation:** Code specific to a business domain (ecommerce, marketing, logistics, payments, analytics) belongs within `src/features/<feature>/`.
2. **Thin Route Layer:** Next.js `app/` routes only compose feature components, layouts, and server actions. Heavy business calculations and API logic must never live directly in `page.tsx` or `layout.tsx`.
3. **Third-Party Isolation:** External platform clients (Shopify Admin API, Meta Marketing API, Razorpay, Shiprocket) must be isolated inside `src/lib/integrations/` behind clean internal interfaces. External APIs must never leak directly into presentation components.
4. **Tenant Security at the Database Layer:** Multi-tenant data isolation is strictly guaranteed at the PostgreSQL level via Supabase Row Level Security (RLS) linked to `org_id`.
5. **Strict Typing:** All data contracts, API responses, database models, and component props are strictly typed in TypeScript. `any` is forbidden.

---

## 2. Standard Repository Structure

```text
NexoraPad/
├── .agents/                        # AI agent skills & best practice instructions
├── .github/                        # GitHub Actions CI/CD & PR templates
│   ├── workflows/
│   │   └── validate.yml            # CI validation workflow
│   └── pull_request_template.md    # Standardized PR checklist
├── md/                             # SINGLE CENTRAL MARKDOWN DIRECTORY
│   ├── Antigravity/                # Architecture docs, PRDs, specs, feature plans
│   │   ├── ARCHITECTURE.md         # [This file] Corporate architecture blueprint
│   │   ├── requirements.md         # Supabase credentials & setup checklist
│   │   ├── Technical Requirements — D2C Growth OS.md
│   │   └── Unified Commerce Intelligence SaaS — Product Requirements Document v0.1.md
│   └── Governance/                 # Engineering governance system (6 core files)
│       ├── PROJECT_STATE.md        # Current non-chronological source of truth
│       ├── HANDOFF.md              # Reverse-chronological session continuity log
│       ├── CHANGELOG.md            # Reverse-chronological historical change summary
│       ├── DECISIONS.md            # Architectural Decision Records (ADRs)
│       ├── TODO.md                 # Prioritized backlog & work queue
│       └── CONTRIBUTORS.md         # Team roster & roles
├── src/                            # Application source code
│   ├── app/                        # Next.js App Router (pages, layouts, route handlers)
│   │   ├── (auth)/                 # Authentication routes (login, register, forgot-password)
│   │   ├── (dashboard)/            # Authenticated multi-tenant app routes
│   │   ├── api/                    # Webhooks & internal API endpoints (e.g. /api/health)
│   │   ├── globals.css             # Tailwind CSS tokens & global styles
│   │   ├── layout.tsx              # Root HTML & metadata shell
│   │   ├── page.tsx                # Public home / landing verification page
│   │   ├── loading.tsx             # Root loading boundary
│   │   ├── error.tsx               # Root error boundary
│   │   └── not-found.tsx           # Root 404 page
│   ├── components/                 # Shared UI & layout components
│   │   ├── ui/                     # Design system primitives (Button, Card, Badge)
│   │   ├── layout/                 # Shared header, footer, sidebar layouts
│   │   ├── navigation/             # Navigation bars, tab strips, breadcrumbs
│   │   └── shared/                 # Reusable cross-feature widgets (StatCard)
│   ├── features/                   # Domain/Feature modules
│   │   ├── dashboard/              # Executive overview & rollup metrics
│   │   ├── ecommerce/              # Shopify orders, products, inventory
│   │   ├── marketing/              # Meta & Google Ads campaigns, spend, ROAS
│   │   ├── logistics/              # Courier tracking, shipments, RTO & NDR
│   │   ├── payments/               # Razorpay/Stripe transactions, fees, cashflow
│   │   └── analytics/              # Daily rollups, true net profit, AI alerts
│   ├── lib/                        # Core infrastructure & singletons
│   │   ├── supabase/               # Supabase browser and server client singletons
│   │   ├── integrations/           # External API SDKs (Shopify, Meta, Razorpay)
│   │   ├── logger/                 # Structured logging utility
│   │   ├── errors/                 # Standard application error hierarchy
│   │   └── utils/                  # Tailwind cn and general formatting helpers
│   ├── config/                     # Application metadata, constants, navigation menus
│   │   ├── app.ts                  # App metadata, name, version
│   │   ├── constants.ts            # System constants, currencies, statuses
│   │   └── navigation.ts           # Navigation items and paths
│   ├── types/                      # Shared application-wide TypeScript definitions
│   │   ├── common/                 # BaseEntity, ApiResponse, PaginatedResult
│   │   ├── auth/                   # UserProfile, Organization, OrganizationMember
│   │   └── api/                    # Webhook payloads, health responses
│   └── providers/                  # React context providers
├── public/                         # Static assets (images, icons, robots.txt)
├── .env.example                    # Environment variable template
├── .gitignore                      # Git ignore rules
├── eslint.config.mjs               # ESLint configuration
├── .prettierrc                     # Prettier code formatting rules
├── next.config.ts                  # Next.js build & runtime configuration
├── postcss.config.mjs              # PostCSS configuration for Tailwind v4
├── tsconfig.json                   # TypeScript compiler configuration (@/* alias)
├── package.json                    # Project dependencies & npm scripts
└── README.md                       # Repository overview & setup instructions
```

---

## 3. Dependency & Import Rules

To prevent spaghetti architecture and circular dependencies, imports must strictly flow downwards:

```text
Presentation Layer (src/app, src/components)
       ↓
Domain Feature Layer (src/features/*)
       ↓
Infrastructure & Services (src/lib, src/services)
       ↓
Primitives, Types & Config (src/types, src/config, src/lib/utils)
```

* **Rule 1:** Feature modules (e.g. `src/features/marketing`) must never directly import private internal files from another feature module (e.g. `src/features/logistics/components/private-item.tsx`). If sharing is required, promote the component to `src/components/shared/` or export via public feature barrel `src/features/<feature>/index.ts`.
* **Rule 2:** Components in `src/components/ui/` must remain pure presentational primitives without dependencies on domain business logic or external API clients.

---

## 4. Naming Conventions

* **React Components & Files:** `PascalCase` for component declarations; `kebab-case.tsx` for file names (e.g. `stat-card.tsx` exporting `StatCard`).
* **Hooks:** `use-*.ts` (e.g. `use-dashboard-metrics.ts`).
* **Domain Types:** `PascalCase` (e.g. `DashboardOverviewMetrics`, `OrderItem`).
* **Database Columns & Tables:** `snake_case` (e.g. `order_items`, `gross_revenue`).
* **Constants:** `UPPER_SNAKE_CASE` (e.g. `DEFAULT_PAGE_SIZE`).
