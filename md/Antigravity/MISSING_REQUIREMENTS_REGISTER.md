# NexoraPad — Central Data-Availability & Missing Requirements Register

**Document ID:** `REQ-REG-001`  
**Version:** 1.0.0  
**Last Updated:** October 11, 2026  
**Authoritative Location:** `docs/requirements/MISSING_REQUIREMENTS_REGISTER.md`  
**Mirrored Governance Copy:** `md/Antigravity/MISSING_REQUIREMENTS_REGISTER.md`  

---

## 1. Executive Overview

This document is the **central, non-fabricated source of truth** for module capabilities, data availability, required third-party credentials, schemas, and outstanding operational requirements across the **NexoraPad / LaunchpadOS** enterprise commerce intelligence platform.

In strict compliance with NexoraPad's engineering constitution:
* **No Fabricated KPIs:** When external data is not yet connected or API credentials have not been provided by the merchant or platform administrator, the application explicitly identifies the limitation instead of inventing mock figures.
* **Standardized Status Tiers:** Modules are classified into deterministic states (`AVAILABLE`, `PARTIALLY_AVAILABLE`, `MISSING_CONFIGURATION`, `MISSING_DATA_SOURCE`, `AWAITING_INITIAL_IMPORT`).
* **Clear Resolution Playbooks:** Every pending requirement specifies the exact missing information, why it matters, where to obtain it, how to resolve it, and what the system checks to verify completion.

---

## 2. Module Inventory & Status Matrix

| Module ID | Module Name | Section | Status | Authoritative Data Source | Primary Blocker / Missing Requirement |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `dashboard` | Executive Dashboard | OPERATIONS | **AVAILABLE** | Shopify Orders + Supabase DB | None (Active & Reconciled) |
| `orders` | Customer Orders | OPERATIONS | **AVAILABLE** | Shopify Webhooks + Manual Orders | None (Active & Reconciled) |
| `fulfillment` | Logistics & Fulfillment | OPERATIONS | **PARTIALLY_AVAILABLE** | Internal Shipments Ledger | Carrier Tracking APIs (Shiprocket / Delhivery) |
| `ops-autopilot` | Operations Autopilot | OPERATIONS | **AVAILABLE** | Internal Rules Engine | Automated SMS/WhatsApp trigger API |
| `ops-insights` | Operations Insights | OPERATIONS | **AVAILABLE** | Shipments + Orders Database | None (Active & Reconciled) |
| `returns-qc` | Returns & Quality Control | OPERATIONS | **AVAILABLE** | Shipments Ledger + RTO Engine | Courier reverse logistics webhook |
| `communications`| Customer Communications | OPERATIONS | **MISSING_CONFIGURATION** | WhatsApp Business Cloud API | Meta WABA ID & Permanent Access Token |
| `crm` | CRM & Customers | OPERATIONS | **AVAILABLE** | Orders Database + RFM Scoring | None (Active & Reconciled) |
| `products` | Products & Catalogue | CATALOGUE | **AVAILABLE** | Shopify Admin API + Supabase DB | None (17 Synced SKUs) |
| `inventory` | Inventory & Warehouses | CATALOGUE | **AVAILABLE** | Products + Inventory Logs DB | None (Active & Reconciled) |
| `warehouses` | Warehouses & Locations | CATALOGUE | **PARTIALLY_AVAILABLE** | Internal Origin Registry | Multi-location Shopify permissions |
| `retail-stores` | Retail Stores & POS | CATALOGUE | **MISSING_CONFIGURATION** | Shopify POS / Offline POS API | POS Channel credentials |
| `assets` | Asset Repository | CATALOGUE | **AVAILABLE** | Supabase Storage + Shopify CDN | None (Active & Reconciled) |
| `purchase-orders`| Purchase Orders & Suppliers| CATALOGUE | **AVAILABLE** | Internal PO Ledger | None (Active & Reconciled) |
| `pricing-calculator`| Pricing & Economics | CATALOGUE | **AVAILABLE** | Mathematical Formula Engine | None (Active & Reconciled) |
| `finance` | Finance & Cash Flow | FINANCE | **AVAILABLE** | Orders + 2% Gateway Model | Live Bank Settlement Webhook |
| `subscriptions` | Subscriptions & Billing | FINANCE | **AVAILABLE** | Supabase User Profiles DB | None (3-Tier Engine Active) |
| `marketing` | Marketing & Ad Spend | GROWTH | **AVAILABLE** | Marketing Spends DB | Live Meta Graph API OAuth app review |
| `influencer-collab`| Influencer Collaborations | GROWTH | **AVAILABLE** | Internal Creator Ledger | None (Active & Reconciled) |
| `referrals` | Customer Referrals | GROWTH | **AVAILABLE** | Referral Engine + Orders DB | None (Active & Reconciled) |
| `market-intelligence`| Market Intelligence | GROWTH | **MISSING_DATA_SOURCE** | External Market Scraper Feed | Third-Party E-Commerce Market Index API |
| `brand-health` | Brand Health & Sentiment | GROWTH | **AVAILABLE** | Customer Reviews & Orders DB | None (Active & Reconciled) |
| `product-intelligence`| Product Intelligence Matrix| GROWTH | **AVAILABLE** | Orders + Order Items Pareto DB | None (Active & Reconciled) |
| `what-if-simulator`| What-If Growth Simulator | GROWTH | **AVAILABLE** | Commerce Mathematical Engine | None (Active & Reconciled) |
| `analytics` | Analytics & Reports | GROWTH | **AVAILABLE** | Supabase Aggregations + Plotly | None (Active & Reconciled) |
| `business-reports`| Business Reports & P&L | GROWTH | **AVAILABLE** | P&L & GST Reconciled Engine | None (Active & Reconciled) |
| `ai-cofounder` | AI Co-Founder Advisor | GROWTH | **AVAILABLE** | Heuristic Rules & Intelligence | None (Active & Reconciled) |
| `etl` | ETL & Data Studio | DATA & ETL | **AVAILABLE** | CSV / Excel (.xlsx) Parser Engine| None (Active & Reconciled) |
| `data-import-export`| Data Import & Export | DATA & ETL | **AVAILABLE** | ETL History & CSV Generator | None (Active & Reconciled) |
| `integrations` | Platform Integrations | CHANNELS & TOOLS| **AVAILABLE** | Shopify OAuth / Store Integrations| None (Active & Reconciled) |
| `api-webhooks` | API & Webhooks Telemetry | CHANNELS & TOOLS| **AVAILABLE** | Webhook Engine & HMAC SHA-256 | None (Active & Reconciled) |
| `rule-engine` | Automation Rule Engine | CHANNELS & TOOLS| **AVAILABLE** | Visual Trigger-Action Engine | None (Active & Reconciled) |
| `activity-log` | Activity Log & Audit Trail| WORKSPACE | **AVAILABLE** | Immutable Inventory Logs DB | None (Active & Reconciled) |
| `credentials` | Credentials & API Keys | WORKSPACE | **AVAILABLE** | Encrypted Integrations DB | None (Active & Reconciled) |
| `event-stream` | Event Stream & Telemetry | WORKSPACE | **AVAILABLE** | Live Telemetry Stream | None (Active & Reconciled) |
| `users` | Users & Access Control | WORKSPACE | **AVAILABLE** | Organization Members & Invites | None (Active & Reconciled) |
| `feature-requests`| Feature Requests | WORKSPACE | **AVAILABLE** | Upvoting Roadmap DB | None (Active & Reconciled) |
| `support` | Support & Knowledge Base | WORKSPACE | **AVAILABLE** | Ticket Submission & Docs Search | None (Active & Reconciled) |

---

## 3. Detailed Audit of Outstanding Dependencies

### REQ-001: Carrier Tracking APIs (Shiprocket / Delhivery)
* **Affected Module:** `fulfillment` (Logistics & Fulfillment)
* **Status:** `PARTIALLY_AVAILABLE`
* **Exact Missing Information:** Third-Party Courier API User email and password token for Shiprocket, or API Authorization Key for Delhivery.
* **Why It Matters:** The internal logistics system tracks shipments, tracking AWBs, freight charges, and status transitions created inside NexoraPad. However, automated real-time status updates (e.g. `IN_TRANSIT`, `OUT_FOR_DELIVERY`, `NDR_FLAGGED`) cannot stream automatically from carrier trucks without webhook/API authentication.
* **Where To Obtain:**
  * Shiprocket: *Dashboard -> Settings -> API -> Configure API Users*.
  * Delhivery: *Client Portal -> Settings -> API Keys*.
* **How To Resolve:** Navigate to `Channels & Tools -> Integrations`, click Logistics Connector, and enter carrier API credentials.
* **Verification Method:** Application runs an authenticated handshake against `https://apiv2.shiprocket.in/v1/external/auth/login` to confirm token validity.

---

### REQ-002: WhatsApp Business Cloud API Credentials
* **Affected Module:** `communications` (Customer Communications)
* **Status:** `MISSING_CONFIGURATION`
* **Exact Missing Information:** Meta WhatsApp Business Account ID (WABA ID), Phone Number ID, and Permanent System User Access Token.
* **Why It Matters:** Customer WhatsApp notifications (order dispatch updates, OTP COD confirmations, NDR address re-attempt requests) cannot be transmitted to buyer phones without Meta WABA credentials.
* **Where To Obtain:** Meta for Developers Portal -> WhatsApp -> API Setup, or authorized BSP portal (Interakt, Gupshup, Aisensy).
* **How To Resolve:** Configure WhatsApp credentials in `Workspace -> Credentials -> WhatsApp API Key`.
* **Verification Method:** Send a verified test ping to `https://graph.facebook.com/v21.0/{phone_number_id}`.

---

### REQ-003: Multi-Location Warehouse Inventory Scope
* **Affected Module:** `warehouses` (Warehouses & Locations)
* **Status:** `PARTIALLY_AVAILABLE`
* **Exact Missing Information:** Shopify App scope `read_locations` and `read_inventory` approval or 3PL WMS (Unicommerce / Vinculum) API endpoint.
* **Why It Matters:** Current inventory tracks total stock per SKU across the store. Partitioning stock into discrete physical warehouse bins requires location identifiers.
* **Where To Obtain:** Shopify Partner Dashboard -> App setup -> API access scopes -> grant `read_locations`.
* **How To Resolve:** Re-authenticate store with updated scope set via `Channels & Tools -> Integrations -> Shopify`.
* **Verification Method:** GraphQL query `query { locations(first: 5) { id name isActive } }` returns valid location nodes.

---

### REQ-004: Offline Retail POS Terminal Connection
* **Affected Module:** `retail-stores` (Retail Stores & POS)
* **Status:** `MISSING_CONFIGURATION`
* **Exact Missing Information:** Shopify POS integration channel permission or Pine Labs / Ezetap payment terminal webhook.
* **Why It Matters:** Offline in-store walk-in sales cannot be ingested into the central order stream until POS terminals are authenticated.
* **Where To Obtain:** Shopify Admin -> Sales Channels -> Point of Sale -> Manage Apps.
* **How To Resolve:** Link retail location POS device in `Channels & Tools -> Integrations`.
* **Verification Method:** Incoming mock POS transaction verification.

---

### REQ-005: Commercial E-Commerce Market Intelligence Feed
* **Affected Module:** `market-intelligence` (Market Intelligence & Benchmarks)
* **Status:** `MISSING_DATA_SOURCE`
* **Exact Missing Information:** Third-party market data API subscription (e.g., CommerceIQ, Brand24, or SimilarWeb API key).
* **Why It Matters:** Real-time competitor pricing changes, industry-wide category average ROAS, and regional courier RTO benchmarks cannot be obtained without an aggregated market data feed.
* **Where To Obtain:** Commercial D2C intelligence provider subscription.
* **How To Resolve:** Provide market intelligence API key in `Workspace -> Credentials`.
* **Verification Method:** Verify HTTP 200 ping with sample category benchmark payload.

---

## 4. Architectural Guarantee

NexoraPad guarantees that no module displays simulated or fabricated data. Whenever a user accesses a module with pending dependencies, the system presents the authoritative **Missing-Requirements Interface** directly referencing this register, providing full transparency, operational credibility, and clear actionable steps.
