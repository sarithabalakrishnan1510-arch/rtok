'use client';
import { useState, useTransition } from 'react';
import { report } from '../lib/report';
const shrink = (file) => new Promise((res, rej) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { const k = Math.min(1, 900 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.72)); };
  img.onerror = rej; img.src = url;
});
// one size: the same four things for the first, second and third size
function Size({ n, L, pct }) {
  const [amount, setAmount] = useState('');
  const [mrp, setMrp] = useState('');
  const digits = (set) => (e) => set(e.target.value.replace(/\D/g, ''));
  const price = amount ? Math.ceil((Number(amount) * (100 + pct)) / 100) : 0;
  return (<>
    <label className="l">{L.unit}<input className="f" name={'unit' + n} placeholder={n === 3 ? '1kg' : n === 2 ? '500g' : '250g'} /></label>
    <label className="l">{L.amount}<input className="f" name={'amount' + n} required={!n} inputMode="numeric" value={amount} onChange={digits(setAmount)} /></label>
    {price > 0 && <div className="note ok">{L.shown} ₹{price} ({pct}%)</div>}
    <label className="l">{L.mrp}<input className="f" name={'mrp' + n} inputMode="numeric" value={mrp} onChange={digits(setMrp)} /></label>
    {price > 0 && mrp && Number(mrp) < price && <div className="note err">{L.lowmrp} ₹{price}</div>}
  </>);
}
export default function ProductForm({ action, cats, pct, L, seller }) {
  const [photos, setPhotos] = useState([]);
  const [desc, setDesc] = useState('');
  const [busy, start] = useTransition();
  const [fail, setFail] = useState('');
  // sent by hand so that a failure shows here, with everything typed still in place
  const send = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setFail('');
    start(async () => {
      try { await action(fd); } catch (err) {
        if (String(err?.digest).startsWith('NEXT_REDIRECT')) throw err;
        report('add product', err, `photos ${photos.length}, ${Math.round(photos.join('').length / 1024)} KB`);
        setFail(String(err?.message || err).slice(0, 200));
      }
    });
  };
  const pick = async (e) => { const out = []; for (const f of [...e.target.files].slice(0, 3)) { try { out.push(await shrink(f)); } catch {} } setPhotos(out); };
  const speak = () => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) { alert(L.novoice); return; }
    const r = new R(); r.lang = 'ml-IN'; r.onresult = (e) => setDesc((d) => (d + ' ' + e.results[0][0].transcript).trim()); r.start();
  };
  const F = (name, label, extra = {}) => <label className="l">{label}<input className="f" name={name} {...extra} /></label>;
  return (<form onSubmit={send} className="sec">
    <h2>{L.title}</h2>
    {seller && <input type="hidden" name="seller" value={seller} />}
    <label className="l">{L.photo}<input className="f" type="file" accept="image/*" multiple onChange={pick} /></label>
    <div className="row" style={{ justifyContent: 'flex-start' }}>{photos.map((p, i) => <span key={i}><img src={p} alt="" style={{ width: 70, height: 70, objectFit: 'cover', borderRadius: 10 }} /><input type="hidden" name="photo" value={p} /></span>)}</div>
    {F('name', L.name, { required: true })}
    <label className="l">{L.cat}<select className="f" name="category">{cats.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
    {[1, 2, 3].map((i) => { const n = i > 1 ? i : ''; const body = <Size n={n} L={L} pct={pct} />;
      return i === 1 ? <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{body}</div>
        : <details key={i}><summary style={{ minHeight: 44, fontSize: 13, fontWeight: 700 }}>+ {L['size' + i]}</summary><div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{body}</div></details>; })}
    {F('ingredients', L.ingredients)}{F('pack', L.pack)}{F('best', L.best)}
    {F('ship', L.ship, { required: true, inputMode: 'numeric' })}
    {F('stock', L.stock, { inputMode: 'numeric', defaultValue: 1 })}
    <label className="row" style={{ justifyContent: 'flex-start', minHeight: 44 }}><input type="checkbox" name="mto" /> {L.mto}</label>
    <label className="l">{L.desc}<textarea className="f" name="description" rows={4} value={desc} onChange={(e) => setDesc(e.target.value)} /></label>
    <button type="button" className="btn" onClick={speak}>🎤 {L.voice}</button>
    {F('video', L.video, { placeholder: 'https://youtube.com/shorts/...' })}
    {fail && <div className="note err">{L.failed}<br /><small>{fail}</small></div>}
    <button className="btn y" disabled={busy}>{busy ? L.saving : L.save}</button>
  </form>);
}
