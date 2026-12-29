import { getT } from '../../lib/i18n';
import { sellerLink } from '../../lib/seller';
import AccHead from '../../components/AccHead';
import Icon from '../../components/icons';
import { InstallRow } from '../../components/Install';
import { installText } from '../../lib/install';
export default async function Menu() {
  const { t } = await getT();
  const sell = await sellerLink(t);
  const rows = [['/shop', 'shop', t('കടകൾ', 'Shops')], ['/track', 'truck', t('ഓർഡർ ട്രാക്കിങ്', 'Track order')],
    ['/info/about', 'home', t('ഞങ്ങളെക്കുറിച്ച്', 'About')], ['/info/contact', 'user', t('ബന്ധപ്പെടുക', 'Contact')], ['/info/delivery', 'truck', t('ഡെലിവറി', 'Delivery')],
    ['/info/refund', 'cash', t('റീഫണ്ട്', 'Refunds')], ['/info/terms', 'box', t('നിബന്ധനകൾ', 'Terms')], ['/info/privacy', 'shield', t('സ്വകാര്യത', 'Privacy')], ['/info/disclaimer', 'star', t('ഡിസ്ക്ലെയിമർ', 'Disclaimer')], ['/seller', sell.icon, sell.label]];
  return (<><AccHead title={t('മെനു', 'Menu')} /><div className="list"><InstallRow L={installText(t)}><Icon d="phone" /></InstallRow>{rows.map(([href, icon, title]) => <a key={href} href={href}><Icon d={icon} /><b>{title}</b><em>›</em></a>)}</div></>);
}
