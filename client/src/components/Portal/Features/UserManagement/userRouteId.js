/**
 * Deterministic SHA-256 Route ID generator for student profile URLs.
 * Creates an opaque, non-reversible hex hash from a username using the Web Crypto API.
 */
export async function generateUserRouteId(username) {
  if (!username) return "";
  const normalized = String(username).trim().toLowerCase();
  const encoded = new TextEncoder().encode(normalized);
  const hashBuffer = await crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

