# NexoraPad — Unified Commerce Intelligence SaaS & D2C Growth OS

[![NexoraPad CI](https://github.com/JohnsonJohn-del/NexoraPad/actions/workflows/validate.yml/badge.svg)](https://github.com/JohnsonJohn-del/NexoraPad/actions/workflows/validate.yml)

NexoraPad is a multi-tenant Unified Commerce Intelligence SaaS and D2C Growth Operating System. It aggregates data across e-commerce storefronts (Shopify), marketing platforms (Meta Ads), payment gateways (Razorpay/Stripe), and logistics couriers (Shiprocket) into a single, unified PostgreSQL intelligence layer.

---

## 🛠️ Technology Stack

* **Framework:** [Next.js 15+](https://nextjs.org/) (App Router, Server Components & Route Handlers)
* **Frontend:** [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS v4](https://tailwindcss.com/)
* **Database & Auth:** [Supabase](https://supabase.com/) (PostgreSQL 17.6 with Row Level Security)
* **Icons & UI:** [Lucide Icons](https://lucide.dev/), Tailwind Merge, CLSX
* **Validation:** [Zod](https://zod.dev/)
* **Code Quality:** ESLint, Prettier

---

## 🚀 Quick Start

### 1. Prerequisites
* [Node.js](https://nodejs.org/) v20+ or v24+
* npm v10+

### 2. Installation
```bash
git clone https://github.com/JohnsonJohn-del/NexoraPad.git
cd NexoraPad
npm install
```

### 3. Environment Configuration
Copy the template environment file:
```bash
cp .env.example .env.local
```
Fill in your Supabase credentials in `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL="https://slivwfvsnchqdumljppj.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="sb_publishable_kggRxt-2dpCIhnjL7BkfNQ_FarTzLU1"
```

### 4. Running the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server with hot-reloading |
| `npm run build` | Builds the production bundle |
| `npm run start` | Runs the compiled production server |
| `npm run lint` | Runs Next.js ESLint checks |
| `npm run format` | Runs Prettier across the codebase |
| `npm run format:check` | Verifies code formatting compliance |

---

## 📁 Repository Structure

```text
NexoraPad/
├── md/
│   ├── Antigravity/      # Architecture, specs, PRDs, research
│   └── Governance/       # Project state, handoffs, changelog, decisions, TODOs
├── src/
│   ├── app/              # Next.js App Router pages & route handlers
│   ├── components/       # Design system primitives & shared components
│   ├── config/           # Application metadata, constants & navigation
│   ├── features/         # Domain modules (dashboard, ecommerce, marketing, logistics)
│   ├── lib/              # Supabase clients, integrations, logger, error handlers
│   └── types/            # Shared TypeScript interfaces
├── AGENTS.md             # AI Engineering Constitution & multi-team rules
├── .env.example          # Environment variable template
├── package.json          # Dependencies & scripts
└── tsconfig.json         # Strict TypeScript compiler options
```

---

## 👥 Contributors
* **George** — Owner / CEO
* **Johnson** ([@JohnsonJohn-del](https://github.com/JohnsonJohn-del)) — Intern
* **Edison** — Intern

---

## 📄 Documentation
For detailed architecture and engineering rules, refer to:
* [Corporate Architecture Specification](file:///d:/StartUp/NexoraPad/md/Antigravity/ARCHITECTURE.md)
* [Engineering Constitution & AI Rules](file:///d:/StartUp/NexoraPad/AGENTS.md)
* [Current Project State](file:///d:/StartUp/NexoraPad/md/Governance/PROJECT_STATE.md)