// Checks the Google sign-in token the Ops Console sends with each request.
import { OPS_ADMIN_EMAILS } from '../src/opsAdmins.js';

const PROJECT_ID = 'chipinntech';
const KEYS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

const fetchGoogleKeys = async () => {
  const response = await fetch(KEYS_URL, { cf: { cacheTtl: 3600, cacheEverything: true } });
  if (!response.ok) throw new Error('Could not load Google sign-in keys');
  return (await response.json()).keys;
};

const decode = (part) => Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const decodeJson = (part) => JSON.parse(new TextDecoder().decode(decode(part)));

export async function isAdminToken(token, { getKeys = fetchGoogleKeys, now = Date.now() / 1000 } = {}) {
  let header, claims, signature;
  const parts = (token || '').split('.');
  if (parts.length !== 3) return false;
  try {
    header = decodeJson(parts[0]);
    claims = decodeJson(parts[1]);
    signature = decode(parts[2]);
  } catch {
    return false;
  }
  const claimsOk =
    header.alg === 'RS256' &&
    claims.aud === PROJECT_ID &&
    claims.iss === `https://securetoken.google.com/${PROJECT_ID}` &&
    typeof claims.sub === 'string' && claims.sub !== '' &&
    claims.exp > now &&
    claims.iat <= now + 60 &&
    claims.email_verified === true &&
    OPS_ADMIN_EMAILS.includes(String(claims.email).toLowerCase());
  if (!claimsOk) return false;

  const jwk = (await getKeys()).find((key) => key.kid === header.kid);
  if (!jwk) return false;
  const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e }, algorithm, false, ['verify']);
  return crypto.subtle.verify(algorithm, key, signature, new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
}
