'use client';
import { useState } from 'react';
// photos are made small on the phone before they are sent
const shrink = (file) => new Promise((res, rej) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { const k = Math.min(1, 900 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.72)); };
  img.onerror = rej; img.src = url;
});
export default function PhotoPick({ max = 3, label, required }) {
  const [imgs, setImgs] = useState([]);
  const pick = async (e) => { const files = [...e.target.files]; e.target.value = ''; const out = []; for (const f of files) { try { out.push(await shrink(f)); } catch { } } setImgs((x) => [...x, ...out].slice(0, max)); };
  return (<div className="pics">
    {imgs.map((src, i) => <button type="button" key={i} onClick={() => setImgs((x) => x.filter((_, j) => j !== i))} aria-label="Remove photo"><img src={src} alt="" /><input type="hidden" name="photo" value={src} /></button>)}
    {imgs.length < max && <label>📷 {label}<input type="file" accept="image/*" multiple={max > 1} onChange={pick} required={required && !imgs.length} /></label>}</div>);
}
