# Multi-Tenant Shopify Integration & Security Hardening — Implementation Plan

> **For AI Agents:** Follow the phased execution roadmap below. Every task is non-destructive and backwards-compatible with existing tables.

**Goal:** Implement a hardened, multi-tenant Shopify integration engine for NexoraPad with AES-256-GCM token encryption, cryptographic OAuth state verification, store context enforcement, Admin GraphQL API client, multi-store support, and HMAC-verified webhook processing.

**Architecture:** Next.js 15 App Router + Supabase PostgreSQL (RLS) + Shopify Admin GraphQL API (2025-01).

**Tech Stack:** TypeScript (strict), Node.js `crypto` (AES-256-GCM, HMAC SHA-256), Supabase SSR, Tailwind CSS.

---

## Risk Assessment
* **Risk Classification:** 🟡 **MEDIUM RISK** (Non-destructive database schema extension, new integration utilities, route handlers, and UI enhancements).
* **Safe Path:** 
  1. No existing tables (`products`, `orders`, `profiles`) will be dropped or modified destructively.
  2. All new database columns or tables will be purely additive (`IF NOT EXISTS`, non-null defaults).
  3. Encryption will use standard Node.js built-in `crypto` (zero extra npm dependencies needed).

---

## Phased Execution Tasks

### Task 1: AES-256-GCM Encryption Vault Engine
* **Objective:** Secure access tokens at rest using authenticated symmetric encryption.
* **File to create:** `src/lib/security/encryption.ts`
* **Features:**
  - `encryptToken(plainTextToken: string): { cipherText: string; iv: string; authTag: string }`
  - `decryptToken(cipherText: string, iv: string, authTag: string): string`
  - Tamper detection via GCM authentication tag.
  - Zero plain token persistence.

### Task 2: Cryptographic OAuth State & Tamper-Proof Nonce Module
* **Objective:** Prevent OAuth CSRF, store substitution, and cross-tenant store claiming.
* **File to create:** `src/lib/security/oauth-state.ts`
* **Features:**
  - `createSignedOAuthState(userId: string, shopDomain: string): { stateToken: string, cookiePayload: string }`
  - `verifyOAuthState(stateToken: string, cookiePayload: string, shopDomain: string): { valid: boolean, userId?: string }`
  - 10-minute TTL expiry validation.

### Task 3: Shopify Context Enforcer & GraphQL Admin API Client
* **Objective:** Prevent developer error and enforce that every Shopify API call is securely locked to the authenticated tenant.
* **File to create:** `src/lib/integrations/shopify/graphql-client.ts`
* **File to create:** `src/lib/integrations/shopify/context.ts`
* **Features:**
  - `ShopifyContextEnforcer.forStore(userId: string, shopDomain: string)`
  - Query cost monitoring (`extensions.cost.throttleStatus`).
  - Automatic exponential backoff on HTTP 429.
  - Strict TypeScript types for GraphQL queries.

### Task 4: Hardened OAuth Handshake & Token Persistence Routes
* **Objective:** Implement the bulletproof OAuth flow in `/api/auth/shopify` and `/api/auth/shopify/callback`.
* **Files to modify:**
  - `src/app/api/auth/shopify/route.ts`: Use signed state, domain sanitization, whitelisted callbacks.
  - `src/app/api/auth/shopify/callback/route.ts`: Timing-safe HMAC check, code exchange, token encryption, and safe check-then-upsert into `store_integrations`.

### Task 5: Webhook Ingestion & Idempotency Pipeline
* **Objective:** Ingest Shopify lifecycle events (`app/uninstalled`, `app/scopes_update`, `orders/create`) with HMAC verification.
* **File to create:** `src/app/api/webhooks/shopify/route.ts`
* **Features:**
  - Raw body timing-safe HMAC validation with `SHOPIFY_API_SECRET`.
  - Automatic disconnect handling on `app/uninstalled`.
  - Idempotent processing.

### Task 6: Multi-Store Dashboard & Integrations Hub UI
* **Objective:** Allow merchants to view connected stores, see sync telemetry, connect additional stores, trigger syncs, and disconnect.
* **File to create:** `src/app/(dashboard)/dashboard/integrations/page.tsx`
* **File to modify:** `src/components/dashboard/dashboard-sidebar.tsx` (wire navigation)
* **File to modify:** `src/components/dashboard/modals/connect-shopify-modal.tsx` (OAuth + state flow)

### Task 7: Build Verification & Testing
* **Objective:** Run Next.js Turbopack production build (`npm run build`), ensure 0 TypeScript errors, verify RLS isolation, update governance logs, and push to main.
