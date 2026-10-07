# NEXORAPAD — Multi-Tenant Shopify App & Unified CRM Integration Architecture

> **Document Status:** Authoritative Architectural Specification  
> **Target System:** NexoraPad (Next.js 15+ App Router, Supabase PostgreSQL 17.6 RLS, TypeScript Strict)  
> **External Platform:** Shopify Partner / Dev Dashboard, Shopify Admin GraphQL API (2025-01 / 2024-10 LTS)

---

## 1. Executive Verdict

### Is Your Core Concept Technically Valid?
**YES, IT IS FULLY TECHNICALLY VALID — BUT WITH CRITICAL PREREQUISITES AND THREE MAJOR ARCHITECTURAL ADJUSTMENTS.**

Your target model:
```text
                     NexoraPad (Central Multi-Tenant SaaS)
                                     │
         ┌───────────────────────────┼───────────────────────────┐
         ▼                           ▼                           ▼
  Tenant / Org A              Tenant / Org B              Tenant / Org C
         │                           │                           │
  Shopify Inst. A             Shopify Inst. B             Shopify Inst. C
         │                           │                           │
   Store A Token               Store B Token               Store C Token
         │                           │                           │
   Shopify Store A             Shopify Store B             Shopify Store C
```
This is the standard multi-tenant SaaS topology used by tools like Klaviyo, Triple Whale, Gorgias, and Attentive.

However, your assumptions regarding **Shopify Distribution, Custom Apps, Token Lifecycles, and Multi-Store Account Linking** require structural corrections before you write production code.

---

## 2. What I Got Wrong (Direct Technical Critique)

### 1. Assumption on Shopify Distribution: "We can use Custom Distribution for unrelated external merchants"
* **THIS ASSUMPTION IS WRONG.**
* **Why:** In Shopify’s Partner platform, **Custom Apps** can only be installed on stores belonging to the **exact same Shopify Organization** or via an invite link generated for a specific store that has explicitly approved developer collaboration. You cannot distribute a "Custom App" to arbitrary, unrelated merchants across the world.
* **The Reality:** For Merchant A, Merchant B, and Merchant C (unrelated third-party Shopify merchants) to install a single centralized app via OAuth, your app **MUST be configured for Public Distribution** in the Shopify Partner / Dev Dashboard. You can keep it **Unlisted** (not searchable in the public Shopify App Store catalog) while you build and beta test, but its distribution type in Shopify MUST be Public.

### 2. Assumption on Tokens: "Tokens last forever and we don't need token refresh"
* **THIS ASSUMPTION IS PARTIALLY CORRECT (FOR NOW) BUT OBSOLETE FOR FUTURE-PROOF CODE.**
* **Why:** Historically, Shopify offline access tokens (`shpat_...`) issued via the standard OAuth authorization code grant did not expire until the app was explicitly uninstalled by the merchant. 
* **The Modern Reality:** Shopify has introduced **Managed Installation & Token Exchange** and is actively moving towards **Expiring Offline Tokens with Refresh Tokens**. Building your credential schema without a `token_type`, `expires_at`, `refresh_token`, and token refresh worker guarantees that your database schema will break when Shopify enforces short-lived access tokens across all Public Apps.

### 3. Assumption on Multi-Store Linking: "One NexoraPad Login = One Store, then maybe multiple later"
* **THIS ASSUMPTION IS ARCHITECTURALLY DANGEROUS.**
* **Why:** If you model your database as `tenants.shopify_store_domain` or `organizations.access_token` (1:1), refactoring to multi-store later requires a destructive migration of your core foreign keys, RLS policies, webhook processors, and metrics aggregation jobs.
* **The Reality:** From Day 1, the relationship MUST be:
  - `organizations` (1) ─── (N) ─── `shopify_installations` (1) ─── (1) ─── `shopify_stores`.
  A single NexoraPad organization can have 1 store today and 5 stores tomorrow without altering a single line of schema or RLS logic.

### 4. Assumption on Rate Limiting: "One merchant making 10,000 calls could starve another merchant"
* **YOU ARE INCORRECT ABOUT SHOPIFY'S BOUNDARY, BUT CORRECT ABOUT YOUR OWN BACKEND.**
* **Why:** Shopify’s Admin API rate limits (GraphQL query cost bucket: 2,000 points, replenishing at 100 points/sec for standard plans; 400 points/sec for Shopify Plus) are enforced **PER STORE-APP COMBINATION**, NOT across your entire app globally.
* Store A making 10,000 requests will exhaust Store A’s bucket and get HTTP 429 from Shopify. **Shopify will NOT throttle Store B because of Store A.**
* **Where you ARE right:** If your *own* backend worker queue runs single-threaded or shares a naive global concurrency pool, Store A’s 10,000 sync jobs could fill up your Redis/BullMQ queue and delay Store B’s jobs. Your rate limiting and queuing must be **tenant-partitioned**.

---

## 3. Correct Architecture (The Master System Blueprint)

The correct architecture divides responsibilities across three distinct isolation boundaries:

```text
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                     NEXORAPAD BACKEND (Next.js 15)                              │
│                                                                                                 │
│  [Tenant Resolver] ──► [Multi-Tenant Session & RLS] ──► [Installation Boundary] ──► [KMS Vault] │
└──────────────┬───────────────────────────────────────────────────────┬──────────────────────────┘
               │                                                       │
               ▼                                                       ▼
┌──────────────────────────────┐                       ┌──────────────────────────────┐
│  INCOMING SHOPIFY WEBHOOKS   │                       │  OUTGOING SHOPIFY CALLS      │
│  - HMAC verification         │                       │  - Multi-Tenant GraphQL API  │
│  - Tenant resolution by shop │                       │  - Leaky bucket per store    │
│  - Idempotent event ledger   │                       │  - Context: withInstallation │
└──────────────────────────────┘                       └──────────────────────────────┘
```

### Core Architectural Layers:
1. **Identity & Tenant Layer (NexoraPad):** 
   - Handled by Supabase Auth (`auth.users`) and NexoraPad Organizations (`organizations` + `organization_members`).
   - Every human user logs in via NexoraPad credentials or Google OAuth. They are strictly scoped to one or more NexoraPad Organizations.
2. **Shopify Connection Layer (Installation):**
   - Represents the explicit authorization bridge between a NexoraPad `organization_id` and a verified `shopify_store_id`.
   - Stores encrypted credentials, granted scopes, installation status (`ACTIVE`, `UNINSTALLED`, `REAUTH_REQUIRED`), and sync timestamps.
3. **Data Boundary Layer (PostgreSQL 17 RLS):**
   - Every commerce table (`products`, `orders`, `customers`, `inventory_levels`, `marketing_spends`) carries both `org_id` and `shopify_installation_id`.
   - PostgreSQL RLS policies enforce that no query can touch data where `org_id` does not match the active session’s authenticated organization.

---

## 4. Shopify App Distribution Decision

| Criteria | Custom Distribution | Public Distribution (Unlisted) | Public Distribution (App Store) |
| :--- | :--- | :--- | :--- |
| **Can Arbitrary Merchants Install?** | ❌ No (Single organization only) | ✅ Yes (Via direct link / NexoraPad dashboard) | ✅ Yes (Searchable in App Store) |
| **Shopify App Store Review Required?** | ❌ No | ⚠️ Lightweight check / Unlisted approval | 🔴 Mandatory Full App Review |
| **Store Count Limits?** | 1 Organization | Unlimited | Unlimited |
| **Billing Model Integration?** | Merchant pays off-platform | Supports off-platform SaaS or Shopify Billing API | Usually requires Shopify App Billing API |
| **Best For NexoraPad Phase 1?** | Development only | **RECOMMENDED FOR BETA / PRODUCTION LAUNCH** | Eventual Marketplace Scale |

### The Verdict:
* **Development Phase:** Use your **Development Store** (`crmteststore-7wh6pdbr.myshopify.com`) inside your Shopify Partner Account (`CRMTest`).
* **Production Launch:** Set distribution to **Public (Unlisted)**. 
  - Unlisted public apps can be installed by any Shopify merchant in the world via your NexoraPad "Connect Shopify" OAuth flow.
  - They do not appear in the public search directory of the Shopify App Store, allowing you to onboard private B2B clients and beta testers without going through the 14-day public catalog review process initially.

---

## 5. Authentication & OAuth Handshake Architecture

### Grant Type: Standard Authorization Code Grant (Offline Access)
* For a server-to-server CRM platform running scheduled syncs and background webhook processing when the merchant is logged out, NexoraPad **must request Offline Access Tokens** (`access_mode=offline` or omitting `grant_options[]=value`).
* Online tokens expire after 24 hours or when the merchant logs out of Shopify Admin, making them useless for automated background CRM pipelines.

### The Attack Vectors & Defenses (Section 7 Mitigation)

```text
Attacker Goal: Link Store B to Tenant A, or hijack Tenant A's connection session.
```

#### Vector 1: OAuth CSRF & State Nonce Manipulation
* **Attack:** Attacker intercepts the OAuth initiation and replaces the callback with their own store or forces another user to link a malicious store.
* **Defense:**
  1. Generate an encrypted, tamper-proof state payload:
     ```typescript
     state = sign({
       orgId: currentSession.orgId,
       userId: currentSession.userId,
       nonce: crypto.randomBytes(16).toString('hex'),
       timestamp: Date.now(),
     }, process.env.ENCRYPTION_SECRET)
     ```
  2. Set this state in an `__Host-shopify_oauth_state` cookie with `SameSite=Lax`, `Secure`, `HttpOnly`.
  3. In the OAuth callback, verify both the cookie and the returned `state` parameter match, verify HMAC signature, and enforce a 10-minute expiry window.

#### Vector 2: Confused Deputy & Store Substitution
* **Attack:** Attacker starts OAuth with `store-a.myshopify.com` but modifies the return query parameter to `shop=store-b.myshopify.com`.
* **Defense:**
  1. Validate Shopify’s `hmac` query parameter using constant-time comparison (`crypto.timingSafeEqual`). The HMAC covers all query parameters including `shop` and `code`. A modified `shop` parameter immediately fails HMAC verification.
  2. Do not use the `shop` parameter from the query string to determine the destination store ID. After token exchange, query Shopify Admin GraphQL:
     ```graphql
     query {
       shop {
         id
         myshopifyDomain
         primaryDomain { url }
         name
       }
     }
     ```
     Use the canonical, immutable Shopify Global ID (`gid://shopify/Shop/12345678`) returned by the authenticated API as the unique identifier of the store.

#### Vector 3: Cross-Tenant Store Claiming
* **Attack:** Merchant B connects `brand-x.myshopify.com`. Later, Rogue User C on Tenant C enters `brand-x.myshopify.com` into their dashboard.
* **Defense:**
  - Database Unique Constraint: `shopify_stores.shopify_domain UNIQUE`.
  - Resolution Rule: If a store is already linked to another active tenant, reject the connection with HTTP 409 Conflict:
    > "This Shopify store is currently linked to another NexoraPad organization. The store owner must disconnect it from the original organization before re-linking."

---

## 6. Access Token Architecture & Encryption at Rest

```text
[Shopify OAuth Callback]
         │ (Plaintext token shpat_xxx in memory only)
         ▼
[KMS / AES-256-GCM Encryption Engine]
         │ (Ciphertext + IV + Auth Tag)
         ▼
[PostgreSQL public.shopify_credentials]
```

### Encryption Specification:
1. **Never store plaintext tokens in the database.**
2. Use **AES-256-GCM** authenticated symmetric encryption.
3. The encryption key must reside in environment variables (`SHOPIFY_ENCRYPTION_KEY_256`) or a Cloud KMS (AWS KMS / Supabase Vault / GCP Secret Manager).
4. Every encrypted row stores:
   - `encrypted_access_token` (Base64)
   - `iv` (Initialization Vector, 12 bytes, unique per write)
   - `auth_tag` (GCM Authentication Tag, 16 bytes to detect tampering)
   - `key_version` (Integer, for zero-downtime key rotation)
5. **Browser Zero-Knowledge Principle:** The frontend React components NEVER receive the access token. They only receive the public metadata:
   - `shop_domain: "crmteststore-7wh6pdbr.myshopify.com"`
   - `status: "ACTIVE"`
   - `scopes_granted: ["read_products", "read_orders"]`
   - `last_synced_at: "2026-10-07T18:00:00Z"`

---

## 7. Shopify Access Scopes & Protected Customer Data

### The Strategic Scope Separation:

| Category | Development / Testing Scopes | Production Minimum Viable CRM Scopes | Protected Customer Data Approval Required? |
| :--- | :--- | :--- | :--- |
| **Catalog & Products** | `read_products`, `write_products` | `read_products` | ❌ No |
| **Inventory & Stock** | `read_inventory`, `write_inventory` | `read_inventory` | ❌ No |
| **Orders & Sales** | `read_orders`, `write_orders` | `read_orders` | ⚠️ Yes (if customer addresses/PII needed) |
| **Customers & CRM** | `read_customers`, `write_customers` | `read_customers` | 🔴 **MANDATORY Level 2 Approval** |
| **Analytics & Reports** | `read_analytics`, `read_reports` | `read_analytics` | ❌ No |
| **Marketing & Attribution** | `read_marketing_events` | `read_marketing_events` | ❌ No |

### Protected Customer Data (PCD) Requirements:
* Under Shopify's data protection rules, apps accessing **Protected Customer Data** (customer names, email addresses, phone numbers, physical shipping addresses, IP addresses) must submit for approval in the Partner Dashboard under **App settings → Protected customer data**.
* **Requirements to pass review:**
  1. **Data Minimization:** Justify why NexoraPad needs customer email/phone (e.g., "Unified customer profile matching and omnichannel CRM sync").
  2. **Mandatory Privacy Webhooks:** Your app MUST implement and verify HMAC on the three mandatory Shopify Compliance Webhooks:
     - `customers/data_request` (Merchant requests customer data extract)
     - `customers/redact` (Merchant requests erasure of customer data)
     - `shop/redact` (Store uninstalls; redact all store data after 48 hours)
  3. **Data Encryption:** Proof that PII is encrypted at rest in your PostgreSQL database.

---

## 8. Relational Data Model (PostgreSQL 17 + Supabase RLS)

```sql
-- 1. Core Organizations / Tenants
CREATE TABLE public.organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tenant Membership
CREATE TABLE public.organization_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (org_id, user_id)
);

-- 3. Canonical Shopify Store (Physical Shopify Entity)
CREATE TABLE public.shopify_stores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shopify_shop_id BIGINT UNIQUE NOT NULL, -- Shopify's numeric ID
    myshopify_domain VARCHAR(255) UNIQUE NOT NULL, -- e.g. brand.myshopify.com
    custom_domain VARCHAR(255), -- e.g. brand.com
    shop_name VARCHAR(255) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    iana_timezone VARCHAR(100) NOT NULL DEFAULT 'Asia/Kolkata',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Multi-Tenant Installation Bridge (Supports 1 Org -> Multiple Stores)
CREATE TABLE public.shopify_installations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    store_id UUID NOT NULL REFERENCES public.shopify_stores(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'UNINSTALLED', 'REAUTH_REQUIRED', 'SUSPENDED')),
    installed_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    installed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    uninstalled_at TIMESTAMPTZ,
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- INVARIANT: A store can only have ONE active installation across all organizations
    UNIQUE (store_id)
);

-- 5. Encrypted Credentials Vault (Isolated from Public Tables)
CREATE TABLE public.shopify_credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    installation_id UUID UNIQUE NOT NULL REFERENCES public.shopify_installations(id) ON DELETE CASCADE,
    encrypted_access_token TEXT NOT NULL,
    iv VARCHAR(64) NOT NULL,
    auth_tag VARCHAR(64) NOT NULL,
    key_version INT NOT NULL DEFAULT 1,
    granted_scopes TEXT[] NOT NULL DEFAULT '{}',
    token_type VARCHAR(50) NOT NULL DEFAULT 'offline',
    expires_at TIMESTAMPTZ, -- Nullable for standard offline tokens, populated for expiring tokens
    refresh_token_encrypted TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Multi-Tenant Commerce Ledger (Products Example)
CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    installation_id UUID NOT NULL REFERENCES public.shopify_installations(id) ON DELETE CASCADE,
    shopify_product_id BIGINT NOT NULL,
    title VARCHAR(500) NOT NULL,
    handle VARCHAR(500) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    cogs_inr NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    selling_price_inr NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    current_stock INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (installation_id, shopify_product_id)
);

-- 7. Audit Log Trail
CREATE TABLE public.integration_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    installation_id UUID REFERENCES public.shopify_installations(id) ON DELETE SET NULL,
    actor_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    event_type VARCHAR(100) NOT NULL, -- 'CONNECT_STARTED', 'OAUTH_SUCCESS', 'UNINSTALLED', 'TOKEN_REFRESH'
    ip_address INET,
    user_agent TEXT,
    metadata JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### PostgreSQL Row Level Security (RLS) Policy Blueprint:
```sql
ALTER TABLE public.shopify_installations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Helper Function: Get user's authorized organizations
CREATE OR REPLACE FUNCTION public.get_user_org_ids()
RETURNS SETOF UUID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT org_id FROM public.organization_members WHERE user_id = auth.uid();
$$;

-- RLS for Installations: Users can only see installations belonging to their organization
CREATE POLICY "Tenant Members View Installations"
ON public.shopify_installations
FOR SELECT
USING (org_id IN (SELECT get_user_org_ids()));

-- RLS for Products: Zero cross-tenant leakage guaranteed at database engine level
CREATE POLICY "Tenant Members View Products"
ON public.products
FOR ALL
USING (org_id IN (SELECT get_user_org_ids()))
WITH CHECK (org_id IN (SELECT get_user_org_ids()));
```

---

## 9. API Architecture & Store Context Enforcer

### The Anti-Leakage Abstraction:
Developers must never call raw `fetch('https://shopify...')` directly. All calls must go through the **`ShopifyClientFactory`**:

```typescript
// src/lib/integrations/shopify/context.ts
export class ShopifyContextEnforcer {
  static async forInstallation(
    installationId: string, 
    requestingOrgId: string
  ): Promise<ShopifyAdminClient> {
    // 1. Database level verification
    const { data: installation, error } = await supabaseAdmin
      .from('shopify_installations')
      .select('id, org_id, status, store:shopify_stores(myshopify_domain), credential:shopify_credentials(*)')
      .eq('id', installationId)
      .eq('org_id', requestingOrgId) // HARD CHECK: Must match requesting tenant
      .single();

    if (error || !installation) {
      throw new SecurityException('FORBIDDEN: Requested Shopify installation does not belong to your organization.');
    }

    if (installation.status !== 'ACTIVE') {
      throw new IntegrationInactiveException(`Installation is ${installation.status}`);
    }

    // 2. Decrypt access token in memory only
    const decryptedToken = decryptToken(
      installation.credential.encrypted_access_token,
      installation.credential.iv,
      installation.credential.auth_tag
    );

    // 3. Return client bound to specific store
    return new ShopifyAdminClient({
      shopDomain: installation.store.myshopify_domain,
      accessToken: decryptedToken,
      installationId: installation.id,
      orgId: installation.org_id,
    });
  }
}
```

---

## 10. API Rate Limiting & Queue Architecture

### How Shopify Admin API Limits Work:
* **Admin GraphQL API:** Governed by **Calculated Query Cost** (not raw request counts).
* **Bucket Capacity:** 2,000 cost points per store-app combination.
* **Leak Rate:** 100 points per second (400 points/sec on Shopify Plus).
* **Response Headers:** `extensions.cost.throttleStatus` returns:
  - `maximumAvailable`: 2000
  - `currentlyAvailable`: 1850
  - `restoreRate`: 100

### Multi-Tenant Noisy Neighbor Defense (Partitioned Leaky Bucket):
```text
[Incoming Sync Tasks]
         │
         ▼
[Redis BullMQ Job Dispatcher]
  ├── Queue: "tenant-sync-jobs"
  └── Concurrency Strategy: 
      Key: `shopify-rate-limit:${storeId}`
      Max Concurrent Requests per Store: 5
      Leaky Bucket Delay: dynamically calculated from `currentlyAvailable`
```
* If Store A queues 50,000 product updates, Store A's worker throttles itself based on Store A's available points.
* Store B’s queue runs in parallel on an independent worker thread without a single millisecond of delay.

---

## 11. Webhook Lifecycle & Architecture

### Mandatory Headers & Verification:
Every incoming webhook from Shopify includes:
1. `X-Shopify-Topic`: e.g. `orders/create`, `app/uninstalled`
2. `X-Shopify-Hmac-Sha256`: Base64-encoded HMAC of raw request body
3. `X-Shopify-Shop-Domain`: e.g. `brand-a.myshopify.com`
4. `X-Shopify-Webhook-Id`: Unique event UUID

### The 5-Step Ingestion Pipeline:
```text
[POST /api/webhooks/shopify]
         │
         ▼ 1. Extract raw byte body & verify X-Shopify-Hmac-Sha256 using timingSafeEqual
         │    (Fail -> 401 Unauthorized immediately)
         ▼
         ▼ 2. Query shopify_stores by myshopify_domain to resolve store_id & org_id
         │    (Fail -> 200 OK + log orphan event to prevent Shopify retry floods)
         ▼
         ▼ 3. Check public.webhook_events_ledger for X-Shopify-Webhook-Id
         │    (If duplicate exists -> return 200 OK immediately for idempotency)
         ▼
         ▼ 4. Record event in ledger (STATUS: RECEIVED)
         ▼
         ▼ 5. Enqueue job to background worker & return HTTP 200 OK within 2,000ms
```

### Store Uninstallation Lifecycle:
When `app/uninstalled` arrives:
1. Mark `shopify_installations.status = 'UNINSTALLED'`.
2. Set `shopify_installations.uninstalled_at = NOW()`.
3. Wipe `shopify_credentials.encrypted_access_token` (secure zeroing).
4. **Historical Data Retention:** Retain historical orders and analytics in `public.orders` tagged with `org_id` for historical CRM reporting according to merchant terms of service, unless a GDPR `shop/redact` webhook is received.

---

## 12. Security Threat Model & Matrix

| Threat | Impact | Severity | Primary Mitigation |
| :--- | :--- | :--- | :--- |
| **OAuth CSRF / State Hijacking** | Attacker links their store to victim's account | **CRITICAL** | Cryptographic signed state nonces + HttpOnly same-site cookies + 10min TTL. |
| **Cross-Tenant IDOR (`installationId` tampering)** | Tenant A requests data belonging to Store B | **CRITICAL** | Never trust client IDs. Query always enforces `WHERE id = :id AND org_id = :sessionOrgId` + Database RLS. |
| **PostgreSQL Database Leakage** | Buggy endpoint queries products across all tenants | **HIGH** | Supabase Row Level Security (`auth.uid() IN org_members`). |
| **Shopify API Token Exposure** | Token stolen from DB dump or API response | **CRITICAL** | AES-256-GCM encryption at rest + Zero tokens ever passed to frontend React components. |
| **Webhook Spoofing** | Attacker injects fake orders into CRM | **HIGH** | Strict raw-body HMAC SHA-256 verification using `SHOPIFY_API_SECRET`. |
| **Webhook Replay Attack** | Duplicate orders processed twice | **MEDIUM** | Distributed idempotency ledger on `X-Shopify-Webhook-Id`. |
| **Noisy Neighbor API Starvation** | Store A exhausts API rate limits for others | **MEDIUM** | Per-store rate limiting buckets + Worker queue partitioning by `store_id`. |
| **Open Redirect via Shop Param** | Phishing via `/api/auth/shopify?shop=evil.com` | **HIGH** | Strict regex validation: `/^[a-zA-Z0-9][a-zA-Z0-9\-]*\.myshopify\.com$/`. |

---

## 13. Merchant Connection User Experience

```text
[Step 1: NexoraPad Dashboard]
  User navigates to `/dashboard/integrations`.
  Clicks "Connect Shopify Store".
  Modal prompts: "Enter your Shopify store domain (e.g., yourbrand.myshopify.com)".

[Step 2: Security Redirect]
  Browser redirects to:
  `https://yourbrand.myshopify.com/admin/oauth/authorize?client_id=...&scope=...&redirect_uri=...&state=...`

[Step 3: Shopify Native Consent]
  Merchant is on Shopify's domain.
  Shopify shows native permissions screen:
  "NexoraPad wants to access: Products, Orders, Inventory, Analytics".
  Merchant clicks "Install App".

[Step 4: Callback & Binding]
  Shopify redirects to `https://nexorapad.vercel.app/api/auth/shopify/callback`.
  NexoraPad validates HMAC & state nonce.
  Exchanges code for permanent access token.
  Encrypts token and binds to active `org_id`.
  Triggers initial background synchronization job.

[Step 5: Completion]
  Merchant lands on `/dashboard/integrations?connected=true`.
  Status badge updates: "Active • Synced 2 seconds ago".
```

---

## 14. Architecture Diagrams

### Diagram 1: Multi-Tenant System Topology
```mermaid
flowchart TD
    subgraph Clients["Merchant Browsers"]
        UserA["Merchant User A\n(Tenant A)"]
        UserB["Merchant User B\n(Tenant B)"]
    end

    subgraph NexoraPad["NexoraPad Cloud Platform (Next.js 15)"]
        AuthLayer["Supabase Auth & Session"]
        TenantGate["Tenant & Org Resolver"]
        APIRouter["Server Action / Route Handler"]
        ContextGuard["Shopify Context Enforcer\n(org_id == installation.org_id)"]
        Vault["KMS / AES-256 Credential Vault"]
        RateLimiter["Per-Store Leaky Bucket\nRate Limiter"]
        Queue["BullMQ Worker Queue"]
    end

    subgraph DB["Supabase PostgreSQL 17.6"]
        RLS["Row Level Security (RLS)"]
        Tables["orgs | installs | products | orders"]
    end

    subgraph ShopifyPlatform["Shopify Ecosystem"]
        StoreA["Shopify Store A\n(crmteststore...)"]
        StoreB["Shopify Store B\n(clientstore...)"]
        ShopifyAPI["Shopify Admin GraphQL API\n(2025-01)"]
    end

    UserA --> AuthLayer
    UserB --> AuthLayer
    AuthLayer --> TenantGate
    TenantGate --> APIRouter
    APIRouter --> ContextGuard
    ContextGuard --> Vault
    ContextGuard --> RLS
    RLS --> Tables
    ContextGuard --> RateLimiter
    RateLimiter --> ShopifyAPI
    ShopifyAPI --> StoreA
    ShopifyAPI --> StoreB
    ShopifyPlatform -. Webhooks .-> APIRouter
    APIRouter --> Queue
```

### Diagram 2: Sequence Diagram — Secure Store Connection Handshake
```mermaid
sequenceDiagram
    autonumber
    actor Merchant as Merchant A
    participant UI as NexoraPad Frontend
    participant Server as NexoraPad Backend
    participant DB as PostgreSQL (Supabase)
    participant Shopify as Shopify Admin OAuth

    Merchant->>UI: Clicks "Connect Store" (brand-a.myshopify.com)
    UI->>Server: GET /api/auth/shopify?shop=brand-a.myshopify.com
    Server->>Server: Verify Active Org Session (org_id = A)
    Server->>Server: Generate Encrypted State Nonce (orgId: A, nonce, timestamp)
    Server-->>UI: 302 Redirect to https://brand-a.myshopify.com/admin/oauth/authorize
    UI->>Shopify: Browser navigates to Shopify OAuth Consent
    Shopify->>Merchant: Display App Permissions Screen
    Merchant->>Shopify: Clicks "Install App"
    Shopify-->>UI: 302 Redirect to /api/auth/shopify/callback?code=xxx&hmac=yyy&state=zzz
    UI->>Server: GET /api/auth/shopify/callback
    Server->>Server: 1. Validate HMAC (timingSafeEqual)
    Server->>Server: 2. Validate State Nonce against Cookie & Org A
    Server->>Shopify: POST /admin/oauth/access_token (code, client_id, client_secret)
    Shopify-->>Server: Return Access Token (shpat_xxx)
    Server->>Shopify: Query shop { id, myshopifyDomain }
    Shopify-->>Server: Return Canonical Shop ID (gid://shopify/Shop/123)
    Server->>Server: Encrypt Access Token (AES-256-GCM)
    Server->>DB: INSERT / UPDATE shopify_installations (org_id: A, store_id, ACTIVE)
    Server->>DB: INSERT / UPDATE shopify_credentials (encrypted_token, iv, tag)
    Server->>Server: Dispatch Initial Sync Job to Worker Queue
    Server-->>UI: 302 Redirect to /dashboard/integrations?connected=true
    UI-->>Merchant: Display "Store Connected Successfully"
```

---

## 15. Phased Implementation Roadmap

```text
Phase 1: Multi-Tenant Data Layer & RLS Migration
  - Deploy organizations, organization_members, shopify_stores, shopify_installations, and shopify_credentials.
  - Apply RLS policies enforcing tenant isolation.

Phase 2: AES-256-GCM Credential Vault Engine
  - Implement zero-dependency crypto module for token encryption, decryption, and key versioning.

Phase 3: Hardened OAuth 2.0 State Machine
  - Implement signed state cookies, domain sanitization, HMAC validation, and canonical store resolution.

Phase 4: Store Context Enforcer & GraphQL Client
  - Build ShopifyContextEnforcer.forInstallation(id, orgId).
  - Implement Admin GraphQL API client targeting 2025-01 API.

Phase 5: Webhook Receiver & Idempotency Engine
  - Deploy `/api/webhooks/shopify` route handler.
  - Implement HMAC verification, event ledger, and app/uninstalled handlers.

Phase 6: Multi-Store Switcher UI & Dashboard Hub
  - Build `/dashboard/integrations` hub supporting multi-store selection and real-time status telemetry.
```

---

## 16. Manual Setup Checklist for You (Shopify Dev Dashboard)

### Things You Can Do Yourself Right Now:
- [ ] In Shopify Dev Dashboard, create your app `NexoraPad` under your organization.
- [ ] Select **Public Distribution** (Keep as Unlisted during development).
- [ ] Set **App URL**: `https://nexorapad.vercel.app` (or your local ngrok/tunnel URL).
- [ ] Set **Allowed Redirection URL(s)**:
  - `https://nexorapad.vercel.app/api/auth/shopify/callback`
  - `http://localhost:3000/api/auth/shopify/callback`
- [ ] Configure **Access Scopes**: Select only the MVP scopes: `read_products`, `read_orders`, `read_inventory`, `read_customers`, `read_analytics`.
- [ ] Configure **Webhook Subscriptions**: Subscribe to `app/uninstalled` and `app/scopes_update`.
- [ ] Copy **Client ID** and **Client Secret** into your NexoraPad `.env.local` / Vercel Environment Variables.
- [ ] Release an active app version in Dev Dashboard.

### Things That Require Shopify Review / Approval:
- [ ] **Protected Customer Data (PCD) Approval:** Required before accessing customer names, addresses, and emails on production live stores.
- [ ] **Public App Store Listing (Optional):** Only required if you want your app to be publicly searchable in the Shopify App Store. Not required for private merchant direct linking.

---

## 17. Questions to Ask Shopify Developer Support

If you need edge-case clarity from Shopify, submit these exact questions to Shopify Partner Support:

1. **Regarding Expiring Offline Access Tokens:**
   > *"Is the new expiring access token specification with refresh token rotation currently mandatory for newly created Public apps in the 2025-01 API release, or are standard permanent offline access tokens still issued when access_mode is not explicitly passed in the authorization code grant?"*

2. **Regarding Protected Customer Data for B2B Direct Installs:**
   > *"If our app is distributed via Unlisted Public Distribution for direct B2B CRM clients, what is the review SLA for Level 2 Protected Customer Data approval, and can beta testing on production merchant stores proceed under developer preview mode before final PCD sign-off?"*

---

## 18. Final Architectural Recommendation

| Architecture Dimension | Final Recommendation | Rationale |
| :--- | :--- | :--- |
| **App Model** | **One Single Central Shopify App (Public / Unlisted)** | Standard SaaS model. Centralizes maintenance, versions, and webhooks while keeping tenant boundaries strictly in your backend. |
| **Frontend Framework** | **Next.js 15 (App Router, Server Components)** | Zero credential exposure to client; high-speed SSR data rendering. |
| **Database & Security** | **Supabase PostgreSQL 17.6 + RLS** | Defense-in-depth: Even if backend code has a query bug, PostgreSQL RLS physically blocks cross-tenant leakage. |
| **Token Model** | **AES-256-GCM Encrypted Offline Tokens** | Permanent background CRM processing without merchant session dependency. |
| **API Client** | **Shopify Admin GraphQL API (2025-01)** | Modern, granular query cost monitoring, and avoids deprecated REST endpoints. |
| **Integration Boundary** | **Explicit `ShopifyContextEnforcer` Factory** | Forces every API call to prove tenant ownership before loading credentials into memory. |
