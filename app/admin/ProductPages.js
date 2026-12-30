// one product in full, and changing it
import { q } from '../../lib/db';
import { allCats } from '../../lib/cats';
import { sellPrice, json, isFoodCat } from '../../lib/util';
import { BEST, VEG, ALLERGENS, STORE, PRES, PACKS, DAYS, NUTRI } from '../../lib/options';
import { editData } from '../../lib/editData';
import { productText } from '../../lib/productText';
import ProductForm from '../../components/ProductForm';
import Msg from '../../components/Msg';
import StockRows from '../../components/StockRows';
import { sizeList } from '../../lib/stock';
import { adminSet, adminStock } from '../actions';
import { adminUpdateProduct } from '../adminActions';

export default async function ProductPages({ sp, lang, t, pct, nav }) {
  const id = Number(sp.view || sp.change) || 0;
  const [p] = await q(`select p.*, s.shop, s.phone, s.pct, s.id sid from products p join sellers s on s.id=p.seller_id where p.id=$1`, [id]);
  const page = (title, sub, back, children) => (<div className="dash"><div className="dtop"><div className="row" style={{ justifyContent: 'flex-start', gap: 10 }}><a className="dic" href={back} aria-label={t('തിരികെ', 'Back')}>‹</a><div><h1>{title}</h1><small>{sub}</small></div></div></div>
    <div className="dwrap"><Msg m={sp.m} t={t} />{children}</div>{nav}</div>);
  if (!p) return page(t('ഉൽപ്പന്നം', 'Product'), '', '/admin?tab=products', <div className="dc">{t('ഒന്നുമില്ല.', 'Nothing here.')}</div>);
  const cats = await allCats(), rate = p.pct ?? pct;
  if (sp.change) return page(t('ഉൽപ്പന്നം തിരുത്തുക', 'Edit product'), `${p.name} · ${p.shop}`, `/admin?tab=products&view=${p.id}`,
    <div className="dc" style={{ padding: 0, overflow: 'hidden' }}><ProductForm key={p.id} action={adminUpdateProduct} initial={{ id: p.id, d: await editData(p) }} pct={rate} cats={cats.map((c) => [c[0], t(c[1], c[2])])} L={{ ...productText(t), amount: t('സെല്ലർക്ക് കിട്ടേണ്ട തുക ₹', 'Seller’s price ₹'), save: t('സേവ് ചെയ്യുക', 'Save') }} /></div>);

  const info = json(p.specs, {}), food = isFoodCat(p.category), i = lang === 'en' ? 2 : 1;
  const word = (list, k) => list.find((o) => o[0] === k)?.[i] || '';
  const cat = cats.find((c) => c[0] === p.category);
  const pics = (await q('select n from photos where product_id=$1 order by n', [p.id])).map((x) => x.n);
  const sizes = [{ unit: p.unit, amount: p.amount, mrp: p.mrp, ship: p.ship }, ...json(p.sizes, [])];
  const rows = [[t('വിഭാഗം', 'Category'), cat ? cat[i] : info.what], ...(p.made_to_order ? [[t('സ്റ്റോക്ക്', 'Stock'), `${t('ഓർഡർ അനുസരിച്ച്', 'Made to order')} · ${word(DAYS, info.days)}`]] : []),
    [t('ചേരുവകൾ', 'Ingredients'), info.ingredients], ...(food ? [[t('ബെസ്റ്റ് ബിഫോർ', 'Best before'), word(BEST, info.best)], [t('വെജ് / നോൺ-വെജ്', 'Veg / non-veg'), word(VEG, info.veg)], [t('പ്രിസർവേറ്റീവ്', 'Preservative'), word(PRES, info.pres)],
      [t('അലർജി', 'Allergens'), (info.allergens || []).map((k) => word(ALLERGENS, k)).join(', ')], [t('സൂക്ഷിക്കൽ', 'Storage'), (info.store || []).map((k) => word(STORE, k)).join(', ')],
      [t('പോഷക വിവരം', 'Nutrition'), NUTRI.filter((o) => info.nutri?.[o[0]]).map((o) => `${o[i]} ${info.nutri[o[0]]}`).join(', ')]] : []),
    [t('പാക്കിങ്', 'Pack'), word(PACKS, info.pack)], [t('വിവരണം', 'Description'), p.description]];
  const waiting = p.status === 'pending' || p.status === 'rejected';
  const set = (to) => <><input type="hidden" name="kind" value="product" /><input type="hidden" name="id" value={p.id} /><input type="hidden" name="to" value={to} /><input type="hidden" name="from" value="view" /></>;
  return page(p.name, `${p.shop} · ${p.phone}`, '/admin?tab=products', <>
    <div className="dc"><div className="vpics">{pics.map((n) => <a key={n} href={`/img/${p.id}/${n}`} target="_blank"><img src={`/img/${p.id}/${n}`} alt="" /></a>)}</div>
      {sizes.map((z, k) => <div key={k} className="psize"><b>{z.unit || '—'}</b><span>{t('സൈറ്റിൽ', 'Site')} <strong>₹{sellPrice(z.amount, rate)}</strong></span><span>{t('സെല്ലർ', 'Seller')} ₹{z.amount}</span><span>MRP ₹{z.mrp}</span><span>{t('ഷിപ്പിംഗ്', 'Ship')} ₹{z.ship ?? p.ship}</span></div>)}
    </div>
    {!p.made_to_order && <div className="dc"><b style={{ fontSize: 13 }}>{t('സ്റ്റോക്ക്', 'Stock')}</b><StockRows id={p.id} sizes={sizeList(p)} action={adminStock} t={t} /></div>}
    <div className="dc">{rows.map(([k, v]) => <div key={k} className="prow"><span>{k}</span><b>{v === 0 ? 0 : v || '—'}</b></div>)}</div>
    {p.status === 'rejected' && <div className="note err">{t('തിരിച്ചയച്ചു', 'Sent back')}: {p.reason}</div>}
    <a className="ol pwide" href={`/admin?tab=products&change=${p.id}`}>✏️ {t('എഡിറ്റ്', 'Edit')}</a>
    {p.status !== 'live' && <form action={adminSet}>{set('live')}<button className="go pwide">✓ {t('അംഗീകരിക്കുക', 'Approve')}</button></form>}
    {waiting && p.status !== 'rejected' && <details className="fold"><summary className="preject">{t('തിരിച്ചയക്കുക', 'Reject')}</summary>
      <form action={adminSet} className="dc">{set('rejected')}<b style={{ fontSize: 13 }}>{t('എന്താണ് പ്രശ്നം? (സെല്ലർ ഇത് കാണും)', 'What is wrong? (the seller sees this)')}</b>
        <textarea className="f" name="reason" rows={3} required maxLength={300} placeholder={t('ഉദാ: ഫോട്ടോ വ്യക്തമല്ല', 'e.g. The photo is not clear')} /><button className="ol pwide">{t('സെല്ലർക്ക് അയക്കുക', 'Send to seller')}</button></form></details>}
    {p.status === 'live' && <form action={adminSet}>{set('blocked')}<button className="ol pwide">{t('തടയുക', 'Block')}</button></form>}
  </>);
}
