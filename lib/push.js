// Phone notifications (Web Push). The site makes its own key pair once and keeps it in the database.
import webpush from 'web-push';
import { cookies } from 'next/headers';
import { q } from './db';

let cached;
export async function vapid() {
  if (cached) return cached;
  const k = webpush.generateVAPIDKeys();
  await q(`insert into settings(key,value) values('vapid',$1) on conflict(key) do nothing`, [JSON.stringify(k)]);
  return (cached = JSON.parse((await q(`select value from settings where key='vapid'`))[0].value));
}
// only the browsers' own push services, never any other address
const HOSTS = /(^|\.)(googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
export const validSub = (s) => {
  try { const u = new URL(s.endpoint); return u.protocol === 'https:' && HOSTS.test(u.hostname) && s.endpoint.length < 1000 && typeof s.keys.p256dh === 'string' && typeof s.keys.auth === 'string'; } catch { return false; }
};
async function send(row, keys, msg) {
  try {
    await webpush.sendNotification(JSON.parse(row.sub), JSON.stringify(msg), { TTL: 86400, urgency: 'high', timeout: 5000, vapidDetails: { subject: 'mailto:metromium@gmail.com', ...keys } });
  } catch (e) {
    if (e.statusCode === 404 || e.statusCode === 410) await q('delete from push_subs where endpoint=$1', [row.endpoint]);
    else console.error('push', e.statusCode || e.message);
  }
}
// a failed notification must never stop an order
export async function notify(role, uid, msg) {
  try {
    const rows = await q('select endpoint, sub from push_subs where role=$1 and uid=$2 order by created desc limit 10', [role, uid]);
    if (!rows.length) return;
    const keys = await vapid();
    await Promise.all(rows.map((r) => send(r, keys, msg)));
  } catch (e) { console.error('push', e.message); }
}
export async function subscribe(role, uid, sub) {
  const value = JSON.stringify({ endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } });
  const old = await q('select 1 from push_subs where endpoint=$1 and role=$2 and uid=$3', [sub.endpoint, role, uid]);
  await q('insert into push_subs(endpoint,role,uid,sub) values($1,$2,$3,$4) on conflict(endpoint,role) do update set uid=$3, sub=$4', [sub.endpoint, role, uid, value]);
  (await cookies()).set('rtok_push', sub.endpoint, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' && !process.env.PGLITE_DIR, path: '/', maxAge: 365 * 86400 });
  if (!old.length) await send({ endpoint: sub.endpoint, sub: value }, await vapid(), { title: 'RTOK', body: 'നോട്ടിഫിക്കേഷൻ ഓണായി ✓', tag: 'welcome', url: '/' });
}
// on logout this phone stops getting that account's messages
export async function unsubscribe(role) {
  const e = (await cookies()).get('rtok_push')?.value;
  if (e) await q('delete from push_subs where endpoint=$1 and role=$2', [e, role]);
}
