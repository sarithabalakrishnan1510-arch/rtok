'use client';
import { useState } from 'react';
import Reels, { thumb } from './Reels';
export default function Videos({ items, buy, L }) {
  const [start, setStart] = useState(null);
  return (<>
    <div className="vids">{items.map((p, i) => (
      <button key={p.id} className="vid" style={{ backgroundImage: `url(${thumb(p)})` }} onClick={() => setStart(i)}>
        {p.video === 'demo' && <em>{L.sample}</em>}<i>▶</i><span className="one">{p.name}</span><b>₹{p.price}</b>
      </button>))}</div>
    {start !== null && <Reels items={items} start={start} onClose={() => setStart(null)} buy={buy} L={L} />}
  </>);
}
