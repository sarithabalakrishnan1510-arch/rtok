import LangToggle from './LangToggle';
import { hasDb } from '../lib/db';
import { cat } from '../lib/util';
import Heart from './Heart';
import Icon from './icons';
export async function Header({ title, back = '/', lang, children, cartLink }) {
  return (<>
    <header className="head">
      <div className="row">
        {title ? <div className="row"><a className="round" href={back} aria-label="Back"><Icon d="back" c="#fff" /></a><strong>{title}</strong></div> : <a href="/" className="brand">RT<b>O</b>K</a>}
        <div className="row"><LangToggle lang={lang} />{cartLink && <a href="/cart" className="cartbtn" aria-label="Cart"><Icon d="cart" s={22} w={2} /></a>}</div>
      </div>
      {children}
    </header>
    {!hasDb && <div className="note">{lang === 'en' ? 'Preview: sample items. Ordering and registration open after the database is connected.' : 'പ്രിവ്യൂ: സാമ്പിൾ ഉൽപ്പന്നങ്ങൾ. ഡാറ്റാബേസ് ബന്ധിപ്പിച്ചശേഷം ഓർഡറും രജിസ്ട്രേഷനും തുറക്കും.'}</div>}
  </>);
}
export function Art({ category, size = 64 }) {
  const c = cat(category)[4];
  return (<svg aria-hidden="true" width={size} height={size * 1.25} viewBox="0 0 80 100"><ellipse cx="40" cy="95" rx="32" ry="4" opacity=".14" /><rect x="20" y="4" width="40" height="14" rx="4" fill="#123A35" /><path d="M22 18h36c0 6 12 8 12 20v44c0 8-6 12-14 12H24c-8 0-14-4-14-12V38c0-12 12-14 12-20z" fill={c} /><rect x="10" y="46" width="60" height="28" fill="#FFF8E6" /><text x="40" y="65" textAnchor="middle" fontSize="14" fontWeight="800" fill="#123A35">RTOK</text></svg>);
}
export const off = (p) => (p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0);
export function ProductCard({ p, t }) {
  return (<a className="card" href={`/product/${p.id}`}>
    <div className="ph" style={{ background: cat(p.category)[3] }}>{p.photos ? <img src={`/img/${p.id}/0`} alt={p.name} loading="lazy" /> : <Art category={p.category} />}<span style={{ position: 'absolute', right: 8, top: 8 }}><Heart id={p.id} label={t('ഇഷ്ടപ്പെട്ടവയിൽ ചേർക്കൂ', 'Add to wishlist')} /></span></div>
    <div className="body">
      <div className="mut one">{p.name}</div>
      <div><span className="price">₹{p.price}</span> {off(p) > 0 && <><s className="mut">₹{p.mrp}</s> <span className="off">{off(p)}% {t('കുറവ്', 'off')}</span></>}</div>
      <div className="mut one">{p.district} · {t('ഡെലിവറി', 'Delivery')} ₹{p.ship}</div>
      {p.reviews > 0 && <div><span className="star">{p.rating} ★</span> <span className="mut">({p.reviews})</span></div>}
    </div>
  </a>);
}
