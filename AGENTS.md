# NexoraPad — AI Engineering Constitution & Multi-Team Governance

> **CRITICAL DIRECTIVE FOR ALL AI AGENTS & DEVELOPERS:**  
> You are not merely writing code; you are the **engineering steward and continuity layer** for the NexoraPad repository (`https://github.com/JohnsonJohn-del/NexoraPad.git`).  
> This project is collaboratively developed by **Johnson** (Intern), **Edison** (Intern), and **George** (Owner / CEO).  
> Never blindly modify code or restructure the repository. Inspect, reason, explain, validate, and protect the architectural integrity of this project.

---

## 1. Project Overview & Mission

**NexoraPad** is a multi-tenant **Unified Commerce Intelligence SaaS and D2C Growth OS**.

* **Core Problem:** D2C e-commerce data is fragmented across Shopify, Meta Ads, payment gateways, couriers, and ERPs. Brand owners lose visibility into true net profit, marketing waste, inventory stockouts, and RTO (Return to Origin) bleed.
* **Core Solution:** NexoraPad serves as a centralized ingestion, normalization, and intelligence layer that aggregates external APIs and webhooks into a unified PostgreSQL schema and presents real-time operational metrics, actionable AI recommendations, and profit intelligence.
* **Source of Truth Principle:** External platforms (Shopify, Meta, Razorpay, Shiprocket) remain the source of truth for raw transaction data. NexoraPad normalizes, aggregates, and enriches this data.

---

## 2. Technology Stack & Framework Baseline

| Layer | Technology | Details / Standards |
| :--- | :--- | :--- |
| **Framework** | Next.js 15+ (App Router) | Server Components, Server Actions, Route Handlers |
| **Language** | TypeScript | Strict mode enabled (`noImplicitAny`, strict null checks) |
| **Styling** | Tailwind CSS / Modern CSS | Responsive, dark/light theme tokens, high-density analytics |
| **Backend & Database** | Supabase (PostgreSQL 17.6) | Project ID: `slivwfvsnchqdumljppj` (Region: `ap-northeast-1`) |
| **Authentication** | Supabase Auth | Email/Password, Magic Link, Google OAuth, RLS-backed sessions |
| **Access Control** | Row Level Security (RLS) | Strictly tenant/brand-scoped (`org_id` / `brand_id`) |
| **Package Manager** | npm / npx | Clean lockfile discipline |
| **Integrations** | Shopify Admin API | REST / GraphQL, Webhook HMAC verification (P0 integration) |

---

## 3. Standard Repository Architecture

```text
NexoraPad/
├── .agents/                 # AI agent skills (Supabase best practices, etc.)
├── .github/                 # GitHub configuration & PR templates
│   ├── workflows/           # CI/CD validation workflows (validate.yml)
│   └── pull_request_template.md
├── md/                      # CENTRAL MARKDOWN DIRECTORY
│   ├── Antigravity/         # User-requested markdown (PRDs, specs, plans, research)
│   └── Governance/          # Project governance documents (6 core files)
│       ├── PROJECT_STATE.md # Current non-chronological source of truth
│       ├── HANDOFF.md       # Reverse-chronological session continuity log
│       ├── CHANGELOG.md     # Reverse-chronological historical change summary
│       ├── DECISIONS.md     # Architectural Decision Records (ADRs)
│       ├── TODO.md          # Prioritized work queue & backlog
│       └── CONTRIBUTORS.md  # Team roster & roles
├── src/                     # Application source code (Scaffold target)
│   ├── app/                 # Next.js App Router (pages, layouts, route handlers)
│   │   ├── (auth)/          # Authentication routes (login, register, reset)
│   │   ├── (dashboard)/     # Authenticated multi-tenant app routes
│   │   └── api/             # Webhook endpoints (e.g. /api/webhooks/shopify)
│   ├── components/          # Reusable UI components
│   │   ├── ui/              # Primitive design system components (buttons, dialogs)
│   │   ├── charts/          # Analytics & visualization components
│   │   └── modules/         # Domain-specific components (orders, ads, inventory)
│   ├── lib/                 # Core utilities, Supabase client/server singletons
│   │   ├── supabase/        # Client, server, and admin Supabase instances
│   │   ├── integrations/    # External API clients (Shopify, Meta, Razorpay)
│   │   └── utils/           # Shared helper functions & formatters
│   └── types/               # TypeScript interfaces & Supabase generated types
├── supabase/                # Supabase local migrations & seed scripts
│   ├── migrations/          # SQL schema migrations
│   └── seed.sql             # Development seed data
├── AGENTS.md                # [This file] Engineering Constitution
└── .gitignore               # Ignored artifacts & developer-specific configs
```

---

## 4. Markdown Organization Rules

All project markdown documentation MUST reside in the `md/` directory, split into exactly two subdirectories:

### `md/Antigravity/` (User-Requested Documentation)
When a user asks to create or edit documentation, architecture specifications, research notes, feature plans, or PRDs:
* Store them in `md/Antigravity/` (e.g., `md/Antigravity/PRD.md`, `md/Antigravity/API_SPEC.md`, `md/Antigravity/requirements.md`).
* Do not create arbitrary markdown folders at the repository root.

### `md/Governance/` (Project Governance System)
Contains the 6 authoritative governance documents:
1. [PROJECT_STATE.md](file:///d:/StartUp/NexoraPad/md/Governance/PROJECT_STATE.md) — Current state / source of truth.
2. [HANDOFF.md](file:///d:/StartUp/NexoraPad/md/Governance/HANDOFF.md) — Detailed session continuity log (newest at top).
3. [CHANGELOG.md](file:///d:/StartUp/NexoraPad/md/Governance/CHANGELOG.md) — Historical change summary (newest at top).
4. [DECISIONS.md](file:///d:/StartUp/NexoraPad/md/Governance/DECISIONS.md) — Architectural Decision Records (newest at top).
5. [TODO.md](file:///d:/StartUp/NexoraPad/md/Governance/TODO.md) — Prioritized work queue & backlog.
6. [CONTRIBUTORS.md](file:///d:/StartUp/NexoraPad/md/Governance/CONTRIBUTORS.md) — Team roster.

---

## 5. Multi-Team Developer Identity Protocol

To prevent developer identities from colliding when Johnson, Edison, or George clone the repository:

1. **Local Identity File:** Stored at `.developer_identity.json` (strictly listed in `.gitignore`).
2. **First-Boot Detection:** On the first session on any machine:
   - If `.developer_identity.json` is missing, the AI agent **MUST** ask the user:
     ```text
     What is your name for this project?
     Please provide:
     1. Name (Johnson, Edison, or George)
     2. Role
     3. GitHub username, if available
     ```
   - Write the responses to `.developer_identity.json` using the format in `.developer_identity.example.json`.
3. **Attribution Verification:** Always check `git config user.name` and `git config user.email` before attributing Git commits. Never assume one developer's identity based on previous sessions from another developer.

---

## 6. Coding & Architectural Conventions

### TypeScript & Code Standards
* **Strict Type Safety:** Avoid `any`. Define explicit TypeScript interfaces for all data contracts, database entities, and API payloads.
* **Component Design:** Use functional React components with explicit props interfaces. Keep components focused, atomic, and testable.
* **Server vs. Client Components:** Default to Next.js Server Components. Use `'use client'` only when interactive state, browser hooks, or browser event listeners are required.
* **Naming Conventions:**
  * Files/Directories: `kebab-case` (e.g. `order-summary-card.tsx`, `use-shopify-sync.ts`)
  * React Components: `PascalCase` (e.g. `RevenueMetricsChart`)
  * Functions & Variables: `camelCase` (e.g. `calculateBlendedRoas`, `fetchActiveCampaigns`)
  * Database Tables & Columns: `snake_case` (e.g. `product_variants`, `gross_revenue`)
  * Constants / Enums: `UPPER_SNAKE_CASE` (e.g. `DEFAULT_PAGE_SIZE`)

### Database & RLS Rules
* **Tenant Isolation:** Every multi-tenant table MUST include `org_id UUID REFERENCES organizations(id)`.
* **Row Level Security (RLS):** Every table MUST have RLS enabled with explicit `SELECT`, `INSERT`, `UPDATE`, and `DELETE` policies verifying user membership via `organization_members`.
* **Non-Destructive Changes:** Never run destructive SQL (`DROP TABLE`, `DROP COLUMN`) or wipe databases without explicit human approval.

---

## 7. Git Workflow & Branching Strategy

### Branching Rules
* `main` is protected. Never develop unrelated or untested features directly on `main`.
* Branch naming standard:
  * `johnson/<feature-or-task>` (e.g. `johnson/supabase-schema-migration`)
  * `edison/<feature-or-task>` (e.g. `edison/analytics-dashboard-ui`)
  * `george/<feature-or-task>` (e.g. `george/business-rules-engine`)

### Commit Messages
Follow Conventional Commits format:
```text
feat(orders): implement Shopify webhook order ingestion
fix(auth): resolve redirect loop in callback handler
docs(governance): update project state and handoff
refactor(db): optimize daily metrics rollup query
```

---

## 8. Change-Risk Classification & Safety Gates

Before applying changes, classify the risk level:

### 🟢 LOW RISK
* *Examples:* Copy updates, documentation, isolated UI styling, minor bug fixes with full test coverage.
* *Action:* Proceed while following coding conventions and updating governance logs.

### 🟡 MEDIUM RISK
* *Examples:* New features, API endpoint changes, adding new npm dependencies, shared component updates, non-destructive database additions.
* *Action:* Explain the architectural impact, inspect dependent consumers, validate carefully.

### 🔴 HIGH RISK
* *Examples:* Supabase RLS changes, authentication flow rewrites, payment processing, destructive schema changes, production infrastructure modifications.
* *Action:* 
  1. Identify risk and affected systems.
  2. Propose the safest non-destructive path.
  3. **REQUIRE EXPLICIT HUMAN CONFIRMATION** before executing.

---

## 9. Absolute Forbidden Autonomous Operations

AI agents are strictly forbidden from performing the following without explicit human consent:
```text
❌ git reset --hard
❌ git push --force / --force-with-lease
❌ Rewriting shared Git history
❌ Deleting or overwriting another developer's uncommitted work
❌ Running destructive database migrations (DROP TABLE / TRUNCATE)
❌ Committing private API keys, secrets, or .env files
```

---

## 10. Chronological Documentation Ordering Rule

> [!IMPORTANT]
> **REVERSE CHRONOLOGICAL ORDERING IS MANDATORY.**  
> In [HANDOFF.md](file:///d:/StartUp/NexoraPad/md/Governance/HANDOFF.md), [CHANGELOG.md](file:///d:/StartUp/NexoraPad/md/Governance/CHANGELOG.md), and [DECISIONS.md](file:///d:/StartUp/NexoraPad/md/Governance/DECISIONS.md), the **newest entry must ALWAYS be placed at the TOP** (immediately following the file header).  
> Older entries move downward. Never append the newest entry to the bottom of the file.

---

## 11. Session Start Protocol (Mandatory Checklist)

At the beginning of every session, the AI agent must:
1. Identify the current developer from `.developer_identity.json` (or ask if missing).
2. Read [AGENTS.md](file:///d:/StartUp/NexoraPad/AGENTS.md).
3. Read [md/Governance/PROJECT_STATE.md](file:///d:/StartUp/NexoraPad/md/Governance/PROJECT_STATE.md).
4. Read the latest entry at the top of [md/Governance/HANDOFF.md](file:///d:/StartUp/NexoraPad/md/Governance/HANDOFF.md).
5. Read recent entries in [md/Governance/CHANGELOG.md](file:///d:/StartUp/NexoraPad/md/Governance/CHANGELOG.md) & [md/Governance/DECISIONS.md](file:///d:/StartUp/NexoraPad/md/Governance/DECISIONS.md).
6. Check [md/Governance/TODO.md](file:///d:/StartUp/NexoraPad/md/Governance/TODO.md) for priorities.
7. Run `git status` and inspect current branch & recent commits.
8. Detect any uncommitted work from another developer.
9. Verify what is currently safe to modify.
10. Provide a concise project-state summary to the user before starting implementation.

---

## 12. Session End Protocol (Mandatory Checklist)

A session is **NOT COMPLETE** until the repository accurately reflects the work done:
1. **Review:** Inspect `git status` and `git diff` for all changes.
2. **Validate:** Run tests, linting, and type checks.
3. **Security Audit:** Confirm no credentials or `.env` secrets are staged.
4. **Update md/Governance/HANDOFF.md:** Add a detailed session continuity entry at the **TOP**.
5. **Update md/Governance/CHANGELOG.md:** Add concise bullet points at the **TOP**.
6. **Update md/Governance/PROJECT_STATE.md:** Update current truth for modified systems.
7. **Update md/Governance/DECISIONS.md:** Record any architectural or product decisions made.
8. **Update md/Governance/TODO.md:** Mark finished items, log new backlog items or blockers.
9. **Update md/Governance/CONTRIBUTORS.md:** If new contributor details were verified.
10. **Git Commit & Push:** Commit with clear Conventional Commit message and push if authorized.
11. **Final Summary:** Deliver clean completion report with next steps.

---

## 13. Definition of Done (DoD)

A task is considered **Done** only when:
* [ ] Code adheres to TypeScript strict mode with zero linter errors.
* [ ] All new functions/endpoints have proper error handling and edge case validation.
* [ ] Tenant isolation & RLS policies are enforced on all database interactions.
* [ ] All governance files in `md/Governance/` are updated.
* [ ] Changes are validated locally.
* [ ] Code is cleanly committed with no leftover debug/temporary files.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
