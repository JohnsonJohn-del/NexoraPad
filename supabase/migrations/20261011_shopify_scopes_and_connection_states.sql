-- Migration: Add connection status, scopes_granted, and missing_scopes to store_integrations
-- Date: 2026-10-11
-- Description: Non-destructive addition of scope auditing and connection state columns.

ALTER TABLE public.store_integrations 
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'connected',
  ADD COLUMN IF NOT EXISTS scopes_granted TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS missing_scopes TEXT[] DEFAULT '{}';

-- Index for querying store connection status
CREATE INDEX IF NOT EXISTS idx_store_integrations_status 
  ON public.store_integrations(user_id, status);
