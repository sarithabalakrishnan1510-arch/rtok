import { q, hasDb } from '../../../lib/db';
import { session } from '../../../lib/auth';
import { dueBySeller } from '../../../lib/payout';
export const dynamic = 'force-dynamic';
// a cell that starts like a formula is kept as plain text
const cell = (v) => '"' + String(v ?? '').replace(/^([=+\-@\t\r])/, "'$1").replace(/"/g, '""') + '"';
export async function GET(req) {
  if (!hasDb || (await session('admin')) === null) return new Response('Not found', { status: 404 });
  const asked = new URL(req.url).searchParams.get('type');
  const type = ['sellers', 'bank'].includes(asked) ? asked : 'orders';
  // bank list: what is ready to be paid to each seller right now
  const rows = type === 'bank' ? (await dueBySeller()).map((x) => ({ shop: x.shop, account_name: x.acc_name, account_no: x.acc_no, ifsc: x.ifsc, amount: x.v, orders: x.n })) : await q(type === 'sellers'
    ? `select s.id, s.shop, s.name, s.phone, s.district, s.status, s.gst, s.fssai, coalesce(k.pan,'') pan from sellers s left join seller_kyc k on k.seller_id=s.id order by s.id`
    : `select o.code, to_char(o.created at time zone 'Asia/Kolkata','YYYY-MM-DD') date, s.shop, p.name product, o.qty, o.price, o.ship, o.price*o.qty+o.ship total, o.commission, o.status, o.paid seller_paid, o.utr, o.pay_id payment_id, o.refund_id, o.buyer, o.pincode from orders o join sellers s on s.id=o.seller_id join products p on p.id=o.product_id order by o.created desc limit 5000`);
  const keys = rows.length ? Object.keys(rows[0]) : ['empty'];
  const csv = '\ufeff' + [keys.map(cell).join(','), ...rows.map((r) => keys.map((k) => cell(r[k])).join(','))].join('\r\n');
  return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="rtok-${type}.csv"`, 'cache-control': 'private, no-store' } });
}
