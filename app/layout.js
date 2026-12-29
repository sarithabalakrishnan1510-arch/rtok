import './globals.css';
import { headers } from 'next/headers';
import { isAdminHost } from '../lib/adminHost';
import { getT } from '../lib/i18n';
import Ring from '../components/Ring';
import Nav from '../components/Nav';
import { InstallBar } from '../components/Install';
import { installText } from '../lib/install';
const onAdmin = async () => isAdminHost((await headers()).get('host'));
export async function generateMetadata() {
  const base = { description: 'Home-made products from Kerala', other: { google: 'notranslate' } };
  if (await onAdmin()) return { ...base, title: 'RTOK Admin', applicationName: 'RTOK Admin', manifest: '/admin.webmanifest', robots: { index: false }, icons: { icon: '/admin-192.png', apple: '/admin-apple.png' } };
  return { ...base, title: 'RTOK – Real Taste of Kerala', manifest: '/manifest.webmanifest', icons: { icon: '/icon-192.png?v=3', apple: '/apple-icon.png?v=3' } };
}
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#00230C' };
export default async function Layout({ children }) {
  const { lang, t } = await getT();
  const admin = await onAdmin();
  return (
    <html lang={lang} translate="no" className="notranslate">
      <head><script dangerouslySetInnerHTML={{ __html: "addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__bip=e;dispatchEvent(new Event('rtok-install'))});addEventListener('appinstalled',function(){window.__done=1;dispatchEvent(new Event('rtok-install'))})" }} /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Manjari:wght@400;700&display=swap" /></head>
      <body>
        <div className="app">{children}
          <Ring />
          {!admin && <><InstallBar L={installText(t)} />
            <Nav labels={[t('ഹോം', 'Home'), t('അക്കൗണ്ട്', 'Account'), t('കാർട്ട്', 'Cart'), t('മെനു', 'Menu')]} /></>}
        </div>
      </body>
    </html>
  );
}
