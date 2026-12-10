# NexoraPad — Environment Requirements

**Last Updated:** 2026-12-02

## Required Environment Variables

| Variable | Status | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Configured | Supabase project URL (`https://slivwfvsnchqdumljppj.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Configured | Supabase public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | **MISSING** | Required by `createAdminClient()` for webhooks, cron sync, and admin tasks |
| `SHOPIFY_API_KEY` / `SHOPIFY_API_SECRET` | Configured | Shopify OAuth & webhook HMAC |
| `SHOPIFY_ENCRYPTION_KEY_256` | **MISSING** | Recommended 32-byte key for AES-256-GCM encryption in `encryption.ts` |
| `CRON_SECRET` | **MISSING** | Required to authorize `/api/integrations/shopify/sync/auto` and `/api/admin/migrate` |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Configured | Razorpay REST API credentials |
| `SHIPROCKET_API_EMAIL` / `SHIPROCKET_API_PASSWORD` | Configured | Shiprocket API user credentials |
| `LOGISTICS_WEBHOOK_SECRET` | Configured | Shared `x-api-key` token for `/api/webhooks/logistics-tracking` |
| `WHATSAPP_PHONE_NUMBER_ID` / `WHATSAPP_ACCESS_TOKEN` | **MISSING (Phase 8)** | Required for live WhatsApp OTP delivery |
| `META_APP_ID` / `META_APP_SECRET` / `META_ACCESS_TOKEN` / `META_AD_ACCOUNT_ID` / `META_WEBHOOK_VERIFY_TOKEN` | **MISSING (Phase 8)** | Required for Meta Marketing API & Lead Ads webhooks |
| `GOOGLE_ADS_DEVELOPER_TOKEN` / `GOOGLE_ADS_CUSTOMER_ID` | **Future (Phase 9)** | Google Ads (Coming Soon) |
