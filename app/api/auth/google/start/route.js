import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { clientId, safeNext } from '../../../../../lib/google';
export const dynamic = 'force-dynamic';
export function GET(req) {
  const url = new URL(req.url);
  if (!clientId()) return NextResponse.redirect(new URL('/account', url));
  const nonce = crypto.randomBytes(16).toString('hex');
  const go = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  go.search = new URLSearchParams({ client_id: clientId(), redirect_uri: url.origin + '/api/auth/google', response_type: 'id_token', response_mode: 'form_post', scope: 'openid email profile', nonce, prompt: 'select_account' }).toString();
  const res = NextResponse.redirect(go);
  // SameSite=None so that the cookie comes back with Google's cross-site POST
  res.cookies.set('rtok_nonce', nonce + '|' + safeNext(url.searchParams.get('next')), { httpOnly: true, secure: true, sameSite: 'none', path: '/api/auth', maxAge: 600 });
  return res;
}
