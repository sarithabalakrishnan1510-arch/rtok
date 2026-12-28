import { notFound } from 'next/navigation';
import { getT } from '../../../lib/i18n';
import { listProducts } from '../../../lib/data';
import { q, hasDb } from '../../../lib/db';
import { Header, ProductCard } from '../../../components/ui';
import { Share } from '../../../components/ProductView';
export const dynamic = 'force-dynamic';
export default async function Shop({ params }) {
  const { lang, t } = await getT();
  const id = Number((await params).id);
  if (!hasDb || !Number.isInteger(id) || id < 1) notFound();
  const [s] = await q(`select shop, name, district, place, story, fssai from sellers where id=$1 and status='live'`, [id]);
  if (!s) notFound();
  const items = await listProducts({ seller: id });
  return (<>
    <Header lang={lang} title={s.shop} back="/shop" cartLink />
    <div className="sec"><strong>{s.shop}</strong><div className="mut">{s.place}, {s.district}{s.fssai && ` · FSSAI: ${s.fssai}`}</div>{s.story && <div style={{ whiteSpace: 'pre-wrap', fontSize: 13 }}>{s.story}</div>}<Share label={t('ഈ കട പങ്കുവെക്കൂ', 'Share this shop')} title={s.shop + ' – RTOK'} /></div>
    <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} t={t} />)}</div>
  </>);
}
