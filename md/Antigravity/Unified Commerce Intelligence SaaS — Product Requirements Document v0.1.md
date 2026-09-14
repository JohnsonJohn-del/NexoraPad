# Unified Commerce Intelligence SaaS
## Product Requirements Document — v0.1

**Status:** Draft for architecture and product planning  
**Version:** 0.1  
**Date:** September 2026  
**Product Type:** Multi-tenant Web SaaS  
**Initial Integration:** Shopify  
**Future Integrations:** Amazon, Flipkart, Meta Ads, Razorpay, Stripe, logistics/fulfillment platforms and other commerce applications

---

# 1. Product Vision

Create one centralized SaaS platform that gives an e-commerce business a unified view of its entire operation.

Today, a business may need to open:

- Shopify for orders, products and inventory
- Meta Ads for advertising performance
- Razorpay/Stripe for payments
- Logistics platforms for shipments and delivery
- Other marketplaces for marketplace sales
- Multiple systems for returns, cancellations and operational issues

The proposed SaaS connects these systems through their APIs and presents the relevant information in one place.

The platform should answer questions such as:

> "How is my business performing today?"

> "Which products are selling the most?"

> "Which products are generating the most profit?"

> "Which products are being sold through advertising?"

> "Where am I losing money?"

> "Which products are running out of stock?"

> "Are payment failures increasing?"

> "How many orders were cancelled or returned?"

> "Which marketing channel is actually producing profitable sales?"

---

# 2. Core Problem

E-commerce data is fragmented across multiple applications.

A business owner currently has to manually compare:

**Marketing → Store → Payments → Logistics → Inventory**

This creates several problems:

1. Data is distributed across different dashboards.
2. Each platform uses different terminology and data structures.
3. Important operational problems can be missed.
4. Marketing performance cannot easily be compared against actual revenue.
5. Product performance is difficult to evaluate across systems.
6. Inventory and sales information are disconnected.
7. Payment failures and cancellations may not be visible alongside sales.
8. Returns and logistics costs can distort apparent revenue.
9. Manual reporting consumes time.
10. There is no single operational view of the business.

---

# 3. Product Solution

Build a centralized data and intelligence layer.

Conceptually:

```text
                   ┌─────────────────┐
                   │    Shopify      │
                   └────────┬────────┘
                            │
                   ┌────────▼────────┐
                   │    Meta Ads     │
                   └────────┬────────┘
                            │
                   ┌────────▼────────┐
                   │ Razorpay/Stripe │
                   └────────┬────────┘
                            │
                   ┌────────▼────────┐
                   │    Logistics    │
                   └────────┬────────┘
                            │
                   ┌────────▼────────┐
                   │ Future Channels │
                   │ Amazon/Flipkart │
                   └────────┬────────┘
                            │
                            ▼
                ┌─────────────────────────┐
                │ Integration/API Layer   │
                └────────────┬────────────┘
                             │
                             ▼
                ┌─────────────────────────┐
                │ Data Normalization / ETL │
                └────────────┬────────────┘
                             │
                             ▼
                ┌─────────────────────────┐
                │ Unified Data Model      │
                └────────────┬────────────┘
                             │
                 ┌───────────┴───────────┐
                 ▼                       ▼
        ┌─────────────────┐    ┌─────────────────┐
        │ Analytics Engine│    │ AI Intelligence │
        └────────┬────────┘    └────────┬────────┘
                 │                      │
                 └──────────┬───────────┘
                            ▼
                ┌─────────────────────────┐
                │ Unified SaaS Dashboard  │
                └─────────────────────────┘
```

---

# 4. Product Principles

The platform should follow these principles:

### 4.1 One source of truth

The application should normalize data from multiple platforms into a consistent internal representation.

### 4.2 Source-agnostic dashboard

Dashboard components should not care whether data originated from Shopify, Amazon, Razorpay or another provider.

### 4.3 Raw data should be preserved

Never rely exclusively on transformed data.

Keep:

- Raw API response
- Normalized representation
- Calculated metrics
- AI-generated classifications/insights

This makes debugging and future transformations possible.

### 4.4 Automation + manual control

The system should automatically synchronize data while also allowing users to manually request synchronization.

### 4.5 Failure must be visible

If an integration fails:

1. Retry.
2. If retry fails, record the failure.
3. Surface the problem to the user.
4. Do not silently display misleading stale information.

---

# 5. Target Users

## Primary User

E-commerce business owner/operator.

They need to understand:

- Sales
- Products
- Inventory
- Marketing
- Payments
- Returns
- Cancellations
- Logistics
- Profitability

## Future Users

Potential future roles:

- Business owner
- CEO/founder
- Marketing manager
- Operations manager
- Inventory manager
- Finance team
- Customer support
- Analyst

Role-based dashboards and permissions should therefore be considered in the architecture even if they are not part of MVP.

---

# 6. MVP Scope

The first version should NOT attempt to integrate every platform.

### Phase 1

Primary integration:

**Shopify**

Initial capabilities:

- Connect Shopify store
- Import products
- Import SKUs
- Import inventory
- Import orders
- Import order items
- Import sales
- Import prices
- Import product/category information where available
- Import refunds/returns where available
- Display unified commerce dashboard
- Product-level analytics
- Category-level analytics
- Date-range filtering
- Daily reporting
- Weekly reporting
- Quarterly/custom reporting
- Manual synchronization
- Automated synchronization
- Sync status
- Error handling
- Low-stock alerts

### Phase 1.5

Payment integration:

- Razorpay
- Stripe

### Phase 2

Marketing:

- Meta Ads

### Phase 3

Logistics:

- Shipment information
- Delivery status
- Failed delivery
- Returns-to-origin
- Shipping cost
- Fulfillment information

### Phase 4

Marketplace integrations:

- Amazon
- Flipkart
- Other high-usage e-commerce platforms

---

# 7. Integration Architecture

Each external platform will have its own API.

For example:

```text
Shopify API
      ↓
Shopify Connector

Razorpay API
      ↓
Razorpay Connector

Stripe API
      ↓
Stripe Connector

Meta API
      ↓
Meta Connector
```

Each connector converts provider-specific data into the application's standardized internal model.

Example:

```text
Shopify:
product_title
variant_sku
inventory_quantity

        ↓

Unified Product Model:

product.name
product.sku
product.inventory_quantity
```

The dashboard should consume the unified model rather than directly consuming Shopify/Stripe/etc. responses.

---

# 8. Integration Connector Requirements

Every integration should have:

### Authentication

Support the authentication mechanism required by the provider.

Credentials/tokens must be encrypted and never exposed to frontend clients.

### Initial Sync

When a user connects an application:

1. Authenticate.
2. Validate permissions.
3. Retrieve available data.
4. Import historical data according to the selected/default period.
5. Normalize data.
6. Store data.
7. Calculate metrics.
8. Mark integration as synchronized.

### Incremental Sync

After initial synchronization, retrieve only new/changed information where the provider supports it.

This reduces:

- API usage
- processing
- latency
- infrastructure cost

### Manual Sync

User can trigger:

**Sync Now**

The system should show:

- Sync started
- Records processed
- Sync completed
- Last successful sync
- Errors, if any

### Automatic Sync

Initial proposed frequency:

**Hourly**

This should eventually become configurable depending on provider limits and subscription plan.

---

# 9. API Failure Handling

For every external API request:

```text
Request
   ↓
Success?
 ├── YES → Process
 │
 └── NO
      ↓
   Retry once
      ↓
   Success?
    ├── YES → Process
    │
    └── NO → Log failure
              ↓
           Mark integration/data stale
              ↓
           Alert user
```

The system should record:

- Provider
- Endpoint
- Timestamp
- Error type
- HTTP status
- Retry count
- Failure reason
- Last successful synchronization

The dashboard should never pretend that stale data is current.

---

# 10. Data Model

The system should be designed around a unified commerce data model.

Core entities:

```text
Organization
User
Integration
Product
ProductVariant
Category
Inventory
Order
OrderItem
Customer
Payment
Refund
Return
Shipment
MarketingCampaign
Ad
AdSpend
Attribution
Alert
Report
SyncJob
AIClassification
```

---

# 11. Product Data

Minimum initial product fields:

- Product ID
- Product name
- SKU
- Variant
- Product description where available
- Category
- Price
- Cost, if available
- Inventory quantity
- Inventory status
- Product status
- Source platform
- Source product ID
- Created timestamp
- Updated timestamp

The system should preserve provider IDs so records can be traced back to their source.

---

# 12. AI Product Categorization

The user specifically wants the system to automatically categorize products.

Example:

```text
Product:
"Wireless Bluetooth Earbuds"

AI Category:
Electronics

Subcategory:
Audio

Product:
"Marvel Vinyl Sticker Pack"

AI Category:
Stationery / Accessories

Product:
"Atomic Habits"

AI Category:
Books
```

The AI classification layer should produce:

- Category
- Subcategory
- Confidence score
- Classification timestamp
- Model/version used

Important:

AI classification should NOT overwrite the original source category.

Instead:

```text
Original Category
AI Category
AI Subcategory
AI Confidence
```

This allows users to correct AI classifications later.

---

# 13. Product Views

Users should be able to switch between:

### Item View

Example:

| Product | Sales | Revenue | Inventory |
|---|---:|---:|---:|
| Product A | 523 | ₹X | 42 |
| Product B | 341 | ₹X | 8 |
| Product C | 92 | ₹X | 120 |

### Category View

Example:

| Category | Units Sold | Revenue | Products |
|---|---:|---:|---:|
| Electronics | X | ₹X | 42 |
| Books | X | ₹X | 17 |
| Accessories | X | ₹X | 31 |

Users should be able to filter between the two.

---

# 14. Unified Dashboard

The dashboard is the primary product experience.

## Overview

The Overview should answer:

**"What is happening with my business?"**

Potential KPI cards:

- Revenue
- Orders
- Units sold
- Average order value
- Refunds
- Returns
- Cancellations
- Payment failures
- Inventory alerts
- Ad spend
- ROAS
- ROI
- Estimated profit

Not all metrics need to be in MVP.

---

# 15. Dashboard Sections

Recommended information architecture:

```text
Dashboard
│
├── Overview
│
├── Sales
│
├── Products
│
├── Inventory
│
├── Marketing
│
├── Payments
│
├── Logistics
│
├── Returns
│
├── Reports
│
├── Alerts
│
└── Integrations
```

---

# 16. Sales Dashboard

Should show:

- Total sales
- Number of orders
- Units sold
- Average order value
- Sales over time
- Orders over time
- Best-selling products
- Worst-performing products
- Sales by category
- Sales by channel
- Refunds
- Cancellations

Date filters:

- Today
- Yesterday
- Last 7 days
- Last 30 days
- This week
- This month
- This quarter
- Custom range

---

# 17. Product Analytics

For every product:

- Units sold
- Revenue
- Average selling price
- Inventory
- Return rate
- Cancellation rate
- Refund amount
- Sales trend
- Category
- Sales channel
- Marketing attribution where available

Possible rankings:

- Best sellers
- Highest revenue
- Highest growth
- Highest return rate
- Highest cancellation rate
- Low stock
- Dead stock
- Highest profitability

---

# 18. Inventory Dashboard

Should provide:

- Current stock
- Low-stock products
- Out-of-stock products
- Inventory by category
- Inventory value
- Inventory movement
- Fast-moving products
- Slow-moving products
- Stock trends

### Low Stock Alert

Example:

```text
⚠ Low Stock

Wireless Earbuds
Current stock: 7
Threshold: 10

Action:
Review inventory
```

The threshold should eventually be configurable per product/category.

---

# 19. Payments Dashboard

For payment integrations:

- Successful payments
- Failed payments
- Pending payments
- Refunded payments
- Payment amount
- Payment method
- Failure reason
- Refund amount
- Refund rate

Potential alert:

```text
Payment Failure Rate increased by 18%
compared with previous period.
```

---

# 20. Marketing Dashboard

After Meta Ads integration:

- Ad spend
- Impressions
- Clicks
- CTR
- CPC
- Conversions
- Conversion value
- ROAS
- CAC
- Revenue attributed to ads

The critical requirement is connecting:

```text
Ad
 ↓
Customer/Order
 ↓
Product
 ↓
Revenue
```

This allows the platform to determine which products are actually being sold through advertising.

---

# 21. Attribution

The system should eventually answer:

> "Which products were purchased because of advertising?"

Potential attribution levels:

```text
Marketing Channel
      ↓
Campaign
      ↓
Ad Set
      ↓
Ad
      ↓
Customer
      ↓
Order
      ↓
Product
```

This is an important future feature because simple Shopify revenue + Meta spend does not automatically provide reliable product-level attribution.

Attribution methodology must therefore be explicitly defined before implementing this feature.

---

# 22. Logistics Dashboard

Future logistics integrations should provide:

- Orders awaiting fulfillment
- Shipped orders
- In-transit orders
- Delivered orders
- Failed deliveries
- Returned shipments
- Return-to-origin
- Delivery time
- Shipping cost
- Logistics partner
- Geographic performance

The dashboard should identify operational problems.

Example:

```text
Delivery Problem

12% of orders in Region X
were returned to origin.

Primary reason:
Customer unavailable.
```

---

# 23. Alerts & Notifications

The system should have an alert engine.

Potential alerts:

### Inventory

- Low stock
- Out of stock
- Abnormally fast stock depletion

### Payments

- Payment failure spike
- Gateway unavailable
- Refund spike

### Sales

- Sales drop
- Sales spike
- Product performance change

### Marketing

- ROAS decline
- Ad spend increase
- Campaign performance decline

### Logistics

- Delivery delay
- Failed delivery spike
- Return-to-origin spike

### Integrations

- API failure
- Authentication failure
- Sync failure
- Stale data

---

# 24. Alert Architecture

```text
Incoming Data
     ↓
Metric Calculation
     ↓
Rule Engine
     ↓
Threshold / Anomaly Detection
     ↓
Alert
     ↓
Dashboard
     ↓
Future:
Email / WhatsApp / Push / Slack
```

MVP should prioritize dashboard alerts.

External notification channels can be added later.

---

# 25. Reporting

The user should be able to generate:

- Daily reports
- Weekly reports
- Monthly reports
- Quarterly reports
- Custom date-range reports

Reports should primarily be accessible through the dashboard.

Future capabilities:

- PDF
- CSV
- Excel
- Email delivery
- Scheduled reports

---

# 26. Data Freshness

Every dashboard should communicate data freshness.

Example:

```text
Last updated:
13 minutes ago

Shopify:
Synced 12 minutes ago

Payment:
Synced 14 minutes ago

Marketing:
Synced 48 minutes ago
```

Different integrations may have different synchronization times.

The system must not imply that the entire dashboard represents one exact point in time if sources were synchronized at different times.

---

# 27. User Experience

The dashboard should prioritize:

1. Business health
2. Problems requiring attention
3. Trends
4. Detailed analysis

Recommended structure:

```text
┌───────────────────────────────────────┐
│ Business Overview       Date Filter   │
├───────────────────────────────────────┤
│ Revenue │ Orders │ Profit │ ROAS      │
├───────────────────────────────────────┤
│ Sales Trend                           │
├────────────────────┬──────────────────┤
│ Top Products       │ Low Stock         │
├────────────────────┼──────────────────┤
│ Payment Problems   │ Returns           │
├────────────────────┴──────────────────┤
│ Recent Alerts                         │
└───────────────────────────────────────┘
```

The dashboard should be progressively expandable rather than attempting to show every metric simultaneously.

---

# 28. Integrations Page

Users should have a dedicated integration management page.

Example:

```text
Integrations

Shopify       Connected ✓
Meta Ads      Not connected
Razorpay      Connected ✓
Stripe        Not connected
Amazon        Coming soon
Flipkart      Coming soon
```

Each integration should show:

- Connection status
- Last sync
- Next sync
- Sync now
- Error status
- Permissions
- Disconnect

---

# 29. Multi-Tenant Architecture

The SaaS should be designed as multi-tenant from the beginning.

Conceptually:

```text
User
  ↓
Organization
  ↓
Integrations
  ↓
Data
  ↓
Dashboard
```

Data from one organization must never be accessible to another organization.

Tenant isolation should be enforced at the backend/database layer, not merely through frontend filtering.

---

# 30. Security Requirements

The system will handle commercially sensitive information.

Requirements:

- Encrypt credentials/tokens
- Never expose API secrets to frontend
- Secure authentication
- Secure session management
- Tenant-level data isolation
- Audit logging
- Principle of least privilege
- Secure API endpoints
- Rate-limit application APIs
- Validate webhook payloads
- Verify provider signatures where applicable
- Secure secret storage
- Controlled access to raw provider data

---

# 31. ETL / Data Pipeline

The data pipeline should conceptually be:

```text
EXTRACT
External APIs
     ↓
RAW
Store original provider data
     ↓
TRANSFORM
Normalize / clean / map
     ↓
UNIFIED MODEL
Products / Orders / Payments / etc.
     ↓
ANALYTICS
Calculate KPIs
     ↓
AI
Categorization / anomaly detection / insights
     ↓
SERVE
Dashboard / reports / alerts
```

This separation is important.

Do not mix API fetching, transformation, AI processing and dashboard presentation into one monolithic process.

---

# 32. Webhooks vs Polling

The system should support both approaches where providers allow them.

### Polling

Example:

```text
Every hour:
Fetch changed Shopify data
```

### Webhooks

Example:

```text
Shopify order created
        ↓
Webhook
        ↓
Our backend
        ↓
Process event
        ↓
Update database
```

Recommended architecture:

**Webhooks for event-driven updates + scheduled polling for reconciliation.**

This provides both freshness and reliability.

---

# 33. Data Reconciliation

A major requirement that should be included from the beginning:

The system must periodically reconcile its data against the source platform.

Example:

```text
Our database:
1,245 orders

Shopify:
1,247 orders

Difference:
2 orders
```

The system should identify and repair discrepancies.

This is critical because APIs, webhooks and network requests can fail.

---

# 34. AI Layer

AI should initially solve structured problems rather than simply adding a chatbot.

Initial AI capabilities:

### Product categorization

Automatically classify products.

### Anomaly detection

Identify unusual:

- Sales drops
- Sales spikes
- Return increases
- Payment failures
- Inventory depletion
- Marketing performance changes

### Business insights

Example:

> "Product A generated 32% of revenue this week, but inventory is expected to reach the low-stock threshold within approximately X days based on recent sales velocity."

### Future AI assistant

Eventually users could ask:

> "Why did revenue fall this week?"

> "Which products should I restock?"

> "Which products are wasting ad spend?"

> "What changed compared with last month?"

---

# 35. Important AI Principle

AI should not invent business metrics.

Every AI insight should be grounded in the platform's structured data.

Prefer:

```text
Database
   ↓
Calculated metrics
   ↓
AI interpretation
```

rather than:

```text
Raw data
   ↓
LLM guesses
```

The AI layer should be explainable and traceable.

---

# 36. MVP Dashboard KPIs

Recommended MVP:

### Sales

- Revenue
- Orders
- Units sold
- Average order value

### Products

- Best-selling products
- Revenue by product
- Units by product
- Product inventory

### Inventory

- Current stock
- Low stock
- Out of stock

### Operations

- Cancellations
- Refunds
- Returns

### System

- Integration status
- Last synchronization
- Sync errors

Marketing and payment KPIs can appear once those integrations are implemented.

---

# 37. Performance Requirements

The dashboard should not wait for every external API call to complete.

Instead:

```text
External APIs
      ↓
Background synchronization
      ↓
Database
      ↓
Fast dashboard queries
```

The dashboard should read from the application's database/cache, not repeatedly call Shopify, Stripe, etc. for every page load.

Manual "Sync Now" should trigger a background synchronization job rather than blocking the entire page.

---

# 38. Important Correction to the Earlier Concept

Earlier we discussed fetching APIs when the user opens the application and stopping when they log out.

This is possible, but **it should not be the primary architecture**.

Better:

```text
Background Sync
       +
Manual Sync
       +
Webhooks
       ↓
Internal Database
       ↓
Dashboard
```

Why?

If the dashboard directly depends on live API calls:

- Page loads become slower.
- Provider rate limits become a problem.
- APIs may temporarily fail.
- Multiple users can generate duplicate API calls.
- Historical analytics become harder.
- Data consistency becomes difficult.

The dashboard should primarily read from your own data layer.

---

# 39. Success Criteria for MVP

The MVP should allow a user to:

1. Create an account.
2. Create/connect their business.
3. Connect Shopify.
4. Authenticate successfully.
5. Import products.
6. Import inventory.
7. Import orders.
8. Calculate sales metrics.
9. View products.
10. View category-level information.
11. Receive low-stock alerts.
12. Manually synchronize.
13. Automatically synchronize.
14. View synchronization status.
15. View API errors.
16. Generate daily reports.
17. Select custom date ranges.

---

# 40. Non-Goals for MVP

Do not attempt to build everything initially.

Exclude from the first release:

- Every marketplace integration
- Advanced AI business agent
- Fully automated ad optimization
- Complex forecasting
- Automated purchasing
- Automated inventory ordering
- Full accounting replacement
- Full CRM replacement
- Complex logistics optimization
- Hundreds of integrations
- Advanced attribution models

These can become later roadmap items.

---

# 41. Proposed Development Phases

## Phase 0 — Foundation

- Product architecture
- Database schema
- Authentication
- Multi-tenancy
- Integration framework
- Design system
- API architecture

## Phase 1 — Shopify MVP

- Shopify authentication
- Product sync
- Inventory sync
- Order sync
- Refund/return sync where supported
- Data normalization
- Dashboard
- Product analytics
- Inventory alerts
- Reporting

## Phase 2 — Payments

- Razorpay
- Stripe
- Payment analytics
- Payment failure monitoring
- Refund analytics

## Phase 3 — Marketing

- Meta Ads
- Campaign data
- Ad spend
- Conversion data
- ROAS
- Attribution

## Phase 4 — Logistics

- Shipment status
- Delivery
- Failed delivery
- RTO
- Returns
- Shipping costs

## Phase 5 — Marketplaces

- Amazon
- Flipkart
- Additional marketplaces

## Phase 6 — Intelligence

- AI categorization
- Anomaly detection
- Business insights
- Natural-language analytics
- Forecasting

---

# 42. Critical Product Decisions Still Missing

These need to be answered before the PRD becomes **v1.0 / engineering-ready**.

## A. Target Market

Who exactly is the first customer?

- Small Shopify seller?
- D2C brand?
- Medium-sized e-commerce company?
- Agency managing multiple stores?
- Enterprise?

This affects architecture and pricing.

## B. Geography

Are you initially targeting:

- India?
- South Africa?
- Both?
- Global?

This affects currencies, taxes, payment providers, logistics and compliance.

## C. Profit Calculation

You mentioned ROI and fees.

We need to define:

**What exactly does "profit" mean?**

Possible formula:

```text
Revenue
- Product Cost
- Ad Spend
- Payment Gateway Fees
- Shipping Cost
- Returns Cost
- Taxes
- Discounts
= Net Profit
```

The required data sources depend heavily on this decision.

## D. Returns

What constitutes a return?

- Customer-initiated return?
- Refund?
- RTO?
- Cancelled order?

These must not be treated as the same event.

## E. Attribution

What attribution model will be used?

For example:

- Last click
- First click
- Data-driven
- Platform-reported attribution

This is particularly important when connecting Meta Ads to Shopify.

## F. AI

Should AI merely categorize and detect anomalies initially, or should it eventually make recommendations?

## G. Notifications

MVP:

**Dashboard only**

Later:

- Email
- WhatsApp
- Push
- Slack

## H. Historical Data

When Shopify is connected, should the application import:

- Last 30 days?
- 90 days?
- 1 year?
- Entire available history?

## I. User Roles

Will there be:

- Owner
- Admin
- Marketing
- Finance
- Operations
- Viewer?

## J. Pricing

We haven't defined:

- Free tier
- Number of integrations
- Data retention
- Number of stores
- AI usage
- Reports
- Users
- API sync frequency

---

# 43. Most Important Architectural Decision

The system should be built around an **integration abstraction layer**.

Do NOT build:

```text
Shopify → Dashboard
Razorpay → Dashboard
Stripe → Dashboard
Meta → Dashboard
Amazon → Dashboard
```

Build:

```text
Shopify ──────┐
Razorpay ─────┤
Stripe ───────┤
Meta ─────────┤
Amazon ───────┤
              ▼
       Integration Layer
              ▼
       Unified Data Model
              ▼
      Analytics / AI Layer
              ▼
          Dashboard
```

That decision will make adding Amazon, Flipkart, new payment gateways and logistics providers substantially easier.

---

# 44. Definition of Done — MVP

The MVP is considered ready when:

- Shopify can be connected securely.
- Initial synchronization works.
- Incremental synchronization works.
- Manual synchronization works.
- Failed synchronization retries once.
- Failed retries are logged and surfaced.
- Products are normalized.
- Orders are normalized.
- Inventory is normalized.
- Sales metrics are calculated correctly.
- Product-level reporting works.
- Category-level reporting works.
- Date filters work.
- Low-stock alerts work.
- Dashboard loads from internal data.
- Data freshness is visible.
- Tenant isolation is verified.
- API credentials are securely stored.
- Basic audit/error logging exists.
- Test data and reconciliation checks pass.

---

# 45. Recommended MVP Architecture

At a high level:

```text
                    FRONTEND
                       │
                       ▼
                 API / BFF Layer
                       │
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
   Dashboard       Reports         Alerts
        │
        ▼
   Analytics Layer
        │
        ▼
 Unified Data Model
        │
        ▼
   Data Processing
        │
        ▼
 Integration Service
   │       │       │
   ▼       ▼       ▼
Shopify  Payment  Marketing
           APIs      APIs
        │
        ▼
     Raw Data
        │
        ▼
    Database / Storage
```

Implementation technology is intentionally not locked in this PRD yet. The technology choices should be made after defining expected scale, developer capabilities, hosting requirements and budget.

---

# 46. Product North Star

The long-term product should evolve from:

**"A unified dashboard"**

into:

**"An intelligent operating system for e-commerce businesses."**

The progression is:

```text
CONNECT
↓
COLLECT
↓
NORMALIZE
↓
ANALYZE
↓
ALERT
↓
EXPLAIN
↓
RECOMMEND
↓
AUTOMATE
```

The first version primarily focuses on:

**CONNECT → COLLECT → NORMALIZE → ANALYZE → ALERT**

Later versions move toward:

**EXPLAIN → RECOMMEND → AUTOMATE**

---

# 47. Current Product Definition

In one sentence:

> A multi-tenant SaaS platform that connects an e-commerce business's fragmented sales, inventory, marketing, payment and logistics platforms, normalizes their data into a unified commerce model, and provides centralized analytics, reporting, alerts and AI-powered business intelligence.

---

# 48. PRD Status

**Current version: v0.1 — Concept + MVP Definition**

This document is sufficient to begin:

- Product architecture discussions
- UX information architecture
- Database modeling
- Integration architecture
- Shopify API investigation
- MVP estimation

It is **not yet sufficient for final engineering implementation**, because the business rules around profitability, attribution, returns, target customer, geography, permissions and pricing are still undefined.

The next revision should be **PRD v0.2**, focused specifically on resolving those decisions before development begins.