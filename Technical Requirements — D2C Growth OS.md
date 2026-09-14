# Technical Requirements
## D2C Growth OS

**Document Type:** Technical Requirements Specification  
**Version:** 1.0  
**Status:** Initial Technical Baseline  
**Primary Application:** Customer-facing SaaS Web Application  
**Primary Stack:** React / Next.js / Supabase  
**Development Approach:** AI-assisted / Vibe Coding  
**Target Market:** Global  
**Primary Customer:** D2C brands

---

# 1. Product Definition

D2C Growth OS is a unified SaaS application that aggregates information from multiple business platforms and presents it through a single, coherent interface.

The product is **not intended to replace the connected platforms**.

External platforms remain the source of truth.

The Growth OS acts as:

```text
Multiple External Platforms
        ↓
     APIs / Webhooks
        ↓
   Data Ingestion Layer
        ↓
 Data Normalization Layer
        ↓
   Unified Data Model
        ↓
 Analytics / Visualization
        ↓
 Insights / Recommendations
        ↓
      User
```

The core value proposition is:

> Bring fragmented D2C business information into one place so the business owner/manager can understand performance, identify problems, and make better decisions.

---

# 2. Primary Use Case

A D2C business typically has information distributed across:

- E-commerce
- Advertising
- Marketing
- Payments
- Orders
- Inventory
- Products
- Customers
- Logistics
- Fulfillment
- Returns
- RTO
- Finance
- Analytics

The application consolidates these data sources into a single interface.

The user should be able to understand:

- What is happening?
- Why is it happening?
- Where is the business losing money?
- Which products are performing?
- Which products are underperforming?
- How are advertisements performing?
- How much is being spent?
- What is the actual revenue?
- What is the ROI?
- What is the RTO?
- What is the inventory position?
- Where are operational bottlenecks?
- What actions should be considered?

---

# 3. Customer Types

The system should ultimately support:

1. Individual D2C brands
2. Agencies
3. Enterprises

Priority:

```text
P0 — D2C brands
P1 — Agencies
P2 — Enterprises
```

The initial architecture should therefore support future expansion without unnecessarily implementing enterprise complexity in the MVP.

---

# 4. Brand / Account Model

A brand is identified using its GST registration context.

Initial business rule:

```text
1 GST Number
      ↓
1 Brand
      ↓
1 Customer Account
```

The initial product should not assume that a single customer account manages multiple independent brands.

However, the underlying architecture should avoid hard-coding assumptions that make future multi-brand support impossible.

---

# 5. User Model

The customer-facing application does not require a complex organizational role hierarchy.

The primary user is expected to be:

- D2C entrepreneur
- Brand owner
- Brand manager
- Person responsible for analyzing/managing the business

The application is primarily designed around a single primary user.

There is no requirement for:

- Department-level access
- Team hierarchy
- Complex RBAC
- Marketing-team permissions
- Finance-team permissions
- Operations-team permissions

Future role management may be introduced if the product evolves.

---

# 6. Application Boundaries

There are two conceptual applications:

```text
Customer Application
        +
Separate Admin Application
```

## 6.1 Customer Application

Current development priority.

Contains:

- Authentication
- Dashboard
- Integrations
- Analytics
- Data visualization
- Business insights
- Customer information
- Product information
- Inventory
- Orders
- Marketing
- Advertising
- Payments
- Logistics
- Returns/RTO
- Reporting

## 6.2 Admin Application

Separate application.

It is **out of scope for the current implementation**.

The architecture should nevertheless leave a clean boundary between:

```text
Customer Application
Admin Application
```

---

# 7. Authentication

The customer application must support:

### Credential Authentication

Users can authenticate using standard credentials.

### Google Authentication

Google OAuth must be supported.

Supabase Auth should be used as the primary authentication infrastructure unless a later architectural decision changes this.

Authentication architecture:

```text
Next.js
   ↓
Supabase Auth
   ├── Email/Credentials
   └── Google OAuth
```

Authentication must support:

- Secure sessions
- Session persistence
- Logout
- Password recovery
- Account verification where required
- OAuth callback handling
- Protected routes
- Unauthorized access handling

---

# 8. Authorization

The initial application has minimal authorization complexity.

The customer should only be able to access data belonging to their own account/brand.

The system must enforce tenant isolation at the database level.

Recommended model:

```text
Authenticated User
       ↓
Customer Account
       ↓
Brand
       ↓
Connected Data
```

A user must never be able to access another customer's:

- Orders
- Customers
- Products
- Inventory
- Advertising data
- Payment data
- Logistics data
- Analytics
- Integration credentials

Supabase Row Level Security must be used wherever applicable.

---

# 9. Technology Stack

## Frontend

Primary:

- React
- Next.js
- TypeScript

Recommended:

- Next.js App Router
- TypeScript strict mode
- Server Components where appropriate
- Client Components only when interactivity requires them

---

# 10. Backend

Supabase will provide the initial backend infrastructure.

Expected services:

- Supabase PostgreSQL
- Supabase Auth
- Supabase Row Level Security
- Supabase Storage where required
- Supabase server-side functionality / Edge Functions where appropriate

Next.js server-side functionality may be used for application-specific orchestration where appropriate.

---

# 11. Database

Primary database:

```text
PostgreSQL
```

via Supabase.

The database must be designed around normalized business entities rather than directly mirroring third-party APIs.

External API schemas must **not become the application's canonical data model**.

Example:

```text
Shopify Order
Amazon Order
Flipkart Order
       ↓
Normalization
       ↓
Canonical Order
```

This allows additional integrations to be added without redesigning the entire application.

---

# 12. External Platforms

## MVP

### Shopify

Shopify is the first required commerce integration.

The system should retrieve relevant:

- Stores
- Products
- Variants
- Orders
- Customers
- Inventory
- Transactions where available
- Fulfillment information
- Returns where available

Exact Shopify API coverage should be defined during implementation based on the current API capabilities.

---

# 13. Future Commerce Integrations

Planned:

- Amazon
- Flipkart

The integration layer must therefore be provider-agnostic.

Recommended abstraction:

```text
CommerceProvider
    ├── ShopifyProvider
    ├── AmazonProvider
    └── FlipkartProvider
```

The business logic should operate on normalized internal models rather than directly against provider-specific objects.

---

# 14. Advertising Integrations

Required from launch:

- Meta Ads
- Google Ads

The system should retrieve relevant advertising information including, where available:

- Campaigns
- Ad sets / equivalent structures
- Ads
- Spend
- Impressions
- Clicks
- Conversions
- Revenue
- ROAS
- CPA/CAC-related metrics
- Performance over time

Provider-specific metrics must be mapped into a canonical analytics model.

---

# 15. Integration Architecture

Integrations must be modular.

Recommended structure:

```text
Integrations
│
├── Commerce
│   ├── Shopify
│   ├── Amazon
│   └── Flipkart
│
├── Advertising
│   ├── Meta
│   └── Google
│
├── Payments
│
└── Logistics
```

Each provider should have an isolated integration adapter.

The core application must not contain provider-specific logic throughout the UI.

---

# 16. API Credentials

Third-party OAuth credentials, access tokens and refresh tokens must be treated as sensitive credentials.

Requirements:

- Never expose secrets to the browser
- Never store credentials in frontend code
- Never commit credentials to Git
- Never expose credentials through public APIs
- Use environment variables for application secrets
- Encrypt sensitive integration credentials where appropriate
- Implement token refresh
- Handle expired/revoked credentials
- Record integration connection status

---

# 17. Data Synchronization

Two synchronization modes are required.

## Automatic

The system periodically retrieves new/updated information from external platforms.

## Manual

The user can initiate a synchronization from the application.

Architecture:

```text
Automatic Sync
      ↓
Scheduler
      ↓
Integration Worker
      ↓
External API
      ↓
Normalize
      ↓
Database
```

Manual:

```text
User
 ↓
Sync Request
 ↓
Integration Worker
 ↓
External API
 ↓
Normalize
 ↓
Database
```

---

# 18. Data Freshness

Real-time or near-real-time data is the preferred experience.

However, the system must tolerate delays caused by:

- Third-party APIs
- Rate limits
- Webhook delivery
- Processing queues
- Network failures
- Provider outages

The UI must communicate data freshness where relevant.

Example:

```text
Last synchronized:
2 minutes ago
```

The architecture should not assume that every source can provide real-time data.

---

# 19. Webhooks

Where external platforms support webhooks, webhooks should be preferred for event-driven updates.

Examples:

```text
Order Created
Order Updated
Product Updated
Inventory Changed
Fulfillment Updated
Customer Updated
Return Created
```

Webhook architecture must include:

- Signature verification
- Authentication
- Idempotency
- Duplicate event handling
- Retry handling
- Failure logging
- Event persistence where useful

---

# 20. Historical Data

When an integration is connected for the first time, the system should attempt to retrieve the maximum practical historical data permitted by the provider.

The exact historical period should not be hard-coded unless provider limitations require it.

Historical ingestion must:

- Support pagination
- Respect rate limits
- Resume after failure
- Avoid duplicates
- Track synchronization state
- Handle partial imports
- Provide progress/status where appropriate

---

# 21. Data Retention

Initial planning assumption:

```text
1 year
```

of retained operational/analytical data.

This should remain configurable at the infrastructure level rather than deeply hard-coded into application logic.

Future requirements may increase retention.

---

# 22. Source of Truth

External platforms remain the authoritative source of truth.

Example:

```text
Shopify
   ↓
Order information

Meta
   ↓
Advertising information

Google
   ↓
Advertising information
```

The Growth OS should not silently overwrite authoritative external information.

Internally calculated metrics may exist, but they must be clearly distinguished from source values.

---

# 23. Data Normalization

A major architectural requirement is a canonical data model.

Example:

```text
External Provider
      ↓
Provider Adapter
      ↓
Raw Data
      ↓
Normalizer
      ↓
Canonical Entity
      ↓
Analytics
```

Canonical entities will include concepts such as:

- Customer
- Product
- Product Variant
- Order
- Order Item
- Payment
- Campaign
- Ad
- Inventory
- Shipment
- Return
- RTO Event
- Store
- Channel

Provider IDs should be retained alongside internal IDs.

---

# 24. Data Lineage

The system should maintain enough metadata to understand where a data point originated.

Example:

```text
Internal Order ID
Provider: Shopify
Provider Order ID: XXXXX
Last Synced: timestamp
```

This will be essential for debugging discrepancies and explaining analytics.

---

# 25. Analytics Architecture

The analytics layer should not depend exclusively on frontend calculations.

Business-critical calculations should be performed in the backend/data layer where practical.

Examples:

- Revenue
- Gross sales
- Net sales
- Orders
- AOV
- CAC
- ROAS
- RTO %
- Return %
- Contribution margin
- Ad spend
- Inventory value
- Conversion metrics

Metric definitions must be centrally documented.

The same metric must not produce different results across different screens.

---

# 26. Dashboard

The dashboard is the primary product experience.

It should aggregate the most important business information across connected platforms.

Potential dashboard domains:

```text
Revenue
Orders
Products
Customers
Advertising
Marketing
Payments
Inventory
Logistics
Returns
RTO
Profitability
Insights
```

The dashboard should prioritize:

1. Business health
2. Important changes
3. Problems
4. Opportunities
5. Actionable insights

rather than simply displaying large quantities of data.

---

# 27. Analytics UX

Analytics should support:

- Time ranges
- Comparison periods
- Filtering
- Sorting
- Drill-down
- Trends
- Aggregation
- Segmentation
- Cross-platform analysis

Example:

```text
Revenue ↓
      ↓
Channel
      ↓
Campaign
      ↓
Product
      ↓
SKU
```

---

# 28. Customer Module

The customer module provides a consolidated view of customers gathered from supported platforms.

Potential information:

- Customer identity
- Contact information
- Order history
- Purchase frequency
- Lifetime value
- Total spend
- Average order value
- Products purchased
- Returns
- RTO history where available
- Customer activity

Privacy requirements must be respected.

---

# 29. Product Module

The product module should provide consolidated product information.

Potential information:

- Product
- SKU
- Variant
- Price
- Inventory
- Sales
- Revenue
- Orders
- Returns
- RTO
- Advertising association
- Performance
- Profitability where data permits

---

# 30. Inventory

Inventory data should be consolidated from commerce/fulfillment systems.

The system should support analysis of:

- Current inventory
- Available inventory
- Reserved inventory where available
- Inventory value
- Low-stock products
- Stock-outs
- Inventory movement
- Product velocity

The Growth OS should distinguish source inventory values from calculated recommendations.

---

# 31. Orders

The order system should normalize orders from supported commerce channels.

An order should retain:

- Internal ID
- Provider
- Provider ID
- Customer
- Items
- Quantities
- Pricing
- Discounts
- Taxes
- Shipping
- Payment information
- Fulfillment status
- Return status
- RTO status
- Timestamps

---

# 32. Advertising Analytics

The application must consolidate Meta and Google advertising information.

The architecture should support future attribution between:

```text
Ad Spend
    ↓
Campaign
    ↓
Customer Acquisition
    ↓
Order
    ↓
Revenue
    ↓
Profitability
```

Attribution assumptions must be explicitly documented rather than presenting calculated ROAS/CAC as absolute truth when attribution is incomplete.

---

# 33. Payments / Finance

The architecture should support payment information from relevant connected systems.

Financial data should be clearly separated into:

```text
Source financial values
        vs.
Calculated financial metrics
```

Potential metrics:

- Revenue
- Payment collected
- Refunds
- Discounts
- Fees
- Shipping costs
- Ad spend
- Estimated profitability
- Net revenue

Actual accounting functionality is not part of the initial scope unless explicitly added.

---

# 34. Logistics

The architecture must be capable of incorporating logistics information.

Potential information:

- Shipment
- Courier/provider
- Tracking
- Shipment status
- Delivery status
- Delivery time
- Failed delivery
- RTO
- Return
- Shipping cost

The exact logistics providers remain a future integration decision.

---

# 35. RTO / Returns

RTO and returns are first-class business analytics concepts.

The system should support metrics such as:

```text
RTO Rate
Return Rate
RTO Value
Return Value
RTO by Product
RTO by Region
RTO by Courier
RTO by Customer
RTO by Channel
```

Where the source data supports such analysis.

---

# 36. AI / Intelligence Layer

AI is an important future direction of the product.

The first implementation should prioritize:

```text
Descriptive
      ↓
Diagnostic
      ↓
Prescriptive
```

rather than immediately enabling autonomous actions.

Example:

### Descriptive

> Revenue decreased 12%.

### Diagnostic

> Revenue decreased primarily because paid acquisition costs increased while conversion rate declined.

### Prescriptive

> Consider reducing spend on the underperforming campaign and reallocating budget toward the higher-ROAS campaign.

---

# 37. AI Architecture Principles

AI must not directly invent business facts.

The AI layer should consume structured, validated application data.

Recommended:

```text
Database
   ↓
Analytics Engine
   ↓
Structured Metrics
   ↓
AI Context Layer
   ↓
LLM
   ↓
Insight
```

The LLM should not be treated as the primary analytics engine.

Calculations should happen deterministically where possible.

---

# 38. AI Hallucination Controls

AI-generated insights must:

- Use available data
- Identify uncertainty
- Avoid fabricating metrics
- Reference underlying metrics
- Distinguish facts from recommendations
- Avoid claiming unavailable causal relationships
- Explain important assumptions

Example:

```text
Fact:
ROAS decreased from 4.1 to 2.9.

Inference:
This coincides with increased advertising spend.

Recommendation:
Review campaign allocation.
```

These should not be presented as equivalent levels of certainty.

---

# 39. AI Actions

Write-back/action capabilities may be implemented where external APIs permit them.

However, initial architecture should prioritize:

```text
Read
 ↓
Analyze
 ↓
Recommend
```

Potential future:

```text
Recommend
 ↓
User Approval
 ↓
Execute
 ↓
Verify
 ↓
Report Outcome
```

Autonomous execution should not be assumed for MVP.

---

# 40. Privacy

Customer data may include personally identifiable information.

The system must support appropriate privacy controls including:

- Data minimization
- Access control
- Secure storage
- Data deletion
- Consent/opt-in handling where applicable
- Privacy-aware logging
- Protection of credentials
- Compliance-aware data processing

The application should be designed to support applicable global privacy regulations, including GDPR where relevant.

Exact legal/compliance requirements require later legal review.

---

# 41. Security

Minimum requirements:

- HTTPS/TLS
- Secure authentication
- Secure session handling
- Database Row Level Security
- Least-privilege access
- Secret management
- OAuth token protection
- Input validation
- API authentication
- Webhook signature verification
- Rate limiting where required
- Auditability of important operations
- Secure error handling

Sensitive data must never be unnecessarily exposed to the client.

---

# 42. Frontend Architecture

Recommended conceptual structure:

```text
app/
├── auth/
├── dashboard/
├── customers/
├── products/
├── orders/
├── inventory/
├── marketing/
├── advertising/
├── payments/
├── logistics/
├── returns/
├── insights/
├── integrations/
└── settings/
```

Actual structure may evolve according to Next.js conventions.

The UI should use reusable components rather than page-specific duplicated implementations.

---

# 43. Design System

The frontend must use a centralized design system.

It should define:

- Typography
- Colors
- Spacing
- Borders
- Radius
- Shadows
- Buttons
- Inputs
- Tables
- Cards
- Charts
- Badges
- Dropdowns
- Modals
- Empty states
- Loading states
- Error states

The design system should follow the project's existing **D2C Growth OS color/theme and SaaS dashboard research** rather than introducing arbitrary styling during implementation.

---

# 44. Responsive Design

The primary experience is a web application.

The UI should support:

- Desktop
- Laptop
- Tablet

Mobile responsiveness should be considered, but the application is primarily an analytics/business workstation.

Data-dense tables and analytics must remain usable at smaller breakpoints.

---

# 45. Loading States

Every asynchronous operation must have an intentional UI state.

Examples:

- Skeleton loading
- Inline loading
- Progress indicators
- Sync status
- Empty state
- Error state

The application must never leave users wondering whether something is loading or broken.

---

# 46. Error Handling

Errors must be handled at multiple levels:

```text
UI
 ↓
Application
 ↓
API
 ↓
Integration
 ↓
External Provider
```

Errors should be:

- Logged
- Classified
- Recoverable where possible
- Presented meaningfully to users

Raw stack traces and sensitive provider errors must never be exposed to customers.

---

# 47. Integration Failure Handling

External integrations can fail.

The system must handle:

- Expired tokens
- Revoked access
- API rate limits
- Provider downtime
- Invalid responses
- Schema changes
- Partial synchronization
- Network failures
- Duplicate events

A failed sync must not corrupt existing valid data.

---

# 48. Idempotency

Data ingestion must be idempotent.

Repeatedly processing the same external event must not create duplicate:

- Orders
- Customers
- Products
- Payments
- Shipments
- Returns
- Events

Provider identifiers should be used in combination with provider/account context to establish uniqueness.

---

# 49. Rate Limits

Each integration must respect provider-specific API limits.

The integration layer should support:

- Request throttling
- Retry
- Exponential backoff
- Pagination
- Partial synchronization
- Rate-limit detection

The system must not repeatedly hammer external APIs after failures.

---

# 50. Caching

Caching should be used where it improves performance without compromising data correctness.

Potential candidates:

- Dashboard aggregates
- Frequently accessed analytics
- Static configuration
- Integration metadata

Cache invalidation must be considered for data requiring freshness.

---

# 51. Background Processing

Long-running operations should not block normal HTTP requests.

Examples:

- Historical imports
- Large synchronization jobs
- Analytics aggregation
- Report generation
- AI analysis
- Bulk data processing

These should be processed asynchronously where necessary.

---

# 52. Search

The application should eventually support global/searchable access to major entities.

Potential searchable entities:

- Orders
- Customers
- Products
- SKUs
- Campaigns

Search architecture should be designed so that introducing a dedicated search engine later does not require rewriting the domain layer.

---

# 53. Reporting

Reporting should eventually support:

- Date-based reports
- Business performance reports
- Advertising reports
- Product reports
- Inventory reports
- Customer reports
- RTO reports

Export functionality may include:

- CSV
- XLSX
- PDF

Exact export scope is an implementation decision.

---

# 54. Observability

The production system must provide visibility into:

- API errors
- Integration failures
- Authentication failures
- Sync failures
- Slow requests
- Database errors
- Background jobs
- Webhook failures

Logging must avoid exposing:

- Passwords
- OAuth tokens
- API keys
- Sensitive customer information

---

# 55. Auditability

Important system operations should be traceable.

Potential audit events:

- Integration connected
- Integration disconnected
- Sync initiated
- Sync failed
- Account changes
- Data deletion
- Future write-back actions

The exact audit-log scope can evolve.

---

# 56. Environment Management

At minimum:

```text
Development
Production
```

Recommended:

```text
Development
Staging
Production
```

Environment-specific credentials must never be mixed.

---

# 57. Environment Variables

Secrets must be managed through environment configuration.

Examples:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY

SUPABASE_SERVICE_ROLE_KEY

SHOPIFY_CLIENT_ID
SHOPIFY_CLIENT_SECRET

META_CLIENT_ID
META_CLIENT_SECRET

GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
```

Exact variables depend on provider implementation.

Secrets must never be committed to source control.

---

# 58. Version Control

Git must be used.

Recommended branch model:

```text
main
  ↓
feature/*
fix/*
refactor/*
```

AI-generated changes must follow the same review and testing standards as human-written code.

---

# 59. Testing

Testing requirements should include:

### Unit Tests

For:

- Business calculations
- Normalization
- Utility functions
- Metric calculations

### Integration Tests

For:

- Database interactions
- Authentication
- Provider integrations
- Webhooks

### End-to-End Tests

For critical user flows:

```text
Sign up
 ↓
Connect Shopify
 ↓
Sync data
 ↓
View dashboard
 ↓
Analyze data
```

---

# 60. Type Safety

TypeScript should use strict typing.

Avoid:

```typescript
any
```

unless there is a documented reason.

External API responses should be validated before entering the canonical application model.

---

# 61. External API Validation

Never assume an external provider will always return the expected structure.

External responses must be:

```text
Receive
 ↓
Validate
 ↓
Transform
 ↓
Normalize
 ↓
Persist
```

Schema validation should be used where appropriate.

---

# 62. Database Migration Rules

Database changes must use version-controlled migrations.

Never make undocumented production schema changes manually.

Every migration should be:

- Reproducible
- Reviewable
- Tested
- Backward-aware where necessary

---

# 63. Performance Requirements

The application must remain responsive despite potentially large datasets.

Performance priorities:

1. Fast initial dashboard experience
2. Efficient database queries
3. Avoid unnecessary client-side data fetching
4. Pagination for large datasets
5. Aggregation for analytics
6. Background processing for heavy operations
7. Appropriate caching

The frontend should not load thousands of records merely to display a summary.

---

# 64. Scalability

The initial architecture should be capable of scaling beyond the MVP without requiring a complete rewrite.

However:

> Do not introduce distributed infrastructure merely for hypothetical future scale.

Start with the simplest architecture capable of meeting actual requirements.

Scale components independently when justified by usage.

---

# 65. Infrastructure

Cloud provider is currently **undecided**.

This is an open architectural decision.

The implementation should therefore avoid tightly coupling application logic to a specific cloud provider.

Supabase is the initial backend platform.

Hosting/deployment provider for the Next.js application remains TBD.

---

# 66. Deployment Architecture

Target conceptual architecture:

```text
User
 ↓
Next.js Application
 ↓
Supabase
 ├── Auth
 ├── PostgreSQL
 ├── RLS
 ├── Storage
 └── Server-side functions where appropriate

External Providers
 ├── Shopify
 ├── Meta
 ├── Google Ads
 ├── Future Amazon
 ├── Future Flipkart
 └── Future Logistics/Payment Providers
```

---

# 67. Backup & Recovery

The production database must have appropriate backups.

The final infrastructure decision must define:

- Backup frequency
- Retention
- Recovery procedure
- Recovery Point Objective (RPO)
- Recovery Time Objective (RTO)

These values remain TBD.

---

# 68. Data Consistency

Because external platforms are authoritative, synchronization should be designed around eventual consistency.

Example:

```text
Shopify updated
       ↓
Webhook / scheduled sync
       ↓
Growth OS eventually reflects update
```

The system should not pretend that its internal state is guaranteed to be identical to external systems at every moment.

---

# 69. Provider Abstraction

All external integrations should implement a common internal contract wherever practical.

Conceptually:

```typescript
interface IntegrationProvider {
  connect()
  disconnect()
  authenticate()
  sync()
  handleWebhook()
  refreshCredentials()
  getStatus()
}
```

The exact interface should be determined during implementation.

---

# 70. AI Coding Requirements

This project is explicitly intended to be developed using AI-assisted/vibe coding.

AI agents must follow these principles:

### Never

- Rewrite unrelated code
- Introduce duplicate components
- Bypass database security
- Expose secrets
- Hard-code provider credentials
- Hard-code external API assumptions throughout the app
- Modify production schemas without migrations
- Create inconsistent metric definitions
- Add dependencies without justification
- Remove working functionality without explicit instruction

### Always

- Inspect existing architecture before modifying it
- Reuse existing components
- Follow established conventions
- Type new code
- Validate external data
- Handle loading/error/empty states
- Write tests for critical business logic
- Keep integrations isolated
- Preserve tenant isolation
- Document architectural decisions

---

# 71. AI Development Workflow

Recommended workflow:

```text
Requirement
    ↓
Technical Design
    ↓
Task Breakdown
    ↓
Implementation
    ↓
Type Check
    ↓
Lint
    ↓
Unit Tests
    ↓
Integration Tests
    ↓
Review
    ↓
Commit
```

AI agents should not immediately begin coding large features without understanding existing architecture.

---

# 72. Definition of Done

A feature is not considered complete merely because it renders correctly.

A feature is complete when applicable requirements include:

- UI implementation
- Responsive behavior
- Loading state
- Empty state
- Error state
- Data validation
- Authentication/authorization
- Database implementation
- Security considerations
- Tests
- Error handling
- Documentation
- Integration handling
- Analytics correctness

---

# 73. Architecture Decision Register

The following decisions are currently established:

| Decision | Status |
|---|---|
| Primary customer | D2C brands |
| Secondary customers | Agencies, enterprises |
| Initial geography | Global |
| Initial commerce integration | Shopify |
| Future commerce integrations | Amazon, Flipkart |
| Advertising integrations | Meta, Google Ads |
| Authentication | Credentials + Google |
| Backend | Supabase |
| Frontend | React + Next.js |
| Primary database | PostgreSQL via Supabase |
| External systems | Source of truth |
| Sync | Automatic + manual |
| Freshness | Real-time preferred, delay acceptable |
| Historical import | Maximum feasible |
| Initial retention assumption | 1 year |
| Customer roles | Minimal/simple |
| Team hierarchy | Not required |
| Admin application | Separate, future scope |
| AI development | Required |
| AI initial capability | Insights/recommendations |
| Write-back | Where APIs permit |
| Cloud provider | TBD |

---

# 74. Explicitly Unresolved Decisions

These must be resolved before production architecture is finalized:

1. Exact expected scale:
   - Brands
   - Users
   - Orders/month
   - Products
   - API volume

2. Cloud/hosting provider.

3. Exact payment integrations.

4. Exact logistics integrations.

5. Exact return/RTO providers.

6. Detailed data retention policy.

7. Backup/RPO/RTO requirements.

8. Exact compliance requirements by target market.

9. Exact analytics metric definitions.

10. Attribution methodology.

11. Exact AI/LLM provider and model strategy.

12. Background job/queue implementation.

13. Monitoring/observability platform.

14. Search implementation.

15. Reporting/export requirements.

16. Whether/when multi-brand support should be introduced.

17. Whether customer-to-customer/team collaboration will eventually be required.

---

# 75. Recommended Initial Build Order

The technical implementation should proceed approximately in this order:

```text
Phase 1
Foundation
 ├── Next.js
 ├── TypeScript
 ├── Supabase
 ├── Database
 ├── Authentication
 └── Security/RLS

Phase 2
Core Domain
 ├── Brand
 ├── Customer
 ├── Product
 ├── Order
 ├── Inventory
 └── Analytics foundations

Phase 3
Shopify
 ├── OAuth
 ├── Connection
 ├── Initial import
 ├── Incremental sync
 ├── Webhooks
 └── Normalization

Phase 4
Advertising
 ├── Meta
 └── Google Ads

Phase 5
Unified Dashboard
 ├── Revenue
 ├── Orders
 ├── Advertising
 ├── Products
 ├── Inventory
 ├── RTO/Returns
 └── Business metrics

Phase 6
Analytics
 ├── Filtering
 ├── Comparisons
 ├── Drill-down
 ├── Trends
 └── Cross-source analysis

Phase 7
Intelligence
 ├── Anomaly detection
 ├── Diagnostic insights
 ├── Recommendations
 └── AI explanations

Phase 8
Future Integrations
 ├── Amazon
 ├── Flipkart
 ├── Payments
 └── Logistics

Phase 9
Advanced Actions
 ├── Write-back
 ├── Approval workflows
 └── Automated actions
```

---

# 76. Core Architectural Principle

The most important technical principle for the entire project is:

> **The Growth OS should be an integration-agnostic business intelligence layer, not a collection of hard-coded dashboards for individual platforms.**

Therefore:

```text
BAD

Shopify → Shopify Dashboard
Meta → Meta Dashboard
Google → Google Dashboard


GOOD

Shopify ─┐
Meta ────┤
Google ──┤
Amazon ──┤
Flipkart ┤
Payments ┤
Logistics┘
      ↓
Canonical Data Layer
      ↓
Business Intelligence Layer
      ↓
Growth OS
```

This architecture is what allows the product to evolve from a dashboard into a true D2C operating intelligence platform without rebuilding its foundations.