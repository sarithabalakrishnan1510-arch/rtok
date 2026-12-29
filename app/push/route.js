import { hasDb } from '../../lib/db';
import { sellerId } from '../../lib/seller';
import { session } from '../../lib/auth';
import { vapid, validSub, subscribe } from '../../lib/push';
export const dynamic = 'force-dynamic';
export async function GET() {
  if (!hasDb) return new Response('', { status: 503 });
  return Response.json({ key: (await vapid()).publicKey });
}
export async function POST(req) {
  const origin = req.headers.get('origin');
  if (!hasDb || (origin && new URL(origin).host !== req.headers.get('host'))) return new Response('', { status: 403 });
  const { role, sub } = await req.json().catch(() => ({}));
  if (!['seller', 'cust', 'admin'].includes(role) || !validSub(sub)) return new Response('', { status: 400 });
  const uid = role === 'seller' ? await sellerId() : await session(role);
  if (uid === null) return new Response('', { status: 401 });
  await subscribe(role, uid, sub);
  return Response.json({ ok: true });
}
