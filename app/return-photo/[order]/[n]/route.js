import { q, hasDb } from '../../../../lib/db';
import { session } from '../../../../lib/auth';
import { sellerId } from '../../../../lib/seller';
export const dynamic = 'force-dynamic';
const no = () => new Response('Not found', { status: 404 });
export async function GET(_req, { params }) {
  const { order, n } = await params;
  if (!hasDb || !/^\d{1,9}$/.test(order) || !/^\d{1,2}$/.test(n)) return no();
  const [r] = await q('select h.data, o.seller_id from return_photos h join orders o on o.id=h.order_id where h.order_id=$1 and h.n=$2', [Number(order), Number(n)]);
  if (!r || ((await session('admin')) === null && (await sellerId()) !== r.seller_id)) return no();
  return new Response(Buffer.from(r.data, 'base64'), { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' } });
}
