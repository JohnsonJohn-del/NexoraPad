/**
 * Indian Commerce Data Validation Utilities
 * Specifically tailored for Indian D2C Merchants
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  normalized?: string;
}

/**
 * Validates 10-digit Indian Mobile number (starts with 6, 7, 8, or 9)
 */
export function validateIndianMobile(phone: string): ValidationResult {
  if (!phone || !phone.trim()) {
    return { isValid: false, error: 'Mobile number is required for urgent operational alerts.' };
  }

  // Strip non-digits, leading +91 or 0
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = digits.slice(1);
  }

  if (digits.length !== 10) {
    return { isValid: false, error: 'Indian mobile number must be exactly 10 digits.' };
  }

  const firstDigit = digits.charAt(0);
  if (!['6', '7', '8', '9'].includes(firstDigit)) {
    return {
      isValid: false,
      error: 'Indian mobile number must begin with 6, 7, 8, or 9.',
    };
  }

  return { isValid: true, normalized: digits };
}

/**
 * Validates Indian Permanent Account Number (PAN)
 * Format: 5 uppercase letters, 4 digits, 1 uppercase letter (AAAAA9999A)
 * 4th character represents entity type:
 * C - Company, P - Person, H - HUF, F - Firm, A - AOP, T - Trust, B - BOI, L - Local Authority, J - Artificial Juridical Person, G - Govt
 */
export function validatePAN(pan: string): ValidationResult {
  if (!pan || !pan.trim()) {
    return { isValid: false, error: 'PAN is required for tax identity verification.' };
  }

  const normalized = pan.trim().toUpperCase();

  if (normalized.length !== 10) {
    return {
      isValid: false,
      error: `PAN must be exactly 10 characters (currently ${normalized.length}).`,
    };
  }

  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  if (!panRegex.test(normalized)) {
    return {
      isValid: false,
      error: 'Invalid PAN format. Standard format is 5 letters, 4 numbers, and 1 letter (e.g. ABCDE1234F).',
    };
  }

  const fourthChar = normalized.charAt(3);
  const validEntityChars = ['C', 'P', 'H', 'F', 'A', 'T', 'B', 'L', 'J', 'G'];
  if (!validEntityChars.includes(fourthChar)) {
    return {
      isValid: false,
      error: `Invalid PAN entity character '${fourthChar}'. 4th character must reflect registered entity type (e.g. P for Individual, C for Company, F for Firm).`,
    };
  }

  return { isValid: true, normalized };
}

/**
 * Validates Indian Goods and Services Tax Identification Number (GSTIN)
 * Format: 15 alphanumeric characters:
 * - 2 digits: State code (01-38, 97, 99)
 * - 10 chars: PAN of the entity
 * - 1 char: Entity number of same PAN in the state (1-9, A-Z)
 * - 1 char: 'Z' by default
 * - 1 char: Check code (alphanumeric)
 */
export function validateGSTIN(gstin: string): ValidationResult {
  if (!gstin || !gstin.trim()) {
    return { isValid: false, error: 'GSTIN is required for tax invoice & GST breakdown.' };
  }

  const normalized = gstin.trim().toUpperCase();

  if (normalized.length !== 15) {
    return {
      isValid: false,
      error: `GSTIN must be exactly 15 characters (currently ${normalized.length}).`,
    };
  }

  const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  if (!gstinRegex.test(normalized)) {
    return {
      isValid: false,
      error: 'Invalid GSTIN structure. Expected format: 2-digit state code + 10-char PAN + 1-char entity count + "Z" + check digit (e.g. 27AAPFU0939F1ZV).',
    };
  }

  const stateCode = parseInt(normalized.slice(0, 2), 10);
  const validStateCode = (stateCode >= 1 && stateCode <= 38) || stateCode === 97 || stateCode === 99;
  if (!validStateCode) {
    return {
      isValid: false,
      error: `Invalid GST state code '${normalized.slice(0, 2)}'. Must be between 01 and 38.`,
    };
  }

  return { isValid: true, normalized };
}

/**
 * Validates store/website URL if provided
 */
export function validateStoreUrl(url: string): ValidationResult {
  if (!url || !url.trim()) {
    return { isValid: true }; // Optional field
  }

  let formatted = url.trim();
  if (!/^https?:\/\//i.test(formatted)) {
    formatted = 'https://' + formatted;
  }

  try {
    const parsed = new URL(formatted);
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return { isValid: false, error: 'Please enter a valid storefront domain (e.g. brand.com or brand.myshopify.com).' };
    }
    return { isValid: true, normalized: formatted };
  } catch {
    return { isValid: false, error: 'Please enter a valid URL.' };
  }
}
