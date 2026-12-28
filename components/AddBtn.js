'use client';
import { useState } from 'react';
export default function AddBtn({ item, L }) {
  const [msg, setMsg] = useState('');
  const tap = (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!item) return setMsg(L.sample);
    let cart = []; try { cart = JSON.parse(localStorage.getItem('rtokCart')) || []; } catch {}
    const old = cart.find((x) => x.id === item.id && x.size === 0);
    cart = cart.filter((x) => x !== old).concat({ ...item, qty: Math.min(20, (old?.qty || 0) + 1) });
    try { localStorage.setItem('rtokCart', JSON.stringify(cart)); } catch {}
    setMsg(L.added);
  };
  return <button type="button" className="addbtn" onClick={tap}>{msg || L.add}</button>;
}
