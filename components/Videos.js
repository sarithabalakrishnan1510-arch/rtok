'use client';
import { useState, useRef, useEffect } from 'react';
const thumb = (p) => (p.video === 'demo' ? p.img : `https://i.ytimg.com/vi/${p.video}/hqdefault.jpg`);
export default function Videos({ items, buy, L }) {
  const [start, setStart] = useState(null);
  const [cur, setCur] = useState(0);
  const box = useRef(null);
  useEffect(() => { if (start !== null && box.current) { box.current.scrollTop = start * box.current.clientHeight; setCur(start); } }, [start]);
  return (<>
    <div className="vids">{items.map((p, i) => (
      <button key={p.id} className="vid" style={{ backgroundImage: `url(${thumb(p)})` }} onClick={() => setStart(i)}>
        {p.video === 'demo' && <em>{L.sample}</em>}<i>▶</i><span className="one">{p.name}</span><b>₹{p.price}</b>
      </button>))}</div>
    {start !== null && (<div className="reels">
      <button className="rx" onClick={() => setStart(null)} aria-label="Close">✕</button>
      <div className="rbox" ref={box} onScroll={(e) => setCur(Math.round(e.target.scrollTop / e.target.clientHeight))}>
        {items.map((p, i) => (<section key={p.id}>
          <div className="rframe" style={{ backgroundImage: `url(${thumb(p)})` }}>
            {i === cur && p.video !== 'demo' && <iframe src={`https://www.youtube-nocookie.com/embed/${p.video}?autoplay=1&playsinline=1&rel=0`} allow="autoplay; encrypted-media; fullscreen" title={p.name} />}
            {p.video === 'demo' && <i>▶</i>}
          </div>
          <div className="rbar"><div><strong className="one">{p.name}</strong><b>₹{p.price}</b></div><a className="btn y" href={`/product/${p.id}`}>{buy}</a></div>
          {i < items.length - 1 && <small>⌃ {L.swipe}</small>}
        </section>))}
      </div>
    </div>)}
  </>);
}
