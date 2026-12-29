import { getT } from '../../lib/i18n';
import { q, hasDb } from '../../lib/db';
import { session } from '../../lib/auth';
import { commission } from '../../lib/data';
import { CATS, DISTRICTS, sellPrice } from '../../lib/util';
import { Header } from '../../components/ui';
import Notify from '../../components/Notify';
import { notifyText } from '../../lib/notifyText';
import Msg from '../../components/Msg';
import ProductForm from '../../components/ProductForm';
import { register, login, logout, addProduct, setStock, ship } from '../actions';
export const dynamic = 'force-dynamic';
export default async function Seller({ searchParams }) {
  const { m } = await searchParams;
  const { lang, t } = await getT();
  const sid = hasDb ? await session('seller') : null;
  const [s] = sid ? await q('select * from sellers where id=$1', [sid]) : [];
  if (!s) return (<><Header lang={lang} title={t('സെല്ലർ', 'Seller')} /><Msg m={m} t={t} />
    <form className="sec" action={login}><h2>{t('ലോഗിൻ', 'Log in')}</h2>
      <input className="f" name="phone" required placeholder={t('ഫോൺ നമ്പർ', 'Phone')} inputMode="numeric" /><input className="f" name="pass" type="password" required placeholder={t('പാസ്‌വേഡ്', 'Password')} autoComplete="current-password" /><button className="btn g">{t('ലോഗിൻ', 'Log in')}</button></form>
    <form className="sec" action={register}><h2>{t('പുതിയ സെല്ലർ രജിസ്ട്രേഷൻ', 'New seller registration')}</h2>
      <input className="f" name="name" required placeholder={t('താങ്കളുടെ പേര്', 'Your name')} /><input className="f" name="shop" required placeholder={t('കടയുടെ പേര്', 'Shop name')} />
      <input className="f" name="phone" required placeholder={t('ഫോൺ നമ്പർ (വാട്സാപ്പ്)', 'Phone (WhatsApp)')} inputMode="numeric" />
      <input className="f" name="pass" type="password" required minLength={8} placeholder={t('പാസ്‌വേഡ് (8+ അക്ഷരം)', 'Password (8+ characters)')} autoComplete="new-password" />
      <select className="f" name="district" required defaultValue=""><option value="" disabled>{t('ജില്ല', 'District')}</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select>
      <input className="f" name="place" required placeholder={t('സ്ഥലം', 'Place')} />
      <input className="f" name="fssai" placeholder={t('FSSAI നമ്പർ (ഭക്ഷണത്തിന് നിർബന്ധം)', 'FSSAI number (required for food)')} />
      <input className="f" name="gst" placeholder={t('GST / എൻറോൾമെന്റ് നമ്പർ', 'GST / enrolment number')} />
      <textarea className="f" name="story" rows={3} placeholder={t('താങ്കളുടെ കഥ (ആളുകൾ വായിക്കും)', 'Your story (buyers will read it)')} />
      <button className="btn y">{t('രജിസ്റ്റർ ചെയ്യൂ', 'Register')}</button></form></>);
  const pct = await commission();
  const products = await q('select id, name, amount, stock, status, made_to_order from products where seller_id=$1 order by created desc', [s.id]);
  const orders = await q('select o.*, p.name from orders o join products p on p.id=o.product_id where o.seller_id=$1 order by o.created desc limit 50', [s.id]);
  const due = orders.filter((o) => o.status === 'delivered' && !o.paid).reduce((a, o) => a + o.commission, 0);
  const ST = { pending: t('അംഗീകാരം കാത്ത്', 'Waiting'), live: t('സൈറ്റിൽ ഉണ്ട്', 'Live'), blocked: t('തടഞ്ഞു', 'Blocked') };
  return (<><Header lang={lang} title={s.shop} /><Msg m={m} t={t} />
    {s.status !== 'live' && <div className="note">{t('താങ്കളുടെ രജിസ്ട്രേഷൻ അംഗീകാരത്തിനായി കാത്തിരിക്കുന്നു.', 'Your registration is waiting for approval.')}</div>}
    <Notify role="seller" L={notifyText(t)} />
    <div className="sec"><div className="row"><span>{t('സൈറ്റിന് അടയ്ക്കാനുള്ള കമ്മീഷൻ', 'Commission to pay the site')}</span><span className="price">₹{due}</span></div>{s.status === 'live' && <a className="btn" href={`/shop/${s.id}`}>{t('എന്റെ കട (ഷെയർ ചെയ്യാം)', 'My shop (share it)')}</a>}</div>
    <div className="sec"><h2>{t('ഓർഡറുകൾ', 'Orders')}</h2>{!orders.length && <div className="mut">{t('ഇതുവരെ ഓർഡർ ഇല്ല.', 'No orders yet.')}</div>}
      {orders.map((o) => (<div key={o.id} style={{ borderTop: '1px solid var(--ln)', paddingTop: 10 }}>
        <div className="row"><b>{o.code}</b><b>₹{o.price * o.qty + o.ship}</b></div>
        <div className="mut">{o.name} {o.unit} × {o.qty} · {t('ക്യാഷ് ഓൺ ഡെലിവറി', 'Cash on delivery')}<br />{o.buyer}, {o.address} - {o.pincode}, {o.phone}{o.note && <><br />🎁 {o.note}</>}{o.complaint && <><br /><b>⚠ {o.complaint}</b></>}</div>
        {['new', 'shipped'].includes(o.status) ? <form action={ship} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}><input type="hidden" name="id" value={o.id} />
          <input className="f" name="courier" required defaultValue={o.courier} placeholder={t('കൊറിയർ കമ്പനി', 'Courier company')} /><input className="f" name="tracking" required defaultValue={o.tracking} placeholder={t('ട്രാക്കിംഗ് നമ്പർ', 'Tracking number')} />
          <button className="btn g">{o.status === 'new' ? t('അയച്ചു എന്ന് രേഖപ്പെടുത്തുക', 'Mark as shipped') : t('തിരുത്തുക', 'Update')}</button></form> : <div className="off">{o.status === 'delivered' ? t('എത്തി', 'Delivered') : t('റദ്ദാക്കി', 'Cancelled')}</div>}
      </div>))}</div>
    <div className="sec"><h2>{t('എന്റെ ഉൽപ്പന്നങ്ങൾ', 'My products')}</h2>{products.map((p) => (<form key={p.id} action={setStock} className="row"><input type="hidden" name="id" value={p.id} />
      <div><b style={{ fontSize: 13 }}>{p.name}</b><div className="mut">₹{sellPrice(p.amount, pct)} · {ST[p.status]}</div></div>
      {!p.made_to_order && <div className="row"><input className="f" name="stock" defaultValue={p.stock} inputMode="numeric" style={{ width: 70 }} aria-label="Stock" /><button className="btn">✓</button></div>}</form>))}</div>
    {s.status === 'live' && <ProductForm action={addProduct} pct={pct} cats={CATS.map((c) => [c[0], t(c[1], c[2])])} L={{ title: t('പുതിയ ഉൽപ്പന്നം ചേർക്കുക', 'Add new product'), photo: t('ഫോട്ടോ (3 വരെ)', 'Photos (up to 3)'), name: t('പേര്', 'Name'), cat: t('വിഭാഗം', 'Category'), unit: t('തൂക്കം / അളവ്', 'Weight / size'), amount: t('താങ്കൾക്ക് കിട്ടേണ്ട തുക ₹', 'Amount you want ₹'), shown: t('സൈറ്റിലെ വില:', 'Price on site:'), ship: t('ഷിപ്പിംഗ് ചാർജ് ₹', 'Shipping charge ₹'), mrp: t('MRP ₹ (ഉണ്ടെങ്കിൽ)', 'MRP ₹ (if any)'), stock: t('എത്ര എണ്ണം ഉണ്ട്', 'Stock'), mto: t('ഓർഡർ കിട്ടിയ ശേഷം ഉണ്ടാക്കുന്നത്', 'Made to order'), desc: t('വിവരണം', 'Description'), size2: t('രണ്ടാമത്തെ തൂക്കം (വേണമെങ്കിൽ)', 'Second size (optional)'), size3: t('മൂന്നാമത്തെ തൂക്കം (വേണമെങ്കിൽ)', 'Third size (optional)'), ingredients: t('ചേരുവകൾ', 'Ingredients'), pack: t('പാക്ക് (ഉദാ: ഗ്ലാസ് ഭരണി)', 'Pack'), best: t('കാലാവധി', 'Best before'), voice: t('മലയാളത്തിൽ പറഞ്ഞു ചേർക്കൂ', 'Speak in Malayalam'), video: t('YouTube Shorts ലിങ്ക്', 'YouTube Shorts link'), save: t('ചേർക്കുക', 'Add'), nosize2: t('രണ്ടാമത്തെ തൂക്കം (വേണമെങ്കിൽ)', 'Second size (optional)'), size3: t('മൂന്നാമത്തെ തൂക്കം (വേണമെങ്കിൽ)', 'Third size (optional)'), ingredients: t('ചേരുവകൾ', 'Ingredients'), pack: t('പാക്ക് (ഉദാ: ഗ്ലാസ് ഭരണി)', 'Pack'), best: t('കാലാവധി', 'Best before'), voice: t('ഈ ഫോണിൽ വോയ്സ് ലഭ്യമല്ല.', 'Voice input is not available here.') }} />}
    <form action={logout} style={{ padding: 16 }}><button className="btn" style={{ width: '100%' }}>{t('ലോഗൗട്ട്', 'Log out')}</button></form></>);
}
