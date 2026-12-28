// one-tap ordering, no pop-up list
export default function Filters({ now, L }) {
  const href = (sort) => { const p = new URLSearchParams(); for (const [a, b] of Object.entries({ ...now, sort })) if (b) p.set(a, b); const s = p.toString(); return s ? `/?${s}` : '/'; };
  return (<div className="srt"><strong>{L.title}</strong>
    <nav aria-label={L.sort}>{[['', L.new], ['low', L.low], ['high', L.high]].map(([v, l]) => <a key={v || 'new'} href={href(v)} className={now.sort === v ? 'on' : ''}>{l}</a>)}</nav>
  </div>);
}
