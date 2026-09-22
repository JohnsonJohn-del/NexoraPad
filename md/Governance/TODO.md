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
- [x] **DASH-01:** Implement plug-and-play isolated temporary sample dashboard at `/dashboard` with sample metrics and store connection slots.
- [x] **SEC-01:** Implement server-side route & stage access protection in edge middleware (`Authentication → Onboarding → Subscription → Payment → Dashboard`) preventing URL manipulation (ADR-008).
- [x] **SUB-02:** Subscription plan shared traveling green recommendation treatment, coordinated Recommended marker, and premium fintech payment UI redesign (ADR-009).
- [x] **UI-03:** Single-theme standardization on Commerce Rail (`#008060` & `#FFFFFF`) as universal source of truth; removed multi-theme switching and dead code (ADR-006).
- [x] **UI-04:** 25-Skill UI/UX Systematic Overhaul: WCAG 2.2 AA 44px touch targets, double-bezel depth, asymmetric Bento layouts, motion spring curves, skeletons, toast notifications, and empty states (ADR-010).
- [ ] **INTEG-01:** Implement Shopify Custom App connection interface & credentials encryption.
- [ ] **INTEG-02:** Build Shopify Webhook Ingestion Route Handlers (`/api/webhooks/shopify/orders-create`, `/api/webhooks/shopify/orders-updated`) with HMAC SHA256 verification.
- [ ] **UI-01:** Build Executive Summary Dashboard (Gross Revenue, Net Revenue, Blended ROAS, Ad Spend, True Net Profit, RTO rate).
- [ ] **UI-02:** Build Product Performance & Profitability Table (SKU, Sales, Margin, Ad Attributed Spend, Stock status).


---

## 🔹 Medium Priority
- [ ] **LOG-01:** Implement Shiprocket / Courier shipment status ingestion & NDR (Non-Delivery Report) tracking.
- [ ] **MKT-01:** Implement Meta Marketing API daily ad spend ingestion sync.
- [ ] **INS-01:** Build automated rule-based AI alerts (e.g., "Meta Ad spend surging on SKU X with >25% RTO rate").
- [ ] **EXP-01:** CSV / PDF export feature for daily and monthly executive accounting reports.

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
