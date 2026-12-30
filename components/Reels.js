'use client';
import { useState, useRef, useEffect } from 'react';
export const thumb = (p) => (p.video === 'demo' ? p.img : `https://i.ytimg.com/vi/${p.video}/hqdefault.jpg`);
// full-screen videos, swiped up and down: just the video, the name, the price and Buy
export default function Reels({ items, start = 0, onClose, onBuy, buy, L }) {
  const [cur, setCur] = useState(start);
  const box = useRef(null);
  useEffect(() => { if (box.current) box.current.scrollTop = start * box.current.clientHeight; }, [start]);
  return (<div className="reels">
    <button type="button" className="rx" onClick={onClose} aria-label="Close">✕</button>
    <div className="rbox" ref={box} onScroll={(e) => setCur(Math.round(e.target.scrollTop / e.target.clientHeight))}>
      {items.map((p, i) => (<section key={p.id}>
        <div className="rframe" style={{ backgroundImage: `url(${thumb(p)})` }}>
          {i === cur && p.video !== 'demo' && <iframe src={`https://www.youtube-nocookie.com/embed/${p.video}?autoplay=1&playsinline=1&rel=0&controls=0&iv_load_policy=3&fs=0&disablekb=1&loop=1&playlist=${p.video}`} allow="autoplay; encrypted-media" title={p.name} />}
          {p.video === 'demo' && <i>▶</i>}
        </div>
        <div className="rbar"><div><strong className="one">{p.name}</strong><b>₹{p.price}</b></div>
          {onBuy && onBuy.id === p.id ? <button type="button" className="btn y" onClick={onBuy.go}>{buy}</button> : <a className="btn y" href={`/product/${p.id}`}>{buy}</a>}</div>
        {i < items.length - 1 && <small>⌃ {L.swipe}</small>}
      </section>))}
    </div>
  </div>);
}
