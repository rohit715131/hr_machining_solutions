import 'server-only';
import crypto from 'node:crypto';

// Recovery codes look like K7QM-4XPA-9RTE: 12 characters from an alphabet
// without look-alikes (no 0/O, 1/I/L), about 60 bits of randomness.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function generateRecoveryCode() {
  const bytes = crypto.randomBytes(12);
  const chars = [...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join('');
  return `${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

/** Accept codes typed in any case, with or without dashes/spaces. */
export function normalizeRecoveryCode(input = '') {
  const clean = String(input).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (clean.length !== 12) return null;
  return `${clean.slice(0, 4)}-${clean.slice(4, 8)}-${clean.slice(8, 12)}`;
}

export const MAX_RECOVERY_FAILS = 5;
export const RECOVERY_LOCK_MINUTES = 15;
