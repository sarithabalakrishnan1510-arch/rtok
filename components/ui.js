import LangToggle from './LangToggle';
import { hasDb } from '../lib/db';
import { cat } from '../lib/util';
import Heart from './Heart';
import AddBtn from './AddBtn';
import Icon from './icons';
import { customer } from '../lib/customer';
export async function Header({ title, back = '/', lang, children, cartLink }) {
  const me = await customer();
  const first = me ? (me.name || me.email).trim().split(/[\s@]+/)[0] : '';
  return (<>
    {title ? <header className="head">
      <div className="row">
        <div className="row"><a className="round" href={back} aria-label="Back"><Icon d="back" c="#fff" /></a><strong>{title}</strong></div>
        <div className="row"><LangToggle lang={lang} />{me && <a href="/account" className="hacc only" aria-label={lang === 'en' ? 'My account' : 'എൻ്റെ അക്കൗണ്ട്'}><i>{me.photo_v ? <img src={`/account/photo?v=${me.id}.${me.photo_v}`} alt="" /> : first.charAt(0).toUpperCase()}</i></a>}{cartLink && <a href="/cart" className="cartbtn" aria-label="Cart"><Icon d="cart" s={22} w={2} /></a>}</div>
      </div>
      {children}
    </header> : <header className="head home">
      <div className="art"><a href="/"><img src={`/header-${lang === 'en' ? 'en' : 'ml'}-2.jpg`} width="1440" height="351" alt="RTOK - Real Taste of Kerala" /></a><LangToggle lang={lang} /></div>
      {children}
    </header>}
    {!hasDb && <div className="note">{lang === 'en' ? 'Preview: sample items. Ordering and registration open after the database is connected.' : 'പ്രിവ്യൂ: സാമ്പിൾ ഉൽപ്പന്നങ്ങൾ. ഡാറ്റാബേസ് ബന്ധിപ്പിച്ചശേഷം ഓർഡറും രജിസ്ട്രേഷനും തുറക്കും.'}</div>}
  </>);
}
export function Art({ category, size = 64 }) {
  const c = cat(category)[4];
  return (<svg aria-hidden="true" width={size} height={size * 1.25} viewBox="0 0 80 100"><ellipse cx="40" cy="95" rx="32" ry="4" opacity=".14" /><rect x="20" y="4" width="40" height="14" rx="4" fill="#06431A" /><path d="M22 18h36c0 6 12 8 12 20v44c0 8-6 12-14 12H24c-8 0-14-4-14-12V38c0-12 12-14 12-20z" fill={c} /><rect x="10" y="46" width="60" height="28" fill="#FFF8E6" /><text x="40" y="65" textAnchor="middle" fontSize="14" fontWeight="800" fill="#06431A">RTOK</text></svg>);
}
export const off = (p) => (p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0);
export function ProductCard({ p, t }) {
  // the card adds the first size that still has stock
  const first = p.made_to_order || p.sample ? 0 : p.sizes.findIndex((z) => z.stock > 0);
  const can = first >= 0;
  const v = p.sizes[p.sample ? p.start || 0 : Math.max(0, first)];
  const item = p.sample ? null : { id: p.id, size: Math.max(0, first), name: p.name, unit: v.unit, price: v.price, mrp: v.mrp, ship: v.ship ?? p.ship, photo: p.photos > 0 };
  return (<div className="card">
    <a href={`/product/${p.id}`}>
      <div className="ph" style={{ background: cat(p.category)[3] }}>{p.img ? <img src={p.img} alt={p.name} /> : p.photos ? <img src={`/img/${p.id}/0`} alt={p.name} loading="lazy" /> : <Art category={p.category} />}
        {off(p) > 0 && <span className="tag">{off(p)}% {t('കുറവ്', 'off')}</span>}{p.sample && <span className="smp">{t('സാമ്പിൾ', 'Sample')}</span>}</div>
      <div className="body">
        <div className="name">{p.name}</div>
        <div><span className="price">₹{p.price}</span> {off(p) > 0 && <s className="mut">₹{p.mrp}</s>}</div>
        {p.reviews > 0 && <div><span className="star">{p.rating} ★</span> <span className="mut">({p.reviews})</span></div>}
      </div>
    </a>
    <span className="wish"><Heart id={p.id} label={t('ഇഷ്ടപ്പെട്ടവയിൽ ചേർക്കൂ', 'Add to wishlist')} /></span>
    {p.sample || can ? <AddBtn item={item} L={{ add: t('കാർട്ടിൽ ചേർക്കൂ', 'Add to cart'), added: t('✓ ചേർത്തു', '✓ Added'), sample: t('സാമ്പിൾ – ഓർഡർ ഇല്ല', 'Sample only') }} />
      : <button type="button" className="addbtn" disabled>{t('തീർന്നു', 'Sold out')}</button>}
  </div>);
}
