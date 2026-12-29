'use client';
import { useState } from 'react';
const shrink = (file) => new Promise((res, rej) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { const k = Math.min(1, 900 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.72)); };
  img.onerror = rej; img.src = url;
});
export default function ProductForm({ action, cats, pct, L, seller }) {
  const [photos, setPhotos] = useState([]);
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const pick = async (e) => { const out = []; for (const f of [...e.target.files].slice(0, 3)) { try { out.push(await shrink(f)); } catch {} } setPhotos(out); };
  const speak = () => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) { alert(L.novoice); return; }
    const r = new R(); r.lang = 'ml-IN'; r.onresult = (e) => setDesc((d) => (d + ' ' + e.results[0][0].transcript).trim()); r.start();
  };
  const F = (name, label, extra = {}) => <label className="l">{label}<input className="f" name={name} {...extra} /></label>;
  return (<form action={action} className="sec">
    <h2>{L.title}</h2>
    {seller && <input type="hidden" name="seller" value={seller} />}
    <label className="l">{L.photo}<input className="f" type="file" accept="image/*" multiple onChange={pick} /></label>
    <div className="row" style={{ justifyContent: 'flex-start' }}>{photos.map((p, i) => <span key={i}><img src={p} alt="" style={{ width: 70, height: 70, objectFit: 'cover', borderRadius: 10 }} /><input type="hidden" name="photo" value={p} /></span>)}</div>
    {F('name', L.name, { required: true })}
    <label className="l">{L.cat}<select className="f" name="category">{cats.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
    {F('unit', L.unit, { placeholder: '500g' })}
    <label className="l">{L.amount}<input className="f" name="amount" required inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} /></label>
    {amount && <div className="note ok">{L.shown} ₹{Math.ceil((Number(amount) * (100 + pct)) / 100)} ({pct}%)</div>}
    {[2, 3].map((i) => <details key={i}><summary style={{ minHeight: 44, fontSize: 13, fontWeight: 700 }}>+ {L['size' + i]}</summary><div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{F('unit' + i, L.unit, { placeholder: '1kg' })}{F('amount' + i, L.amount, { inputMode: 'numeric' })}{F('mrp' + i, L.mrp, { inputMode: 'numeric' })}</div></details>)}
    {F('ingredients', L.ingredients)}{F('pack', L.pack)}{F('best', L.best)}
    {F('ship', L.ship, { required: true, inputMode: 'numeric' })}
    {F('mrp', L.mrp, { inputMode: 'numeric' })}
    {F('stock', L.stock, { inputMode: 'numeric', defaultValue: 1 })}
    <label className="row" style={{ justifyContent: 'flex-start', minHeight: 44 }}><input type="checkbox" name="mto" /> {L.mto}</label>
    <label className="l">{L.desc}<textarea className="f" name="description" rows={4} value={desc} onChange={(e) => setDesc(e.target.value)} /></label>
    <button type="button" className="btn" onClick={speak}>🎤 {L.voice}</button>
    {F('video', L.video, { placeholder: 'https://youtube.com/shorts/...' })}
    <button className="btn y">{L.save}</button>
  </form>);
}
