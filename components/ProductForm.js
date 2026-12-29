'use client';
import { useEffect, useRef, useState, useTransition } from 'react';
import { report } from '../lib/report';
import { UNITS, PACKS, BEST, VEG, ALLERGENS, STORE, PRES, DAYS, NUTRI } from '../lib/options';
import { isFoodCat } from '../lib/util';
import { draftKey } from '../lib/draft';
import { FOOD_SLOTS, OTHER_SLOTS, requiredSlots } from '../lib/photoSlots';
const shrink = (file) => new Promise((res, rej) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { const k = Math.min(1, 900 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.72)); };
  img.onerror = rej; img.src = url;
});
const head = (text) => <div style={{ fontSize: 14, fontWeight: 800 }}>{text}</div>;
const two = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 8, alignItems: 'end' };
const three = { display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 8 };
const rowStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, width: '100%', minHeight: 50, padding: '10px 12px', border: '1.5px solid var(--ln)', borderRadius: 14, background: '#fff', textAlign: 'left' };
const ICONS = { food: '🍪', sweet: '🍬', cake: '🎂', pickle: '🥭', grain: '🍚', flour: '🌾', masala: '🌶️', spice: '🌿', honey: '🍯', oil: '🥥', drink: '🥤', tea: '☕', fish: '🐟', dryfruit: '🥜', millet: '🥣', beauty: '🧴', clean: '🧽', craft: '🧺', home: '🏠', gift: '🎁', other: '➕' };
const EMPTY = { step: 1, category: '', edible: '', photos: Array(6).fill(''), sizes: 1, pack: '', best: '', veg: '', pres: '', allergens: [], store: [], mto: false, days: '', v: { stock: '1' } };
// tap to choose; `values` holds the chosen keys
function Chips({ list, i, values, onTap }) {
  return (<div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{list.map((o) => <button key={o[0]} type="button" aria-pressed={values.includes(o[0])} className={'chip' + (values.includes(o[0]) ? ' on' : '')} style={{ minHeight: 42 }} onClick={() => onTap(o[0])}>{o[i]}</button>)}</div>);
}
// a closed line that opens when tapped; what is inside stays in the form while closed
function Fold({ title, value, open, onToggle, children }) {
  return (<>
    <button type="button" aria-expanded={open} onClick={onToggle} style={rowStyle}><b style={{ fontSize: 14 }}>{title}</b><span className="mut" style={{ fontSize: 12, textAlign: 'right' }}>{value} {open ? '▴' : '▾'}</span></button>
    <div style={{ display: open ? 'flex' : 'none', flexDirection: 'column', gap: 10, padding: '0 4px' }}>{children}</div>
  </>);
}
export default function ProductForm({ action, cats, pct, L, seller, draft }) {
  const [d, setD] = useState(EMPTY);
  const [ready, setReady] = useState(false);
  const [resumed, setResumed] = useState(false);
  const [saved, setSaved] = useState('');
  const [open, setOpen] = useState('');
  const [miss, setMiss] = useState('');
  const [fail, setFail] = useState('');
  const [busy, start] = useTransition();
  const top = useRef(null), sent = useRef(false);
  const key = draftKey(draft);
  // a half-filled product is kept on this phone and comes back here
  useEffect(() => {
    try {
      const old = JSON.parse(localStorage.getItem(key));
      if (old?.category && (old.category === 'other' || cats.some((c) => c[0] === old.category))) { setD({ ...EMPTY, ...old }); setResumed(true); }
    } catch {}
    setReady(true);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!ready || sent.current || !d.category) return;
    try { localStorage.setItem(key, JSON.stringify(d)); setSaved('all'); } catch {
      try { localStorage.setItem(key, JSON.stringify({ ...d, photos: EMPTY.photos })); setSaved('text'); } catch { setSaved(''); }
    }
  }, [d, ready, key]);

  const { step, category, edible, photos, v } = d;
  const set = (k, x) => { setMiss(''); setD((o) => ({ ...o, [k]: typeof x === 'function' ? x(o[k]) : x })); };
  const setV = (k, x) => { setMiss(''); setD((o) => ({ ...o, v: { ...o.v, [k]: x } })); };
  const other = category === 'other';
  const food = other ? edible === 'yes' : isFoodCat(category), li = L.lang === 'en' ? 2 : 1;
  const word = (list, k) => list.find((o) => o[0] === k)?.[li] || '';
  const flip = (name) => (k) => set(name, (l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]));
  const price = (n) => (v['amount' + n] ? Math.ceil((Number(v['amount' + n]) * (100 + pct)) / 100) : 0);
  const unit = (n) => { const x = v['num' + n], k = v['kind' + n] || 'g'; return x ? (k === 'pcs' ? `${x} pcs` : x + k) : ''; };
  const sizeNames = ['', 2, 3].slice(0, d.sizes);

  // what is still missing on a step, or ''
  const need = (s) => {
    if (s === 1) return !category ? L.pickCat : other && !String(v.what || '').trim() ? L.needWhat : other && !edible ? L.needEdible : '';
    if (s === 2) return requiredSlots(food).some((i) => !photos[i]) ? (food ? L.needFoodPhoto : L.needPhoto) : '';
    if (s === 3) {
      if (!String(v.name || '').trim()) return L.needName;
      if (sizeNames.some((n) => (food || d.sizes > 1) && !unit(n))) return L.needSize;
      if (sizeNames.some((n) => !v['amount' + n] || !v['mrp' + n])) return L.needPrice;
      if (!v.ship) return L.needShip;
      return d.mto && !d.days ? L.needDays : '';
    }
    return food && !String(v.ingredients || '').trim() ? L.needIng : food && !d.best ? L.needBest : food && !d.veg ? L.needVeg : food && !d.pres ? L.needPres : '';
  };
  const go = (s) => { setMiss(''); setFail(''); setResumed(false); setD((o) => ({ ...o, step: s })); top.current?.scrollIntoView({ block: 'start' }); };
  const fresh = () => { if (!confirm(L.freshAsk)) return; try { localStorage.removeItem(key); } catch {} setD(EMPTY); setSaved(''); setResumed(false); setMiss(''); setFail(''); };
  // sent by hand so that a failure shows here, with everything typed still in place
  const send = (e) => {
    e.preventDefault();
    if (step < 4) { const m = need(step); if (m) setMiss(m); else go(step + 1); return; }
    for (const s of [1, 2, 3, 4]) { const m = need(s); if (m) { go(s); setMiss(m); return; } }
    const fd = new FormData(e.currentTarget);
    setFail('');
    start(async () => {
      try { await action(fd); } catch (err) {
        if (String(err?.digest).startsWith('NEXT_REDIRECT')) {
          if (/m=(added|padded)/.test(err.digest)) { sent.current = true; try { localStorage.removeItem(key); } catch {} }
          throw err;
        }
        report('add product', err, `photos ${photos.filter(Boolean).length}, ${Math.round(photos.join('').length / 1024)} KB`);
        setFail(String(err?.message || err).slice(0, 200));
      }
    });
  };
  const setAt = (i, x) => set('photos', (l) => l.map((y, n) => (n === i ? x : y)));
  const pick = (i) => async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { setAt(i, await shrink(f)); } catch {} };
  const speak = () => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) { alert(L.novoice); return; }
    const r = new R(); r.lang = 'ml-IN'; r.onresult = (e) => setD((o) => ({ ...o, v: { ...o.v, description: ((o.v.description || '') + ' ' + e.results[0][0].transcript).trim() } })); r.start();
  };
  const digits = /\D/g, decimal = /[^\d.]/g;
  const F = (name, label, extra = {}, strip) => <label className="l">{label}<input className="f" name={name} value={v[name] || ''} onChange={(e) => setV(name, strip ? e.target.value.replace(strip, '') : e.target.value)} {...extra} /></label>;
  const toggle = (k) => () => setOpen(open === k ? '' : k);
  // one choice closes its line
  const one = (name) => (k) => { set(name, k); setOpen(''); };

  return (<form onSubmit={send} className="sec" noValidate ref={top}>
    {seller && <input type="hidden" name="seller" value={seller} />}
    <input type="hidden" name="category" value={category} />
    <div style={{ display: 'flex', gap: 6 }}>{[1, 2, 3, 4].map((i) => <div key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: i <= step ? 'var(--g)' : 'var(--ln)' }} />)}</div>
    <div className="mut" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}><span>{L.step} {step} / 4</span>{saved && <span style={{ color: 'var(--g)' }}>✓ {saved === 'all' ? L.savedNote : L.savedText}</span>}</div>
    {resumed && <div className="note ok" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><span>{L.resumed}</span><button type="button" className="chip" style={{ minWidth: 0, height: 36 }} onClick={fresh}>{L.fresh}</button></div>}
    <h2>{[L.s1, L.s2, L.s3, L.s4][step - 1]}</h2>
    {!ready && <div className="mut">…</div>}

    <div style={{ display: ready && step === 1 ? 'flex' : 'none', flexDirection: 'column', gap: 10 }}>
      {[[L.forFood, cats.filter(([k]) => isFoodCat(k))], [L.forOther, [...cats.filter(([k]) => !isFoodCat(k)), ['other', L.otherShort]]]].map(([title, list]) => <div key={title} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {head(title)}
        <div style={three}>{list.map(([k, n]) => <button key={k} type="button" aria-pressed={category === k} onClick={() => set('category', k)} style={{ border: `2px solid ${category === k ? 'var(--g)' : 'var(--ln)'}`, background: category === k ? 'var(--soft)' : '#fff', borderRadius: 16, padding: '12px 1px' }}><div style={{ fontSize: 30 }}>{ICONS[k] || (isFoodCat(k) ? '🍽️' : '📦')}</div><b style={{ fontSize: 11.5 }}>{n}</b></button>)}</div>
      </div>)}
      {other && <>
        {F('what', L.whatQ, { maxLength: 40 })}
        {head(L.edibleQ)}<Chips list={[['yes', 'അതെ', 'Yes'], ['no', 'അല്ല', 'No']]} i={li} values={[edible]} onTap={(k) => set('edible', k)} /><input type="hidden" name="edible" value={edible} />
        <div className="note ok">{L.otherNote}</div>
      </>}
    </div>

    <div style={{ display: ready && step === 2 ? 'flex' : 'none', flexDirection: 'column', gap: 10 }}>
      <div style={three}>{(food ? FOOD_SLOTS : OTHER_SLOTS).map((o, i) => {
        const must = requiredSlots(food).includes(i), title = `${i + 1}. ${o[li]}`;
        return (<div key={i} style={{ position: 'relative', border: `2px dashed ${must ? 'var(--g)' : 'var(--ln)'}`, borderRadius: 14, overflow: 'hidden' }}>
          <label style={{ minHeight: 106, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, padding: 6, textAlign: 'center', cursor: 'pointer' }}>
            {photos[i] ? <img src={photos[i]} alt="" style={{ width: '100%', height: 70, objectFit: 'contain' }} /> : <span style={{ fontSize: 26 }}>{o[0]}</span>}
            <b style={{ fontSize: 12 }}>{o[li]}</b>
            {must && !photos[i] && <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--g)' }}>{L.must}</span>}
            <input type="file" accept="image/*" aria-label={title} onChange={pick(i)} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} />
          </label>
          {photos[i] && <><button type="button" aria-label={`${L.remove} ${title}`} onClick={() => setAt(i, '')} style={{ position: 'absolute', top: 3, right: 3, width: 28, height: 28, borderRadius: 14, border: '1px solid var(--ln)', background: '#fff', fontWeight: 800 }}>✕</button><input type="hidden" name={'photo' + i} value={photos[i]} /></>}
        </div>);
      })}</div>
      <div className="note ok">{L.photoTip}</div>
    </div>

    <div style={{ display: ready && step === 3 ? 'flex' : 'none', flexDirection: 'column', gap: 10 }}>
      {F('name', L.name, { maxLength: 80 })}
      {sizeNames.map((n, i) => (<div key={i} style={i ? { display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid var(--ln)', paddingTop: 10 } : { display: 'contents' }}>
        {i > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>{head(`${L.sizeN} ${i + 1}`)}{i === d.sizes - 1 && <button type="button" className="chip" style={{ minWidth: 0, height: 34 }} onClick={() => setD((o) => ({ ...o, sizes: o.sizes - 1, v: { ...o.v, ['num' + n]: '', ['amount' + n]: '', ['mrp' + n]: '' } }))}>✕ {L.remove}</button>}</div>}
        <div style={two}>
          <label className="l">{L.weight}<input className="f" inputMode="decimal" placeholder={['250', '500', '1'][i]} value={v['num' + n] || ''} onChange={(e) => setV('num' + n, e.target.value.replace(decimal, ''))} /></label>
          <label className="l">{L.measure}<select className="f" value={v['kind' + n] || 'g'} onChange={(e) => setV('kind' + n, e.target.value)}>{UNITS.map((u) => <option key={u[0]} value={u[0]}>{u[li]}</option>)}</select></label>
          {F('amount' + n, L.amount, { inputMode: 'numeric' }, digits)}
          {F('mrp' + n, L.mrpShort, { inputMode: 'numeric' }, digits)}
        </div>
        <input type="hidden" name={'unit' + n} value={unit(n)} />
        {price(n) > 0 && <div className="note ok">{L.shown} ₹{price(n)}</div>}
        {price(n) > 0 && v['mrp' + n] && Number(v['mrp' + n]) < price(n) && <div className="note err">{L.lowmrp} ₹{price(n)}</div>}
      </div>))}
      {d.sizes < 3 && <button type="button" className="chip" style={{ alignSelf: 'flex-start' }} onClick={() => set('sizes', d.sizes + 1)}>+ {L.moreSize}</button>}
      <div style={two}>{F('ship', L.ship, { inputMode: 'numeric' }, digits)}{F('stock', L.stock, { inputMode: 'numeric' }, digits)}</div>
      <label className="row" style={{ justifyContent: 'flex-start', minHeight: 44 }}><input type="checkbox" name="mto" checked={d.mto} onChange={(e) => set('mto', e.target.checked)} /> {L.mto}</label>
      {d.mto && <>{head(L.daysQ)}<Chips list={DAYS} i={li} values={[d.days]} onTap={(k) => set('days', k)} /><input type="hidden" name="days" value={d.days} /></>}
    </div>

    <div style={{ display: ready && step === 4 ? 'flex' : 'none', flexDirection: 'column', gap: 10 }}>
      {F('ingredients', food ? L.ingredientsReq : L.ingredients, { maxLength: 200 })}
      {food && <>
        <div className="mut">{L.ingHint}</div>
        <Fold title={L.bestShort} value={word(BEST, d.best) || L.choose} open={open === 'best'} onToggle={toggle('best')}>
          <Chips list={BEST} i={li} values={[d.best]} onTap={one('best')} />
          {d.best && <div className="note ok">{L.buyerSees} <b>{L.bestPre} {word(BEST, d.best)}{L.bestPost}</b></div>}
        </Fold>
        <input type="hidden" name="best" value={d.best} />
        <Fold title={L.vegShort} value={word(VEG, d.veg) || L.choose} open={open === 'veg'} onToggle={toggle('veg')}><Chips list={VEG} i={li} values={[d.veg]} onTap={one('veg')} /></Fold>
        <input type="hidden" name="veg" value={d.veg} />
        <Fold title={L.presShort} value={word(PRES, d.pres) || L.choose} open={open === 'pres'} onToggle={toggle('pres')}>{head(L.presQ)}<Chips list={PRES} i={li} values={[d.pres]} onTap={one('pres')} /></Fold>
        <input type="hidden" name="pres" value={d.pres} />
      </>}
      <Fold title={food ? L.moreFood : L.packShort} value={L.optional} open={open === 'more'} onToggle={toggle('more')}>
        {food && <>
          {head(L.allergenQ)}<Chips list={[['', 'ഒന്നുമില്ല', 'None'], ...ALLERGENS]} i={li} values={d.allergens.length ? d.allergens : ['']} onTap={(k) => (k ? flip('allergens')(k) : set('allergens', []))} />
          {d.allergens.map((k) => <input key={k} type="hidden" name="allergen" value={k} />)}
        </>}
        {head(L.packQ)}<Chips list={PACKS} i={li} values={[d.pack]} onTap={(k) => set('pack', k)} /><input type="hidden" name="pack" value={d.pack} />
        {food && <>
          {head(L.storeQ)}<Chips list={STORE} i={li} values={d.store} onTap={flip('store')} />
          {d.store.map((k) => <input key={k} type="hidden" name="store" value={k} />)}
          {head(L.nutriQ)}{NUTRI.map((o) => <div key={o[0]}>{F('n_' + o[0], o[li], { inputMode: 'decimal' }, decimal)}</div>)}
        </>}
      </Fold>
      <Fold title={L.descVideo} value={L.optional} open={open === 'desc'} onToggle={toggle('desc')}>
        <label className="l">{L.desc}<textarea className="f" name="description" rows={4} value={v.description || ''} onChange={(e) => setV('description', e.target.value)} /></label>
        <button type="button" className="btn" onClick={speak}>🎤 {L.voice}</button>
        {F('video', L.video, { placeholder: 'https://youtube.com/shorts/...' })}
      </Fold>
      <div className="mut" style={{ fontSize: 12 }}>{L.auto}</div>
    </div>

    {miss && <div className="note err" role="alert">{miss}</div>}
    {fail && <div className="note err">{L.failed}<br /><small>{fail}</small></div>}
    <div style={{ display: 'flex', gap: 8 }}>
      {step > 1 && <button type="button" className="btn" style={{ flex: 1 }} onClick={() => go(step - 1)}>← {L.back}</button>}
      <button className="btn y" style={{ flex: 2 }} disabled={busy || !ready}>{step < 4 ? `${L.next} →` : busy ? L.saving : `${L.save} ✓`}</button>
    </div>
  </form>);
}
