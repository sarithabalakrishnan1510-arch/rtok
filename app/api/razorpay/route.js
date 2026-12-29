// Razorpay calls this after a payment, so an order is not lost if the buyer's phone closes too early.
import { hasDb } from '../../../lib/db';
import { onlineOn, sign, same, finalise } from '../../../lib/pay';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!hasDb || !onlineOn() || !secret) return new Response('Not found', { status: 404 });
  const raw = await req.text();
  if (!same(sign(raw, secret), req.headers.get('x-razorpay-signature') || '')) return new Response('Bad signature', { status: 400 });
  let e; try { e = JSON.parse(raw); } catch { return new Response('Bad body', { status: 400 }); }
  const p = e.payload?.payment?.entity;
  if (['payment.captured', 'order.paid'].includes(e.event) && p?.order_id) {
    try { await finalise(p.order_id, p.id); } catch (err) { console.error('webhook', err.message); return new Response('Retry', { status: 500 }); }
  }
  return new Response('ok');
}
