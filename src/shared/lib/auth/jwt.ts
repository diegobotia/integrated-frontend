// ─── JWT client-side utilities ────────────────────────────────────────────────
// NOTE: These helpers only decode / inspect the token locally.
// Signature verification is the backend's responsibility.
// The client validates expiry so UX stays responsive (no stale-token API calls).

export interface JwtPayload {
  sub: string;        // subject — user email
  iat: number;        // issued at (Unix seconds)
  exp: number;        // expiry   (Unix seconds)
  [key: string]: unknown;
}

/**
 * Decodes the payload section of a JWT without verifying the signature.
 * Returns null if the token is missing, malformed or unparseable.
 */
export function decodeJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    // Base64url → Base64 → JSON
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const json = atob(padded);
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}

/**
 * Returns true when the token exists, is decodable, and has not expired.
 * Adds a 10-second leeway to account for clock skew.
 */
export function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  const payload = decodeJwt(token);
  if (!payload) return false;
  const nowSeconds = Math.floor(Date.now() / 1000);
  return payload.exp > nowSeconds - 10;
}

/**
 * Returns the number of seconds until the token expires.
 * Returns 0 if the token is already expired or invalid.
 */
export function tokenTtl(token: string | null): number {
  if (!token) return 0;
  const payload = decodeJwt(token);
  if (!payload) return 0;
  const remaining = payload.exp - Math.floor(Date.now() / 1000);
  return Math.max(0, remaining);
}
