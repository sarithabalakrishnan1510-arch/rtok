import { getT } from '../lib/i18n';
import { clientId } from '../lib/google';
import GoogleButton from './GoogleButton';
export default async function NeedLogin({ next }) {
  const { t } = await getT();
  return (<div className="sec" style={{ textAlign: 'center' }}><h2>{t('ലോഗിൻ ചെയ്യൂ', 'Sign in')}</h2>
    <GoogleButton next={next} enabled={!!clientId()} label={t('Google ഉപയോഗിച്ച് തുടരൂ', 'Continue with Google')} soon={t('Google ലോഗിൻ ഉടൻ വരും', 'Google sign-in coming soon')} />
    <a href="/track">{t('ഓർഡർ നമ്പർ വെച്ച് ട്രാക്ക് ചെയ്യാം', 'Track with your order number')}</a></div>);
}
