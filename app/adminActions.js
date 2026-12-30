'use server';
// things the admin does for sellers who cannot do them on their own
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { q, hasDb } from '../lib/db';
import { session } from '../lib/auth';
import { notify } from '../lib/push';
import { readSeller, sellerArgs, sellerSql } from '../lib/sellerInput';
import { createProduct } from '../lib/product';
import { clean, int } from '../lib/util';

const need = async () => { if (!hasDb || (await session('admin')) === null) redirect('/admin'); };
const gmail = (f) => clean(f.get('email'), 200).toLowerCase();

// the customer who already signs in with this Gmail, and whether another shop has the address
async function owner(email, sid) {
  if (!email) return { id: null };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { err: 'email' };
  const [c] = await q('select id from customers where lower(email)=$1 order by id desc limit 1', [email]);
  if ((await q('select 1 from sellers where id<>$1 and (invite_email=$2 or customer_id=$3)', [sid, email, c?.id ?? 0])).length) return { err: 'gmail' };
  return { id: c?.id ?? null };
}

export async function adminAddSeller(f) {
  await need();
  const x = readSeller(f);
  if (x.err) return x;
  if (!x.name) return { err: 'name' };
  if (f.get('agree1') !== 'on') return { err: 'agree1' };
  const email = gmail(f), c = await owner(email, 0);
  if (c.err) return c;
  const args = sellerArgs(x, c.id);
  args.push(email);
  const head = `insert into sellers(name,shop,phone,pass,district,place,fssai,gst,story,customer_id,invite_email,status) values($1,$2,$3,'',$4,$5,$6,$7,$8,$9,$10,'live') on conflict do nothing returning id`;
  const r = await q(sellerSql(head, x, args), args);
  if (!r.length) return { err: 'exists' };
  revalidatePath('/', 'layout');
  redirect('/admin?tab=sellers&m=saved');
}

export async function adminEditSeller(f) {
  await need();
  const id = int(f.get('id'), 1, 2e9);
  const [old] = await q(`select s.*, coalesce(nullif(c.email,''), s.invite_email) email, k.acc_no, k.ifsc, k.upi from sellers s
    left join customers c on c.id=s.customer_id left join seller_kyc k on k.seller_id=s.id where s.id=$1`, [id]);
  if (!old) return { err: 'fail' };
  const x = readSeller(f, { needDocs: false });
  if (x.err) return x;
  if (!x.name) return { err: 'name' };
  if ((await q('select 1 from sellers where phone=$1 and id<>$2', [x.ph, id])).length) return { err: 'exists' };
  // the login moves only when the Gmail itself is changed
  const email = gmail(f);
  let cid = old.customer_id, invite = old.invite_email;
  if (email !== String(old.email || '').toLowerCase()) {
    const c = await owner(email, id);
    if (c.err) return c;
    cid = c.id; invite = email;
  }
  const args = sellerArgs(x, id);
  args.push(cid, invite);
  const head = 'update sellers set name=$1,shop=$2,phone=$3,district=$4,place=$5,fssai=$6,gst=$7,story=$8,customer_id=$10,invite_email=$11 where id=$9 returning id';
  await q(sellerSql(head, x, args), args);
  if (old.acc_no !== x.accNo || old.ifsc !== x.ifsc || (old.upi || '') !== x.upi) {
    const msg = { title: 'RTOK: bank details changed', body: `${x.shop}: account …${x.accNo.slice(-4)}. If this is wrong, call RTOK.`, url: '/seller', tag: 'bank' + id };
    await notify('seller', id, msg);
    if (old.customer_id) await notify('cust', old.customer_id, msg);
  }
  revalidatePath('/', 'layout');
  redirect('/admin?tab=sellers&m=saved');
}

export async function adminAddProduct(f) {
  await need();
  const sid = int(f.get('seller'), 1, 2e9);
  const [s] = await q('select status, fssai from sellers where id=$1', [sid]);
  if (s?.status !== 'live') redirect('/admin?tab=sellers');
  const err = await createProduct(f, sid, s.fssai, 'live');
  if (err) redirect(`/admin?tab=sellers&product=${sid}&m=${err}`);
  revalidatePath('/', 'layout');
  redirect('/admin?tab=sellers&m=padded');
}

export async function adminUpdateProduct(f) {
  await need();
  const id = int(f.get('id'), 1, 2e9);
  const [p] = await q('select p.seller_id, s.fssai from products p join sellers s on s.id=p.seller_id where p.id=$1', [id]);
  if (!p) redirect('/admin?tab=products');
  const err = await createProduct(f, p.seller_id, p.fssai, '', id, 'pending,rejected,live,blocked');
  if (err) redirect(`/admin?tab=products&change=${id}&m=${err}`);
  revalidatePath('/', 'layout');
  redirect(`/admin?tab=products&view=${id}&m=saved`);
}

export async function adminTrack(f) {
  await need();
  const courier = clean(f.get('courier'), 60), tracking = clean(f.get('tracking'), 60);
  if (!courier || !tracking) redirect('/admin?tab=orders&m=bad');
  const [o] = await q(`update orders set courier=$1, tracking=$2, status='shipped' where id=$3 and status in ('new','shipped') returning code, customer_id, product_id`, [courier, tracking, int(f.get('id'), 1, 2e9)]);
  if (o?.customer_id) {
    const [p] = await q('select name from products where id=$1', [o.product_id]);
    await notify('cust', o.customer_id, { title: 'താങ്കളുടെ ഓർഡർ അയച്ചു 🚚', body: `${p.name}\n${courier}: ${tracking}`, url: '/account/orders', tag: o.code });
  }
  revalidatePath('/admin');
  redirect(`/admin?tab=orders&f=shipped&m=saved`);
}
