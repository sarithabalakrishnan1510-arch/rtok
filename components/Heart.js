'use client';
import { useEffect, useState } from 'react';
import Icon from './icons';
export default function Heart({ id, label, size = 30 }) {
  const [on, setOn] = useState(false);
  const read = () => { try { return JSON.parse(localStorage.getItem('rtokWish')) || []; } catch { return []; } };
  const keep = (l) => { document.cookie = `wish=${l.slice(-30).join('.')};path=/;max-age=31536000;samesite=lax`; };
  useEffect(() => { const l = read(); setOn(l.includes(id)); if (l.length) keep(l); }, [id]);
  const tap = (e) => { e.preventDefault(); e.stopPropagation(); const l = read().filter((x) => x !== id); if (!on) l.push(id); try { localStorage.setItem('rtokWish', JSON.stringify(l)); } catch {} keep(l); setOn(!on); };
  return <button type="button" aria-label={label} aria-pressed={on} onClick={tap} className="heart" style={{ width: size, height: size, borderRadius: size / 2, background: on ? '#C8321E' : '#fff' }}><Icon d="heart" c={on ? '#fff' : '#0C2413'} s={size > 36 ? 22 : 18} /></button>;
}
