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
  return (<div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{list.map((o) => <button key={o[0]} type="button" aria-pressed={values.includes(o[0])} className={'chip' + (values.includes(o[0]) ? ' on' : '')} style={{ height: 34, minHeight: 0, minWidth: 0, padding: '0 11px', fontSize: 12 }} onClick={() => onTap(o[0])}>{o[i]}</button>)}</div>);
}
export default function ProductForm({ action, cats, pct, L, seller, draft, initial }) {
  const [d, setD] = useState(initial?.d || EMPTY);
  const [ready, setReady] = useState(false);
  const [resumed, setResumed] = useState(false);
  const [saved, setSaved] = useState('');
  const [miss, setMiss] = useState('');
  const [fail, setFail] = useState('');
  const [busy, start] = useTransition();
  const top = useRef(null), sent = useRef(false);
  const key = draftKey(draft);
  // a half-filled product is kept on this phone and comes back here
  useEffect(() => {
    // changing a saved product: nothing is kept on the phone
    if (initial) { setReady(true); return; }
    try {
      const old = JSON.parse(localStorage.getItem(key));
      if (old?.category && (old.category === 'other' || cats.some((c) => c[0] === old.category))) { setD({ ...EMPTY, ...old }); setResumed(true); }
    } catch {}
    setReady(true);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (initial || !ready || sent.current || !d.category) return;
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
  const pages = food ? ['cat', 'photo', 'price', 'ing', 'veg', 'extra', 'desc'] : ['cat', 'photo', 'price', 'ing', 'desc'];
  const total = pages.length, page = pages[Math.min(step, total) - 1];
  const flip = (name) => (k) => set(name, (l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]));
  const price = (n) => (v['amount' + n] ? Math.ceil((Number(v['amount' + n]) * (100 + pct)) / 100) : 0);
  const unit = (n) => { const x = v['num' + n], k = v['kind' + n] || 'g'; return x ? (k === 'pcs' ? `${x} pcs` : x + k) : ''; };
  const sizeNames = ['', 2, 3].slice(0, d.sizes);

  // what is still missing on a page, or ''
  const need = (pg) => {
    if (pg === 'cat') return !category ? L.pickCat : other && !String(v.what || '').trim() ? L.needWhat : other && !edible ? L.needEdible : '';
    if (pg === 'photo') return requiredSlots(food).some((i) => !photos[i]) ? (food ? L.needFoodPhoto : L.needPhoto) : '';
    if (pg === 'price') {
      if (!String(v.name || '').trim()) return L.needName;
      if (sizeNames.some((n) => (food || d.sizes > 1) && !unit(n))) return L.needSize;
      if (sizeNames.some((n) => !v['amount' + n] || !v['mrp' + n])) return L.needPrice;
      if (sizeNames.some((n) => !v['ship' + n])) return L.needShip;
      return d.mto && !d.days ? L.needDays : '';
    }
    if (!food) return '';
    if (pg === 'ing') return !String(v.ingredients || '').trim() ? L.needIng : !d.best ? L.needBest : '';
    return pg === 'veg' ? (!d.veg ? L.needVeg : !d.pres ? L.needPres : '') : '';
  };
  const go = (s) => { setMiss(''); setFail(''); setResumed(false); setD((o) => ({ ...o, step: s })); top.current?.scrollIntoView({ block: 'start' }); };
  const fresh = () => { if (!confirm(L.freshAsk)) return; try { localStorage.removeItem(key); } catch {} setD(EMPTY); setSaved(''); setResumed(false); setMiss(''); setFail(''); };
  // sent by hand so that a failure shows here, with everything typed still in place
  const send = (e) => {
    e.preventDefault();
    if (step < total) { const m = need(page); if (m) setMiss(m); else go(step + 1); return; }
    for (const [n, pg] of pages.entries()) { const m = need(pg); if (m) { go(n + 1); setMiss(m); return; } }
    const fd = new FormData(e.currentTarget);
    setFail('');
    start(async () => {
      try { await action(fd); } catch (err) {
        if (String(err?.digest).startsWith('NEXT_REDIRECT')) {
          if (/m=(added|padded|saved)/.test(err.digest)) { sent.current = true; try { localStorage.removeItem(key); } catch {} }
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
  return (<form onSubmit={send} className="sec" noValidate ref={top}>
    {seller && <input type="hidden" name="seller" value={seller} />}
    {initial && <input type="hidden" name="id" value={initial.id} />}
    <input type="hidden" name="category" value={category} />
    <div style={{ display: 'flex', gap: 6 }}>{pages.map((pg, n) => n + 1).map((i) => <div key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: i <= step ? 'var(--g)' : 'var(--ln)' }} />)}</div>
    <div className="mut" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}><span>{L.step} {Math.min(step, total)} / {total}</span>{saved && <span style={{ color: 'var(--g)' }}>✓ {saved === 'all' ? L.savedNote : L.savedText}</span>}</div>
    {resumed && <div className="note ok" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><span>{L.resumed}</span><button type="button" className="chip" style={{ minWidth: 0, height: 36 }} onClick={fresh}>{L.fresh}</button></div>}
    <h2>{{ cat: L.s1, photo: L.s2, price: L.s3, ing: L.s4, veg: L.s4, extra: L.lang === 'en' ? 'More details (optional)' : 'കൂടുതൽ വിവരങ്ങൾ (നിർബന്ധമില്ല)', desc: L.lang === 'en' ? 'Description (optional)' : 'വിവരണം (നിർബന്ധമില്ല)' }[page]}</h2>
    {!ready && <div className="mut">…</div>}

    <div style={{ display: ready && page === 'cat' ? 'flex' : 'none', flexDirection: 'column', gap: 10 }}>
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

    <div style={{ display: ready && page === 'photo' ? 'flex' : 'none', flexDirection: 'column', gap: 10 }}>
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

    <div style={{ display: ready && page === 'price' ? 'flex' : 'none', flexDirection: 'column', gap: 10 }}>
      {F('name', L.name, { maxLength: 80 })}
      {sizeNames.map((n, i) => (<div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 10, border: '1.5px solid var(--ln)', borderRadius: 16, padding: 10 }}>
        {<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>{head(`${L.sizeN} ${i + 1}`)}{i > 0 && i === d.sizes - 1 && <button type="button" className="chip" style={{ minWidth: 0, height: 34 }} onClick={() => setD((o) => ({ ...o, sizes: o.sizes - 1, v: { ...o.v, ['num' + n]: '', ['amount' + n]: '', ['mrp' + n]: '', ['ship' + n]: '' } }))}>✕ {L.remove}</button>}</div>}
        <div style={two}>
          <label className="l">{L.weight}<input className="f" inputMode="decimal" placeholder={['250', '500', '1'][i]} value={v['num' + n] || ''} onChange={(e) => setV('num' + n, e.target.value.replace(decimal, ''))} /></label>
          <label className="l">{L.measure}<select className="f" value={v['kind' + n] || 'g'} onChange={(e) => setV('kind' + n, e.target.value)}>{UNITS.map((u) => <option key={u[0]} value={u[0]}>{u[li]}</option>)}</select></label>
          {F('amount' + n, L.amount, { inputMode: 'numeric' }, digits)}
          {F('mrp' + n, L.mrpShort, { inputMode: 'numeric' }, digits)}
        </div>
        <div style={two}>
          {F('ship' + n, L.ship, { inputMode: 'numeric' }, digits)}
          <div className="mut" style={{ fontSize: 12, paddingBottom: 10 }}>{L.lang === 'en' ? 'For this size' : 'ഈ സൈസിന്'}</div>
        </div>
        <input type="hidden" name={'unit' + n} value={unit(n)} />
        {price(n) > 0 && <div className="note ok">{L.shown} ₹{price(n)}</div>}
        {price(n) > 0 && v['mrp' + n] && Number(v['mrp' + n]) < price(n) && <div className="note err">{L.lowmrp} ₹{price(n)}</div>}
      </div>))}
      {d.sizes < 3 && <button type="button" className="chip" style={{ alignSelf: 'flex-start' }} onClick={() => set('sizes', d.sizes + 1)}>+ {L.moreSize}</button>}
      {F('stock', L.stock, { inputMode: 'numeric' }, digits)}
      <label className="row" style={{ justifyContent: 'flex-start', minHeight: 44 }}><input type="checkbox" name="mto" checked={d.mto} onChange={(e) => set('mto', e.target.checked)} /> {L.mto}</label>
      {d.mto && <>{head(L.daysQ)}<Chips list={DAYS} i={li} values={[d.days]} onTap={(k) => set('days', k)} /><input type="hidden" name="days" value={d.days} /></>}
    </div>

    <div style={{ display: ready && page === 'ing' ? 'flex' : 'none', flexDirection: 'column', gap: 12 }}>
      {F('ingredients', food ? L.ingredientsReq : L.ingredients, { maxLength: 200 })}
      {food && <>
        <div className="mut">{L.ingHint}</div>
        {head(L.bestShort)}<Chips list={BEST} i={li} values={[d.best]} onTap={(k) => set('best', k)} />
        {d.best && <div className="note ok">{L.buyerSees} <b>{L.bestPre} {word(BEST, d.best)}{L.bestPost}</b></div>}
        <input type="hidden" name="best" value={d.best} />
      </>}
      {!food && <>{head(L.packQ)}<Chips list={PACKS} i={li} values={[d.pack]} onTap={(k) => set('pack', k)} /></>}
    </div>
    <input type="hidden" name="pack" value={d.pack} />

    <div style={{ display: ready && page === 'veg' ? 'flex' : 'none', flexDirection: 'column', gap: 12 }}>
      {head(L.vegShort)}<Chips list={VEG} i={li} values={[d.veg]} onTap={(k) => set('veg', k)} />
      <input type="hidden" name="veg" value={d.veg} />
      {head(L.presQ)}<Chips list={PRES} i={li} values={[d.pres]} onTap={(k) => set('pres', k)} />
      <input type="hidden" name="pres" value={d.pres} />
    </div>

    <div style={{ display: ready && page === 'extra' ? 'flex' : 'none', flexDirection: 'column', gap: 12 }}>
      {head(L.allergenQ)}<Chips list={[['', 'ഒന്നുമില്ല', 'None'], ...ALLERGENS]} i={li} values={d.allergens.length ? d.allergens : ['']} onTap={(k) => (k ? flip('allergens')(k) : set('allergens', []))} />
      {d.allergens.map((k) => <input key={k} type="hidden" name="allergen" value={k} />)}
      {head(L.packQ)}<Chips list={PACKS} i={li} values={[d.pack]} onTap={(k) => set('pack', k)} />
      {head(L.storeQ)}<Chips list={STORE} i={li} values={d.store} onTap={flip('store')} />
      {d.store.map((k) => <input key={k} type="hidden" name="store" value={k} />)}
    </div>

    <div style={{ display: ready && page === 'desc' ? 'flex' : 'none', flexDirection: 'column', gap: 12 }}>
      <label className="l">{L.desc}<textarea className="f" name="description" rows={4} value={v.description || ''} onChange={(e) => setV('description', e.target.value)} /></label>
      <button type="button" className="btn" onClick={speak}>🎤 {L.voice}</button>
      {food && <>{head(L.nutriQ)}<div style={two}>{NUTRI.map((o) => <div key={o[0]}>{F('n_' + o[0], o[li], { inputMode: 'decimal' }, decimal)}</div>)}</div></>}
      <div className="mut" style={{ fontSize: 12 }}>{L.auto}</div>
    </div>

    {miss && <div className="note err" role="alert">{miss}</div>}
    {fail && <div className="note err">{L.failed}<br /><small>{fail}</small></div>}
    <div style={{ display: 'flex', gap: 8 }}>
      {step > 1 && <button type="button" className="btn" style={{ flex: 1 }} onClick={() => go(step - 1)}>← {L.back}</button>}
      <button className="btn y" style={{ flex: 2 }} disabled={busy || !ready}>{step < total ? `${L.next} →` : busy ? L.saving : `${L.save} ✓`}</button>
    </div>
  </form>);
}
