'use client';
import { useState } from 'react';
export default function Filters({ now, cats, districts, L }) {
  const [open, setOpen] = useState('');
  const go = (k, v) => { const p = new URLSearchParams(); for (const [a, b] of Object.entries({ ...now, [k]: v })) if (b) p.set(a, b); location.href = '/?' + p; };
  const lists = { sort: [['', L.new], ['low', L.low], ['high', L.high]], cat: [['', L.all], ...cats], district: [['', L.all], ...districts.map((d) => [d, d])] };
  return (<>
    <div className="bar">{[['sort', L.sort], ['cat', L.cat], ['district', L.filter]].map(([k, l]) => <button key={k} type="button" className={now[k] ? 'on' : ''} onClick={() => setOpen(open === k ? '' : k)}>{l} ▾</button>)}</div>
    {open && <div className="menu">{lists[open].map(([v, l]) => <button key={v} type="button" className={(now[open] || '') === v ? 'on' : ''} onClick={() => go(open, v)}>{l}</button>)}</div>}
  </>);
}
