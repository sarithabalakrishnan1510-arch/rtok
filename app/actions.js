'use server';
import { moveStock, setStock } from '../lib/stock';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { q, hasDb } from '../lib/db';
import { hashPass, checkPass, setSession, session, clearSession, adminPassOk } from '../lib/auth';
import { customer, addresses } from '../lib/customer';
import { notify, unsubscribe } from '../lib/push';
import { addrFrom, saveAddress } from '../lib/addressSave';
import { refundOrder } from '../lib/pay';
import { ready } from '../lib/payout';
import { sellerId } from '../lib/seller';
import { allCats } from '../lib/cats';
import { DISTRICTS, FOOD, DOCS, isFoodCat, isOther, clean, int, phone, youtubeId, json } from '../lib/util';
import { readSeller, sellerArgs, sellerSql } from '../lib/sellerInput';
import { createProduct } from '../lib/product';

const back = (path, msg) => redirect(path + (path.includes('?') ? '&' : '?') + 'm=' + msg);
const need = async (role, path) => { const id = role === 'seller' ? await sellerId() : await session(role); if (id === null) redirect(path); return id; };

// returns { err } so that the long form keeps what was typed
export async function register(f) {
  if (!hasDb) return { err: 'nodb' };
  const me = await customer();
  if (!me) redirect('/seller');
  // only a rejected application may be sent again; it keeps its documents unless new photos are chosen
  const [prev] = await q('select id, status from sellers where customer_id=$1', [me.id]);
  if (prev && prev.status !== 'rejected') redirect('/seller');
  const have = prev ? (await q('select kind from seller_docs where seller_id=$1', [prev.id])).map((d) => d.kind) : [];
  const x = readSeller(f, { fallbackName: clean(me.name || me.email, 80), have });
  if (x.err) return x;
  if (f.get('agree1') !== 'on' || f.get('agree2') !== 'on') return { err: 'agree' };
  const { shop, ph, place, district } = x;
  if (prev && (await q('select 1 from sellers where phone=$1 and id<>$2', [ph, prev.id])).length) return { err: 'exists' };
  const head = prev
    ? `update sellers set name=$1,shop=$2,phone=$3,district=$4,place=$5,fssai=$6,gst=$7,story=$8,status='pending',reason='',created=now() where id=$9 and status='rejected' returning id`
    : `insert into sellers(name,shop,phone,pass,district,place,fssai,gst,story,customer_id) values($1,$2,$3,'',$4,$5,$6,$7,$8,$9) on conflict do nothing returning id`;
  const args = sellerArgs(x, prev ? prev.id : me.id);
  const r = await q(sellerSql(head, x, args), args);
  if (!r.length) return { err: 'exists' };
  await notify('admin', 1, { title: 'പുതിയ സെല്ലർ അപേക്ഷ', body: `${shop} · ${place}, ${district}`, url: '/admin', tag: 'seller' + r[0].id });
  redirect('/seller');
}
export async function login(f) {
  if (!hasDb) back('/seller', 'nodb');
  const [s] = await q('select id, pass from sellers where phone=$1', [phone(f.get('phone'))]);
  if (!s || !checkPass(String(f.get('pass') || '').slice(0, 100), s.pass)) { await new Promise((r) => setTimeout(r, 800)); back('/seller', 'login'); }
  await setSession('seller', s.id); redirect('/seller');
}
export async function logout() { await unsubscribe('seller'); await clearSession('seller'); redirect('/seller'); }

export async function addProduct(f) {
  const sid = await need('seller', '/seller');
  const [s] = await q('select status, fssai from sellers where id=$1', [sid]);
  if (s?.status !== 'live') back('/seller?tab=products', 'wait');
  const err = await createProduct(f, sid, s.fssai, 'pending');
  if (err) back('/seller?tab=products&add=1', err);
  back('/seller?tab=products', 'added');
}
// a seller may change or remove a product only until the admin approves it
export async function updateProduct(f) {
  const sid = await need('seller', '/seller'), id = int(f.get('id'), 1, 2e9);
  const [s] = await q('select status, fssai from sellers where id=$1', [sid]);
  if (s?.status !== 'live') back('/seller?tab=products', 'wait');
  const err = await createProduct(f, sid, s.fssai, 'pending', id);
  if (err) back('/seller?tab=products&edit=' + id, err);
  // a corrected product goes to the admin again
  await q(`update products set status='pending', reason='' where id=$1 and seller_id=$2 and status='rejected'`, [id, sid]);
  revalidatePath('/', 'layout');
  back('/seller?tab=products', 'saved');
}
export async function deleteProduct(f) {
  const sid = await need('seller', '/seller');
  await q(`delete from products where id=$1 and seller_id=$2 and status in ('pending','rejected') and not exists(select 1 from orders o where o.product_id=products.id) and not exists(select 1 from reviews r where r.product_id=products.id)`, [int(f.get('id'), 1, 2e9), sid]);
  revalidatePath('/', 'layout');
  back('/seller?tab=products', 'deleted');
}
export async function ship(f) {
  const sid = await need('seller', '/seller');
  const courier = clean(f.get('courier'), 60), tracking = clean(f.get('tracking'), 60);
  if (!courier || !tracking) back('/seller?tab=orders', 'bad');
  const [o] = await q(`update orders set courier=$1, tracking=$2, status='shipped' where id=$3 and seller_id=$4 and status in ('new','shipped') returning code, customer_id, product_id`, [courier, tracking, int(f.get('id'), 1, 2e9), sid]);
  if (o?.customer_id) {
    const [p] = await q('select name from products where id=$1', [o.product_id]);
    await notify('cust', o.customer_id, { title: 'താങ്കളുടെ ഓർഡർ അയച്ചു 🚚', body: `${p.name}\n${courier}: ${tracking}`, url: '/account/orders', tag: o.code });
  }
  back('/seller?tab=orders', 'saved');
}

export async function saveAddressForm(f) {
  const me = await customer();
  if (!me) redirect('/account');
  const a = addrFrom(f);
  if (!a || !(await saveAddress(me.id, a, int(f.get('id') || 0, 1, 2e9)))) back('/account/addresses', 'bad');
  back('/account/addresses', 'saved');
}
export async function useAddress(f) {
  const me = await customer();
  if (me) await q('update addresses set created=now() where id=$1 and customer_id=$2', [int(f.get('id'), 1, 2e9), me.id]);
  revalidatePath('/account/addresses');
}
export async function savePhoto(f) {
  const me = await customer();
  if (!me) redirect('/account');
  const raw = String(f.get('photo') || ''), m = raw.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/);
  if (raw && (!m || m[1].length > 300000)) back('/account', 'bad');
  await q('update customers set photo=$1, photo_v=$2 where id=$3', [m ? m[1] : '', m ? (me.photo_v % 1e9) + 1 : 0, me.id]);
  revalidatePath('/', 'layout');
}
export async function delAddress(f) {
  const me = await customer();
  if (me) await q('delete from addresses where id=$1 and customer_id=$2', [int(f.get('id'), 1, 2e9), me.id]);
  revalidatePath('/account/addresses');
}
export async function custLogout() { await unsubscribe('seller'); await unsubscribe('cust'); await clearSession('seller'); await clearSession('cust'); redirect('/account'); }

export async function addReview(f) {
  const code = clean(f.get('code'), 20).toUpperCase(), ph = phone(f.get('phone')), stars = int(f.get('stars'), 1, 5);
  const [o] = hasDb ? await q(`select id, product_id, buyer from orders where code=$1 and phone=$2 and status='delivered'`, [code, ph]) : [];
  if (!o || stars === null) back('/track', 'bad');
  await q('insert into reviews(order_id,product_id,stars,body,name) values($1,$2,$3,$4,$5) on conflict(order_id) do nothing', [o.id, o.product_id, stars, clean(f.get('body'), 500), o.buyer.split(' ')[0]]);
  back('/track', 'thanks');
}

export async function complain(f) {
  const code = clean(f.get('code'), 20).toUpperCase(), ph = phone(f.get('phone')), text = clean(f.get('text'), 600);
  if (!hasDb || !text) back('/track', 'bad');
  await q(`update orders set complaint=$1, complaint_done=false where code=$2 and phone=$3 and status in ('shipped','delivered')`, [text, code, ph]);
  back(`/track?code=${encodeURIComponent(code)}&phone=${ph}`, 'saved');
}

// the owner sets the password on the first visit; only its hash is stored
export async function adminSetup(f) {
  const pass = String(f.get('pass') || '');
  if (!hasDb || process.env.ADMIN_PASSWORD || pass.length < 10 || pass.length > 100) back('/admin', 'short');
  const r = await q(`insert into settings(key,value) values('admin',$1) on conflict(key) do nothing returning key`, [hashPass(pass)]);
  if (!r.length) back('/admin', 'login');
  await setSession('admin', 1); redirect('/admin');
}
export async function adminLogin(f) {
  const pass = String(f.get('pass') || '').slice(0, 100);
  const [a] = hasDb && !process.env.ADMIN_PASSWORD ? await q(`select value from settings where key='admin'`) : [];
  if (!(a ? checkPass(pass, a.value) : adminPassOk(pass))) { await new Promise((r) => setTimeout(r, 1500)); back('/admin', 'login'); }
  await setSession('admin', 1); redirect('/admin');
}
// approve, reject (with a reason) or block a seller, and tell them on their phone
async function decideSeller(id, to, f) {
  const [s] = await q('select s.*, (select count(*)::int from seller_kyc k where k.seller_id=s.id) kyc from sellers s where s.id=$1', [id]);
  if (!s) return;
  let reason = '';
  if (to === 'live') {
    if (s.status === 'pending') {
      const need = s.kyc ? ['phone', 'addr', 'pan', 'acc', ...(s.fssai ? ['fssai'] : [])] : ['phone'];
      if (need.some((k) => f.get('ck_' + k) !== 'on')) back(`/admin?tab=sellers&app=${id}`, 'checks');
    } else if (s.status !== 'blocked') return;
  } else if (to === 'rejected') {
    reason = clean(f.get('reason'), 300);
    if (s.status !== 'pending') return;
    if (!reason) back(`/admin?tab=sellers&app=${id}`, 'reason');
  } else if (to !== 'blocked') return;
  await q('update sellers set status=$1, reason=$2 where id=$3', [to, reason, id]);
  const [title, body] = to === 'live' ? ['Your RTOK shop is approved ✓', `${s.shop}: you can add products now.`]
    : to === 'rejected' ? ['RTOK application needs a correction', reason] : ['Your RTOK shop is blocked', s.shop];
  const msg = { title, body, url: '/seller', tag: 'sellerstatus' + id };
  await notify('seller', id, msg);
  if (s.customer_id) await notify('cust', s.customer_id, msg);
}
// an unlisted ("Other") product is moved to a listed or new category when it is approved; food stays food
async function placeOther(id, f) {
  const [p] = await q('select category from products where id=$1', [id]);
  if (!p || !isOther(p.category)) return;
  const food = p.category === 'otherf', ml = clean(f.get('newml'), 30);
  let to = clean(f.get('cat'), 12);
  if (ml) {
    await q('insert into categories(ml,en,food) values($1,$2,$3) on conflict(ml) do nothing', [ml, clean(f.get('newen'), 30), food]);
    const [c] = await q('select id, food from categories where ml=$1', [ml]);
    if (c) to = (c.food ? 'cf' : 'c') + c.id;
  }
  if (!to || isFoodCat(to) !== food || !(await allCats()).some((c) => c[0] === to)) return;
  await q('update products set category=$1 where id=$2', [to, id]);
  revalidatePath('/', 'layout');
}
// approve, send back with the reason, or block a product, and tell the seller on their phone
async function decideProduct(id, to, f) {
  const reason = to === 'rejected' ? clean(f.get('reason'), 300) : '';
  if (to === 'rejected' && !reason) back(`/admin?tab=products&view=${id}`, 'reason');
  const [p] = await q(`update products set status=$1, reason=$2 where id=$3 and ($1<>'rejected' or status='pending') returning name, seller_id`, [to, reason, id]);
  if (!p) return;
  if (to === 'live') await placeOther(id, f);
  const [title, body] = to === 'live' ? ['ഉൽപ്പന്നം അംഗീകരിച്ചു ✓', p.name] : to === 'rejected' ? ['ഉൽപ്പന്നം തിരുത്തണം', `${p.name}: ${reason}`] : ['ഉൽപ്പന്നം തടഞ്ഞു', p.name];
  const msg = { title, body, url: '/seller?tab=products', tag: 'product' + id };
  await notify('seller', p.seller_id, msg);
  const [s] = await q('select customer_id from sellers where id=$1', [p.seller_id]);
  if (s?.customer_id) await notify('cust', s.customer_id, msg);
}
export async function adminStock(f) {
  await need('admin', '/admin');
  const id = int(f.get('id'), 1, 2e9), n = int(f.get('n'), 0, 10000);
  if (n !== null) await setStock(id, String(f.get('unit') || ''), n);
  revalidatePath('/', 'layout');
}
export async function adminSet(f) {
  await need('admin', '/admin');
  const kind = f.get('kind'), id = int(f.get('id'), 1, 2e9), to = clean(f.get('to'), 20);
  if (kind === 'seller') {
    await decideSeller(id, to, f);
    // from the application page, go back to the seller list
    if (f.get('from') === 'app') { revalidatePath('/admin'); back('/admin?tab=sellers', 'saved'); }
  }
  if (kind === 'product' && ['live', 'blocked', 'rejected'].includes(to)) {
    await decideProduct(id, to, f);
    if (f.get('from') === 'view') { revalidatePath('/', 'layout'); back('/admin?tab=products', 'saved'); }
  }
  if (kind === 'order' && ['delivered', 'cancelled'].includes(to)) {
    // a paid order that is cancelled goes back to the buyer first; if the refund fails the order stays as it is
    if (to === 'cancelled') {
      const [x] = await q(`select pay_id, refund_id from orders where id=$1 and status in ('new','shipped')`, [id]);
      if (x?.pay_id && !x.refund_id && !(await refundOrder(id))) back('/admin?tab=orders', 'norefund');
    }
    const [o] = await q(`update orders set status=$1, delivered_at=case when $1='delivered' then now() end where id=$2 and status in ('new','shipped') returning product_id, qty, complaint, unit`, [to, id]);
    // an order that never took stock (sold out while paying) gives none back
    if (o && to === 'cancelled' && !o.complaint.startsWith('Paid, but stock ran out')) {
      const [m] = await q('select made_to_order from products where id=$1', [o.product_id]);
      if (m && !m.made_to_order) await moveStock(o.product_id, o.unit, o.qty);
    }
  }
  if (kind === 'category') {
    const ml = clean(f.get('ml'), 30);
    if (ml) await q('insert into categories(ml,en,food) values($1,$2,$3) on conflict(ml) do nothing', [ml, clean(f.get('en'), 30), f.get('food') === 'on']);
    revalidatePath('/', 'layout');
  }
  // the admin has sent the money by bank transfer: mark exactly the orders that were shown
  if (kind === 'payout') {
    const ids = String(f.get('ids') || '').split(',').map((x) => int(x, 1, 2e9)).filter(Boolean).slice(0, 500);
    const rows = ids.length ? await q(`update orders o set paid=true, paid_at=now(), utr=$1 where o.seller_id=$2 and o.id = any(string_to_array($3, ',')::int[]) and ${ready} returning o.price*o.qty+o.ship-o.commission as v`, [clean(f.get('utr'), 40), id, ids.join(',')]) : [];
    const [s] = rows.length ? await q('select id, customer_id from sellers where id=$1', [id]) : [];
    if (s) await notify('seller', s.id, { title: 'RTOK പണം അയച്ചു 💰', body: `₹${rows.reduce((a, x) => a + x.v, 0)}`, url: '/seller?tab=money', tag: 'payout' + Date.now() });
    back('/admin?tab=payments', 'saved');
  }
  // complaint settled: by talking to the buyer, or by returning the money
  if (kind === 'solved') await q('update orders set complaint_done=true where id=$1', [id]);
  if (kind === 'refund') {
    if (!(await refundOrder(id))) back('/admin?tab=orders&f=complaint', 'norefund');
    await q('update orders set complaint_done=true where id=$1', [id]);
  }
  if (kind === 'sellerpct') { const n = to === '' ? null : int(to, 0, 50); if (to === '' || n !== null) await q('update sellers set pct=$1 where id=$2', [n, id]); revalidatePath('/', 'layout'); }
  if (kind === 'review') { await q('update reviews set hidden=$1 where order_id=$2', [to === 'hide', id]); revalidatePath('/', 'layout'); }
  if (kind === 'banner') { await q(`insert into settings(key,value) values('banner',$1) on conflict(key) do update set value=$1`, [clean(f.get('text'), 120)]); revalidatePath('/', 'layout'); }
  if (kind === 'message') {
    const text = clean(f.get('text'), 200);
    if (!text) back('/admin?tab=more', 'bad');
    const rows = await q(`select id, customer_id from sellers where status='live'`);
    const msg = { title: 'RTOK', body: text, url: '/seller', tag: 'msg' + Date.now() };
    for (const s of rows) { await notify('seller', s.id, msg); }
    back('/admin?tab=more', 'sent');
  }
  if (kind === 'commission') { const n = int(to, 0, 50); if (n !== null) await q(`insert into settings(key,value) values('commission',$1) on conflict(key) do update set value=$1`, [String(n)]); }
  revalidatePath('/admin');
}
