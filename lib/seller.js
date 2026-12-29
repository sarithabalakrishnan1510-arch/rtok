import { q, hasDb } from './db';
import { session } from './auth';
import { customer } from './customer';
// a seller is either signed in with the old phone login, or is the Google customer who applied
export async function sellerId() {
  if (!hasDb) return null;
  const old = await session('seller');
  if (old !== null) return old;
  const me = await customer();
  if (!me) return null;
  const [s] = await q('select id from sellers where customer_id=$1', [me.id]);
  return s ? s.id : null;
}
