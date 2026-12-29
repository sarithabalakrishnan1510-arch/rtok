import { q } from './db';
import { FOOD } from './util';
import { DAYS } from './returns';

export const get = 'o.price*o.qty+o.ship-o.commission';
// money for an order is kept back while a return or complaint is open
export const held = `(exists(select 1 from returns r where r.order_id=o.id and r.status not in ('rejected','replaced','refunded')) or (o.complaint<>'' and not o.complaint_done))`;
const gone = `(o.refund_id<>'' or exists(select 1 from returns r where r.order_id=o.id and r.status='refunded'))`;
const noReturn = [...FOOD, 'gift'].map((x) => `'${x}'`).join(',');
// delivered, the return days are over (food has none), nothing open, not refunded, not yet paid
export const ready = `o.status='delivered' and not o.paid and o.pay_id<>'' and not ${held} and not ${gone}
  and (exists(select 1 from returns r where r.order_id=o.id) or exists(select 1 from products p where p.id=o.product_id and (p.category in (${noReturn}) or p.category='otherf' or p.category like 'cf%')) or coalesce(o.delivered_at,o.created) < now() - interval '${DAYS} days')`;
export const notGone = `not ${gone}`;

export const dueBySeller = () => q(`select s.id, s.shop, coalesce(k.acc_name,'') acc_name, coalesce(k.acc_no,'') acc_no, coalesce(k.ifsc,'') ifsc, coalesce(k.upi,'') upi,
  count(*)::int n, sum(o.price*o.qty+o.ship)::int gross, sum(o.commission)::int commission, sum(${get})::int v, string_agg(o.id::text, ',') ids
  from orders o join sellers s on s.id=o.seller_id left join seller_kyc k on k.seller_id=s.id where ${ready} group by s.id, s.shop, k.acc_name, k.acc_no, k.ifsc, k.upi order by v desc`);

export function nextFriday(lang) {
  const now = new Date(Date.now() + 5.5 * 36e5);
  const d = new Date(now.getTime() + (((5 - now.getUTCDay() + 7) % 7) || 7) * 864e5);
  return d.toLocaleDateString(lang === 'ml' ? 'ml-IN' : 'en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}
