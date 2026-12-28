import { notFound } from 'next/navigation';
import { getT } from '../../../lib/i18n';
import { getProduct, listProducts } from '../../../lib/data';
import { q, hasDb } from '../../../lib/db';
import { cat } from '../../../lib/util';
import { Header, Art } from '../../../components/ui';
import ProductView from '../../../components/ProductView';
export const dynamic = 'force-dynamic';
export default async function Product({ params }) {
  const { lang, t } = await getT();
  const p = await getProduct(Number((await params).id));
  if (!p) notFound();
  const reviews = hasDb ? await q('select stars, body, name from reviews where product_id=$1 order by created desc limit 100', [p.id]) : [];
  const similar = (await listProducts({ cat: p.category })).filter((x) => x.id !== p.id).slice(0, 6);
  const specs = [[t('ചേരുവ', 'Ingredients'), p.specs.ingredients], [t('പാക്ക്', 'Pack'), p.specs.pack], [t('കാലാവധി', 'Best before'), p.specs.best], [t('ഉണ്ടാക്കിയ സ്ഥലം', 'Made in'), [p.place, p.district].filter(Boolean).join(', ')]].filter((x) => x[1]);
  const L = { off: t('കുറവ്', 'off'), wish: t('ഇഷ്ടപ്പെട്ടവയിൽ ചേർക്കൂ', 'Add to wishlist'), share: t('പങ്കുവെക്കൂ', 'Share'), reviews: t('റിവ്യൂ', 'reviews'), size: t('തൂക്കം തിരഞ്ഞെടുക്കൂ', 'Choose size'),
    f1: t('ക്യാഷ് ഓൺ ഡെലിവറി', 'Cash on delivery'), f2: t('ട്രാക്കിങ്', 'Tracking'), f3: t('സുരക്ഷിത പാക്കിങ്', 'Safe packing'), f4: t('വീട്ടിൽ ഉണ്ടാക്കിയത്', 'Home made'),
    dh: t('ഡെലിവറി', 'Delivery'), pin: t('പിൻകോഡ് നൽകൂ', 'Enter pincode'), chk: t('നോക്കൂ', 'Check'), pinHint: t('ഡെലിവറി ചാർജ് അറിയാം', 'See delivery charge'), pinOk: t(`ഡെലിവറി ചാർജ് ₹${p.ship}. അയക്കുമ്പോൾ ട്രാക്കിംഗ് നമ്പർ കിട്ടും.`, `Delivery charge ₹${p.ship}. You get a tracking number when it ships.`), pinBad: t('6 അക്ക പിൻകോഡ് നൽകൂ', 'Enter a 6-digit pincode'),
    add: t('കാർട്ടിൽ ചേർക്കൂ', 'Add to cart'), added: t('✓ ചേർത്തു', '✓ Added'), buy: t('ഇപ്പോൾ വാങ്ങാം', 'Buy now'), out: t('തീർന്നു', 'Sold out') };
  const data = { id: p.id, name: p.name, sizes: p.sizes.map(({ unit, price, mrp }) => ({ unit, price, mrp })), ship: p.ship, photos: p.photos, video: p.video, rating: p.rating, reviews: p.reviews, available: p.made_to_order || p.stock > 0 };
  return (<>
    <Header lang={lang} title={t(cat(p.category)[1], cat(p.category)[2])} cartLink />
    <ProductView p={data} bg={cat(p.category)[3]} art={<Art category={p.category} size={180} />} L={L}>
      <div className="sec"><h2>{t('ഉൽപ്പന്നത്തെക്കുറിച്ച്', 'About this product')}</h2><p className="mut" style={{ margin: 0, fontSize: 13, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{p.description}</p>
        {p.made_to_order && <div className="note ok">{t('ഓർഡർ കിട്ടിയശേഷം ഉണ്ടാക്കുന്നത്', 'Made after you order')}</div>}
        <div>{specs.map(([k, v]) => <div key={k} className="kv"><span className="mut">{k}</span><b>{v}</b></div>)}</div></div>
      <div className="sec"><h2>{t('വിൽക്കുന്നത്', 'Sold by')}</h2>
        <div className="row"><i className="avatar">{[...p.shop][0]}</i><div style={{ flex: 1 }}><b style={{ fontSize: 14 }}>{p.shop}</b><div className="mut">{p.fssai ? `FSSAI: ${p.fssai}` : p.district}</div></div>{p.seller_id > 0 && <a className="btn" href={`/shop/${p.seller_id}`}>{t('കട കാണൂ', 'View shop')}</a>}</div>
        {p.story && <div className="mut" style={{ whiteSpace: 'pre-wrap' }}>{p.story}</div>}</div>
      {reviews.length > 0 && <div className="sec"><h2>{t('റേറ്റിങ്ങും റിവ്യൂവും', 'Ratings and reviews')}</h2>
        <div className="row"><div style={{ textAlign: 'center' }}><div style={{ fontSize: 36, fontWeight: 800, color: 'var(--ok)' }}>{p.rating}★</div><div className="mut">{p.reviews} {L.reviews}</div></div>
          <div style={{ flex: 1 }}>{[5, 4, 3, 2, 1].map((n) => <div key={n} className="row mut"><span>{n}★</span><div style={{ flex: 1, height: 7, borderRadius: 4, background: 'var(--ln)' }}><div style={{ width: `${(100 * reviews.filter((r) => r.stars === n).length) / reviews.length}%`, height: 7, borderRadius: 4, background: 'var(--ok)' }} /></div></div>)}</div></div>
        {reviews.slice(0, 10).map((r, i) => <div key={i} style={{ borderTop: '1px solid var(--ln)', paddingTop: 10 }}><span className="star">{r.stars} ★</span> <b style={{ fontSize: 12 }}>{r.name}</b><div style={{ fontSize: 13, lineHeight: 1.6 }}>{r.body}</div></div>)}</div>}
      {similar.length > 0 && <div className="sec"><h2>{t('ഇതുപോലെ വേറെയും', 'You may also like')}</h2><div className="scroller">{similar.map((x) => <a key={x.id} href={`/product/${x.id}`}><div className="ph" style={{ height: 110, aspectRatio: 'auto', background: cat(x.category)[3] }}>{x.photos ? <img src={`/img/${x.id}/0`} alt={x.name} /> : <Art category={x.category} size={62} />}</div><div style={{ padding: 8 }}><div className="mut one">{x.name}</div><b>₹{x.price}</b></div></a>)}</div></div>}
    </ProductView>
  </>);
}
