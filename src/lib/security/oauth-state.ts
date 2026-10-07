import crypto from 'crypto';

const STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes

function getSigningSecret(): string {
  return process.env.SHOPIFY_API_SECRET || process.env.NEXTAUTH_SECRET || 'nexorapad-oauth-state-signing-secret';
}

export interface OAuthStatePayload {
  userId: string;
  shopDomain: string;
  nonce: string;
  timestamp: number;
  apiKey?: string;
  apiSecret?: string;
}

/**
 * Creates a cryptographically signed OAuth state token to prevent:
 * 1. OAuth CSRF
 * 2. Store substitution / confused deputy attacks
 * 3. Cross-tenant account linking
 */
export function createSignedOAuthState(
  userId: string,
  shopDomain: string,
  apiKey?: string,
  apiSecret?: string
): string {
  const nonce = crypto.randomBytes(16).toString('hex');
  const timestamp = Date.now();

  const payload: OAuthStatePayload = {
    userId,
    shopDomain: shopDomain.trim().toLowerCase(),
    nonce,
    timestamp,
    apiKey: apiKey?.trim() || undefined,
    apiSecret: apiSecret?.trim() || undefined,
  };

  const serialized = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(serialized)
    .digest('base64url');

  return `${serialized}.${signature}`;
}

/**
 * Verifies the incoming state token against signature, expiry, and expected shop domain.
 */
export function verifySignedOAuthState(
  stateToken: string,
  expectedShopDomain: string
): { valid: boolean; userId?: string; apiKey?: string; apiSecret?: string; error?: string } {
  if (!stateToken || !stateToken.includes('.')) {
    return { valid: false, error: 'Malformed OAuth state token' };
  }

  const [serialized, signature] = stateToken.split('.');
  if (!serialized || !signature) {
    return { valid: false, error: 'Incomplete OAuth state token' };
  }

  // 1. Verify cryptographic signature
  const expectedSignature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(serialized)
    .digest('base64url');

  const sigBuffer = Buffer.from(signature, 'utf8');
  const expectedSigBuffer = Buffer.from(expectedSignature, 'utf8');

  if (sigBuffer.length !== expectedSigBuffer.length || !crypto.timingSafeEqual(sigBuffer, expectedSigBuffer)) {
    return { valid: false, error: 'Invalid OAuth state signature (tampering detected)' };
  }

  // 2. Decode payload
  let payload: OAuthStatePayload;
  try {
    const jsonStr = Buffer.from(serialized, 'base64url').toString('utf8');
    payload = JSON.parse(jsonStr);
  } catch (err) {
    return { valid: false, error: 'Invalid state JSON payload' };
  }

  // 3. Verify TTL expiry
  const now = Date.now();
  if (now - payload.timestamp > STATE_TTL_MS) {
    return { valid: false, error: 'OAuth state token has expired (exceeded 10 minutes)' };
  }

  // 4. Verify shop domain matches the exact shop initiated
  const cleanExpectedShop = expectedShopDomain.trim().toLowerCase();
  if (payload.shopDomain !== cleanExpectedShop) {
    return {
      valid: false,
      error: `Store substitution detected: initiated for ${payload.shopDomain} but callback received ${cleanExpectedShop}`,
    };
  }

  return {
    valid: true,
    userId: payload.userId,
    apiKey: payload.apiKey,
    apiSecret: payload.apiSecret,
  };
}
