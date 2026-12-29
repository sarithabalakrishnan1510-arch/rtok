import { getT } from '../../lib/i18n';
import { q, hasDb } from '../../lib/db';
import { session } from '../../lib/auth';
import { commission } from '../../lib/data';
import { customCats } from '../../lib/cats';
import { SELLS, json } from '../../lib/util';
import { Header } from '../../components/ui';
import Notify from '../../components/Notify';
import { notifyText } from '../../lib/notifyText';
import Msg from '../../components/Msg';
import { adminLogin, adminSet, adminSetup } from '../actions';
export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false } };
const Act = ({ kind, id, to, label }) => (<form action={adminSet}><input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} /><input type="hidden" name="to" value={to} /><button className="btn" style={{ minHeight: 44 }}>{label}</button></form>);
const Kyc = ({ k, t, docs, DOC }) => (<details className="kyc"><summary>{t('മുഴുവൻ വിവരം', 'Full details')}</summary><div className="mut">
  {k.email}{k.whatsapp && <> · WhatsApp: {k.whatsapp}</>}<br />{t('വിൽക്കുന്നത്', 'Sells')}: {json(k.cats, []).map((c) => SELLS.find((x) => x[0] === c)?.[1]).join(', ')}{k.other_cat && ` (${k.other_cat})`}<br />
  {k.house}, {k.pincode}<br />PAN: {k.pan} · {k.gst_type === 'enrol' ? 'Enrolment ID' : 'GSTIN'}<br />{t('അക്കൗണ്ട്', 'Account')}: {k.acc_name} · {k.acc_no} · {k.ifsc}{k.upi && <><br />UPI: {k.upi}</>}<br />
  {docs.map((d) => <a key={d.kind} href={`/doc/${k.seller_id}/${d.kind}`} target="_blank" rel="noreferrer" style={{ marginRight: 12 }}>📎 {DOC[d.kind]}</a>)}</div></details>);
// each item has to be ticked before a seller can be approved
const Check = ({ s, k, has, t }) => {
  const doc = (kind) => has.includes(kind) && <a href={`/doc/${s.id}/${kind}`} target="_blank" rel="noreferrer"> 📎</a>;
  const rows = [k && ['pan', <>PAN: {k.pan} – {t('പേര് ഒത്തുപോകുന്നു', 'name matches')}{doc('pan')}</>],
    k && ['acc', <>{t('ബാങ്ക്', 'Bank')}: {k.acc_no} · {k.ifsc}{doc('cheque')}</>],
    k && ['gst', <>{k.gst_type === 'enrol' ? 'Enrolment ID' : 'GSTIN'}: {s.gst} – <a href="https://services.gst.gov.in/services/searchtp" target="_blank" rel="noreferrer">{t('GST സൈറ്റിൽ നോക്കി', 'checked on GST site')}</a></>],
    k && s.fssai && ['fssai', <>FSSAI: {s.fssai} – <a href="https://foscos.fssai.gov.in/" target="_blank" rel="noreferrer">{t('FoSCoS-ൽ നോക്കി', 'checked on FoSCoS')}</a>{doc('fssai')}</>],
    ['phone', <>{t('വിളിച്ച് ഉറപ്പാക്കി', 'Called and confirmed')}: <a href={`tel:+91${s.phone}`}>📞 {s.phone}</a></>]].filter(Boolean);
  return (<div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '8px 0' }}>
    <form action={adminSet} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><input type="hidden" name="kind" value="seller" /><input type="hidden" name="id" value={s.id} /><input type="hidden" name="to" value="live" />
      {rows.map(([key, label]) => <label key={key} className="chk"><input type="checkbox" name={'ck_' + key} required /><span>{label}</span></label>)}
      <button className="btn g">{t('അംഗീകരിക്കുക', 'Approve')}</button></form>
    <form action={adminSet} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><input type="hidden" name="kind" value="seller" /><input type="hidden" name="id" value={s.id} /><input type="hidden" name="to" value="rejected" />
      <textarea className="f" name="reason" rows={2} required maxLength={300} placeholder={t('തള്ളാനുള്ള കാരണം (സെല്ലർ ഇത് കാണും)', 'Reason for rejecting (the seller sees this)')} />
      <button className="btn">{t('കാരണം സഹിതം തള്ളുക', 'Reject with this reason')}</button></form></div>);
};
export default async function Admin({ searchParams }) {
  const { m } = await searchParams;
  const { lang, t } = await getT();
  const ok = hasDb && (await session('admin')) !== null;
  if (!ok) {
    const first = hasDb && !process.env.ADMIN_PASSWORD && !(await q(`select 1 from settings where key='admin'`)).length;
    return (<><Header lang={lang} title="Admin" /><Msg m={m} t={t} />
      {!hasDb && <div className="note err">{t('ഡാറ്റാബേസ് ഇതുവരെ ബന്ധിപ്പിച്ചിട്ടില്ല.', 'The database is not connected yet.')}</div>}
      <form className="sec" action={first ? adminSetup : adminLogin}>
        {first && <h2>{t('ആദ്യമായി: അഡ്മിൻ പാസ്‌വേഡ് ഉണ്ടാക്കൂ', 'First time: create the admin password')}</h2>}
        <input className="f" name="pass" type="password" required minLength={first ? 10 : undefined} autoComplete={first ? 'new-password' : 'current-password'} placeholder={first ? t('പുതിയ പാസ്‌വേഡ് (10+ അക്ഷരം)', 'New password (10+ characters)') : t('പാസ്‌വേഡ്', 'Password')} />
        <button className="btn g">{first ? t('സേവ് ചെയ്യൂ', 'Save') : t('ലോഗിൻ', 'Log in')}</button></form></>);
  }
  const pct = await commission();
  const sellers = await q(`select * from sellers order by (status='pending') desc, created desc limit 100`);
  const kycs = Object.fromEntries((await q(`select k.*, c.email from seller_kyc k join sellers s on s.id=k.seller_id left join customers c on c.id=s.customer_id`)).map((k) => [k.seller_id, k]));
  const docs = await q('select seller_id, kind from seller_docs');
  const DOC = { fssai: 'FSSAI', pan: 'PAN', cheque: t('ചെക്ക് / പാസ്‌ബുക്ക്', 'Cheque / passbook'), address: t('വിലാസ തെളിവ്', 'Address proof'), sign: t('ഒപ്പ്', 'Signature') };
  const extra = await customCats();
  const products = await q(`select p.id,p.name,p.status,p.video,p.amount,s.shop from products p join sellers s on s.id=p.seller_id order by (p.status='pending') desc, p.created desc limit 100`);
  const orders = await q('select o.*, s.shop, s.phone sphone from orders o join sellers s on s.id=o.seller_id order by o.created desc limit 100');
  const earned = orders.filter((o) => o.status === 'delivered' && o.paid).reduce((a, o) => a + o.commission, 0);
  return (<><Header lang={lang} title="Admin" />
    <Notify role="admin" L={notifyText(t)} />
    <div className="sec"><div className="row"><span>{t('കിട്ടിയ കമ്മീഷൻ', 'Commission received')}</span><span className="price">₹{earned}</span></div>
      <form action={adminSet} className="row"><input type="hidden" name="kind" value="commission" /><span>{t('കമ്മീഷൻ %', 'Commission %')}</span><input className="f" name="to" defaultValue={pct} style={{ width: 80 }} inputMode="numeric" /><button className="btn">✓</button></form></div>
    <div className="sec"><h2>{t('സെല്ലർമാർ', 'Sellers')}</h2>{sellers.map((s) => (<div key={s.id} style={{ borderTop: '1px solid var(--ln)', paddingTop: 8 }}><b>{s.shop}</b> <span className="off">{s.status}</span><div className="mut">{s.name} · {s.phone} · {s.place}, {s.district}<br />FSSAI: {s.fssai || '—'} · GST: {s.gst || '—'}</div>
      {kycs[s.id] && <Kyc k={kycs[s.id]} t={t} docs={docs.filter((d) => d.seller_id === s.id)} DOC={DOC} />}
      {kycs[s.id]?.other_cat && !extra.some((c) => c[1] === kycs[s.id].other_cat) && <form action={adminSet} style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '6px 0' }}><input type="hidden" name="kind" value="category" /><input type="hidden" name="id" value={s.id} />
        <b style={{ fontSize: 13 }}>{t('പുതിയ കാറ്റഗറി അപേക്ഷ', 'New category request')}</b><input className="f" name="ml" defaultValue={kycs[s.id].other_cat} maxLength={30} aria-label="Category name" /><input className="f" name="en" placeholder={t('ഇംഗ്ലീഷ് പേര് (വേണമെങ്കിൽ)', 'English name (optional)')} maxLength={30} />
        <button className="btn">{t('കാറ്റഗറി ചേർക്കുക', 'Add category')}</button></form>}
      {s.status === 'pending' && <Check s={s} k={kycs[s.id]} has={docs.filter((d) => d.seller_id === s.id).map((d) => d.kind)} t={t} />}
      {s.status === 'rejected' && <div className="mut">{t('തള്ളിയ കാരണം', 'Rejected because')}: {s.reason}</div>}
      <div className="row" style={{ justifyContent: 'flex-start' }}>{s.status === 'blocked' && <Act kind="seller" id={s.id} to="live" label={t('തടസ്സം നീക്കുക', 'Unblock')} />}{s.status === 'live' && <Act kind="seller" id={s.id} to="blocked" label={t('തടയുക', 'Block')} />}
        {['live', 'rejected'].includes(s.status) && <a className="btn" style={{ minHeight: 44 }} target="_blank" rel="noreferrer" href={`https://wa.me/91${kycs[s.id]?.whatsapp || s.phone}?text=${encodeURIComponent(s.status === 'live' ? `RTOK: Your shop "${s.shop}" is approved. You can add products now: https://rtok.vercel.app/seller` : `RTOK: Your application needs a correction: ${s.reason}. Please correct and send again: https://rtok.vercel.app/seller`)}`}>{t('WhatsApp-ൽ അറിയിക്കുക', 'Tell on WhatsApp')}</a>}</div></div>))}</div>
    <div className="sec"><h2>{t('ഉൽപ്പന്നങ്ങൾ', 'Products')}</h2>{products.map((p) => (<div key={p.id} style={{ borderTop: '1px solid var(--ln)', paddingTop: 8 }}><b>{p.name}</b> <span className="off">{p.status}</span><div className="mut">{p.shop} · ₹{p.amount}{p.video && <> · <a href={`https://youtube.com/shorts/${p.video}`} target="_blank" rel="noreferrer">▶ {t('വീഡിയോ കാണൂ', 'watch video')}</a></>}</div><img src={`/img/${p.id}/0`} alt="" style={{ width: 90, height: 90, objectFit: 'cover', borderRadius: 8 }} />
      <div className="row" style={{ justifyContent: 'flex-start' }}><Act kind="product" id={p.id} to="live" label={t('അംഗീകരിക്കുക', 'Approve')} /><Act kind="product" id={p.id} to="blocked" label={t('തടയുക', 'Block')} /></div></div>))}</div>
    <div className="sec"><h2>{t('ഓർഡറുകൾ', 'Orders')}</h2>{orders.map((o) => (<div key={o.id} style={{ borderTop: '1px solid var(--ln)', paddingTop: 8 }}><b>{o.code}</b> <span className="off">{o.status}{o.paid ? ' · commission received' : ''}</span>
      <div className="mut">{o.shop} ({o.sphone}) · ₹{o.price * o.qty + o.ship} · commission ₹{o.commission}<br />{o.buyer} · {o.phone}{o.tracking && <><br />{o.courier}: {o.tracking}</>}{o.complaint && <><br /><b>⚠ {o.complaint}</b></>}</div>
      <div className="row" style={{ justifyContent: 'flex-start' }}>{['new', 'shipped'].includes(o.status) && <><Act kind="order" id={o.id} to="delivered" label={t('എത്തി', 'Delivered')} /><Act kind="order" id={o.id} to="cancelled" label={t('റദ്ദാക്കുക', 'Cancel')} /></>}{o.status === 'delivered' && !o.paid && <Act kind="paid" id={o.id} to="" label={t('കമ്മീഷൻ കിട്ടി', 'Commission received')} />}
        <a className="btn" style={{ minHeight: 44 }} target="_blank" rel="noreferrer" href={`https://wa.me/91${o.sphone}?text=${encodeURIComponent('RTOK: പുതിയ ഓർഡർ ' + o.code + '. സൈറ്റിൽ ലോഗിൻ ചെയ്ത് നോക്കൂ.')}`}>WhatsApp</a></div></div>))}</div></>);
}
