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
// menu and footer: a registered seller sees their own shop or application instead of the invitation
export async function sellerLink(t) {
  const id = await sellerId();
  const [s] = id ? await q('select status from sellers where id=$1', [id]) : [];
  if (!s) return { label: t('സെല്ലറാകാം', 'Become a Seller'), join: t('RTOK-ൽ വിൽക്കാം — സെല്ലറായി ചേരൂ →', 'Sell on RTOK — become a seller →'), icon: 'sell' };
  const [label, icon] = s.status === 'live' || s.status === 'blocked' ? [t('എൻ്റെ കട', 'My Shop'), 'shop'] : [t('എൻ്റെ അപേക്ഷ', 'My Application'), 'box'];
  return { label, join: `${label} →`, icon };
}
