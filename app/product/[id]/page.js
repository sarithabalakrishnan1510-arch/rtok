import { customCats } from '../../../lib/cats';
import { notFound } from 'next/navigation';
import { getT } from '../../../lib/i18n';
import { getProduct, listProducts } from '../../../lib/data';
import { q, hasDb } from '../../../lib/db';
import { cat } from '../../../lib/util';
import { Header, Art } from '../../../components/ui';
import { PACKS, BEST, VEG, ALLERGENS, STORE, PRES, NUTRI } from '../../../lib/options';
import ProductView from '../../../components/ProductView';
export const dynamic = 'force-dynamic';
export default async function Product({ params }) {
  const { lang, t } = await getT();
  const p = await getProduct(Number((await params).id));
  if (!p) notFound();
  const reviews = hasDb && p.id > 0 ? await q('select stars, body, name, reply from reviews where product_id=$1 and not hidden order by created desc limit 100', [p.id]) : [];
  let similar = (await listProducts({ cat: p.category })).filter((x) => x.id !== p.id);
  if (p.sample) similar = similar.concat((await listProducts()).filter((x) => x.id !== p.id && x.category !== p.category));
  const more = p.video ? (await listProducts()).filter((x) => x.id !== p.id && x.video).map(({ id, name, price, video }) => ({ id, name, price, video })) : [];
  similar = similar.slice(0, 6);
  const li = lang === 'en' ? 2 : 1, info = p.specs, nutri = NUTRI.filter((o) => info.nutri?.[o[0]]);
  // saved choices are keys; older and sample products hold plain text
  const word = (list, k) => list.find((o) => o[0] === k)?.[li] || k;
  const best = BEST.find((o) => o[0] === info.best);
  const pres = PRES.some((o) => o[0] === info.pres) ? info.pres === 'yes' ? t('ചേർത്തിട്ടുണ്ട്', 'Added') : t('ചേർത്തിട്ടില്ല', 'None added') : '';
  const within = p.made_to_order && info.days ? t(`ഓർഡർ കിട്ടി ${info.days} ദിവസത്തിനുള്ളിൽ`, `Within ${info.days} day${info.days === '1' ? '' : 's'} of your order`) : '';
  const specs = [[t('ഉൽപ്പന്നം', 'Product'), info.what], [t('തരം', 'Type'), word(VEG, info.veg)], [t('ചേരുവ', 'Ingredients'), info.ingredients], [t('പ്രിസർവേറ്റീവ് / കളർ', 'Preservative / colour'), pres], [t('അലർജി', 'Contains'), (info.allergens || []).map((k) => word(ALLERGENS, k)).join(', ')], [t('പാക്ക്', 'Pack'), word(PACKS, info.pack)],
    [t('കാലാവധി', 'Best before'), best ? t(`പാക്ക് ചെയ്ത് ${best[1]} വരെ`, `${best[2]} from packing`) : info.best], [t('സൂക്ഷിക്കേണ്ടത്', 'Storage'), (info.store || []).map((k) => word(STORE, k)).join(', ')],
    [t('അയക്കുന്നത്', 'Ships'), within], [t('ഉണ്ടാക്കിയ രാജ്യം', 'Country of origin'), p.sample ? '' : t('ഇന്ത്യ', 'India')], [t('ഉണ്ടാക്കി പാക്ക് ചെയ്തത്', 'Made and packed by'), p.sample ? '' : [p.maker, p.shop, p.house, p.place, p.district, p.pincode].filter(Boolean).join(', ')],
    [t('ഉണ്ടാക്കിയ സ്ഥലം', 'Made in'), p.sample ? [p.place, p.district].filter(Boolean).join(', ') : ''], [t('പരാതികൾക്ക്', 'Customer care'), p.sample ? '' : 'RTOK +91 22 6971 0846, metromium@gmail.com']].filter((x) => x[1]);
  const L = { swipe: t('അടുത്ത വീഡിയോ', 'Next video'), off: t('കുറവ്', 'off'), wish: t('ഇഷ്ടപ്പെട്ടവയിൽ ചേർക്കൂ', 'Add to wishlist'), share: t('പങ്കുവെക്കൂ', 'Share'), reviews: t('റിവ്യൂ', 'reviews'), size: t('തൂക്കം തിരഞ്ഞെടുക്കൂ', 'Choose size'),
    f1: t('ഓൺലൈൻ പേയ്മെൻ്റ്', 'Online payment'), f2: t('ട്രാക്കിങ്', 'Tracking'), f3: t('സുരക്ഷിത പാക്കിങ്', 'Safe packing'), f4: t('വീട്ടിൽ ഉണ്ടാക്കിയത്', 'Home made'),
    dh: t('ഡെലിവറി', 'Delivery'), pin: t('പിൻകോഡ് നൽകൂ', 'Enter pincode'), chk: t('നോക്കൂ', 'Check'), pinHint: t('ഡെലിവറി ചാർജ് കാർട്ടിൽ കാണാം', 'Delivery charge is shown in the cart'), pinOk: t('അയക്കുമ്പോൾ ട്രാക്കിങ് നമ്പർ കിട്ടും. ഡെലിവറി ചാർജ് കാർട്ടിൽ കാണാം.', 'You get a tracking number when it ships. Delivery charge is shown in the cart.'), pinBad: t('6 അക്ക പിൻകോഡ് നൽകൂ', 'Enter a 6-digit pincode'),
    add: t('കാർട്ടിൽ ചേർക്കൂ', 'Add to cart'), added: t('✓ ചേർത്തു', '✓ Added'), buy: t('ഇപ്പോൾ വാങ്ങാം', 'Buy now'), out: p.sample ? t('സാമ്പിൾ – ഓർഡർ ഇല്ല', 'Sample only') : t('തീർന്നു', 'Sold out') };
  const data = { more, id: p.id, name: p.name, sizes: p.sizes.map(({ unit, price, mrp, ship, stock }) => ({ unit, price, mrp, ship, stock })), madeToOrder: p.made_to_order, ship: p.ship, photos: p.photos, imgs: p.imgs || null, start: p.start || 0, sample: !!p.sample, video: p.video, rating: p.rating, reviews: p.reviews, available: p.made_to_order || p.sizes.some((z) => z.stock > 0) };
  const title = (await customCats()).find((c) => c[0] === p.category) || cat(p.category);
  return (<>
    <Header lang={lang} title={t(title[1], title[2])} cartLink />
    <ProductView p={data} bg={cat(p.category)[3]} art={<Art category={p.category} size={180} />} L={L}>
      <div className="sec"><h2>{t('ഉൽപ്പന്നത്തെക്കുറിച്ച്', 'About this product')}</h2><p className="mut" style={{ margin: 0, fontSize: 13, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{p.description}</p>
        {p.made_to_order && <div className="note ok">{t('ഓർഡർ കിട്ടിയശേഷം ഉണ്ടാക്കുന്നത്', 'Made after you order')}</div>}
        <div>{specs.map(([k, v]) => <div key={k} className="kv"><span className="mut">{k}</span><b>{v}</b></div>)}</div>
        {nutri.length > 0 && <div><b style={{ fontSize: 13 }}>{t('പോഷക വിവരം (100 ഗ്രാമിൽ)', 'Nutrition (per 100 g)')}</b>{nutri.map((o) => <div key={o[0]} className="kv"><span className="mut">{o[li]}</span><b>{info.nutri[o[0]]}</b></div>)}</div>}</div>
      <div className="sec"><h2>{t('വിൽക്കുന്നത്', 'Sold by')}</h2>
        <div className="row"><i className="avatar">{[...p.shop][0]}</i><div style={{ flex: 1 }}><b style={{ fontSize: 14 }}>{p.shop}</b>{p.fssai && <div className="mut">FSSAI: {p.fssai}</div>}</div>{(p.seller_id > 0 || p.sample) && <a className="btn" href={p.sample ? '/shop' : `/shop/${p.seller_id}`}>{t('കട കാണൂ', 'View shop')}</a>}</div>
        {p.story && <div className="mut" style={{ whiteSpace: 'pre-wrap' }}>{p.story}</div>}</div>
      {p.sample && <div className="sec"><h2>{t('റേറ്റിങ്ങും റിവ്യൂവും (സാമ്പിൾ)', 'Ratings and reviews (sample)')}</h2>
        <div className="row"><div style={{ textAlign: 'center' }}><div style={{ fontSize: 36, fontWeight: 800, color: 'var(--mut)' }}>–★</div><div className="mut">{t('സാമ്പിൾ', 'Sample')}</div></div>
          <div style={{ flex: 1 }}>{[[5, 70], [4, 20], [3, 7], [2, 3], [1, 1]].map(([n, w]) => <div key={n} className="row mut"><span>{n}★</span><div style={{ flex: 1, height: 7, borderRadius: 4, background: 'var(--ln)' }}><div style={{ width: `${w}%`, height: 7, borderRadius: 4, background: '#CBD5C9' }} /></div></div>)}</div></div>
        {[5, 4].map((n) => <div key={n} style={{ borderTop: '1px solid var(--ln)', paddingTop: 10 }}><span className="star">{n} ★</span> <b style={{ fontSize: 12 }}>{t('[ഉപഭോക്താവ്] · സാമ്പിൾ', '[Customer] · sample')}</b><div className="mut">{t('[വാങ്ങിയവർ എഴുതുന്ന അഭിപ്രായം ഇവിടെ വരും]', '[Buyer reviews appear here]')}</div></div>)}</div>}
      {reviews.length > 0 && <div className="sec"><h2>{t('റേറ്റിങ്ങും റിവ്യൂവും', 'Ratings and reviews')}</h2>
        <div className="row"><div style={{ textAlign: 'center' }}><div style={{ fontSize: 36, fontWeight: 800, color: 'var(--ok)' }}>{p.rating}★</div><div className="mut">{p.reviews} {L.reviews}</div></div>
          <div style={{ flex: 1 }}>{[5, 4, 3, 2, 1].map((n) => <div key={n} className="row mut"><span>{n}★</span><div style={{ flex: 1, height: 7, borderRadius: 4, background: 'var(--ln)' }}><div style={{ width: `${(100 * reviews.filter((r) => r.stars === n).length) / reviews.length}%`, height: 7, borderRadius: 4, background: 'var(--ok)' }} /></div></div>)}</div></div>
        {reviews.slice(0, 10).map((r, i) => <div key={i} style={{ borderTop: '1px solid var(--ln)', paddingTop: 10 }}><span className="star">{r.stars} ★</span> <b style={{ fontSize: 12 }}>{r.name}</b><div style={{ fontSize: 13, lineHeight: 1.6 }}>{r.body}</div>{r.reply && <div className="note ok">{t('സെല്ലറുടെ മറുപടി', 'Seller reply')}: {r.reply}</div>}</div>)}</div>}
      {similar.length > 0 && <div className="sec"><h2>{t('ഇതുപോലെ വേറെയും', 'You may also like')}</h2><div className="scroller">{similar.map((x) => <a key={x.id} href={`/product/${x.id}`}><div className="ph" style={{ height: 110, aspectRatio: 'auto', background: cat(x.category)[3] }}>{x.img ? <img src={x.img} alt={x.name} /> : x.photos ? <img src={`/img/${x.id}/0`} alt={x.name} /> : <Art category={x.category} size={62} />}</div><div style={{ padding: 8 }}><div className="mut one">{x.name}</div><b>₹{x.price}</b></div></a>)}</div></div>}
    </ProductView>
  </>);
}
