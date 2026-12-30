'use client';
import { useState } from 'react';
import Icon from './icons';
import Heart from './Heart';
import Reels from './Reels';
const share = (title) => { if (navigator.share) navigator.share({ title, url: location.href }).catch(() => {}); else window.open('https://wa.me/?text=' + encodeURIComponent(title + ' ' + location.href), '_blank'); };
export function Share({ label, title }) { return <button type="button" className="btn" onClick={() => share(title)}>{label}</button>; }
export default function ProductView({ p, bg, art, children, L }) {
  const [g, setG] = useState(0);
  const [reel, setReel] = useState(false);
  const soldOut = (z) => !p.sample && !p.madeToOrder && z.stock <= 0;
  const [w, setW] = useState(() => (soldOut(p.sizes[p.start || 0]) ? Math.max(0, p.sizes.findIndex((z) => !soldOut(z))) : p.start || 0));
  const [pin, setPin] = useState(''); const [pinMsg, setPinMsg] = useState(L.pinHint);
  const [sampleTap, setSampleTap] = useState(false);
  const [added, setAdded] = useState(false);
  const v = p.sizes[w], off = v.mrp > v.price ? Math.round((1 - v.price / v.mrp) * 100) : 0;
  const add = () => {
    let cart = []; try { cart = JSON.parse(localStorage.getItem('rtokCart')) || []; } catch {}
    cart = cart.filter((x) => !(x.id === p.id && x.size === w)).concat({ id: p.id, size: w, name: p.name, unit: v.unit, price: v.price, mrp: v.mrp, ship: v.ship ?? p.ship, photo: p.photos > 0, qty: 1 });
    try { localStorage.setItem('rtokCart', JSON.stringify(cart)); } catch {}
    setAdded(true);
  };
  const thumbs = p.imgs || Array.from({ length: p.photos }, (_, i) => `/img/${p.id}/${i}`);
  return (<>
    <div style={{ position: 'relative', overflow: 'hidden', background: bg }}>
      <div className="ph" style={{ aspectRatio: '1' }}>
        {thumbs.length ? <img src={thumbs[g]} alt={p.name} /> : art}
      </div>
      {off > 0 && <span className="badge">{off}% {L.off}</span>}
      {<div style={{ position: 'absolute', right: 12, top: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Heart id={p.id} size={44} label={L.wish} />
        <button type="button" className="heart" style={{ width: 44, height: 44, borderRadius: 22 }} aria-label={L.share} onClick={() => share(p.name)}><Icon d="share" c="#0C2413" s={22} /></button>
      </div>}
    </div>
    {(thumbs.length > 1 || p.video) && <div className="row" style={{ justifyContent: 'center', flexWrap: 'wrap', padding: 10, background: '#fff' }}>
      {thumbs.map((src, i) => <button key={src} type="button" onClick={() => setG(i)} className={'thumb' + (g === i ? ' on' : '')}><img src={src} alt="" /></button>)}
      {p.video && <button type="button" onClick={() => setReel(true)} className="thumb vt" aria-label="Video">▶</button>}
    </div>}
    <div className="stack">
      <div className="sec"><h1 style={{ margin: 0, fontSize: 19, lineHeight: 1.4 }}>{p.name}</h1>
        <div><span className="price" style={{ fontSize: 32 }}>₹{v.price}</span> {off > 0 ? <><s className="mut">₹{v.mrp}</s> <span className="off" style={{ fontSize: 14 }}>{off}% {L.off}</span></> : v.mrp > 0 && <span className="mut">MRP ₹{v.mrp}</span>}</div>
        {p.reviews > 0 && <div><span className="star">{p.rating} ★</span> <span className="mut">{p.reviews} {L.reviews}</span></div>}
      </div>
      {p.sizes[0].unit && <div className="sec"><h2>{L.size}</h2><div className="row" style={{ justifyContent: 'flex-start' }}>{p.sizes.map((s, i) => <button key={i} type="button" className={'chip' + (w === i ? ' on' : '') + (soldOut(s) ? ' gone' : '')} disabled={soldOut(s)} onClick={() => { setW(i); setAdded(false); }}>{s.unit}{soldOut(s) && <small> · {L.out}</small>}</button>)}</div></div>}
      <div className="sec"><div className="four">{[['cash', L.f1], ['truck', L.f2], ['shield', L.f3], ['home', L.f4]].map(([d, l]) => <div key={d}><i><Icon d={d} /></i><span>{l}</span></div>)}</div></div>
      <div className="sec"><h2>{L.dh}</h2>
        <div className="row"><input className="f" aria-label={L.pin} placeholder={L.pin} inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} />
          <button type="button" className="btn g" style={{ borderRadius: 12, minHeight: 46 }} onClick={() => setPinMsg(/^[1-9]\d{5}$/.test(pin) ? L.pinOk : L.pinBad)}>{L.chk}</button></div>
        <div className="mut">{pinMsg}</div></div>
      {children}
    </div>
    {reel && <Reels items={[{ id: p.id, name: p.name, price: v.price, video: p.video }, ...(p.more || [])]} onClose={() => setReel(false)} buy={L.buy} L={L}
      onBuy={{ id: p.id, go: () => { if (p.sample || soldOut(v)) return setReel(false); add(); location.href = '/cart'; } }} />}
    <div className="foot two buybar">
      {p.sample ? <><button type="button" className="btn" onClick={() => setSampleTap(true)}>{sampleTap ? L.out : L.add}</button>
        <button type="button" className="btn y" onClick={() => setSampleTap(true)}>{sampleTap ? L.out : L.buy}</button></>
        : p.available && !soldOut(v) ? <><button type="button" className="btn" onClick={add}>{added ? L.added : L.add}</button>
        <button type="button" className="btn y" onClick={() => { add(); location.href = '/cart'; }}>{L.buy}</button></>
        : <button type="button" className="btn" style={{ gridColumn: '1 / -1' }} disabled>{L.out}</button>}
    </div>
  </>);
}
