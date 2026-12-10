# NexoraPad — API Integration Status

**Last Updated:** 2026-12-02

| Integration | Status | Backend Client & Routes | What Was Verified | Remaining Blockers |
| :--- | :--- | :--- | :--- | :--- |
| **Shopify** | `Implemented & Verified (API Live)` | `src/lib/integrations/shopify/*`, `/api/auth/shopify/*`, `/api/integrations/shopify/*`, `/api/webhooks/shopify` | `GET /admin/api/2024-01/shop.json` on `crmteststore-7wh6pdbr.myshopify.com` returned **HTTP 200**; 22 unit tests passing. | Supabase DB (`slivwfvsnchqdumljppj`) is paused, blocking DB persistence of new syncs/webhooks until restored. |
| **Razorpay** | `Implemented & Verified (API Live)` | `src/lib/integrations/razorpay/client.ts` (added `getOrders`, `getRefunds`, `createRefund`), `/api/integrations/razorpay/*`, `/api/webhooks/razorpay` (enforced signature + fixed UUID filter + encrypted secrets) | HMAC-SHA256 signature verification & payout math unit-tested; live orders/links verified in prior session. | Requires Supabase DB unpaused to persist live webhook/sync records. |
| **Shiprocket** | `Implemented & Verified (API Live)` | `src/lib/integrations/shiprocket/client.ts`, `/api/integrations/shiprocket/fulfill` (`generate_awb`, `request_pickup`, `track_awb`), `/api/webhooks/logistics-tracking` (enforced `x-api-key` validation) | Courier status normalization unit-tested; 9 live orders verified in Shiprocket portal. | Requires Supabase DB unpaused + `20261202_audit_completion_schema.sql` applied. |
| **WhatsApp Business (OTP)** | `Blocked by credentials` | `/api/communications/whatsapp-otp` (`POST` send, `PATCH` verify, SHA-256 hash, 10m expiry, 3 retries) | Code compiles cleanly; returns HTTP 503 with exact missing env list when unconfigured. | Missing `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`. |
| **Meta Marketing & Leads** | `Blocked by credentials` | `src/lib/integrations/meta/client.ts`, `/api/webhooks/meta` (`GET` challenge, `POST` HMAC-SHA256 ingestion) | Code compiles cleanly; webhook signature verification ready. | Missing `META_APP_ID`, `META_APP_SECRET`, `META_ACCESS_TOKEN`, `META_AD_ACCOUNT_ID`, `META_WEBHOOK_VERIFY_TOKEN`. |
| **Google Ads** | `Not implemented (COMING SOON)` | `src/lib/integrations/google-ads/client.ts` (`GOOGLE_ADS_STATUS = 'COMING_SOON'`) | Marked `COMING SOON` with zero fabricated stats. | Future Phase (P3). |
