import { getT } from '../../lib/i18n';
import { q, hasDb } from '../../lib/db';
import { session } from '../../lib/auth';
import { commission } from '../../lib/data';
import { Header } from '../../components/ui';
import { adminLogin, adminSet } from '../actions';
export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false } };
const Act = ({ kind, id, to, label }) => (<form action={adminSet}><input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} /><input type="hidden" name="to" value={to} /><button className="btn" style={{ minHeight: 44 }}>{label}</button></form>);
export default async function Admin() {
  const { lang, t } = await getT();
  const ok = hasDb && (await session('admin')) !== null;
  if (!ok) return (<><Header lang={lang} title="Admin" />
    {!process.env.ADMIN_PASSWORD && <div className="note err">{t('അഡ്മിൻ പാസ്‌വേഡ് ഇതുവരെ സെറ്റ് ചെയ്തിട്ടില്ല.', 'Admin password is not set yet.')}</div>}
    <form className="sec" action={adminLogin}><input className="f" name="pass" type="password" required placeholder={t('പാസ്‌വേഡ്', 'Password')} /><button className="btn g">{t('ലോഗിൻ', 'Log in')}</button></form></>);
  const pct = await commission();
  const sellers = await q(`select * from sellers order by (status='pending') desc, created desc limit 100`);
  const products = await q(`select p.id,p.name,p.status,p.video,p.amount,s.shop from products p join sellers s on s.id=p.seller_id order by (p.status='pending') desc, p.created desc limit 100`);
  const orders = await q('select o.*, s.shop, s.phone sphone from orders o join sellers s on s.id=o.seller_id order by o.created desc limit 100');
  const earned = orders.filter((o) => o.status === 'delivered' && o.paid).reduce((a, o) => a + o.commission, 0);
  return (<><Header lang={lang} title="Admin" />
    <div className="sec"><div className="row"><span>{t('കിട്ടിയ കമ്മീഷൻ', 'Commission received')}</span><span className="price">₹{earned}</span></div>
      <form action={adminSet} className="row"><input type="hidden" name="kind" value="commission" /><span>{t('കമ്മീഷൻ %', 'Commission %')}</span><input className="f" name="to" defaultValue={pct} style={{ width: 80 }} inputMode="numeric" /><button className="btn">✓</button></form></div>
    <div className="sec"><h2>{t('സെല്ലർമാർ', 'Sellers')}</h2>{sellers.map((s) => (<div key={s.id} style={{ borderTop: '1px solid var(--ln)', paddingTop: 8 }}><b>{s.shop}</b> <span className="off">{s.status}</span><div className="mut">{s.name} · {s.phone} · {s.place}, {s.district}<br />FSSAI: {s.fssai || '—'} · GST: {s.gst || '—'}</div>
      <div className="row" style={{ justifyContent: 'flex-start' }}><Act kind="seller" id={s.id} to="live" label={t('അംഗീകരിക്കുക', 'Approve')} /><Act kind="seller" id={s.id} to="blocked" label={t('തടയുക', 'Block')} /></div></div>))}</div>
    <div className="sec"><h2>{t('ഉൽപ്പന്നങ്ങൾ', 'Products')}</h2>{products.map((p) => (<div key={p.id} style={{ borderTop: '1px solid var(--ln)', paddingTop: 8 }}><b>{p.name}</b> <span className="off">{p.status}</span><div className="mut">{p.shop} · ₹{p.amount}{p.video && <> · <a href={`https://youtube.com/shorts/${p.video}`} target="_blank" rel="noreferrer">▶ {t('വീഡിയോ കാണൂ', 'watch video')}</a></>}</div><img src={`/img/${p.id}/0`} alt="" style={{ width: 90, height: 90, objectFit: 'cover', borderRadius: 8 }} />
      <div className="row" style={{ justifyContent: 'flex-start' }}><Act kind="product" id={p.id} to="live" label={t('അംഗീകരിക്കുക', 'Approve')} /><Act kind="product" id={p.id} to="blocked" label={t('തടയുക', 'Block')} /></div></div>))}</div>
    <div className="sec"><h2>{t('ഓർഡറുകൾ', 'Orders')}</h2>{orders.map((o) => (<div key={o.id} style={{ borderTop: '1px solid var(--ln)', paddingTop: 8 }}><b>{o.code}</b> <span className="off">{o.status}{o.paid ? ' · commission received' : ''}</span>
      <div className="mut">{o.shop} ({o.sphone}) · ₹{o.price * o.qty + o.ship} · commission ₹{o.commission}<br />{o.buyer} · {o.phone}{o.tracking && <><br />{o.courier}: {o.tracking}</>}{o.complaint && <><br /><b>⚠ {o.complaint}</b></>}</div>
      <div className="row" style={{ justifyContent: 'flex-start' }}>{['new', 'shipped'].includes(o.status) && <><Act kind="order" id={o.id} to="delivered" label={t('എത്തി', 'Delivered')} /><Act kind="order" id={o.id} to="cancelled" label={t('റദ്ദാക്കുക', 'Cancel')} /></>}{o.status === 'delivered' && !o.paid && <Act kind="paid" id={o.id} to="" label={t('കമ്മീഷൻ കിട്ടി', 'Commission received')} />}
        <a className="btn" style={{ minHeight: 44 }} target="_blank" rel="noreferrer" href={`https://wa.me/91${o.sphone}?text=${encodeURIComponent('RTOK: പുതിയ ഓർഡർ ' + o.code + '. സൈറ്റിൽ ലോഗിൻ ചെയ്ത് നോക്കൂ.')}`}>WhatsApp</a></div></div>))}</div></>);
}
