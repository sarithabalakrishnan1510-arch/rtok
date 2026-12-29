import { getT } from '../../lib/i18n';
import { q, hasDb } from '../../lib/db';
import { session } from '../../lib/auth';
import { commission } from '../../lib/data';
import { DISTRICTS, FOOD, SELLS, sellPrice, json } from '../../lib/util';
import { allCats } from '../../lib/cats';
import { sellerId } from '../../lib/seller';
import { customer } from '../../lib/customer';
import { clientId } from '../../lib/google';
import GoogleButton from '../../components/GoogleButton';
import SellerForm from '../../components/SellerForm';
import { Header } from '../../components/ui';
import Notify from '../../components/Notify';
import { notifyText } from '../../lib/notifyText';
import Msg from '../../components/Msg';
import ProductForm from '../../components/ProductForm';
import { register, login, logout, addProduct, setStock, ship } from '../actions';
export const dynamic = 'force-dynamic';
const NeedSeller = ({ t }) => (<div className="sec" style={{ textAlign: 'center' }}><h2>{t('സെല്ലറാകാൻ ലോഗിൻ ചെയ്യൂ', 'Sign in to sell')}</h2><div className="mut">{t('കസ്റ്റമർ അക്കൗണ്ട് തന്നെ മതി. വേറെ പാസ്‌വേഡ് വേണ്ട.', 'Your customer account is enough. No separate password.')}</div>
  <GoogleButton next="/seller" enabled={!!clientId()} label={t('Google ഉപയോഗിച്ച് തുടരൂ', 'Continue with Google')} soon={t('Google ലോഗിൻ ഉടൻ വരും', 'Google sign-in coming soon')} /></div>);
export default async function Seller({ searchParams }) {
  const { m } = await searchParams;
  const { lang, t } = await getT();
  const sid = await sellerId();
  const [s] = sid ? await q('select * from sellers where id=$1', [sid]) : [];
  if (!s) {
    const me = await customer();
    const old = hasDb && (await q(`select 1 from sellers where pass<>'' limit 1`)).length > 0;
    return (<><Header lang={lang} title={t('RTOK സെല്ലറാകാം', 'Sell on RTOK')} /><Msg m={m} t={t} />
      {me ? <SellerForm action={register} lang={lang} name={me.name || me.email} email={me.email} sells={SELLS} food={FOOD} districts={DISTRICTS} />
        : <NeedSeller t={t} />}
      {old && <details className="sec kyc"><summary>{t('പഴയ ഫോൺ നമ്പർ ലോഗിൻ', 'Old phone number login')}</summary><form action={login} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input className="f" name="phone" required placeholder={t('ഫോൺ നമ്പർ', 'Phone')} inputMode="numeric" /><input className="f" name="pass" type="password" required placeholder={t('പാസ്‌വേഡ്', 'Password')} autoComplete="current-password" /><button className="btn g">{t('ലോഗിൻ', 'Log in')}</button></form></details>}</>);
  }
  const oldLogin = (await session('seller')) !== null;
  if (s.status === 'rejected') {
    // show the reason and their own earlier answers, ready to correct and send again
    const me = await customer();
    const [k] = me && s.customer_id === me.id ? await q('select * from seller_kyc where seller_id=$1', [s.id]) : [];
    const have = k ? (await q('select kind from seller_docs where seller_id=$1', [s.id])).map((d) => d.kind) : [];
    const before = k && { name: s.name, phone: s.phone, whatsapp: k.whatsapp, shop: s.shop, cats: json(k.cats, []), other: k.other_cat, story: s.story, house: k.house, place: s.place, district: s.district,
      pincode: k.pincode, pan: k.pan, gstType: k.gst_type, gst: s.gst, fssai: s.fssai, accName: k.acc_name, accNo: k.acc_no, accNo2: k.acc_no, ifsc: k.ifsc, upi: k.upi };
    return (<><Header lang={lang} title={s.shop} /><Msg m={m} t={t} />
      <div className="note err"><b>{t('താങ്കളുടെ അപേക്ഷ അംഗീകരിച്ചില്ല.', 'Your application was not approved.')}</b><br />{t('കാരണം', 'Reason')}: {s.reason}{k && <><br />{t('താഴെ തിരുത്തി വീണ്ടും അയക്കൂ.', 'Correct it below and send it again.')}</>}</div>
      <Notify role="seller" L={notifyText(t)} />
      {k && <SellerForm action={register} lang={lang} name={s.name} email={me.email} sells={SELLS} food={FOOD} districts={DISTRICTS} old={before} have={have} sid={s.id} />}</>);
  }
  const pct = await commission();
  const products = await q('select id, name, amount, stock, status, made_to_order from products where seller_id=$1 order by created desc', [s.id]);
  const orders = await q('select o.*, p.name from orders o join products p on p.id=o.product_id where o.seller_id=$1 order by o.created desc limit 50', [s.id]);
  const due = orders.filter((o) => o.status === 'delivered' && !o.paid).reduce((a, o) => a + o.commission, 0);
  const ST = { pending: t('അംഗീകാരം കാത്ത്', 'Waiting'), live: t('സൈറ്റിൽ ഉണ്ട്', 'Live'), blocked: t('തടഞ്ഞു', 'Blocked') };
  return (<><Header lang={lang} title={s.shop} /><Msg m={m} t={t} />
    {s.status === 'blocked' && <div className="note err">{t('താങ്കളുടെ കട തടഞ്ഞിരിക്കുന്നു. RTOK-നെ ബന്ധപ്പെടൂ: metromium@gmail.com', 'Your shop is blocked. Contact RTOK: metromium@gmail.com')}</div>}
    {s.status === 'pending' && <div className="wait"><div className="wi" aria-hidden="true">⏳</div>
      <b>{t('അപേക്ഷ ലഭിച്ചു!', 'Application received!')}</b>
      <p>{t('താങ്കളുടെ രജിസ്ട്രേഷൻ അംഗീകാരത്തിനായി കാത്തിരിക്കുന്നു.', 'Your registration is waiting for approval.')}</p>
      <ol><li className="done"><i>✓</i>{t('അയച്ചു', 'Sent')}</li><li className="now"><i>2</i>{t('പരിശോധന', 'Checking')}</li><li><i>3</i>{t('കട തുറക്കാം', 'Shop opens')}</li></ol></div>}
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
    {s.status === 'live' && <ProductForm action={addProduct} pct={pct} cats={(await allCats()).map((c) => [c[0], t(c[1], c[2])])} L={{ title: t('പുതിയ ഉൽപ്പന്നം ചേർക്കുക', 'Add new product'), photo: t('ഫോട്ടോ (3 വരെ)', 'Photos (up to 3)'), name: t('പേര്', 'Name'), cat: t('വിഭാഗം', 'Category'), unit: t('തൂക്കം / അളവ്', 'Weight / size'), amount: t('താങ്കൾക്ക് കിട്ടേണ്ട തുക ₹', 'Amount you want ₹'), shown: t('സൈറ്റിലെ വില:', 'Price on site:'), ship: t('ഷിപ്പിംഗ് ചാർജ് ₹', 'Shipping charge ₹'), mrp: t('MRP ₹ (ഉണ്ടെങ്കിൽ)', 'MRP ₹ (if any)'), stock: t('എത്ര എണ്ണം ഉണ്ട്', 'Stock'), mto: t('ഓർഡർ കിട്ടിയ ശേഷം ഉണ്ടാക്കുന്നത്', 'Made to order'), desc: t('വിവരണം', 'Description'), size2: t('രണ്ടാമത്തെ തൂക്കം (വേണമെങ്കിൽ)', 'Second size (optional)'), size3: t('മൂന്നാമത്തെ തൂക്കം (വേണമെങ്കിൽ)', 'Third size (optional)'), ingredients: t('ചേരുവകൾ', 'Ingredients'), pack: t('പാക്ക് (ഉദാ: ഗ്ലാസ് ഭരണി)', 'Pack'), best: t('കാലാവധി', 'Best before'), voice: t('മലയാളത്തിൽ പറഞ്ഞു ചേർക്കൂ', 'Speak in Malayalam'), video: t('YouTube Shorts ലിങ്ക്', 'YouTube Shorts link'), save: t('ചേർക്കുക', 'Add'), nosize2: t('രണ്ടാമത്തെ തൂക്കം (വേണമെങ്കിൽ)', 'Second size (optional)'), size3: t('മൂന്നാമത്തെ തൂക്കം (വേണമെങ്കിൽ)', 'Third size (optional)'), ingredients: t('ചേരുവകൾ', 'Ingredients'), pack: t('പാക്ക് (ഉദാ: ഗ്ലാസ് ഭരണി)', 'Pack'), best: t('കാലാവധി', 'Best before'), voice: t('ഈ ഫോണിൽ വോയ്സ് ലഭ്യമല്ല.', 'Voice input is not available here.') }} />}
    {oldLogin && <form action={logout} style={{ padding: 16 }}><button className="btn" style={{ width: '100%' }}>{t('ലോഗൗട്ട്', 'Log out')}</button></form>}</>);
}
