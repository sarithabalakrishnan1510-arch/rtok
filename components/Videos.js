'use client';
import { useState } from 'react';
export default function Videos({ items, buy }) {
  const [v, setV] = useState(null);
  return (<>
    <div className="vids">{items.map((p) => (
      <button key={p.id} className="vid" style={{ backgroundImage: `url(https://i.ytimg.com/vi/${p.video}/hqdefault.jpg)` }} onClick={() => setV(p)}>
        <span style={{ margin: 'auto', fontSize: 28 }}>▶</span><span className="one">{p.name}</span><span>₹{p.price}</span>
      </button>))}</div>
    {v && (<div className="modal">
      <div className="row" style={{ padding: 10, color: '#fff' }}><strong className="one">{v.name}</strong><button className="round" onClick={() => setV(null)} aria-label="Close">✕</button></div>
      <iframe src={`https://www.youtube-nocookie.com/embed/${v.video}?autoplay=1&playsinline=1&rel=0`} allow="autoplay; encrypted-media; fullscreen" title={v.name} />
      <div style={{ padding: 12 }}><a className="btn y" href={`/product/${v.id}`}>{buy} · ₹{v.price}</a></div>
    </div>)}
  </>);
}
