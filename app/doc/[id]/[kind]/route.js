import { q, hasDb } from '../../../../lib/db';
import { session } from '../../../../lib/auth';
import { sellerId } from '../../../../lib/seller';
import { DOCS } from '../../../../lib/util';
export const dynamic = 'force-dynamic';
const no = () => new Response('Not found', { status: 404 });
export async function GET(_req, { params }) {
  const { id, kind } = await params;
  if (!hasDb || !/^\d{1,9}$/.test(id) || !DOCS.includes(kind)) return no();
  if ((await session('admin')) === null && (await sellerId()) !== Number(id)) return no();
  const [r] = await q('select data from seller_docs where seller_id=$1 and kind=$2', [Number(id), kind]);
  if (!r) return no();
  return new Response(Buffer.from(r.data, 'base64'), { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' } });
}
