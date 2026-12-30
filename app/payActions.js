'use server';
import crypto from 'crypto';
import { q, hasDb } from '../lib/db';
import { commission, getProduct } from '../lib/data';
import { customer } from '../lib/customer';
import { clientId } from '../lib/google';
import { clean, int } from '../lib/util';
import { addrFrom, saveAddress } from '../lib/addressSave';
import { onlineOn, rzp, sign, same, finalise } from '../lib/pay';

// prices are always calculated here; only product ids and quantities come from the browser
export async function startPayment(f) {
  if (!hasDb || !onlineOn()) return { error: 'closed' };
  const a = addrFrom(f);
  let items = []; try { items = JSON.parse(String(f.get('items'))).slice(0, 20); } catch {}
  if (!a || !items.length) return { error: 'bad' };
  const me = await customer();
  if (!me && clientId()) return { error: 'needlogin' };
  const pct = await commission(), note = clean(f.get('note'), 200), lines = [], want = {};
  for (const it of items) {
    const p = await getProduct(int(it.id, 1, 2e9)); const qty = int(it.qty, 1, 20);
    const v = p?.sizes[int(it.size || 0, 0, 2) ?? 9];
    if (!p || !v || qty === null) continue;
    const key = p.id + ':' + v.unit;
    want[key] = (want[key] || 0) + qty;
    if (!p.made_to_order && want[key] > v.stock) return { error: 'stock' };
    lines.push({ code: 'RT' + crypto.randomBytes(5).toString('hex').toUpperCase(), seller_id: p.seller_id, product_id: p.id, name: p.name, made_to_order: p.made_to_order, qty, price: v.price, ship: v.ship ?? p.ship, commission: (v.price - v.amount) * qty,
      buyer: a.buyer, phone: a.phone, address: a.address, pincode: a.pincode, unit: v.unit, note });
  }
  if (!lines.length) return { error: 'stock' };
  const amount = lines.reduce((s, l) => s + l.price * l.qty + l.ship, 0);
  let o;
  try { o = await rzp('/orders', { amount: amount * 100, currency: 'INR', receipt: lines[0].code, payment_capture: 1 }); }
  catch (e) { console.error(e.message); return { error: 'gateway' }; }
  await q('insert into checkouts(rzp_id,amount,data,customer_id) values($1,$2,$3,$4)', [o.id, amount, JSON.stringify(lines), me?.id ?? null]);
  if (me) await saveAddress(me.id, a);
  return { key: process.env.RAZORPAY_KEY_ID, orderId: o.id, amount: amount * 100, name: a.buyer, contact: a.phone, email: me?.email || '' };
}
export async function confirmPayment(orderId, paymentId, signature) {
  orderId = clean(orderId, 60); paymentId = clean(paymentId, 60);
  if (!hasDb || !onlineOn() || !same(sign(orderId + '|' + paymentId, process.env.RAZORPAY_KEY_SECRET), signature)) return { error: 'gateway' };
  try { const codes = await finalise(orderId, paymentId); return codes ? { codes } : { error: 'gateway' }; }
  catch (e) { console.error('confirm', e.message); return { error: 'later' }; }
}
