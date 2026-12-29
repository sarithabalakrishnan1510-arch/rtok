'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { q, hasDb } from '../lib/db';
import { session } from '../lib/auth';
import { sellerId } from '../lib/seller';
import { clean, phone, int } from '../lib/util';
import { notify } from '../lib/push';
import { refundOrder } from '../lib/pay';
import { canReturn, photoData, REASONS } from '../lib/returns';

const link = (code, ph, m) => `/return?code=${encodeURIComponent(code)}&phone=${ph}${m ? '&m=' + m : ''}`;
// a buyer proves the order is theirs with the order number and phone, as on the tracking page
const mine = async (f) => {
  const code = clean(f.get('code'), 20).toUpperCase(), ph = phone(f.get('phone'));
  const [o] = hasDb && code && ph ? await q(`select o.*, p.name, p.category from orders o join products p on p.id=o.product_id where o.code=$1 and o.phone=$2`, [code, ph]) : [];
  if (!o) redirect('/track?m=bad');
  return { o, code, ph };
};
const full = async (id) => (await q(`select r.*, o.code, o.phone, o.seller_id, o.customer_id, s.customer_id scust, p.name from returns r join orders o on o.id=r.order_id join sellers s on s.id=o.seller_id join products p on p.id=o.product_id where r.order_id=$1`, [id]))[0];
const move = async (id, from, to, extra = '', args = []) => (await q(`update returns set status=$1, updated=now()${extra} where order_id=$2 and status = any(string_to_array($3, ',')) returning order_id`, [to, id, from, ...args])).length > 0;
const tellBuyer = (r, body) => r.customer_id && notify('cust', r.customer_id, { title: 'റിട്ടേൺ: ' + r.code, body, url: '/account/orders', tag: 'ret' + r.order_id });
const tellSeller = (r, body) => notify('seller', r.seller_id, { title: 'റിട്ടേൺ: ' + r.code, body, url: '/seller?tab=orders&f=ret', tag: 'ret' + r.order_id });
const tellAdmin = (r, body) => notify('admin', 1, { title: 'റിട്ടേൺ: ' + r.code, body, url: '/admin?tab=orders&f=returns', tag: 'ret' + r.order_id });

export async function askReturn(f) {
  const { o, code, ph } = await mine(f);
  const reason = String(f.get('reason')), want = f.get('want') === 'piece' ? 'piece' : 'money';
  const photos = f.getAll('photo').slice(0, 3).map(photoData).filter(Boolean);
  if (!canReturn(o) || !Object.hasOwn(REASONS, reason) || !photos.length) redirect(link(code, ph, 'retbad'));
  const [r] = await q('insert into returns(order_id,reason,note,want) values($1,$2,$3,$4) on conflict(order_id) do nothing returning order_id', [o.id, reason, clean(f.get('note'), 400), want]);
  if (r) {
    for (let n = 0; n < photos.length; n++) await q('insert into return_photos(order_id,n,data) values($1,$2,$3) on conflict do nothing', [o.id, n, photos[n]]);
    const x = await full(o.id);
    await tellSeller(x, `${o.name} — റിട്ടേൺ ചോദിച്ചു. 2 ദിവസത്തിനകം മറുപടി നൽകൂ.`);
    await tellAdmin(x, `${o.name} — റിട്ടേൺ ചോദിച്ചു`);
  }
  redirect(link(code, ph));
}
export async function sentBack(f) {
  const { o, code, ph } = await mine(f);
  const courier = clean(f.get('courier'), 60), tracking = clean(f.get('tracking'), 60);
  if (!courier || !tracking) redirect(link(code, ph, 'bad'));
  if (await move(o.id, 'approved', 'sent', ', courier=$4, tracking=$5', [courier, tracking])) await tellSeller(await full(o.id), `തിരിച്ചയച്ചു: ${courier} ${tracking}`);
  redirect(link(code, ph));
}
export async function sellerReturn(f) {
  const sid = await sellerId();
  if (sid === null) redirect('/seller');
  const id = int(f.get('id'), 1, 2e9), r = id && await full(id);
  if (!r || r.seller_id !== sid) redirect('/seller?tab=orders&f=ret');
  const to = String(f.get('to'));
  if (to === 'accept' && await move(id, 'asked', 'approved')) await tellBuyer(r, 'റിട്ടേൺ അംഗീകരിച്ചു. 5 ദിവസത്തിനകം സാധനം തിരിച്ചയക്കൂ.');
  if (to === 'disagree') {
    const note = clean(f.get('note'), 400), photo = photoData(f.get('photo'));
    if (!note) redirect('/seller?tab=orders&f=ret&m=bad');
    if (await move(id, 'asked', 'disputed', ', seller_note=$4', [note])) {
      if (photo) await q('insert into return_photos(order_id,n,data) values($1,10,$2) on conflict(order_id,n) do update set data=$2', [id, photo]);
      await tellAdmin(r, `സെല്ലർ സമ്മതിക്കുന്നില്ല: ${note}`);
    }
  }
  if (to === 'received' && await move(id, 'sent', 'received')) await tellAdmin(r, 'സെല്ലർക്ക് സാധനം തിരികെ കിട്ടി. പണം തിരികെ / പുതിയത് ഉറപ്പാക്കണം.');
  if (to === 'replaced' && r.want === 'piece' && await move(id, 'received', 'replaced')) await tellBuyer(r, 'പുതിയ സാധനം അയച്ചു.');
  revalidatePath('/seller');
  redirect('/seller?tab=orders&f=ret');
}
export async function adminReturn(f) {
  if ((await session('admin')) === null) redirect('/admin');
  const id = int(f.get('id'), 1, 2e9), r = id && await full(id);
  if (!r) redirect('/admin?tab=orders&f=returns');
  const to = String(f.get('to'));
  if (to === 'allow' && await move(id, 'asked,disputed,rejected', 'approved')) { await tellBuyer(r, 'റിട്ടേൺ അംഗീകരിച്ചു. 5 ദിവസത്തിനകം സാധനം തിരിച്ചയക്കൂ.'); await tellSeller(r, 'RTOK റിട്ടേൺ അനുവദിച്ചു.'); }
  if (to === 'reject' && await move(id, 'asked,disputed', 'rejected')) { await tellBuyer(r, 'റിട്ടേൺ അനുവദിച്ചില്ല.'); await tellSeller(r, 'RTOK റിട്ടേൺ നിരസിച്ചു.'); }
  if (to === 'refunded' && r.want === 'money' && r.status === 'received' && !(await refundOrder(id)) && (await q(`select 1 from orders where id=$1 and pay_id<>'' and refund_id in ('', 'pending')`, [id])).length) redirect('/admin?tab=orders&f=returns&m=norefund');
  if (to === 'refunded' && r.want === 'money' && await move(id, 'received', 'refunded')) { await tellBuyer(r, 'പണം തിരികെ അയച്ചു. 5-7 ദിവസത്തിനകം അക്കൗണ്ടിൽ എത്തും.'); await tellSeller(r, 'റിട്ടേൺ പൂർത്തിയായി. പണം കസ്റ്റമർക്ക് തിരികെ അയച്ചു.'); }
  if (to === 'replaced' && r.want === 'piece' && await move(id, 'received', 'replaced')) await tellBuyer(r, 'പുതിയ സാധനം അയച്ചു.');
  revalidatePath('/admin');
  redirect('/admin?tab=orders&f=returns');
}
