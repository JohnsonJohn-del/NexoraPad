/**
 * Utility functions for NexoraPad
 */

export type ClassValue = string | number | boolean | undefined | null | bigint | Record<string, boolean | undefined | null>;

export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).map(String).join(' ');
}

/**
 * Mask sensitive identifiers for review screen (e.g. GSTIN/PAN)
 */
export function maskIdentifier(value: string | undefined | null): string {
  if (!value) return '—';
  const clean = value.trim();
  if (clean.length <= 4) return clean;
  const lastFour = clean.slice(-4);
  const maskedLength = clean.length - 4;
  return '•'.repeat(maskedLength) + lastFour;
}

/**
 * Format Indian Mobile number: +91 XXXXX XXXXX or normalized 10 digits
 */
export function formatIndianPhone(phone: string | undefined | null): string {
  if (!phone) return '—';
  const digits = phone.replace(/\D/g, '').slice(-10);
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return phone;
}
