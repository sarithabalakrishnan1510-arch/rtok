import { NextResponse } from 'next/server';
import { clientId, checkToken, safeNext } from '../../../../lib/google';
import { q, hasDb } from '../../../../lib/db';
import { setSession } from '../../../../lib/auth';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  const to = (p) => { const r = NextResponse.redirect(new URL(p, req.url), 303); r.cookies.set('rtok_nonce', '', { path: '/api/auth', maxAge: 0 }); return r; };
  const [nonce, next] = String(req.cookies.get('rtok_nonce')?.value || '').split('|');
  const form = await req.formData().catch(() => null);
  if (!hasDb || !clientId() || !form || !nonce) return to('/account?m=glogin');
  const keys = await fetch('https://www.googleapis.com/oauth2/v3/certs', { cache: 'no-store' }).then((r) => r.json()).then((j) => j.keys).catch(() => null);
  if (!keys) return to('/account?m=glogin');
  const me = checkToken(form.get('id_token'), keys, clientId(), nonce);
  if (!me) return to('/account?m=glogin');
  const [c] = await q(`insert into customers(sub,email,name) values($1,$2,$3) on conflict(sub) do update set email=$2, name=$3 returning id`,
    [me.sub, String(me.email || '').slice(0, 200), String(me.name || me.email || '').slice(0, 80)]);
  // a shop the admin made for this Gmail becomes this person's shop
  if (me.email && me.email_verified) await q(`update sellers set customer_id=$1 where id=(select id from sellers where customer_id is null and invite_email=$2 order by id limit 1)
    and not exists(select 1 from sellers where customer_id=$1)`, [c.id, String(me.email).toLowerCase()]);
  await setSession('cust', c.id);
  return to(safeNext(next));
}
