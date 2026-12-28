import { q, hasDb } from '../../../../lib/db';
export async function GET(_req, { params }) {
  const { id, n } = await params;
  if (!hasDb || !/^\d{1,9}$/.test(id) || !/^[0-2]$/.test(n)) return new Response('Not found', { status: 404 });
  const [r] = await q('select mime, data from photos where product_id=$1 and n=$2', [Number(id), Number(n)]);
  if (!r) return new Response('Not found', { status: 404 });
  return new Response(Buffer.from(r.data, 'base64'), { headers: { 'content-type': r.mime, 'cache-control': 'public, max-age=3600', 'x-content-type-options': 'nosniff' } });
}
