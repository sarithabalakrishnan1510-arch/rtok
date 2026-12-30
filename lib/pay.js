// Razorpay. The keys are set by the owner in the hosting settings; without them ordering stays closed.
import crypto from 'crypto';
import { q } from './db';
import { notify } from './push';
import { moveStock, sizeList } from './stock';

export const onlineOn = () => !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
export const testMode = () => String(process.env.RAZORPAY_KEY_ID || '').startsWith('rzp_test_');
export const sign = (text, secret) => crypto.createHmac('sha256', secret).update(text).digest('hex');
export const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

export async function rzp(path, body) {
  const auth = Buffer.from(process.env.RAZORPAY_KEY_ID + ':' + process.env.RAZORPAY_KEY_SECRET).toString('base64');
  const r = await fetch('https://api.razorpay.com/v1' + path, { method: body ? 'POST' : 'GET', headers: { authorization: 'Basic ' + auth, 'content-type': 'application/json' }, body: body && JSON.stringify(body), cache: 'no-store', signal: AbortSignal.timeout(15000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('razorpay ' + r.status + ' ' + (j.error?.description || ''));
  return j;
}

// Turns a paid checkout into orders. Safe to call more than once (the browser and the webhook both call it).
export async function finalise(rzpId, payId) {
  const [c] = await q('select * from checkouts where rzp_id=$1', [rzpId]);
  if (!c) return null;
  const pay = await rzp('/payments/' + encodeURIComponent(payId));
  if (pay.order_id !== rzpId || pay.amount !== c.amount * 100) return null;
  if (pay.status === 'authorized') await rzp(`/payments/${encodeURIComponent(payId)}/capture`, { amount: pay.amount, currency: 'INR' });
  else if (pay.status !== 'captured') return null;
  const lines = JSON.parse(c.data);
  for (const l of lines) {
    const [o] = await q(`insert into orders(code,seller_id,product_id,qty,price,ship,commission,buyer,phone,address,pincode,unit,note,customer_id,pay_id) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) on conflict(code) do nothing returning id`,
      [l.code, l.seller_id, l.product_id, l.qty, l.price, l.ship, l.commission, l.buyer, l.phone, l.address, l.pincode, l.unit, l.note, c.customer_id, payId]);
    if (!o) continue;
    if (!l.made_to_order) {
      // paid for something that sold out in the meantime: the admin sees it as a complaint and can refund
      if (!(await moveStock(l.product_id, l.unit, -l.qty))) await q('update orders set complaint=$1 where id=$2', ['Paid, but stock ran out. Call the customer or cancel and refund.', o.id]);
      else await tellIfSoldOut(l);
    }
    await notify('seller', l.seller_id, { title: 'പുതിയ ഓർഡർ 🛍️', body: `${l.name} × ${l.qty} · ₹${l.price * l.qty + l.ship}`, url: '/seller', tag: l.code });
  }
  return lines.map((l) => l.code);
}

// the size just ran out: ask the seller to add stock
async function tellIfSoldOut(l) {
  const [p] = await q('select p.unit, p.stock, p.sizes, s.customer_id from products p join sellers s on s.id=p.seller_id where p.id=$1', [l.product_id]);
  if (!p || sizeList(p).find((z) => z.unit === l.unit)?.stock !== 0) return;
  const msg = { title: 'സ്റ്റോക്ക് തീർന്നു ⚠️', body: `${l.name} ${l.unit}: സ്റ്റോക്ക് ചേർക്കൂ. അതുവരെ ഇത് വിൽക്കാൻ പറ്റില്ല.`, url: '/seller?tab=products&f=low', tag: `out${l.product_id}-${l.unit}` };
  await notify('seller', l.seller_id, msg);
  if (p.customer_id) await notify('cust', p.customer_id, msg);
}

// Sends an order's money back to the buyer, once only.
export async function refundOrder(id) {
  const [o] = await q(`update orders set refund_id='pending' where id=$1 and refund_id='' and pay_id<>'' and not paid returning pay_id, price*qty+ship as amount`, [id]);
  if (!o) return false;
  try {
    const r = await rzp(`/payments/${encodeURIComponent(o.pay_id)}/refund`, { amount: o.amount * 100, notes: { order: String(id) } });
    await q('update orders set refund_id=$1 where id=$2', [r.id, id]);
    return true;
  } catch (e) {
    console.error('refund', id, e.message);
    await q(`update orders set refund_id='' where id=$1`, [id]);
    return false;
  }
}
