import { getT } from '../../lib/i18n';
import { q, hasDb } from '../../lib/db';
import { session } from '../../lib/auth';
import { DISTRICTS, FOOD, SELLS, json } from '../../lib/util';
import { sellerId } from '../../lib/seller';
import { customer } from '../../lib/customer';
import { clientId } from '../../lib/google';
import GoogleButton from '../../components/GoogleButton';
import SellerForm from '../../components/SellerForm';
import { Header } from '../../components/ui';
import Notify from '../../components/Notify';
import { notifyText } from '../../lib/notifyText';
import Msg from '../../components/Msg';
import { register, login, logout } from '../actions';
import Dashboard from './Dashboard';
export const dynamic = 'force-dynamic';
const NeedSeller = ({ t }) => (<div className="sec" style={{ textAlign: 'center' }}><h2>{t('സെല്ലറാകാൻ ലോഗിൻ ചെയ്യൂ', 'Sign in to sell')}</h2><div className="mut">{t('കസ്റ്റമർ അക്കൗണ്ട് തന്നെ മതി. വേറെ പാസ്‌വേഡ് വേണ്ട.', 'Your customer account is enough. No separate password.')}</div>
  <GoogleButton next="/seller" enabled={!!clientId()} label={t('Google ഉപയോഗിച്ച് തുടരൂ', 'Continue with Google')} soon={t('Google ലോഗിൻ ഉടൻ വരും', 'Google sign-in coming soon')} /></div>);
export default async function Seller({ searchParams }) {
  const sp = await searchParams, m = sp.m;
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
  if (s.status === 'live' || s.status === 'blocked') return <Dashboard s={s} sp={sp} lang={lang} t={t} oldLogin={oldLogin} />;
  return (<><Header lang={lang} title={s.shop} /><Msg m={m} t={t} />
    {s.status === 'pending' && <div className="wait"><div className="wi" aria-hidden="true">⏳</div>
      <b>{t('അപേക്ഷ ലഭിച്ചു!', 'Application received!')}</b>
      <p>{t('താങ്കളുടെ രജിസ്ട്രേഷൻ അംഗീകാരത്തിനായി കാത്തിരിക്കുന്നു.', 'Your registration is waiting for approval.')}</p>
      <ol><li className="done"><i>✓</i>{t('അയച്ചു', 'Sent')}</li><li className="now"><i>2</i>{t('പരിശോധന', 'Checking')}</li><li><i>3</i>{t('കട തുറക്കാം', 'Shop opens')}</li></ol></div>}
    <Notify role="seller" L={notifyText(t)} />
    {oldLogin && <form action={logout} style={{ padding: 16 }}><button className="btn" style={{ width: '100%' }}>{t('ലോഗൗട്ട്', 'Log out')}</button></form>}</>);
}
