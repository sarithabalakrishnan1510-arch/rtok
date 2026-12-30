'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { q } from '../lib/db';
import { sellerId } from '../lib/seller';
import { clean, int, json } from '../lib/util';

// every change here is limited to the signed-in seller's own rows
const me = async () => { const id = await sellerId(); if (id === null) redirect('/seller'); return id; };
const num = (f, k = 'id') => int(f.get(k), 1, 2e9);

export async function packOrder(f) {
  const sid = await me();
  await q(`update orders set packed=true where id=$1 and seller_id=$2 and status='new'`, [num(f), sid]);
  revalidatePath('/seller');
}
export async function stockStep(f) {
  const sid = await me();
  await q('update products set stock=least(10000, greatest(0, stock+$1)) where id=$2 and seller_id=$3', [f.get('d') === '-1' ? -1 : 1, num(f), sid]);
  revalidatePath('/seller');
}
export async function hideProduct(f) {
  const sid = await me();
  await q('update products set hidden=not hidden where id=$1 and seller_id=$2', [num(f), sid]);
  revalidatePath('/', 'layout');
}
export async function copyProduct(f) {
  const sid = await me();
  const [p] = await q(`insert into products(seller_id,name,category,unit,amount,mrp,ship,stock,made_to_order,description,video,sizes,specs,hidden)
    select seller_id,left(name||' (copy)',80),category,unit,amount,mrp,ship,stock,made_to_order,description,video,sizes,specs,true from products where id=$1 and seller_id=$2 returning id`, [num(f), sid]);
  if (p) await q('insert into photos(product_id,n,mime,data) select $1,n,mime,data from photos where product_id=$2', [p.id, num(f)]);
  redirect('/seller?tab=products&m=saved');
}
export async function editProduct(f) {
  const sid = await me(), id = num(f);
  const name = clean(f.get('name'), 80), description = clean(f.get('description'), 1500);
  const amount = int(f.get('amount'), 1, 100000), ship = int(f.get('ship'), 0, 5000), mrp = int(f.get('mrp') || 0, 0, 200000), stock = int(f.get('stock') || 0, 0, 10000);
  if (!name || amount === null || ship === null || !mrp || stock === null) redirect('/seller?tab=products&m=bad');
  // a changed name or description is checked by the admin again; price and stock take effect at once
  await q(`update products set status=case when status='live' and (name<>$1 or description<>$2) then 'pending' else status end,
    name=$1, description=$2, amount=$3, ship=$4, mrp=$5, stock=$6 where id=$7 and seller_id=$8`, [name, description, amount, ship, mrp, stock, id, sid]);
  const [old] = await q('select sizes from products where id=$1 and seller_id=$2', [id, sid]);
  const more = json(old?.sizes, []);
  if (more.length) await q('update products set sizes=$1 where id=$2 and seller_id=$3', [JSON.stringify(more.map((v, i) => ({ ...v, ship: int(f.get('ship' + (i + 2)) || ship, 0, 5000) ?? ship }))), id, sid]);
  revalidatePath('/', 'layout');
  redirect('/seller?tab=products&m=saved');
}
export async function replyReview(f) {
  const sid = await me();
  await q('update reviews set reply=$1 where order_id=$2 and product_id in (select id from products where seller_id=$3)', [clean(f.get('reply'), 300), num(f), sid]);
  revalidatePath('/seller');
}
export async function holiday(f) {
  const sid = await me();
  await q('update sellers set holiday=$1 where id=$2', [f.get('on') === '1', sid]);
  revalidatePath('/', 'layout');
}
