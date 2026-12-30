'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { q } from '../lib/db';
import { sellerId } from '../lib/seller';
import { clean, int } from '../lib/util';
import { setStock } from '../lib/stock';

// every change here is limited to the signed-in seller's own rows
const me = async () => { const id = await sellerId(); if (id === null) redirect('/seller'); return id; };
const num = (f, k = 'id') => int(f.get(k), 1, 2e9);

export async function packOrder(f) {
  const sid = await me();
  await q(`update orders set packed=true where id=$1 and seller_id=$2 and status='new'`, [num(f), sid]);
  revalidatePath('/seller');
}
export async function saveStock(f) {
  const sid = await me();
  const n = int(f.get('n'), 0, 10000);
  const [p] = await q('select id from products where id=$1 and seller_id=$2', [num(f), sid]);
  if (p && n !== null) await setStock(p.id, String(f.get('unit') || ''), n);
  revalidatePath('/', 'layout');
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
