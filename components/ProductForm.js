'use client';
import { useState, useTransition } from 'react';
import { report } from '../lib/report';
import { UNITS, PACKS, BEST, VEG, ALLERGENS, STORE, PRES, DAYS, NUTRI } from '../lib/options';
import { isFoodCat } from '../lib/util';
import { FOOD_SLOTS, OTHER_SLOTS, requiredSlots } from '../lib/photoSlots';
const shrink = (file) => new Promise((res, rej) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { const k = Math.min(1, 900 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.72)); };
  img.onerror = rej; img.src = url;
});
const box = { border: '1.5px solid var(--ln)', borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', gap: 10 };
const head = (text) => <div style={{ fontSize: 14, fontWeight: 800 }}>{text}</div>;
// tap to choose; `values` holds the chosen keys
function Chips({ list, i, values, onTap }) {
  return (<div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{list.map((o) => <button key={o[0]} type="button" aria-pressed={values.includes(o[0])} className={'chip' + (values.includes(o[0]) ? ' on' : '')} style={{ minHeight: 42 }} onClick={() => onTap(o[0])}>{o[i]}</button>)}</div>);
}
// one size: the same things for the first, second and third size
function Size({ n, no, L, li, pct, need }) {
  const [num, setNum] = useState('');
  const [kind, setKind] = useState('g');
  const [amount, setAmount] = useState('');
  const [mrp, setMrp] = useState('');
  const digits = (set) => (e) => set(e.target.value.replace(/\D/g, ''));
  const price = amount ? Math.ceil((Number(amount) * (100 + pct)) / 100) : 0;
  return (<div style={box}>
    {head(`${L.sizeN} ${no}`)}
    <input className="f" aria-label={L.unit} placeholder={no === 3 ? '1' : no === 2 ? '500' : '250'} required={need} inputMode="decimal" value={num} onChange={(e) => setNum(e.target.value.replace(/[^\d.]/g, ''))} />
    <input type="hidden" name={'unit' + n} value={num ? (kind === 'pcs' ? `${num} pcs` : num + kind) : ''} />
    <Chips list={UNITS} i={li} values={[kind]} onTap={setKind} />
    <label className="l">{L.amount}<input className="f" name={'amount' + n} required inputMode="numeric" value={amount} onChange={digits(setAmount)} /></label>
    {price > 0 && <div className="note ok">{L.shown} ₹{price} ({pct}%)</div>}
    <label className="l">{L.mrp}<input className="f" name={'mrp' + n} required inputMode="numeric" value={mrp} onChange={digits(setMrp)} /></label>
    {price > 0 && mrp && Number(mrp) < price && <div className="note err">{L.lowmrp} ₹{price}</div>}
  </div>);
}
export default function ProductForm({ action, cats, pct, L, seller }) {
  const [photos, setPhotos] = useState(Array(6).fill(''));
  const [desc, setDesc] = useState('');
  const [busy, start] = useTransition();
  const [fail, setFail] = useState('');
  const [category, setCategory] = useState('');
  const [sizes, setSizes] = useState(1);
  const [pack, setPack] = useState('');
  const [best, setBest] = useState('');
  const [veg, setVeg] = useState('');
  const [allergens, setAllergens] = useState([]);
  const [store, setStore] = useState([]);
  const [miss, setMiss] = useState('');
  const [pres, setPres] = useState('');
  const [mto, setMto] = useState(false);
  const [days, setDays] = useState('');
  const [edible, setEdible] = useState('');
  const other = category === 'other', ready = category && (!other || edible);
  const food = other ? edible === 'yes' : isFoodCat(category), li = L.lang === 'en' ? 2 : 1;
  const flip = (set) => (k) => set((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]));
  // sent by hand so that a failure shows here, with everything typed still in place
  const send = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setFail('');
    const missing = requiredSlots(food).some((i) => !photos[i]) ? (food ? L.needFoodPhoto : L.needPhoto) : food && !best ? L.needBest : food && !veg ? L.needVeg : food && !pres ? L.needPres : mto && !days ? L.needDays : '';
    setMiss(missing);
    if (missing) return;
    start(async () => {
      try { await action(fd); } catch (err) {
        if (String(err?.digest).startsWith('NEXT_REDIRECT')) throw err;
        report('add product', err, `photos ${photos.filter(Boolean).length}, ${Math.round(photos.join('').length / 1024)} KB`);
        setFail(String(err?.message || err).slice(0, 200));
      }
    });
  };
  const setAt = (i, v) => setPhotos((l) => l.map((x, n) => (n === i ? v : x)));
  const pick = (i) => async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { setAt(i, await shrink(f)); } catch {} };
  const speak = () => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) { alert(L.novoice); return; }
    const r = new R(); r.lang = 'ml-IN'; r.onresult = (e) => setDesc((d) => (d + ' ' + e.results[0][0].transcript).trim()); r.start();
  };
  const F = (name, label, extra = {}) => <label className="l">{label}<input className="f" name={name} {...extra} /></label>;
  return (<form onSubmit={send} className="sec">
    <h2>{L.title}</h2>
    {seller && <input type="hidden" name="seller" value={seller} />}
    <label className="l">{L.cat}<select className="f" name="category" required value={category} onChange={(e) => setCategory(e.target.value)}><option value="" disabled>— {L.pickCat} —</option>{cats.map(([k, n]) => <option key={k} value={k}>{n}</option>)}<option value="other">{L.otherCat}</option></select></label>
    {!category && <div className="note ok">{L.catFirst}</div>}
    {other && <>
      {F('what', L.whatQ, { required: true, maxLength: 40 })}
      {head(L.edibleQ)}<Chips list={[['yes', 'അതെ', 'Yes'], ['no', 'അല്ല', 'No']]} i={li} values={[edible]} onTap={setEdible} /><input type="hidden" name="edible" value={edible} />
      <div className="note ok">{L.otherNote}</div>
    </>}
    {ready && <>
    {F('name', L.name, { required: true })}
    {head(`${L.photo} · ${food ? L.forFood : L.forOther}`)}
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>{(food ? FOOD_SLOTS : OTHER_SLOTS).map((o, i) => {
      const need = requiredSlots(food).includes(i), title = `${i + 1}. ${o[li]}`;
      return (<div key={i} style={{ position: 'relative', border: `2px dashed ${need ? 'var(--g)' : 'var(--ln)'}`, borderRadius: 14, overflow: 'hidden' }}>
        <label style={{ minHeight: 150, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, padding: 8, textAlign: 'center', cursor: 'pointer' }}>
          {photos[i] ? <img src={photos[i]} alt="" style={{ width: '100%', height: 100, objectFit: 'contain' }} /> : <span style={{ fontSize: 30 }}>{o[0]}</span>}
          <b style={{ fontSize: 13 }}>{title}</b>
          {!photos[i] && <span className="mut" style={{ fontSize: 11 }}>{o[li + 2]}</span>}
          {need && !photos[i] && <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--g)' }}>{L.must}</span>}
          <input type="file" accept="image/*" aria-label={title} onChange={pick(i)} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} />
        </label>
        {photos[i] && <><button type="button" aria-label={`${L.remove} ${title}`} onClick={() => setAt(i, '')} style={{ position: 'absolute', top: 4, right: 4, width: 32, height: 32, borderRadius: 16, border: '1px solid var(--ln)', background: '#fff', fontWeight: 800 }}>✕</button><input type="hidden" name={'photo' + i} value={photos[i]} /></>}
      </div>);
    })}</div>
    <div className="note ok">{L.photoTip}</div>
    <Size n="" no={1} L={L} li={li} pct={pct} need={food} />
    {sizes > 1 && <Size n={2} no={2} L={L} li={li} pct={pct} need />}
    {sizes > 2 && <Size n={3} no={3} L={L} li={li} pct={pct} need />}
    {sizes < 3 && <button type="button" className="btn" onClick={() => setSizes(sizes + 1)}>+ {sizes === 1 ? L.add2 : L.add3}</button>}
    {F('ingredients', food ? L.ingredientsReq : L.ingredients, { required: food })}
    {food && <>
      <div className="mut">{L.ingHint}</div>
      {head(L.presQ)}<Chips list={PRES} i={li} values={[pres]} onTap={setPres} /><input type="hidden" name="pres" value={pres} />
    </>}
    {head(L.packQ)}<Chips list={PACKS} i={li} values={[pack]} onTap={setPack} /><input type="hidden" name="pack" value={pack} />
    {food && <>
      {head(L.bestQ)}<Chips list={BEST} i={li} values={[best]} onTap={setBest} /><input type="hidden" name="best" value={best} />
      {best && <div className="note ok">{L.buyerSees} <b>{L.bestPre} {BEST.find((o) => o[0] === best)[li]}{L.bestPost}</b></div>}
      {head(L.vegQ)}<Chips list={VEG} i={li} values={[veg]} onTap={setVeg} /><input type="hidden" name="veg" value={veg} />
      {head(L.allergenQ)}<Chips list={[['', 'ഒന്നുമില്ല', 'None'], ...ALLERGENS]} i={li} values={allergens.length ? allergens : ['']} onTap={(k) => (k ? flip(setAllergens)(k) : setAllergens([]))} />
      {allergens.map((k) => <input key={k} type="hidden" name="allergen" value={k} />)}
      {head(L.storeQ)}<Chips list={STORE} i={li} values={store} onTap={flip(setStore)} />
      {store.map((k) => <input key={k} type="hidden" name="store" value={k} />)}
      {head(L.nutriQ)}{NUTRI.map((o) => <label className="l" key={o[0]}>{o[li]}<input className="f" name={'n_' + o[0]} inputMode="decimal" /></label>)}
    </>}
    <div className="note ok">{L.auto}</div>
    {F('ship', L.ship, { required: true, inputMode: 'numeric' })}
    {F('stock', L.stock, { inputMode: 'numeric', defaultValue: 1 })}
    <label className="row" style={{ justifyContent: 'flex-start', minHeight: 44 }}><input type="checkbox" name="mto" checked={mto} onChange={(e) => setMto(e.target.checked)} /> {L.mto}</label>
    {mto && <>{head(L.daysQ)}<Chips list={DAYS} i={li} values={[days]} onTap={setDays} /><input type="hidden" name="days" value={days} /></>}
    <label className="l">{L.desc}<textarea className="f" name="description" rows={4} value={desc} onChange={(e) => setDesc(e.target.value)} /></label>
    <button type="button" className="btn" onClick={speak}>🎤 {L.voice}</button>
    {F('video', L.video, { placeholder: 'https://youtube.com/shorts/...' })}
    {miss && <div className="note err">{miss}</div>}
    {fail && <div className="note err">{L.failed}<br /><small>{fail}</small></div>}
    <button className="btn y" disabled={busy}>{busy ? L.saving : L.save}</button>
    </>}
  </form>);
}
