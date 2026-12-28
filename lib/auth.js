import { cookies } from 'next/headers';
import crypto from 'node:crypto';
const secret = () => process.env.SESSION_SECRET || crypto.createHash('sha256').update('rtok|' + (process.env.DATABASE_URL || process.env.PGLITE_DIR || crypto.randomUUID())).digest('hex');
const sign = (s) => crypto.createHmac('sha256', secret()).update(s).digest('base64url');
const same = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };
export function hashPass(p) { const salt = crypto.randomBytes(16).toString('hex'); return salt + ':' + crypto.scryptSync(p, salt, 32).toString('hex'); }
export function checkPass(p, stored) { const [salt, h] = String(stored).split(':'); return Boolean(h) && same(h, crypto.scryptSync(p, salt, 32).toString('hex')); }
export async function setSession(role, id) {
  const body = `${role}.${id}.${Date.now() + 30 * 864e5}`;
  (await cookies()).set('rtok_' + role, body + '.' + sign(body), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' && !process.env.PGLITE_DIR, path: '/', maxAge: 30 * 86400 });
}
export async function session(role) {
  const v = (await cookies()).get('rtok_' + role)?.value; if (!v) return null;
  const [r, id, exp, sig] = v.split('.');
  if (r !== role || !sig || Number(exp) < Date.now() || !same(sig, sign(`${r}.${id}.${exp}`))) return null;
  return Number(id);
}
export async function clearSession(role) { (await cookies()).delete('rtok_' + role); }
export const adminPassOk = (p) => Boolean(process.env.ADMIN_PASSWORD) && same(crypto.createHash('sha256').update(p).digest('hex'), crypto.createHash('sha256').update(process.env.ADMIN_PASSWORD).digest('hex'));
