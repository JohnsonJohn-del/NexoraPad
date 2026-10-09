/**
 * Shopify Integration Input & Domain Validation
 * Defends against Server-Side Request Forgery (SSRF), Header Injection, and Domain Impersonation.
 */

// Strict regex allowing only valid Shopify myshopify.com subdomains
const STRICT_SHOPIFY_DOMAIN_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,60}\.myshopify\.com$/;

// Forbidden hostnames / IP formats to block SSRF attempts
const BLOCKED_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
  /^192\.168\./,
  /^169\.254\./, // AWS / Cloud metadata endpoint
  /^::1$/,
  /^0\.0\.0\.0$/,
  /internal/i,
  /metadata\.google/i,
];

export interface ValidationResult {
  isValid: boolean;
  sanitizedDomain?: string;
  error?: string;
}

/**
 * Validates and sanitizes a Shopify store domain against strict whitelist and SSRF protections.
 */
export function validateAndSanitizeShopifyDomain(rawDomain: string): ValidationResult {
  if (!rawDomain || typeof rawDomain !== 'string') {
    return { isValid: false, error: 'Shopify store domain is required.' };
  }

  // Remove whitespace and protocol
  let cleaned = rawDomain.trim().toLowerCase().replace(/^https?:\/\//i, '').replace(/\/+$/, '');

  // Strip query strings or fragments if accidentally pasted
  cleaned = cleaned.split('?')[0].split('#')[0];

  // Prevent port hijacking
  if (cleaned.includes(':')) {
    return { isValid: false, error: 'Custom ports are not permitted in Shopify store domains.' };
  }

  // Check for blocked internal hosts (SSRF prevention)
  for (const pattern of BLOCKED_HOST_PATTERNS) {
    if (pattern.test(cleaned)) {
      return { isValid: false, error: 'Invalid store domain format. Internal or loopback addresses are forbidden.' };
    }
  }

  // Auto-append .myshopify.com if single subdomain provided
  if (!cleaned.includes('.')) {
    cleaned = `${cleaned}.myshopify.com`;
  }

  // Enforce strict Shopify myshopify.com pattern
  if (!STRICT_SHOPIFY_DOMAIN_REGEX.test(cleaned)) {
    return {
      isValid: false,
      error: 'Invalid Shopify store domain. Must be in the format "your-store.myshopify.com".',
    };
  }

  return { isValid: true, sanitizedDomain: cleaned };
}

/**
 * Validates Shopify Admin API Access Token format
 */
export function validateShopifyAccessToken(token: string): { isValid: boolean; error?: string } {
  if (!token || typeof token !== 'string') {
    return { isValid: false, error: 'Access token is required.' };
  }

  const trimmed = token.trim();
  // Shopify offline/admin access tokens generally start with shpat_ or shpca_ or are 32+ hex chars
  if (trimmed.length < 20) {
    return { isValid: false, error: 'Invalid Shopify access token length.' };
  }

  // Check for newline / CRLF injection in token
  if (/[\r\n]/.test(trimmed)) {
    return { isValid: false, error: 'Access token contains invalid characters.' };
  }

  return { isValid: true };
}
