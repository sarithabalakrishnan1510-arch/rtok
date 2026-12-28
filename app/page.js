import { getT } from '../lib/i18n';
import { listProducts } from '../lib/data';
import { clean, DISTRICTS, GROUPS } from '../lib/util';
import { Header, ProductCard } from '../components/ui';
import Videos from '../components/Videos';
import Filters from '../components/Filters';
import Footer from '../components/Footer';
import Icon from '../components/icons';
import { customer, addresses } from '../lib/customer';
export const dynamic = 'force-dynamic';
export default async function Home({ searchParams }) {
  const sp = await searchParams;
  const { lang, t } = await getT();
  const cat = Object.hasOwn(GROUPS, sp.cat) ? sp.cat : '';
  const text = clean(sp.q, 50), sort = ['low', 'high'].includes(sp.sort) ? sp.sort : '';
  const district = DISTRICTS.includes(sp.district) ? sp.district : '';
  const items = await listProducts({ cat, text, sort, district });
  const vids = items.filter((p) => p.video).map(({ id, name, price, video }) => ({ id, name, price, video }));
  const me = await customer();
  const [at] = me ? await addresses(me.id) : [];
  const chips = [['', t('എല്ലാം', 'All')], ['eat', t('കഴിക്കാൻ', 'Food')], ['beauty', t('സൗന്ദര്യം', 'Beauty')], ['craft', t('കൈപ്പണി', 'Crafts')], ['home', t('വീട്ടിലേക്ക്', 'Home')]];
  return (<>
    <Header lang={lang}><form className="search" action="/"><input name="q" defaultValue={text} placeholder={t('തേൻ, അച്ചാർ, സോപ്പ്… എന്തും തിരയൂ', 'Honey, pickle, soap… search')} aria-label="Search" /></form></Header>
    <a className="dl" href="/account/addresses"><Icon d="pin" s={18} /><span>{at ? <>{t('ഡെലിവറി', 'Deliver to')}: <b>{at.buyer} – {at.pincode}</b></> : <b>{t('ഡെലിവറി വിലാസം ചേർക്കൂ', 'Add delivery address')}</b>}</span><em>⌄</em></a>
    <div className="chips">{chips.map(([k, l]) => <a key={k || 'all'} href={k ? `/?cat=${k}` : '/'} className={cat === k ? 'on' : ''}>{l}</a>)}</div>
    <Filters now={{ sort, cat, district, q: text }} districts={DISTRICTS}
      L={{ title: t('പുതിയ ഉൽപ്പന്നങ്ങൾ', 'New products'), sort: t('ക്രമം', 'Sort'), district: t('ജില്ല', 'District'), all: t('എല്ലാം', 'All'), new: t('പുതിയവ', 'Newest'), low: t('വില കുറഞ്ഞത് ആദ്യം', 'Price: low to high'), high: t('വില കൂടിയത് ആദ്യം', 'Price: high to low') }} />
    {vids.length > 0 && <><strong style={{ padding: '10px 12px 0' }}>{t('വീഡിയോകൾ', 'Videos')}</strong><Videos items={vids} buy={t('വാങ്ങാം', 'Buy')} /></>}
    {items.length ? <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} t={t} />)}</div>
      : <div className="sec" style={{ textAlign: 'center', marginTop: 8 }}>{t('ഒന്നും കിട്ടിയില്ല.', 'Nothing found.')}</div>}
    <Footer t={t} />
  </>);
}
