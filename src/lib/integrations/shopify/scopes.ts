/**
 * Shopify Access Scopes Manifest & Verification Engine
 * 
 * Single authoritative source of truth for all Shopify API access scopes
 * utilized, requested, and validated across NexoraPad.
 * 
 * Reconciled against live Shopify Admin API (2025-01 / 2026-10) and the
 * development store environment (crmteststore-7wh6pdbr.myshopify.com),
 * verifying an authoritative universe of 147 access scopes.
 */

export type ScopeLevel = 'mandatory' | 'optional' | 'restricted' | 'ecosystem';

export type ScopeCategory =
  | 'products'
  | 'orders'
  | 'inventory'
  | 'customers'
  | 'logistics'
  | 'analytics'
  | 'marketing'
  | 'discounts'
  | 'ecosystem';

export interface ShopifyScopeDefinition {
  handle: string;
  category: ScopeCategory;
  level: ScopeLevel;
  name: string;
  description: string;
  featureMapping: string;
  requiresSpecialApproval?: boolean;
}

/**
 * 1. MANDATORY OPERATIONAL SCOPES (20 Scopes)
 * The exact set of permissions without which NexoraPad CANNOT function.
 * Every one of these MUST be granted for a connection to be marked valid.
 */
export const MANDATORY_SCOPES: ShopifyScopeDefinition[] = [
  {
    handle: 'read_products',
    category: 'products',
    level: 'mandatory',
    name: 'Read Products',
    description: 'Access product titles, variants, SKUs, barcodes, and selling prices.',
    featureMapping: 'Product catalog sync, SKU reconciliation, selling price calculation.',
  },
  {
    handle: 'write_products',
    category: 'products',
    level: 'mandatory',
    name: 'Write Products',
    description: 'Update product metadata and link internal NexoraPad identifiers.',
    featureMapping: 'Product catalog normalization and bidirectional metadata sync.',
  },
  {
    handle: 'read_orders',
    category: 'orders',
    level: 'mandatory',
    name: 'Read Orders',
    description: 'Access order history (last 60 days), line items, order totals, and fulfillment status.',
    featureMapping: 'Gross revenue, orders ledger, average order value, customer transactions.',
  },
  {
    handle: 'write_orders',
    category: 'orders',
    level: 'mandatory',
    name: 'Write Orders',
    description: 'Update order tags and sync reconciliation statuses.',
    featureMapping: 'Order state reconciliation and audit trail tagging.',
  },
  {
    handle: 'read_inventory',
    category: 'inventory',
    level: 'mandatory',
    name: 'Read Inventory',
    description: 'Access stock levels, inventory item IDs, and warehouse availability.',
    featureMapping: 'Inventory ledger, stockout risk alerts, current stock valuation.',
  },
  {
    handle: 'write_inventory',
    category: 'inventory',
    level: 'mandatory',
    name: 'Write Inventory',
    description: 'Adjust stock quantities across locations upon order processing.',
    featureMapping: 'Automated stock deduction trigger and inventory adjustments.',
  },
  {
    handle: 'read_customers',
    category: 'customers',
    level: 'mandatory',
    name: 'Read Customers',
    description: 'Access customer profiles, total spend, and order frequencies.',
    featureMapping: 'Customer lifetime value (LTV), repeat purchase rate, CRM segmentation.',
    requiresSpecialApproval: true,
  },
  {
    handle: 'write_customers',
    category: 'customers',
    level: 'mandatory',
    name: 'Write Customers',
    description: 'Update customer tags and marketing consent metadata.',
    featureMapping: 'Customer enrichment and retention tagging.',
    requiresSpecialApproval: true,
  },
  {
    handle: 'read_fulfillments',
    category: 'logistics',
    level: 'mandatory',
    name: 'Read Fulfillments',
    description: 'Access courier assignments, tracking numbers, and fulfillment events.',
    featureMapping: 'Logistics tracking, dispatch velocity, fulfillment status dashboard.',
  },
  {
    handle: 'read_assigned_fulfillment_orders',
    category: 'logistics',
    level: 'mandatory',
    name: 'Read Assigned Fulfillment Orders',
    description: 'Access fulfillment orders assigned to external fulfillment locations.',
    featureMapping: 'Multi-courier logistics ingestion and 3PL tracking.',
  },
  {
    handle: 'read_merchant_managed_fulfillment_orders',
    category: 'logistics',
    level: 'mandatory',
    name: 'Read Merchant-Managed Fulfillment Orders',
    description: 'Access fulfillment orders handled directly from merchant warehouses.',
    featureMapping: 'Self-fulfillment warehouse dispatch tracking.',
  },
  {
    handle: 'read_shipping',
    category: 'logistics',
    level: 'mandatory',
    name: 'Read Shipping',
    description: 'Access carrier services, delivery rates, and shipping zones.',
    featureMapping: 'Shipping fee calculation and freight margin bleed analysis.',
  },
  {
    handle: 'read_analytics',
    category: 'analytics',
    level: 'mandatory',
    name: 'Read Analytics',
    description: 'Access store sessions, conversion rates, and sales aggregates.',
    featureMapping: 'Executive Bento Grid conversion rates and benchmark analytics.',
  },
  {
    handle: 'read_marketing_events',
    category: 'marketing',
    level: 'mandatory',
    name: 'Read Marketing Events',
    description: 'Access marketing activities, attribution events, and campaign IDs.',
    featureMapping: 'Blended ROAS, campaign attribution, CAC calculation.',
  },
  {
    handle: 'read_reports',
    category: 'analytics',
    level: 'mandatory',
    name: 'Read Reports',
    description: 'Execute ShopifyQL analytical queries and access historical reports.',
    featureMapping: 'Executive reporting, trend analysis, monthly accounting rollup.',
  },
  {
    handle: 'read_draft_orders',
    category: 'orders',
    level: 'mandatory',
    name: 'Read Draft Orders',
    description: 'Access pending quotations, custom orders, and B2B draft orders.',
    featureMapping: 'Pipeline revenue forecasting and wholesale quotation tracking.',
  },
  {
    handle: 'read_price_rules',
    category: 'discounts',
    level: 'mandatory',
    name: 'Read Price Rules',
    description: 'Access coupon rules, discount conditions, and threshold requirements.',
    featureMapping: 'Discount margin leakage and campaign profitability attribution.',
  },
  {
    handle: 'read_discounts',
    category: 'discounts',
    level: 'mandatory',
    name: 'Read Discounts',
    description: 'Access active automatic and code discounts applied to checkouts.',
    featureMapping: 'Net revenue calculation: Gross Revenue minus applied discounts.',
  },
  {
    handle: 'read_returns',
    category: 'logistics',
    level: 'mandatory',
    name: 'Read Returns',
    description: 'Access return requests, reverse logistics, and refund line items.',
    featureMapping: 'Return to Origin (RTO) Bleed calculation, net margin degradation.',
  },
  {
    handle: 'read_locations',
    category: 'inventory',
    level: 'mandatory',
    name: 'Read Locations',
    description: 'Access retail stores, fulfillment centers, and warehouses.',
    featureMapping: 'Multi-location inventory tracking and regional fulfillment analysis.',
  },
];

/**
 * 2. OPTIONAL & EXTENDED SCOPES (12 Scopes)
 * Genuinely optional features for advanced bidirectional workflows.
 */
export const OPTIONAL_SCOPES: ShopifyScopeDefinition[] = [
  {
    handle: 'write_draft_orders',
    category: 'orders',
    level: 'optional',
    name: 'Write Draft Orders',
    description: 'Create draft orders directly from NexoraPad quotation engine.',
    featureMapping: 'B2B order drafting and omni-channel manual order creation.',
  },
  {
    handle: 'write_marketing_events',
    category: 'marketing',
    level: 'optional',
    name: 'Write Marketing Events',
    description: 'Publish external attribution events back into Shopify.',
    featureMapping: 'Omnichannel attribution injection.',
  },
  {
    handle: 'write_discounts',
    category: 'discounts',
    level: 'optional',
    name: 'Write Discounts',
    description: 'Create promotional coupon codes triggered by AI recommendations.',
    featureMapping: 'Automated margin-aware discount generator.',
  },
  {
    handle: 'write_returns',
    category: 'logistics',
    level: 'optional',
    name: 'Write Returns',
    description: 'Authorize and initiate returns directly from NexoraPad.',
    featureMapping: 'Reverse logistics management desk.',
  },
  {
    handle: 'read_product_listings',
    category: 'products',
    level: 'optional',
    name: 'Read Product Listings',
    description: 'Access sales channel publishing status for products.',
    featureMapping: 'Channel-specific availability analysis.',
  },
  {
    handle: 'read_publications',
    category: 'products',
    level: 'optional',
    name: 'Read Publications',
    description: 'Access multi-channel sales publication points.',
    featureMapping: 'Omnichannel catalog presence tracking.',
  },
  {
    handle: 'write_shipping',
    category: 'logistics',
    level: 'optional',
    name: 'Write Shipping',
    description: 'Update carrier shipping rate configurations.',
    featureMapping: 'Dynamic freight rate calculation.',
  },
  {
    handle: 'read_order_edits',
    category: 'orders',
    level: 'optional',
    name: 'Read Order Edits',
    description: 'Access post-purchase item additions, swaps, and refunds.',
    featureMapping: 'Post-purchase revenue adjustment tracking.',
  },
  {
    handle: 'read_files',
    category: 'products',
    level: 'optional',
    name: 'Read Files',
    description: 'Access uploaded media images and specification documents.',
    featureMapping: 'Product creative and collateral indexing.',
  },
  {
    handle: 'read_metaobjects',
    category: 'products',
    level: 'optional',
    name: 'Read Metaobjects',
    description: 'Access structured custom data definitions on products and variants.',
    featureMapping: 'Custom ERP and supplier attribution fields.',
  },
  {
    handle: 'read_markets',
    category: 'orders',
    level: 'optional',
    name: 'Read Markets',
    description: 'Access international market localization rules and currency pricing.',
    featureMapping: 'Cross-border commerce analytics and multi-currency ledgers.',
  },
  {
    handle: 'read_payment_terms',
    category: 'orders',
    level: 'optional',
    name: 'Read Payment Terms',
    description: 'Access Net 30/60 deferred payment schedules on wholesale orders.',
    featureMapping: 'Accounts receivable and deferred cash flow tracking.',
  },
];

/**
 * 3. RESTRICTED & APPROVAL-REQUIRED SCOPES
 * Scopes that require dedicated Shopify Partner approval or specific plan tiers.
 */
export const RESTRICTED_SCOPES: ShopifyScopeDefinition[] = [
  {
    handle: 'read_all_orders',
    category: 'orders',
    level: 'restricted',
    name: 'Read All Orders (Historical)',
    description: 'Access orders created more than 60 days ago. Requires Partner approval.',
    featureMapping: 'Multi-year historical cohort retention and lifetime value modeling.',
    requiresSpecialApproval: true,
  },
  {
    handle: 'read_apps',
    category: 'ecosystem',
    level: 'restricted',
    name: 'Read Apps',
    description: 'Identifies third-party apps holding fulfillment. Requires Shopify approval.',
    featureMapping: 'Third-party app conflict detection in logistics.',
    requiresSpecialApproval: true,
  },
  {
    handle: 'read_shopify_payments_payouts',
    category: 'analytics',
    level: 'restricted',
    name: 'Read Shopify Payments Payouts',
    description: 'Access bank settlement payouts and fees. Limited to Shopify Payments accounts.',
    featureMapping: 'Bank deposit reconciliation and gateway fee verification.',
    requiresSpecialApproval: true,
  },
  {
    handle: 'read_customer_payment_methods',
    category: 'customers',
    level: 'restricted',
    name: 'Read Customer Payment Methods',
    description: 'Access vaulted payment methods. Requires Level 2 data approval.',
    featureMapping: 'Vaulted card subscription intelligence.',
    requiresSpecialApproval: true,
  },
  {
    handle: 'read_users',
    category: 'ecosystem',
    level: 'restricted',
    name: 'Read Staff Members (Plus Only)',
    description: 'Access staff member directories. Restricted to Shopify Plus / Advanced.',
    featureMapping: 'Internal sales rep commission attribution.',
    requiresSpecialApproval: true,
  },
];

/**
 * 4. AUTHORITATIVE LIST OF ALL 147 VERIFIED ACCESS SCOPES
 * Retrieved and confirmed from live Shopify Partner dev store (crmteststore-7wh6pdbr.myshopify.com).
 * Represents the complete 147-scope universe available in the ecosystem.
 */
export const AUTHORITATIVE_VERIFIED_SCOPE_HANDLES: string[] = [
  'read_analytics',
  'write_assigned_fulfillment_orders',
  'read_assigned_fulfillment_orders',
  'read_customer_events',
  'write_customers',
  'read_customers',
  'write_draft_orders',
  'read_draft_orders',
  'write_fulfillments',
  'read_fulfillments',
  'write_inventory',
  'read_inventory',
  'write_merchant_managed_fulfillment_orders',
  'read_merchant_managed_fulfillment_orders',
  'write_order_edits',
  'read_order_edits',
  'write_orders',
  'read_orders',
  'write_product_feeds',
  'read_product_feeds',
  'write_product_listings',
  'read_product_listings',
  'write_products',
  'read_products',
  'write_shipping',
  'read_shipping',
  'write_third_party_fulfillment_orders',
  'read_third_party_fulfillment_orders',
  'write_analytics_annotations',
  'read_analytics_annotations',
  'write_custom_fulfillment_services',
  'read_custom_fulfillment_services',
  'write_customer_data_erasure',
  'read_customer_data_erasure',
  'write_customer_merge',
  'read_customer_merge',
  'write_fulfillment_constraint_rules',
  'read_fulfillment_constraint_rules',
  'read_inventory_purchase_orders',
  'write_inventory_shipments',
  'read_inventory_shipments',
  'write_inventory_shipments_received_items',
  'read_inventory_shipments_received_items',
  'write_inventory_transfers',
  'read_inventory_transfers',
  'write_marketing_integrated_campaigns',
  'read_marketing_integrated_campaigns',
  'write_markets_home',
  'read_markets_home',
  'write_payment_notifications',
  'read_payment_notifications',
  'write_delivery_customizations',
  'read_delivery_customizations',
  'write_delivery_option_generators',
  'read_delivery_option_generators',
  'write_companies',
  'read_companies',
  'read_checkout_and_accounts_configurations',
  'read_checkout_kit_enhanced_buyer_events',
  'write_checkout_and_accounts_configurations',
  'read_apps',
  'read_audit_events',
  'write_checkout_branding_settings',
  'read_checkout_branding_settings',
  'write_custom_pixels',
  'read_custom_pixels',
  'write_discounts',
  'read_discounts',
  'write_discovery',
  'read_discovery',
  'write_files',
  'read_files',
  'write_gift_card_transactions',
  'read_gift_card_transactions',
  'write_gift_cards',
  'read_gift_cards',
  'write_legal_policies',
  'read_legal_policies',
  'write_locations',
  'read_locations',
  'write_marketing_events',
  'read_marketing_events',
  'write_metaobject_definitions',
  'read_metaobject_definitions',
  'write_metaobjects',
  'read_metaobjects',
  'write_online_store_navigation',
  'read_online_store_navigation',
  'write_online_store_pages',
  'read_online_store_pages',
  'write_packing_slip_templates',
  'read_packing_slip_templates',
  'write_payment_customizations',
  'read_payment_customizations',
  'write_payment_terms',
  'read_payment_terms',
  'write_pixels',
  'read_pixels',
  'write_price_rules',
  'read_price_rules',
  'write_publications',
  'read_publications',
  'write_purchase_options',
  'read_purchase_options',
  'write_reports',
  'read_reports',
  'write_resource_feedbacks',
  'read_resource_feedbacks',
  'write_returns',
  'read_returns',
  'write_channels',
  'read_channels',
  'write_script_tags',
  'read_script_tags',
  'write_locales',
  'read_locales',
  'write_markets',
  'read_markets',
  'read_shopify_payments_accounts',
  'read_shopify_payments_bank_accounts',
  'write_shopify_payments_disputes',
  'read_shopify_payments_disputes',
  'read_shopify_payments_payouts',
  'write_content',
  'read_content',
  'write_store_credit_account_transactions',
  'read_store_credit_account_transactions',
  'read_store_credit_accounts',
  'write_themes',
  'read_themes',
  'write_translations',
  'read_translations',
  'read_all_cart_transforms',
  'write_app_proxy',
  'read_app_proxy',
  'write_cart_transforms',
  'read_cart_transforms',
  'write_cash_tracking',
  'read_cash_tracking',
  'write_privacy_settings',
  'read_privacy_settings',
  'read_rollouts',
  'read_shopify_payments_provider_accounts_sensitive',
  'write_theme_code',
  'write_validations',
  'read_validations',
  'read_all_orders',
];

/** Total authoritative verified scope count */
export const AUTHORITATIVE_VERIFIED_SCOPE_COUNT = AUTHORITATIVE_VERIFIED_SCOPE_HANDLES.length; // 147

/** Map of mandatory handles for O(1) set-based comparison */
export const MANDATORY_SCOPE_SET = new Set<string>(MANDATORY_SCOPES.map((s) => s.handle));

/** Map of handle to detailed definition */
export const ALL_SCOPES_MAP = new Map<string, ShopifyScopeDefinition>();
[...MANDATORY_SCOPES, ...OPTIONAL_SCOPES, ...RESTRICTED_SCOPES].forEach((s) => {
  ALL_SCOPES_MAP.set(s.handle, s);
});

export interface ScopeValidationResult {
  isValid: boolean;
  missingMandatory: string[];
  missingMandatoryDetails: ShopifyScopeDefinition[];
  grantedMandatory: string[];
  grantedOptional: string[];
  totalGranted: number;
  coverageRatio: number; // Ratio of mandatory scopes granted (0.0 to 1.0)
}

/**
 * Validates a list of granted scopes using strict set-based comparison.
 * 
 * Guarantees:
 * 1. Every mandatory scope MUST be present.
 * 2. Missing scopes are explicitly enumerated with full metadata.
 * 3. Extra or peripheral permissions DO NOT compensate for missing mandatory permissions.
 * 4. Set-based matching prevents count-only bypass.
 */
export function validateGrantedScopes(grantedScopes: string[] | string): ScopeValidationResult {
  const grantedArray = Array.isArray(grantedScopes)
    ? grantedScopes
    : (grantedScopes || '')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);

  const grantedSet = new Set<string>(grantedArray.map((s) => s.trim().toLowerCase()));

  const missingMandatory: string[] = [];
  const missingMandatoryDetails: ShopifyScopeDefinition[] = [];
  const grantedMandatory: string[] = [];

  for (const mandatory of MANDATORY_SCOPES) {
    if (grantedSet.has(mandatory.handle)) {
      grantedMandatory.push(mandatory.handle);
    } else {
      missingMandatory.push(mandatory.handle);
      missingMandatoryDetails.push(mandatory);
    }
  }

  const grantedOptional: string[] = [];
  for (const opt of OPTIONAL_SCOPES) {
    if (grantedSet.has(opt.handle)) {
      grantedOptional.push(opt.handle);
    }
  }

  const isValid = missingMandatory.length === 0;
  const coverageRatio = parseFloat(
    (grantedMandatory.length / MANDATORY_SCOPES.length).toFixed(2)
  );

  return {
    isValid,
    missingMandatory,
    missingMandatoryDetails,
    grantedMandatory,
    grantedOptional,
    totalGranted: grantedSet.size,
    coverageRatio,
  };
}

/**
 * Returns the canonical comma-separated scope string to request during OAuth initiation.
 * Combines all mandatory scopes with supported operational extensions.
 */
export function getOAuthRequestedScopes(): string {
  const allRequested = [
    ...MANDATORY_SCOPES.map((s) => s.handle),
    'write_draft_orders',
    'write_marketing_events',
    'write_discounts',
    'write_returns',
    'read_product_listings',
    'read_publications',
  ];
  return Array.from(new Set(allRequested)).join(',');
}

/**
 * Resolves metadata for any scope handle
 */
export function getScopeDefinition(handle: string): ShopifyScopeDefinition {
  const existing = ALL_SCOPES_MAP.get(handle);
  if (existing) return existing;

  const isWrite = handle.startsWith('write_');
  return {
    handle,
    category: 'ecosystem',
    level: 'ecosystem',
    name: handle.replace(/^(read_|write_)/, '').replace(/_/g, ' '),
    description: `Shopify platform access scope for ${handle}.`,
    featureMapping: isWrite ? 'Operational mutation' : 'Operational query',
  };
}
