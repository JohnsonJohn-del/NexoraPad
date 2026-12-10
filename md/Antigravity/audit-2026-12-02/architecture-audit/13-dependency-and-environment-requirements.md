# Dependency & Environment Requirements

## Production Dependencies (`package.json`)

| Package | Version | Purpose | Criticality |
|---------|---------|---------|-------------|
| `next` | ^16.3.5 | React framework (App Router, Server Components) | **Critical** |
| `react` | ^19.3.0 | UI library | **Critical** |
| `react-dom` | ^19.3.0 | DOM renderer | **Critical** |
| `@supabase/ssr` | ^0.12.7 | Supabase Auth + SSR cookie sync | **Critical** |
| `@supabase/supabase-js` | ^2.116.0 | Supabase client (Database, Auth, Realtime) | **Critical** |
| `motion` | ^14.0.0 | Framer Motion animations | **High** |
| `lucide-react` | ^1.46.0 | Icon library | **High** |
| `xlsx` | ^0.18.5 | CSV/Excel parsing (ETL) | **High** |
| `postgres` | ^3.4.9 | PostgreSQL driver (used by Supabase) | **Medium** |

## Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `typescript` | ^5 | Type checking |
| `eslint` | ^9 | Linting |
| `eslint-config-next` | ^16.3.5 | Next.js ESLint config |
| `@tailwindcss/postcss` | ^4 | Tailwind CSS v4 PostCSS plugin |
| `postcss` | ^8 | CSS processing |
| `tailwindcss` | ^4 | Utility-first CSS |
| `@types/node` | ^20 | Node.js types |
| `@types/react` | ^19.3.0 | React types |
| `@types/react-dom` | ^19.3.0 | React DOM types |

## External Service Dependencies

### 1. Supabase (Database + Auth + Realtime)
| Aspect | Configuration |
|--------|---------------|
| **Project ID** | `slivwfvsnchqdumljppj` |
| **Region** | `ap-northeast-1` (Tokyo) |
| **PostgreSQL Version** | 17.6 |
| **Auth** | Supabase Auth (Email/Password, Magic Link, Google OAuth, PKCE) |
| **Realtime** | WebSocket (`wss://*.supabase.co`) |
| **Storage** | Supabase Storage (for assets) |
| **Edge Functions** | Available (Deno runtime) |
| **PgBouncer** | Transaction mode pooling |
| **Backups** | Daily (7-day retention on free tier) |

**Required Environment Variables:**
```env
NEXT_PUBLIC_SUPABASE_URL=https://slivwfvsnchqdumljppj.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon_key>
SUPABASE_SERVICE_ROLE_KEY=<service_role_key>  # For admin client
```

### 2. Shopify (Primary Integration)
| Aspect | Configuration |
|--------|---------------|
| **API Version** | 2024-01 (REST), 2025-01 (GraphQL) |
| **Auth** | OAuth 2.0 (Public App) |
| **Scopes Required** | 20 mandatory + 8 optional (28 total requested) |
| **Webhook Topics** | orders/create, orders/updated, orders/cancelled, products/create, products/update, app/uninstalled, app/scopes_update |
| **Rate Limits** | REST: 2 req/s (burst), GraphQL: 1000 cost/s |
| **Webhook Verification** | HMAC SHA-256 (X-Shopify-Hmac-Sha256 header) |

**Required Environment Variables:**
```env
SHOPIFY_API_SECRET=<app_secret>  # For webhook verification fallback
NEXT_PUBLIC_APP_URL=https://nexorapad.vercel.app  # OAuth redirect base
```

**Per-Store Credentials (Stored Encrypted in DB):**
- `shop_domain` (e.g., `brand.myshopify.com`)
- `access_token` (AES-256-GCM encrypted)
- `api_key` (Client ID)
- `api_secret` (Client Secret, encrypted)

### 3. Razorpay (Payment Gateway)
| Aspect | Configuration |
|--------|---------------|
| **API Base** | `https://api.razorpay.com/v1` |
| **Auth** | Basic Auth (Key ID : Key Secret) |
| **Webhook Events** | payment.captured, payment.failed, order.paid |
| **Webhook Verification** | HMAC SHA-256 (X-Razorpay-Signature header) |
| **Settlements** | `/v1/settlements` endpoint |

**Required Environment Variables:**
```env
RAZORPAY_KEY_ID=<rzp_live_...>
RAZORPAY_KEY_SECRET=<...>
```

**Per-Store Credentials (Stored Encrypted in DB):**
- `keyId` (e.g., `rzp_live_...`)
- `keySecret` (AES-256-GCM encrypted)
- `webhookSecret` (optional, encrypted)

### 4. Shiprocket (Logistics)
| Aspect | Configuration |
|--------|---------------|
| **API Base** | `https://apiv2.shiprocket.in/v1/external` |
| **Auth** | JWT Bearer (email/password login → 9-day token) |
| **Webhook** | `/api/webhooks/logistics-tracking` (x-api-key auth) |
| **Token Lifetime** | ~10 days (cached 9 days) |
| **Rate Limits** | Not explicitly documented |

**Required Environment Variables:**
```env
SHIPROCKET_API_USER=<api_user_email>
SHIPROCKET_API_PASSWORD=<api_user_password>
```

**Per-Store Credentials (Stored Encrypted in DB):**
- `email` (API User email)
- `password` (AES-256-GCM encrypted)

### 5. Meta / WhatsApp (Planned)
| Aspect | Configuration |
|--------|---------------|
| **WhatsApp Business Cloud API** | Required for `/dashboard/communications` |
| **Required Credentials** | WABA ID, Phone Number ID, Permanent Access Token |
| **Webhook** | `/api/webhooks/whatsapp` (planned) |
| **Template Approval** | Meta Business Manager (pre-approved templates) |

**Required Environment Variables (When Implemented):**
```env
META_WABA_ID=<...>
META_PHONE_NUMBER_ID=<...>
META_PERMANENT_ACCESS_TOKEN=<...>
META_APP_SECRET=<...>  # For webhook verification
```

### 6. Google Ads (Planned)
| Aspect | Configuration |
|--------|---------------|
| **API** | Google Ads API v17+ |
| **Auth** | OAuth 2.0 (MCC hierarchy support) |
| **Required** | Developer Token, Client ID/Secret, Refresh Token |
| **Scope** | `https://www.googleapis.com/auth/adwords` |

**Required Environment Variables (When Implemented):**
```env
GOOGLE_ADS_DEVELOPER_TOKEN=<...>
GOOGLE_ADS_CLIENT_ID=<...>
GOOGLE_ADS_CLIENT_SECRET=<...>
GOOGLE_ADS_REFRESH_TOKEN=<...>
GOOGLE_ADS_LOGIN_CUSTOMER_ID=<MCC_ID>
```

### 7. Vercel (Hosting)
| Aspect | Configuration |
|--------|---------------|
| **Framework** | Next.js 16 (Turbopack) |
| **Region** | Auto (Edge + Node.js) |
| **Build Command** | `next build` |
| **Output** | `.next` (static + serverless) |
| **Env Vars** | All `NEXT_PUBLIC_*` + secrets |

**Vercel Project Settings:**
- **Project Name**: `nexorapad`
- **Production URL**: `https://nexorapad.vercel.app`
- **Git Integration**: GitHub (auto-deploy on push to main)

### 8. GitHub (CI/CD + Source Control)
| Aspect | Configuration |
|--------|---------------|
| **Repository** | `JohnsonJohn-del/NexoraPad` |
| **CI Workflow** | `.github/workflows/validate.yml` |
| **Branch Protection** | main (required reviews, status checks) |
| **Deploy Trigger** | Push to main → Vercel auto-deploy |

---

## Environment Variables Summary

### Required for Production
```env
# Supabase (Critical)
NEXT_PUBLIC_SUPABASE_URL=https://slivwfvsnchqdumljppj.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon_key>
SUPABASE_SERVICE_ROLE_KEY=<service_role_key>

# Shopify (Critical for integration)
SHOPIFY_API_SECRET=<app_secret>
NEXT_PUBLIC_APP_URL=https://nexorapad.vercel.app

# Razorpay (Critical for payments)
RAZORPAY_KEY_ID=<rzp_live_...>
RAZORPAY_KEY_SECRET=<...>

# Shiprocket (Critical for logistics)
SHIPROCKET_API_USER=<api_user_email>
SHIPROCKET_API_PASSWORD=<api_user_password>

# App Config
NODE_ENV=production
```

### Optional / Future
```env
# Meta/WhatsApp (when implemented)
META_WABA_ID=<...>
META_PHONE_NUMBER_ID=<...>
META_PERMANENT_ACCESS_TOKEN=<...>
META_APP_SECRET=<...>

# Google Ads (when implemented)
GOOGLE_ADS_DEVELOPER_TOKEN=<...>
GOOGLE_ADS_CLIENT_ID=<...>
GOOGLE_ADS_CLIENT_SECRET=<...>
GOOGLE_ADS_REFRESH_TOKEN=<...>
GOOGLE_ADS_LOGIN_CUSTOMER_ID=<...>
```

### Local Development (`.env.local`)
```env
# Same as production but with test credentials
NEXT_PUBLIC_SUPABASE_URL=https://slivwfvsnchqdumljppj.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<local_anon_key>
# ... test credentials for Shopify, Razorpay, Shiprocket
```

---

## Version Compatibility Matrix

| Component | Version | Compatible With |
|-----------|---------|-----------------|
| Next.js | 16.3.5 | React 19, Turbopack |
| React | 19.3.0 | Next.js 16, Motion 14 |
| TypeScript | 5.x | Next.js 16, ESLint 9 |
| Tailwind CSS | 4.x | PostCSS, Next.js 16 |
| Supabase JS | 2.116.0 | Postgres 17, Next.js 16 |
| Motion | 14.0.0 | React 19, Next.js 16 |
| XLSX | 0.18.5 | Node 20+, ETL processing |

---

## Node.js & Runtime Requirements

| Requirement | Version | Notes |
|-------------|---------|-------|
| **Node.js** | 24.11.0 | LTS (Vercel supports 18.x, 20.x, 22.x) |
| **npm** | 11.6.1 | Lockfile v3 |
| **Vercel Runtime** | Node.js 20.x / Edge | Next.js 16 supports both |

---

## Database Schema Requirements

### Supabase Extensions (Required)
```sql
-- Enable in Supabase Dashboard → Database → Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";  -- gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pgcrypto";   -- cryptographic functions
-- Optional for future:
-- CREATE EXTENSION IF NOT EXISTS "pg_cron";  -- Scheduled jobs
-- CREATE EXTENSION IF NOT EXISTS "pgvector"; -- Vector embeddings
```

### Migration Order (Idempotent)
1. `20260915_auth_onboarding_schema.sql` — profiles, business_profiles, auth trigger
2. `20260924_commerce_operations_schema.sql` — products, inventory_logs, orders, order_items, shipments, marketing_spends, RLS, inventory trigger
3. `20261007_commerce_and_shopify_schema.sql` — external_id fields, store_integrations, idempotent RLS
4. `20261011_shopify_scopes_and_connection_states.sql` — status, scopes_granted, missing_scopes
5. `20261113_razorpay_shiprocket_integration.sql` — payments table, Shiprocket extensions, webhook_secret

---

## Network & Firewall Requirements

### Outbound Connections (Vercel → External)
| Destination | Port | Protocol | Purpose |
|-------------|------|----------|---------|
| `*.supabase.co` | 443/5432 | HTTPS/WSS | Database, Auth, Realtime |
| `*.myshopify.com` | 443 | HTTPS | Shopify Admin API |
| `api.razorpay.com` | 443 | HTTPS | Razorpay REST API |
| `apiv2.shiprocket.in` | 443 | HTTPS | Shiprocket API |
| `graph.facebook.com` | 443 | HTTPS | Meta Graph API (future) |
| `www.googleapis.com` | 443 | HTTPS | Google Ads API (future) |

### Inbound (Webhooks)
| Provider | Endpoint | Verification |
|----------|----------|--------------|
| Shopify | `POST /api/webhooks/shopify` | HMAC SHA-256 |
| Razorpay | `POST /api/webhooks/razorpay` | HMAC SHA-256 |
| Shiprocket | `POST /api/webhooks/logistics-tracking` | x-api-key |

---

## Monitoring & Observability Dependencies

### Current (Built-in)
- **Vercel Analytics** — Web Vitals, function duration
- **Supabase Logs** — Postgres, Auth, Realtime, Edge Functions
- **Console Logging** — Structured `console.log/warn/error` in services

### Recommended Additions
| Tool | Purpose | Integration |
|------|---------|-------------|
| **Sentry** | Error tracking + performance | `@sentry/nextjs` |
| **PostHog** | Product analytics + feature flags | `posthog-js` + `posthog-node` |
| **PagerDuty** | On-call alerting | Webhook integration |
| **Datadog** | Infrastructure APM | DD trace + logs |

---

## License & Compliance

### Open Source Licenses (Key Dependencies)
| Package | License | Commercial Use |
|---------|---------|----------------|
| Next.js | MIT | ✅ |
| React | MIT | ✅ |
| Supabase JS | Apache-2.0 | ✅ |
| Motion | MIT | ✅ |
| Lucide React | ISC | ✅ |
| XLSX | Apache-2.0 | ✅ |
| Tailwind CSS | MIT | ✅ |
| TypeScript | Apache-2.0 | ✅ |

### Data Processing Agreements
| Vendor | DPA Status | Region |
|--------|------------|--------|
| Supabase | ✅ Signed | Tokyo (ap-northeast-1) |
| Vercel | ✅ Standard | Global (Edge) |
| Shopify | ✅ Standard | Global |
| Razorpay | ✅ Standard | India |
| Shiprocket | ✅ Standard | India |

---

## Upgrade & Maintenance Schedule

| Component | Current | Next Major | Migration Effort |
|-----------|---------|------------|------------------|
| Next.js | 16.3.5 | 17 | Medium (App Router stable) |
| React | 19.3.0 | 20 | Low (concurrent features) |
| Supabase JS | 2.116.0 | 3.x | Low (breaking changes minimal) |
| TypeScript | 5.x | 6.x | Low (config updates) |
| Tailwind CSS | 4.x | 5.x | Medium (CSS-first changes) |
| Node.js (Vercel) | 20.x | 22.x | Low (Vercel managed) |

---

## Cost Estimation (Monthly, Production Scale)

| Service | Tier | Est. Cost | Notes |
|---------|------|-----------|-------|
| **Supabase** | Pro | $25/mo | 8GB DB, 100GB bandwidth, Realtime |
| **Vercel** | Pro | $20/mo | 1TB bandwidth, 1000 serverless hrs |
| **Shopify App** | Public | Free | Revenue share on billing API |
| **Razorpay** | Standard | 2% + ₹2/txn | Indian domestic |
| **Shiprocket** | Enterprise | Volume-based | Negotiated rates |
| **Monitoring (Sentry)** | Team | $26/mo | 100k events |
| **Total** | — | **~$71-150/mo** | Depending on volume |

---

## Security Checklist for Dependencies

- [ ] All dependencies pinned to exact versions (package-lock.json committed)
- [ ] `npm audit` runs in CI (GitHub Actions)
- [ ] No known high/critical vulnerabilities in `npm audit`
- [ ] Supply chain: `npm ci` in CI (not `npm install`)
- [ ] Renovate/Dependabot configured for automated PRs
- [ ] License compliance verified (all MIT/Apache/ISC)
- [ ] No GPL/viral licenses in dependency tree