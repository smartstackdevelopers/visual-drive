/**
 * VisualDrive 2.0 — Shared Input Validation Utilities
 */

/**
 * Validates UK Outcode / Postcode format (e.g. SW1A 1AA, EC1V 2NX, M1 1AE)
 */
export function isValidUKPostcode(postcode: string): boolean {
  if (!postcode) return false;
  const ukPostcodeRegex =
    /^([Gg][Ii][Rr]\s?0[Aa]{2})|((([A-Za-z][0-9]{1,2})|(([A-Za-z][A-Ha-hJ-Yj-y][0-9]{1,2})|(([A-Za-z][0-9][A-Za-z])|([A-Za-z][A-Ha-hJ-Yj-y][0-9][A-Za-z]?))))\s?[0-9][A-Za-z]{2})$/;
  return ukPostcodeRegex.test(postcode.trim());
}

/**
 * Validates UK Mobile and Landline phone numbers (e.g. 07123456789, +447123456789)
 */
export function isValidUKPhone(phone: string): boolean {
  if (!phone) return false;
  const ukPhoneRegex = /^(?:(?:\+44\s?|0)(?:7\d{3}\s?\d{6}|[123]\d{2}\s?\d{3}\s?\d{4}))$/;
  return ukPhoneRegex.test(phone.trim().replace(/\s+/g, ""));
}

/**
 * Standard email format check
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim().toLowerCase());
}

/**
 * Sanitizes string inputs to prevent script injections
 */
export function sanitizeString(input?: string | null): string {
  if (!input) return "";
  return input.trim().replace(/[<>]/g, "");
}
