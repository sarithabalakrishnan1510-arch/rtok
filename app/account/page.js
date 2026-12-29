import { getT } from '../../lib/i18n';
import { q } from '../../lib/db';
import { customer } from '../../lib/customer';
import { clientId } from '../../lib/google';
import AccHead from '../../components/AccHead';
import GoogleButton from '../../components/GoogleButton';
import Icon from '../../components/icons';
import Notify from '../../components/Notify';
import { notifyText } from '../../lib/notifyText';
import Msg from '../../components/Msg';
import AvatarPick from '../../components/AvatarPick';
import { custLogout, savePhoto } from '../actions';
export const dynamic = 'force-dynamic';
export default async function Account({ searchParams }) {
  const { t } = await getT();
  const me = await customer();
  const rows = [['/account/orders', 'box', t('എൻ്റെ ഓർഡറുകൾ', 'My orders'), t('ട്രാക്കിങ് നമ്പർ, നില', 'Tracking number, status')],
    ['/account/addresses', 'pin', t('സേവ് ചെയ്ത വിലാസങ്ങൾ', 'Saved addresses'), t('ഹോം, ഓഫീസ്, ബിസിനസ്', 'Home, office, business')],
    ['/account/wishlist', 'heart', t('ഇഷ്ടപ്പെട്ടവ', 'Favourites'), t('ഹാർട്ട് അടിച്ച സാധനങ്ങൾ', 'Items you liked')],
    ['/account/reviews', 'star', t('എൻ്റെ റിവ്യൂകൾ', 'My reviews'), t('വാങ്ങിയവയ്ക്ക് റേറ്റിങ്', 'Rate what you bought')]];
  const [shop] = me ? await q('select status from sellers where customer_id=$1', [me.id]) : [];
  if (shop) rows.unshift(['/seller', 'sell', t('എൻ്റെ കട', 'My shop'), shop.status === 'live' ? t('ഓർഡർ, ഉൽപ്പന്നങ്ങൾ', 'Orders, products') : shop.status === 'blocked' ? t('തടഞ്ഞു', 'Blocked') : shop.status === 'rejected' ? t('തിരുത്തി വീണ്ടും അയക്കൂ', 'Needs correction') : t('അംഗീകാരം കാത്ത്', 'Waiting for approval')]);
  return (<><AccHead title={t('എൻ്റെ അക്കൗണ്ട്', 'My account')} /><Msg m={(await searchParams).m} t={t} />
    {me ? <div className="me"><AvatarPick save={savePhoto} src={me.photo_v ? `/account/photo?v=${me.id}.${me.photo_v}` : ''} L={{ initial: (me.name || me.email).charAt(0).toUpperCase(), change: t('ഫോട്ടോ മാറ്റൂ', 'Change photo'), bad: t('ഈ ഫോട്ടോ എടുക്കാൻ പറ്റിയില്ല.', 'Could not read this photo.') }} />
        <div style={{ minWidth: 0 }}><b>{me.name}</b><div className="mut" style={{ wordBreak: 'break-all' }}>{me.email}</div>
          <div className="mut">{t('ഫോട്ടോ ചേർക്കാൻ വട്ടത്തിൽ അമർത്തൂ', 'Tap the circle to add a photo')}</div>
          {me.photo_v > 0 && <form action={savePhoto}><button className="linkbtn">{t('ഫോട്ടോ നീക്കൂ', 'Remove photo')}</button></form>}</div></div>
      : <div className="sec" style={{ textAlign: 'center' }}><h2>{t('ലോഗിൻ ചെയ്യൂ', 'Sign in')}</h2><div className="mut">{t('ഓർഡർ ട്രാക്ക് ചെയ്യാനും വിലാസം സേവ് ചെയ്യാനും', 'Track orders and save your address')}</div>
        <GoogleButton next="/account" enabled={!!clientId()} label={t('Google ഉപയോഗിച്ച് തുടരൂ', 'Continue with Google')} soon={t('Google ലോഗിൻ ഉടൻ വരും', 'Google sign-in coming soon')} /></div>}
    {me && <Notify role="cust" L={notifyText(t)} />}
    <div className="list">{rows.map(([href, icon, title, sub]) => <a key={href} href={href}><Icon d={icon} /><div><b>{title}</b><div className="mut">{sub}</div></div><em>›</em></a>)}</div>
    {me && <form action={custLogout} style={{ padding: '20px 16px' }}><button className="btn" style={{ width: '100%' }}>{t('ലോഗൗട്ട്', 'Sign out')}</button></form>}
  </>);
}
