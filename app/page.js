import { q, hasDb } from '../lib/db';
import { getT } from '../lib/i18n';
import { customCats } from '../lib/cats';
import { listProducts } from '../lib/data';
import { clean, GROUPS } from '../lib/util';
import { Header, ProductCard } from '../components/ui';
import Videos from '../components/Videos';
import Filters from '../components/Filters';
import Cats from '../components/Cats';
import Footer from '../components/Footer';
import Icon from '../components/icons';
import { customer, addresses } from '../lib/customer';
export const dynamic = 'force-dynamic';
export default async function Home({ searchParams }) {
  const sp = await searchParams;
  const { lang, t } = await getT();
  const custom = await customCats();
  const cat = Object.hasOwn(GROUPS, sp.cat) || custom.some((c) => c[0] === sp.cat) ? sp.cat : '';
  const text = clean(sp.q, 50), sort = ['low', 'high'].includes(sp.sort) ? sp.sort : '';
  const items = await listProducts({ cat, text, sort });
  // sample products get a placeholder card until sellers add real YouTube links
  const vids = items.filter((p) => p.video || p.sample).map(({ id, name, price, video, img }) => ({ id, name, price, video: video || 'demo', img }));
  const me = await customer();
  const [at] = me ? await addresses(me.id) : [];
  const chips = [['', t('എല്ലാം', 'All')], ['grain', t('ധാന്യം & പൊടി', 'Grains')], ['masala', t('മസാല', 'Masala')], ['pickle', t('അച്ചാർ', 'Pickles')], ['snack', t('സ്നാക്സ്', 'Snacks')], ['oil', t('ഓയിൽ & നെയ്യ്', 'Oil & ghee')], ['beauty', t('ബ്യൂട്ടി', 'Beauty')], ['craft', t('ക്രാഫ്റ്റ്', 'Crafts')], ['home', t('ഹോം', 'Home')], ['gift', t('ഗിഫ്റ്റ്', 'Gifts')], ...custom.map((c) => [c[0], t(c[1], c[2])])];
  const banner = hasDb ? (await q(`select value from settings where key='banner'`))[0]?.value : '';
  return (<>
    <Header lang={lang}><form className="search" action="/"><input name="q" defaultValue={text} placeholder={t('തേൻ, അച്ചാർ, സോപ്പ്… എന്തും തിരയൂ', 'Honey, pickle, soap… search')} aria-label="Search" /><button aria-label={t('തിരയൂ', 'Search')}><Icon d="search" s={18} c="#FFD20A" w={2.4} /></button></form></Header>
    <a className="dl" href="/account/addresses"><Icon d="pin" s={18} /><span>{at ? <>{t('ഡെലിവറി', 'Deliver to')}: <b>{at.buyer} – {at.pincode}</b></> : <b>{t('ഡെലിവറി വിലാസം ചേർക്കൂ', 'Add delivery address')}</b>}</span><em>⌄</em></a>
    {banner && <div className="banner">{banner}</div>}
    <Cats items={chips} cat={cat} />
    {vids.length > 0 && <><strong className="vh">{t('വീഡിയോകൾ', 'Videos')}</strong><Videos key={vids.map((v) => v.id).join()} items={vids} buy={t('വാങ്ങാം', 'Buy')} L={{ sample: t('സാമ്പിൾ', 'Sample'), swipe: t('അടുത്ത വീഡിയോയ്ക്ക് മുകളിലേക്ക് സ്വൈപ്പ് ചെയ്യൂ', 'Swipe up for the next video') }} /></>}
    <Filters now={{ sort, cat, q: text }}
      L={{ title: t('പുതിയ ഉൽപ്പന്നങ്ങൾ', 'New products'), sort: t('ക്രമം', 'Sort'), new: t('പുതിയവ', 'Newest'), low: t('വില കുറവ്', 'Low price'), high: t('വില കൂടുതൽ', 'High price') }} />
    {items.length ? <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} t={t} />)}</div>
      : <div className="sec" style={{ textAlign: 'center', marginTop: 8 }}>{t('ഒന്നും കിട്ടിയില്ല.', 'Nothing found.')}</div>}
    <Footer t={t} />
  </>);
}
