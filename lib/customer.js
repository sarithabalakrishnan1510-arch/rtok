import { q, hasDb } from './db';
import { session } from './auth';
export async function customer() {
  if (!hasDb) return null;
  const id = await session('cust');
  if (id === null) return null;
  return (await q('select id, name, email, photo_v from customers where id=$1', [id]))[0] || null;
}
export const addresses = (id) => q('select * from addresses where customer_id=$1 order by created desc, id desc limit 10', [id]);
