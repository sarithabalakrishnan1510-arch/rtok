'use server';
import crypto from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { q, hasDb } from '../lib/db';
import { hashPass, checkPass, setSession, session, clearSession, adminPassOk } from '../lib/auth';
import { getProduct, commission } from '../lib/data';
import { customer, addresses } from '../lib/customer';
import { clientId } from '../lib/google';
import { notify, unsubscribe } from '../lib/push';
import { TYPES, MAX_ADDRESSES } from '../lib/address';
import { sellerId } from '../lib/seller';
import { allCats } from '../lib/cats';
import { DISTRICTS, FOOD, SELLS, DOCS, clean, int, phone, youtubeId, json } from '../lib/util';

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
  const v = (k, max = 80) => clean(f.get(k), max);
  const code = (k) => v(k, 40).replace(/[\s-]/g, '').toUpperCase();
  const name = v('name') || clean(me.name || me.email, 80), shop = v('shop'), ph = phone(f.get('phone')), wa = f.get('whatsapp') ? phone(f.get('whatsapp')) : '';
  const cats = [...new Set(f.getAll('cats').map(String))].filter((k) => SELLS.some((c) => c[0] === k));
  const other = cats.includes('other') ? v('other', 40) : '';
  const house = v('house', 150), place = v('place'), district = v('district'), pincode = v('pincode', 6);
  const pan = code('pan'), gstType = f.get('gstType') === 'enrol' ? 'enrol' : 'gstin', gst = code('gst'), fssai = code('fssai');
  const accName = v('accName'), accNo = code('accNo'), accNo2 = code('accNo2'), ifsc = code('ifsc'), upi = v('upi');
  if (!shop) return { err: 'shop' };
  if (!ph || (f.get('whatsapp') && !wa)) return { err: 'phone' };
  if (!cats.length || (cats.includes('other') && !other)) return { err: 'cats' };
  if (!house || !place || !DISTRICTS.includes(district) || !/^\d{6}$/.test(pincode)) return { err: 'addr' };
  if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(pan)) return { err: 'pan' };
  if (!/^[A-Z0-9]{15}$/.test(gst)) return { err: 'gst' };
  const food = cats.some((c) => FOOD.includes(c));
  if ((food && !fssai) || (fssai && !/^\d{14}$/.test(fssai))) return { err: 'fssai' };
  if (!accName || !/^\d{9,18}$/.test(accNo)) return { err: 'acc' };
  if (accNo !== accNo2) return { err: 'acc2' };
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) return { err: 'ifsc' };
  if (upi && !/^[\w.\-]{2,}@[A-Za-z][\w.\-]+$/.test(upi)) return { err: 'upi' };
  const docs = {};
  for (const k of DOCS) {
    const m = String(f.get('doc_' + k) || '').match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/);
    if (m && m[1].length < 900000) docs[k] = m[1];
  }
  if (['pan', 'cheque', 'address', 'sign'].some((k) => !docs[k] && !have.includes(k))) return { err: 'docs' };
  if (f.get('agree1') !== 'on' || f.get('agree2') !== 'on') return { err: 'agree' };
  // one statement: the seller, the private details and the photos are saved together or not at all
  const args = [name, shop, ph, district, place, fssai, gst, v('story', 600), prev ? prev.id : me.id,
    wa || '', JSON.stringify(cats), other, house, pincode, pan, gstType, accName, accNo, ifsc, upi];
  const rows = Object.entries(docs).map(([k, d]) => { args.push(k, d); return `($${args.length - 1}::text,$${args.length}::text)`; });
  if (prev && (await q('select 1 from sellers where phone=$1 and id<>$2', [ph, prev.id])).length) return { err: 'exists' };
  const head = prev
    ? `update sellers set name=$1,shop=$2,phone=$3,district=$4,place=$5,fssai=$6,gst=$7,story=$8,status='pending',reason='',created=now() where id=$9 and status='rejected' returning id`
    : `insert into sellers(name,shop,phone,pass,district,place,fssai,gst,story,customer_id) values($1,$2,$3,'',$4,$5,$6,$7,$8,$9) on conflict do nothing returning id`;
  const r = await q(`with s as (${head}),
    k as (insert into seller_kyc(seller_id,whatsapp,cats,other_cat,house,pincode,pan,gst_type,acc_name,acc_no,ifsc,upi) select id,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20 from s
      on conflict(seller_id) do update set whatsapp=$10,cats=$11,other_cat=$12,house=$13,pincode=$14,pan=$15,gst_type=$16,acc_name=$17,acc_no=$18,ifsc=$19,upi=$20)${rows.length ? `,
    d as (insert into seller_docs(seller_id,kind,data) select s.id, x.kind, x.data from s, (values ${rows.join(',')}) as x(kind,data) on conflict(seller_id,kind) do update set data=excluded.data)` : ''}
    select id from s`, args);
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
  if (s?.status !== 'live') back('/seller', 'wait');
  const name = clean(f.get('name'), 80), category = clean(f.get('category')), unit = clean(f.get('unit'), 30), description = clean(f.get('description'), 1500);
  const amount = int(f.get('amount'), 1, 100000), ship = int(f.get('ship'), 0, 5000), mrp = int(f.get('mrp') || 0, 0, 200000), stock = int(f.get('stock') || 0, 0, 10000);
  const link = clean(f.get('video'), 200), video = youtubeId(link);
  const sizes = [];
  for (const i of [2, 3]) {
    const u = clean(f.get('unit' + i), 30), a = int(f.get('amount' + i) || 0, 0, 100000), m = int(f.get('mrp' + i) || 0, 0, 200000);
    if (u && a && m !== null) sizes.push({ unit: u, amount: a, mrp: m });
  }
  if (sizes.length && !unit) back('/seller', 'bad');
  const specs = JSON.stringify({ ingredients: clean(f.get('ingredients'), 200), pack: clean(f.get('pack'), 80), best: clean(f.get('best'), 80) });
  if (!name || !(await allCats()).some((c) => c[0] === category) || amount === null || ship === null || mrp === null || stock === null) back('/seller', 'bad');
  if (link && !video) back('/seller', 'video');
  if (FOOD.includes(category) && !s.fssai) back('/seller', 'fssai');
  const photos = [];
  for (const d of f.getAll('photo').slice(0, 3)) {
    const m = String(d).match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/);
    if (m && m[1].length < 900000) photos.push(m[1]);
  }
  if (!photos.length) back('/seller', 'photo');
  const [p] = await q(`insert into products(seller_id,name,category,unit,amount,mrp,ship,stock,made_to_order,description,video,sizes,specs) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) returning id`,
    [sid, name, category, unit, amount, mrp, ship, stock, f.get('mto') === 'on', description, video, JSON.stringify(sizes), specs]);
  for (let i = 0; i < photos.length; i++) await q(`insert into photos(product_id,n,mime,data) values($1,$2,'image/jpeg',$3)`, [p.id, i, photos[i]]);
  back('/seller', 'added');
}
export async function setStock(f) {
  const sid = await need('seller', '/seller');
  const stock = int(f.get('stock'), 0, 10000);
  if (stock !== null) await q('update products set stock=$1 where id=$2 and seller_id=$3', [stock, int(f.get('id'), 1, 2e9), sid]);
  revalidatePath('/seller');
}
export async function ship(f) {
  const sid = await need('seller', '/seller');
  const courier = clean(f.get('courier'), 60), tracking = clean(f.get('tracking'), 60);
  if (!courier || !tracking) back('/seller', 'bad');
  const [o] = await q(`update orders set courier=$1, tracking=$2, status='shipped' where id=$3 and seller_id=$4 and status in ('new','shipped') returning code, customer_id, product_id`, [courier, tracking, int(f.get('id'), 1, 2e9), sid]);
  if (o?.customer_id) {
    const [p] = await q('select name from products where id=$1', [o.product_id]);
    await notify('cust', o.customer_id, { title: 'താങ്കളുടെ ഓർഡർ അയച്ചു 🚚', body: `${p.name}\n${courier}: ${tracking}`, url: '/account/orders', tag: o.code });
  }
  back('/seller', 'saved');
}

const addrFrom = (f) => {
  const a = { type: clean(f.get('type'), 10), buyer: clean(f.get('buyer'), 80), phone: phone(f.get('phone')), house: clean(f.get('house'), 80), street: clean(f.get('street'), 100),
    area: clean(f.get('area'), 80), landmark: clean(f.get('landmark'), 80), city: clean(f.get('city'), 60), district: clean(f.get('district'), 30), pincode: clean(f.get('pincode'), 6) };
  if (!TYPES.some((x) => x[0] === a.type)) a.type = 'home';
  if (!a.buyer || !a.phone || !a.house || !a.area || !a.city || !DISTRICTS.includes(a.district) || !/^\d{6}$/.test(a.pincode)) return null;
  a.address = [a.house, a.street, a.area, a.landmark && `Near ${a.landmark}`, a.city, a.district].filter(Boolean).join(', ');
  return a;
};
const COLS = ['type', 'buyer', 'phone', 'house', 'street', 'area', 'landmark', 'city', 'district', 'pincode', 'address'];
// the newest "created" one is used on the home page and in the cart
async function saveAddress(cid, a, id) {
  const list = await addresses(cid);
  const old = list.find((x) => x.id === id) || list.find((x) => x.buyer === a.buyer && x.phone === a.phone && x.address === a.address && x.pincode === a.pincode);
  const vals = COLS.map((c) => a[c]);
  if (old) await q(`update addresses set ${COLS.map((c, i) => `${c}=$${i + 1}`).join(', ')}${id ? '' : ', created=now()'} where id=$${COLS.length + 1} and customer_id=$${COLS.length + 2}`, [...vals, old.id, cid]);
  else if (list.length < MAX_ADDRESSES) await q(`insert into addresses(${COLS.join(',')},customer_id) values(${COLS.map((c, i) => `$${i + 1}`).join(',')},$${COLS.length + 1})`, [...vals, cid]);
  else return false;
  return true;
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

// prices are always recalculated here; nothing from the browser is trusted except product id and quantity
export async function placeOrder(f) {
  if (!hasDb) back('/cart', 'nodb');
  const a = addrFrom(f);
  let items = []; try { items = JSON.parse(String(f.get('items'))).slice(0, 20); } catch {}
  if (!a || !items.length) back('/cart', 'bad');
  const { buyer, phone: ph, address, pincode: pin } = a;
  const me = await customer();
  if (!me && clientId()) back('/cart', 'needlogin');
  const pct = await commission(), codes = [], note = clean(f.get('note'), 200);
  for (const it of items) {
    const p = await getProduct(int(it.id, 1, 2e9)); const qty = int(it.qty, 1, 20);
    const v = p?.sizes[int(it.size || 0, 0, 2) ?? 9];
    if (!p || !v || qty === null) continue;
    if (!p.made_to_order) {
      const r = await q('update products set stock=stock-$1 where id=$2 and stock>=$1 returning id', [qty, p.id]);
      if (!r.length) continue;
    }
    const code = 'RT' + crypto.randomBytes(4).toString('hex').toUpperCase();
    await q(`insert into orders(code,seller_id,product_id,qty,price,ship,commission,buyer,phone,address,pincode,unit,note,customer_id) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
      [code, p.seller_id, p.id, qty, v.price, p.ship, (v.price - v.amount) * qty, buyer, ph, address, pin, v.unit, note, me?.id ?? null]);
    codes.push(code);
    await notify('seller', p.seller_id, { title: 'പുതിയ ഓർഡർ 🛍️', body: `${p.name} × ${qty} · ₹${v.price * qty + p.ship}`, url: '/seller', tag: code });
  }
  if (!codes.length) back('/cart', 'stock');
  if (me) await saveAddress(me.id, a);
  redirect(`/track?placed=${codes.join(',')}`);
}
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
  await q(`update orders set complaint=$1 where code=$2 and phone=$3 and status in ('shipped','delivered')`, [text, code, ph]);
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
      const need = s.kyc ? ['pan', 'acc', 'gst', 'phone', ...(s.fssai ? ['fssai'] : [])] : ['phone'];
      if (need.some((k) => f.get('ck_' + k) !== 'on')) back('/admin?tab=sellers', 'checks');
    } else if (s.status !== 'blocked') return;
  } else if (to === 'rejected') {
    reason = clean(f.get('reason'), 300);
    if (s.status !== 'pending') return;
    if (!reason) back('/admin?tab=sellers', 'reason');
  } else if (to !== 'blocked') return;
  await q('update sellers set status=$1, reason=$2 where id=$3', [to, reason, id]);
  const [title, body] = to === 'live' ? ['Your RTOK shop is approved ✓', `${s.shop}: you can add products now.`]
    : to === 'rejected' ? ['RTOK application needs a correction', reason] : ['Your RTOK shop is blocked', s.shop];
  const msg = { title, body, url: '/seller', tag: 'sellerstatus' + id };
  await notify('seller', id, msg);
  if (s.customer_id) await notify('cust', s.customer_id, msg);
}
export async function adminSet(f) {
  await need('admin', '/admin');
  const kind = f.get('kind'), id = int(f.get('id'), 1, 2e9), to = clean(f.get('to'), 20);
  if (kind === 'seller') await decideSeller(id, to, f);
  if (kind === 'product' && ['live', 'blocked'].includes(to)) await q('update products set status=$1 where id=$2', [to, id]);
  if (kind === 'order' && ['delivered', 'cancelled'].includes(to)) {
    const [o] = await q(`update orders set status=$1, delivered_at=case when $1='delivered' then now() end where id=$2 and status in ('new','shipped') returning product_id, qty`, [to, id]);
    if (o && to === 'cancelled') await q('update products set stock=stock+$1 where id=$2 and not made_to_order', [o.qty, o.product_id]);
  }
  if (kind === 'category') {
    const ml = clean(f.get('ml'), 30);
    if (ml) await q('insert into categories(ml,en) values($1,$2) on conflict(ml) do nothing', [ml, clean(f.get('en'), 30)]);
    revalidatePath('/', 'layout');
  }
  if (kind === 'paid') await q('update orders set paid=true, paid_at=now() where id=$1', [id]);
  if (kind === 'sellerpaid') await q(`update orders o set paid=true, paid_at=now() where seller_id=$1 and status='delivered' and not paid and not exists(select 1 from returns r where r.order_id=o.id and r.status not in ('rejected'))`, [id]);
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
