'use client';
import { useEffect, useState } from 'react';
import { unlock, chime } from '../lib/chime';

async function join(role) {
  await navigator.serviceWorker.register('/sw.js');
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    const { key } = await (await fetch('/push')).json();
    const raw = atob(key.replace(/-/g, '+').replace(/_/g, '/'));
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, (c) => c.charCodeAt(0)) });
  }
  const r = await fetch('/push', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ role, sub }) });
  if (!r.ok) throw new Error('save');
}
export default function Notify({ role, L }) {
  const [s, set] = useState('');
  useEffect(() => {
    if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) return set(/iphone|ipad|ipod/i.test(navigator.userAgent) ? 'ios' : 'no');
    if (Notification.permission === 'granted') join(role).then(() => set('on'), () => set('off'));
    else set(Notification.permission === 'denied' ? 'blocked' : 'off');
  }, [role]);
  const turnOn = async () => {
    unlock(); set('wait');
    try {
      const p = await Notification.requestPermission();
      if (p !== 'granted') return set(p === 'denied' ? 'blocked' : 'off');
      await join(role); set('on'); chime();
    } catch { set('fail'); }
  };
  if (!s) return null;
  return (<div className="sec">
    <div className="row"><b>{L.title}</b>{s === 'on' ? <span className="off">{L.isOn}</span> : ['off', 'wait', 'fail'].includes(s) && <button type="button" className="btn g" disabled={s === 'wait'} onClick={turnOn}>{L.on}</button>}</div>
    {['blocked', 'ios', 'no', 'fail'].includes(s) && <div className="mut">{L[s]}</div>}
    <button type="button" className="btn" onClick={() => { unlock(); setTimeout(chime, 50); }}>{L.hear}</button>
  </div>);
}
