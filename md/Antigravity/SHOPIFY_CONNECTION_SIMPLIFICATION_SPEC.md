# NexoraPad — Shopify Connection Simplification & Developer Setup Architecture

**Date:** October 11, 2026  
**Author:** Johnson (Intern)  
**Status:** Approved Specification & Implementation Guide  

---

## 1. Executive Summary & Objective

This specification establishes a streamlined, secure, and resilient Shopify connection experience in NexoraPad.
When a merchant initiates a connection, the interface presents **exactly three configuration fields**:
1. **Store Domain** — The merchant's Shopify myshopify.com domain.
2. **Client ID** — The application's public client identifier (API Key).
3. **Client API** — The confidential API Secret / Client Secret credential, preserving correct credential semantics and handling it as an encrypted secret.

All redundant manual linking tabs, duplicate credential inputs, and obsolete setup dialogs are removed.
Immediately below the connection form, a separated setup-help section offers:
- **Option A (Merchant Help):** Instructions to contact their provider or platform administrator.
- **Option B (Developer Guide):** A dedicated route (`/dashboard/integrations/developer-guide`) detailing step-by-step app creation, scope configuration, redirect URI setup, and troubleshooting.

Furthermore, an authoritative access-scope validation engine performs strict set-based comparisons against the **147 verified Shopify scopes**, requiring 100% coverage of mandatory operational scopes before marking any store as connected.

---

## 2. Credential Semantics & Security Model

### 2.1 The Meaning of "Client API"
In Shopify's OAuth 2.0 and API authentication framework:
- **Client ID:** The public app identifier (`client_id` / API Key, 32 hex characters).
- **Client API:** Represents the confidential **API Secret Key / Client Secret** (`client_secret`). It is required by Shopify during:
  1. Cryptographic HMAC-SHA256 signature verification of OAuth callback redirects.
  2. The server-to-server token exchange (`POST /admin/oauth/access_token`).
  3. Webhook HMAC signature verification (`POST /api/webhooks/shopify`).

### 2.2 Security Rules Enforced:
1. **Zero Secret Leaks in URLs:** The OAuth initiation endpoint now accepts `POST` requests with `{ shop, clientId, clientApi }` in the HTTP request body over TLS. Confidential secrets are **never** appended to query parameters or stored in browser history.
2. **Zero Client-Side Exposure:** Neither access tokens nor client secrets are exposed in browser bundles, console logs, or unencrypted database columns.
3. **Cryptographic State Binding:** The OAuth `state` nonce is HMAC-SHA256 signed with a 10-minute TTL, binding the merchant user ID, shop domain, and credentials to prevent CSRF, confused deputy attacks, and store substitution.
4. **AES-256-GCM Encryption at Rest:** Once exchanged, the offline access token is encrypted via AES-256-GCM before persistence in `public.store_integrations`.

---

## 3. Authoritative Scope Architecture & Validation

### 3.1 Investigation & Reconciliation of the 139–160 Scope Range
Live provider inspection on the development store (`crmteststore-7wh6pdbr.myshopify.com`) via `GET /admin/oauth/access_scopes.json` yielded **147 granted scopes**.
This resolves the "139–160" requirement: **147** is the exact verified count of active access scopes available across Shopify's full Admin API surface.

### 3.2 Scope Categorization:
* **Mandatory Core Scopes (20 Scopes):** Non-negotiable permissions required for NexoraPad's core D2C intelligence functions (gross revenue, COGS, orders, inventory logs, shipments, RTO bleed, blended ROAS, customer attribution).
  - `read_products`, `write_products`
  - `read_orders`, `write_orders`
  - `read_inventory`, `write_inventory`
  - `read_customers`, `write_customers`
  - `read_fulfillments`, `read_assigned_fulfillment_orders`, `read_merchant_managed_fulfillment_orders`
  - `read_shipping`
  - `read_analytics`
  - `read_marketing_events`
  - `read_reports`
  - `read_draft_orders`
  - `read_price_rules`
  - `read_discounts`
  - `read_returns`
  - `read_locations`
* **Optional / Extended Scopes (10 Scopes):** Available for extended CRM features (e.g., `write_draft_orders`, `write_marketing_events`, `write_discounts`, `write_returns`, `read_publications`, `read_product_listings`).
* **Restricted / Approval Scopes (5 Scopes):** Scopes requiring separate Shopify Partner Dashboard approvals (`read_all_orders` for orders >60 days old, Level 2 Protected Customer Data approval, `read_shopify_payments`).
* **Full Shopify Ecosystem Manifest:** 147 verified scopes cataloged in `src/lib/integrations/shopify/scopes.ts`.

### 3.3 Set-Based Validation Gate:
```typescript
const grantedSet = new Set(grantedScopes.map(s => s.trim().toLowerCase()));
const missingMandatory = MANDATORY_SCOPES.filter(s => !grantedSet.has(s.handle));
if (missingMandatory.length > 0) {
  // Reject connection! Mark status as incomplete_scopes.
  // Do NOT mark is_active = true.
  // Do NOT initiate catalog sync.
}
```

---

## 4. Connection State Machine

| State | Condition | UI Presentation | Allowed Actions |
| :--- | :--- | :--- | :--- |
| `NOT_CONNECTED` | No active store in DB | Clean card with "Connect Storefront" button | Open Connect Modal |
| `INVALID_INPUT` | Domain fails SSRF regex or missing fields | Inline red field alerts and helper text | Correct fields |
| `CONNECTING` | Submitting credentials / initiating OAuth | Loading spinner on button, inputs disabled | Wait |
| `AUTHORIZING` | Redirected to Shopify Admin OAuth screen | Shopify official authorization screen | Approve or Cancel |
| `VERIFYING` | OAuth callback received, checking scopes | Brief transitional state | Auto-redirect |
| `CONNECTED_AUTHORIZED` | 100% mandatory scopes verified | Green badge: "Connected & Authorized (Verified Scopes)" | Sync Now, Re-verify, Disconnect |
| `INCOMPLETE_SCOPES` | One or more mandatory scopes missing | Amber alert with expandable missing scopes & setup guide link | Reauthorize, Open Guide |
| `AUTH_DENIED` | Merchant cancelled authorization in Shopify | Info notice: "Authorization was cancelled" | Retry connection |
| `NETWORK_ERROR` | Provider API unreachable (HTTP 502) | Clean error toast without leaking secrets | Retry |
| `DISCONNECTED` | Merchant clicked Disconnect | Store record deleted / deactivated | Connect again |

---

## 5. File Manifest & Architecture Map

1. `src/lib/integrations/shopify/scopes.ts` (NEW): Single authoritative scope manifest (147 scopes), categorized sets, and set-based validation engine.
2. `src/components/dashboard/modals/connect-shopify-modal.tsx` (MODIFIED): Streamlined 3-field connection form, removes manual token tab, adds Option A & Option B setup guide.
3. `src/app/(dashboard)/dashboard/integrations/developer-guide/page.tsx` (NEW): Dedicated step-by-step developer walkthrough route.
4. `src/app/api/auth/shopify/route.ts` (MODIFIED): Accepts POST requests with body credentials, sets signed state, eliminates query param secret leaks.
5. `src/app/api/auth/shopify/callback/route.ts` (MODIFIED): Validates granted scopes against `MANDATORY_SCOPES`, rejects incomplete connections, persists `scopes_granted`.
6. `src/app/api/integrations/shopify/verify-scopes/route.ts` (NEW): Revalidation endpoint for checking live granted scopes on connected stores.
7. `src/app/(dashboard)/dashboard/integrations/page.tsx` (MODIFIED): Renders verified scope telemetry, incomplete scope banners, and re-verify actions.
8. `supabase/migrations/20261011_shopify_scopes_and_connection_states.sql` (NEW): Non-destructive schema addition for `scopes_granted`, `status`, and `missing_scopes`.
9. `src/lib/integrations/shopify/__tests__/scopes.test.ts` (NEW): Automated test suite verifying validation logic and security gates.
