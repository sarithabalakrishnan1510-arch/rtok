import { customer } from '../../../lib/customer';
import { q } from '../../../lib/db';
export const dynamic = 'force-dynamic';
// each customer can only ever read their own picture
export async function GET() {
  const me = await customer();
  const [r] = me ? await q('select photo from customers where id=$1', [me.id]) : [];
  if (!r?.photo) return new Response('', { status: 404 });
  return new Response(Buffer.from(r.photo, 'base64'), { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=31536000, immutable' } });
}
