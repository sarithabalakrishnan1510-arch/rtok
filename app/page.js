import { getT } from '../lib/i18n';
import { listProducts } from '../lib/data';
import { CATS, clean } from '../lib/util';
import { Header, ProductCard, Art } from '../components/ui';
import Videos from '../components/Videos';
import Icon from '../components/icons';
import Filters from '../components/Filters';
import { DISTRICTS } from '../lib/util';
export const dynamic = 'force-dynamic';
export default async function Home({ searchParams }) {
  const sp = await searchParams;
  const { lang, t } = await getT();
  const cat = CATS.some((c) => c[0] === sp.cat) ? sp.cat : '';
  const text = clean(sp.q, 50), sort = ['low', 'high'].includes(sp.sort) ? sp.sort : '';
  const district = DISTRICTS.includes(sp.district) ? sp.district : '';
  const items = await listProducts({ cat, text, sort, district });
  const vids = items.filter((p) => p.video).map(({ id, name, price, video }) => ({ id, name, price, video }));
  return (<>
    <Header lang={lang}><form className="search" action="/"><input name="q" defaultValue={text} placeholder={t('ഉൽപ്പന്നം തിരയൂ...', 'Search products...')} aria-label="Search" /></form></Header>
    <div className="cats">{CATS.slice(0, 6).map(([k, ml, en, bg]) => (<a key={k} href={cat === k ? '/' : `/?cat=${k}`} className={cat === k ? 'on' : ''}><i style={{ background: bg }}><Icon d={k} /></i><span>{t(ml, en)}</span></a>))}</div>
    <Filters now={{ sort, cat, district, q: text }} cats={CATS.map((c) => [c[0], t(c[1], c[2])])} districts={DISTRICTS}
      L={{ sort: t('ക്രമം', 'Sort'), cat: t('വിഭാഗം', 'Category'), filter: t('ഫിൽട്ടർ', 'Filters'), all: t('എല്ലാം', 'All'), new: t('പുതിയവ', 'Newest'), low: t('വില കുറഞ്ഞത് ആദ്യം', 'Price: low to high'), high: t('വില കൂടിയത് ആദ്യം', 'Price: high to low') }} />
    {vids.length > 0 && <><strong style={{ padding: '10px 12px 0' }}>{t('വീഡിയോകൾ', 'Videos')}</strong><Videos items={vids} buy={t('വാങ്ങാം', 'Buy')} /></>}
    {items.length ? <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} t={t} />)}</div>
      : <div className="sec" style={{ textAlign: 'center' }}>{t('ഉൽപ്പന്നങ്ങൾ ഉടൻ വരുന്നു.', 'Products coming soon.')}<a className="btn y" href="/seller">{t('സെല്ലറായി ചേരൂ', 'Become a seller')}</a></div>}
  </>);
}
