import crypto from 'crypto';

// Standard 32-byte key resolution for AES-256-GCM
function getMasterKey(): Buffer {
  const secret = process.env.SHOPIFY_ENCRYPTION_KEY_256 || process.env.SHOPIFY_API_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('[FATAL] Encryption secret missing. SHOPIFY_ENCRYPTION_KEY_256 or SHOPIFY_API_SECRET must be configured.');
    }
    // Safe dev key for local offline testing only
    return crypto.createHash('sha256').update('nexorapad-local-dev-key-change-in-prod').digest();
  }
  // Derive deterministic 32-byte key via SHA-256 hash
  return crypto.createHash('sha256').update(secret).digest();
}

export interface EncryptedPayload {
  cipherText: string; // Base64 encoded ciphertext
  iv: string;         // Base64 encoded 12-byte initialization vector
  authTag: string;    // Base64 encoded 16-byte authentication tag
}

/**
 * Encrypts sensitive credentials (like Shopify offline access tokens) using AES-256-GCM.
 * Provides confidentiality and authenticity (tamper-detection).
 */
export function encryptToken(plainText: string): EncryptedPayload {
  if (!plainText) {
    throw new Error('Cannot encrypt empty token.');
  }

  const key = getMasterKey();
  // 12 bytes IV is the recommended standard for GCM mode
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plainText, 'utf8'),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return {
    cipherText: encrypted.toString('base64'),
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64'),
  };
}

/**
 * Decrypts an AES-256-GCM encrypted payload and verifies authenticity.
 * Throws an error if the ciphertext or authentication tag has been tampered with.
 */
export function decryptToken(payload: EncryptedPayload): string {
  if (!payload.cipherText || !payload.iv || !payload.authTag) {
    throw new Error('Invalid encrypted payload: missing ciphertext, iv, or auth tag.');
  }

  const key = getMasterKey();
  const iv = Buffer.from(payload.iv, 'base64');
  const authTag = Buffer.from(payload.authTag, 'base64');
  const cipherBuffer = Buffer.from(payload.cipherText, 'base64');

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(cipherBuffer),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
}

/**
 * Serializes AES-256-GCM encrypted payload as JSON string for TEXT columns.
 */
export function encryptSecretString(plainText: string): string {
  return JSON.stringify(encryptToken(plainText));
}

/**
 * Decrypts a JSON-serialized EncryptedPayload, with safe plaintext fallback for legacy rows.
 */
export function decryptSecretString(val?: string | null): string {
  if (!val) return '';
  const trimmed = val.trim();
  if (!trimmed.startsWith('{')) return val;
  try {
    const parsed = JSON.parse(trimmed) as EncryptedPayload;
    if (parsed.cipherText && parsed.iv && parsed.authTag) {
      return decryptToken(parsed);
    }
  } catch {
    // Fallback to raw value if not a valid EncryptedPayload JSON
  }
  return val;
}
