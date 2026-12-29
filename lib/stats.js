import { q } from './db';
// days are counted in Indian time
const day = (c) => `(${c} at time zone 'Asia/Kolkata')::date`;
export async function week(seller) {
  const rows = await q(`select to_char(g, 'Dy') d, coalesce(sum(o.price*o.qty+o.ship),0)::int v
    from generate_series(${day('now()')} - 6, ${day('now()')}, interval '1 day') g
    left join orders o on ${day('o.created')} = g::date and o.status<>'cancelled' and ($1::int is null or o.seller_id=$1)
    group by g order by g`, [seller ?? null]);
  return rows;
}
export async function today(seller) {
  return (await q(`select coalesce(sum(price*qty+ship),0)::int v, count(*)::int n from orders where ${day('created')} = ${day('now()')} and status<>'cancelled' and ($1::int is null or seller_id=$1)`, [seller ?? null]))[0];
}
// commission is not charged on an order that was refunded
export const notRefunded = `not exists(select 1 from returns r where r.order_id=o.id and r.status not in ('rejected','replaced'))`;
export const monthOf = (c) => `date_trunc('month', ${c} at time zone 'Asia/Kolkata') = date_trunc('month', now() at time zone 'Asia/Kolkata')`;
