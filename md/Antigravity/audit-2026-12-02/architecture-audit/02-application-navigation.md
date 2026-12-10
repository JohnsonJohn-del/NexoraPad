# Application Navigation Map

## Complete Page & Route Inventory

### Public Routes (Unauthenticated)
| Route | Page | Description |
|-------|------|-------------|
| `/` | Root Redirect | Middleware redirects authenticated users to their stage |
| `/login` | Login Page | Email/password, Google OAuth, Demo Mode launch |
| `/signup` | Sign Up Page | Registration with password strength, email confirmation |
| `/forgot-password` | Forgot Password | Recovery email with instructions card |
| `/reset-password` | Reset Password | Password strength indicator |
| `/auth/callback` | Shopify OAuth Callback | Token exchange, scope verification, credential storage |
| `/privacy` | Privacy Policy | Static policy page |
| `/terms` | Terms of Service | Static terms page |
| `/preview/dashboard` | Demo Dashboard | Zero-wait live workspace with fallback metrics |

### Protected Routes (Authenticated + Stage-Gated)

**Stage 1: Onboarding** (`/onboarding`)
- 4-step wizard: Contact → Brand → Tax ID (GSTIN/PAN) → Review
- Auto-provisions profile if missing (race condition fix)
- Persists to `profiles` + `business_profiles` tables
- Syncs `onboarding_status` to `auth.user_metadata`

**Stage 2: Subscription** (`/subscription`)
- 3 Indian pricing plans: Starter ₹2,499, Growth ₹5,999, Scale ₹12,999
- Store limits: 1 / 3 / 5 stores per plan
- Role-based admin controls, AI credit allowances

**Stage 3: Payment** (`/payment`)
- Decoupled payment simulation engine (7 failure states + recovery)
- Realistic interactive payment inputs, copyable receipts
- Professional QA sandbox harness

**Stage 4: Dashboard** (`/dashboard` + 37 sub-pages)

---

## Dashboard Navigation Structure (38 Modules)

### Sidebar Categories (7) — Persistent Rail with Collapsible Sections

#### 1. OPERATIONS (7 modules)
| Module | Route | Tag | Description |
|--------|-------|-----|-------------|
| Overview | `/dashboard` | — | Executive KPI cockpit & real-time store heartbeat |
| Customer Orders | `/dashboard/orders` | LIVE | Unified order stream, line items & payment states |
| Fulfillment & AWBs | `/dashboard/fulfillment` | SYNC | Courier dispatch, tracking manifests & SLA radar |
| Returns & QC | `/dashboard/returns-qc` | — | RTO bleed, reverse logistics & inspection queue |
| Ops Autopilot | `/dashboard/ops-autopilot` | AUTO | Automated COD verification & fraud firewall |
| Ops Insights | `/dashboard/ops-insights` | — | MTTD dispatch velocity & courier SLA scorecard |
| Customer Comms | `/dashboard/communications` | — | Transactional WhatsApp & SMS broadcast flows |
| CRM & Segments | `/dashboard/crm` | — | Customer directory, RFM tiers & lifetime value |

#### 2. CATALOGUE & STOCK (7 modules)
| Module | Route | Tag | Description |
|--------|-------|-----|-------------|
| Products & Inventory | `/dashboard/products` | LIVE | Master SKU catalogue, variants & stock velocity |
| Stock Inventory | `/dashboard/inventory` | — | Physical valuation, low-stock alerts & adjustments |
| Multi-Warehouses | `/dashboard/warehouses` | — | Regional fulfillment centers & stock distribution |
| Retail & POS Stores | `/dashboard/retail-stores` | — | Physical retail counters & omnichannel sync |
| Purchase Orders | `/dashboard/purchase-orders` | — | Supplier procurement, lead times & PO status |
| Product Intelligence | `/dashboard/product-intelligence` | — | Pareto 80/20 SKU profitability & margin trends |
| Asset Library | `/dashboard/assets` | — | Brand assets, CDN product photography & files |

#### 3. FINANCE & COMMERCE (3 modules)
| Module | Route | Tag | Description |
|--------|-------|-----|-------------|
| Unit Economics & Pricing | `/dashboard/pricing-calculator` | — | Landed COGS, contribution margin & CAC limits |
| Finance & Settlements | `/dashboard/finance` | — | Net cash waterfall, gateway fees & bank deposits |
| SaaS Subscriptions | `/dashboard/subscriptions` | — | Plan tier, usage meters & billing history |

#### 4. GROWTH & ANALYTICS (9 modules)
| Module | Route | Tag | Description |
|--------|-------|-----|-------------|
| Marketing Ad Spend | `/dashboard/marketing` | — | Unified Meta/Google ad spend, blended ROAS & CPA |
| Blended Analytics | `/dashboard/analytics` | — | Cohort retention, channel attribution & trends |
| Business Reports | `/dashboard/business-reports` | — | Monthly P&L summaries, GST tax sheets & audits |
| Influencer Attribution | `/dashboard/influencer-collab` | — | Creator partnerships, coupon codes & affiliate GMV |
| Referral Programs | `/dashboard/referrals` | — | Viral referral loops & customer advocate tiers |
| Market Intelligence | `/dashboard/market-intelligence` | — | D2C sector benchmarks & competitor pricing index |
| Brand Health & NPS | `/dashboard/brand-health` | — | Net Promoter Score, refund rate & customer sentiment |
| What-If Simulator | `/dashboard/what-if-simulator` | — | Interactive profit sandbox for RTO & ad scaling |
| AI Co-founder | `/dashboard/ai-cofounder` | GENAI | Autonomous recommendations & operational playbooks |

#### 5. DATA & ETL (2 modules)
| Module | Route | Tag | Description |
|--------|-------|-----|-------------|
| ETL Studio | `/dashboard/etl` | STUDIO | CSV/Excel mapping engine, type casting & batch load |
| Import & Export Hub | `/dashboard/data-import-export` | — | Instant data downloads & immutable migration trail |

#### 6. CHANNELS & AUTOMATION (3 modules)
| Module | Route | Tag | Description |
|--------|-------|-----|-------------|
| Connected Platforms | `/dashboard/integrations` | LIVE | Shopify Admin API, Meta Graph & payment gateways |
| API & Webhooks | `/dashboard/api-webhooks` | — | Inbound delivery streams & HMAC SHA-256 verification |
| Rule Engine | `/dashboard/rule-engine` | — | Event-driven triggers, conditional filters & actions |

#### 7. WORKSPACE & ADMIN (7 modules)
| Module | Route | Tag | Description |
|--------|-------|-----|-------------|
| Team & Access Control | `/dashboard/users` | — | Member roles, pending invitations & security grants |
| Security Audit Logs | `/dashboard/activity-log` | — | Actor-attributed events & tamper-evident record |
| API Credentials Vault | `/dashboard/credentials` | — | AES-256 encrypted tokens & client keys |
| Real-Time Event Stream | `/dashboard/event-stream` | — | Live system telemetry, pipeline ticks & query latency |
| Feature Requests | `/dashboard/feature-requests` | — | Community roadmap voting & capability queue |
| Support & SLAs | `/dashboard/support` | — | Direct engineering incident triage & 24/7 SLAs |
| Merchant Profile | `/dashboard/profile` | — | Brand settings, notification preferences |

---

## Navigation Features

### Quick Search (⌘K / Ctrl+K)
- Global search across all 38 modules, metrics, tools & datasets
- Keyboard navigation: ↑/↓ to select, Enter to open, Esc to close
- Filters by title, section label, and description
- Accessible from sidebar trigger bar and keyboard shortcut

### Mobile Experience
- Collapsible drawer overlay (z-50) with full sidebar functionality
- Touch-friendly 44px minimum hit targets
- Auto-close on navigation

### Section State Persistence
- All 7 sections default to expanded
- Collapse/expand per-section with animated ChevronRight rotation
- State maintained in `collapsedSections` React state

### Live Sync Indicator
- Emerald pulse animation in sidebar footer
- "Live sync active" status with version badge (v2.4)
- Merchant card with brand initial avatar, plan name, sign-out

---

## Route-to-Component Mapping

| Route | Page Component | Layout | Key Components |
|-------|---------------|--------|----------------|
| `/dashboard` | `src/app/(dashboard)/dashboard/page.tsx` | DashboardLayout | MetricsBentoGrid, GrowthIntelligenceHub, 4 Modals |
| `/dashboard/orders` | `src/app/(dashboard)/dashboard/orders/page.tsx` | DashboardLayout | Orders Table, CreateOrderModal |
| `/dashboard/products` | `src/app/(dashboard)/dashboard/products/page.tsx` | DashboardLayout | Products Table, AddProductModal, AdjustStockModal |
| `/dashboard/fulfillment` | `src/app/(dashboard)/dashboard/fulfillment/page.tsx` | DashboardLayout | Shipments Table, KPI Cards, MissingRequirementsBanner |
| `/dashboard/integrations` | `src/app/(dashboard)/dashboard/integrations/page.tsx` | DashboardLayout | 3 Connect Modals, Platform Cards, IncompleteScopeBanner |
| `/dashboard/onboarding` | `src/app/(onboarding)/onboarding/page.tsx` | (onboarding) layout | StepContact, StepBusiness, StepIdentity, StepReview |
| `/subscription` | `src/app/(subscription)/subscription/page.tsx` | (subscription) layout | Plan Cards, Feature Comparison |
| `/payment` | `src/app/(subscription)/payment/page.tsx` | (subscription) layout | Payment Form, Simulation Engine |
| `/login` | `src/app/(auth)/login/page.tsx` | (auth) layout | AuthCard, GoogleAuthButton, Demo Mode |
| `/signup` | `src/app/(auth)/signup/page.tsx` | (auth) layout | AuthCard, PasswordStrengthMeter |

---

## Middleware Stage Gates

The middleware (`src/middleware.ts` → `src/lib/supabase/middleware.ts`) enforces:

```
Unauthenticated → /login
Authenticated, onboarding incomplete → /onboarding
Onboarded, not subscribed → /subscription
Subscribed, payment incomplete → /payment
Fully authorized → /dashboard
```

**Protected routes:** `/onboarding`, `/subscription`, `/payment`, `/dashboard` (and all sub-paths)

**Fast-path exemptions:** `/api/*`, `/auth/callback` (webhooks & OAuth)

**Cookie-based session check** before network calls prevents 504 MIDDLEWARE_INVOCATION_TIMEOUT