// Google sign-in. Only the public client ID is needed (no secret): Google posts back a signed ID token.
import crypto from 'node:crypto';
export const clientId = () => process.env.GOOGLE_CLIENT_ID || '';
export function checkToken(token, keys, aud, nonce, now = Date.now()) {
  const [h, b, s] = String(token).split('.');
  if (!s) return null;
  try {
    const head = JSON.parse(Buffer.from(h, 'base64url')), body = JSON.parse(Buffer.from(b, 'base64url'));
    const jwk = keys.find((k) => k.kid === head.kid);
    if (head.alg !== 'RS256' || !jwk) return null;
    if (!crypto.verify('RSA-SHA256', Buffer.from(h + '.' + b), crypto.createPublicKey({ key: jwk, format: 'jwk' }), Buffer.from(s, 'base64url'))) return null;
    if (!['accounts.google.com', 'https://accounts.google.com'].includes(body.iss) || body.aud !== aud || body.exp * 1000 < now || !nonce || body.nonce !== nonce || !body.sub) return null;
    return body;
  } catch { return null; }
}
export const safeNext = (p) => (/^\/(?![\/\\])[\w\-\/?=&.]*$/.test(p || '') ? p : '/account');
