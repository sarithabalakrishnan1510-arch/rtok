// stock is kept for each size: the first in products.stock, the others inside products.sizes
import { q } from './db';
import { json } from './util';

export const sizeList = (p) => [{ unit: p.unit, stock: p.stock }, ...json(p.sizes, []).map((v) => ({ unit: v.unit, stock: v.stock ?? p.stock }))];

// add to (or, with a minus number, take from) one size; false when there is not enough
export async function moveStock(id, unit, by) {
  for (let tries = 0; tries < 5; tries++) {
    const [p] = await q('select unit, stock, sizes from products where id=$1', [id]);
    if (!p) return false;
    const sizes = json(p.sizes, []), i = p.unit === unit ? -1 : sizes.findIndex((v) => v.unit === unit);
    const own = i >= 0 && sizes[i].stock !== undefined, next = (own ? sizes[i].stock : p.stock) + by;
    if (next < 0) return false;
    if (own) sizes[i].stock = Math.min(10000, next);
    // only write if nobody changed the row in between
    const done = own
      ? await q('update products set sizes=$1 where id=$2 and sizes=$3 returning id', [JSON.stringify(sizes), id, p.sizes])
      : await q('update products set stock=$1 where id=$2 and stock=$3 returning id', [Math.min(10000, next), id, p.stock]);
    if (done.length) return true;
  }
  return false;
}
export async function setStock(id, unit, n) {
  const [p] = await q('select unit, stock, sizes from products where id=$1', [id]);
  if (!p) return;
  if (p.unit === unit) { await q('update products set stock=$1 where id=$2', [n, id]); return; }
  // give every size its own number first, so changing the first one never moves the others
  const sizes = json(p.sizes, []).map((v) => ({ ...v, stock: v.unit === unit ? n : v.stock ?? p.stock }));
  await q('update products set sizes=$1 where id=$2', [JSON.stringify(sizes), id]);
}
