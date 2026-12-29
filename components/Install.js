'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
function useInstall() {
  const [s, set] = useState({ ready: false, installed: false, ios: false });
  useEffect(() => {
    const sync = () => set({
      ready: !!window.__bip,
      installed: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || !!window.__done,
      ios: /iphone|ipad|ipod/i.test(navigator.userAgent),
    });
    sync();
    window.addEventListener('rtok-install', sync);
    return () => window.removeEventListener('rtok-install', sync);
  }, []);
  return s;
}
async function install(ios, help) {
  const e = window.__bip;
  if (!e) return alert(ios ? help.ios : help.other);
  e.prompt();
  await e.userChoice;
  window.__bip = null;
  window.dispatchEvent(new Event('rtok-install'));
}
export function InstallBar({ L }) {
  const path = usePathname();
  const s = useInstall();
  const [shut, setShut] = useState(true);
  useEffect(() => { try { setShut(Date.now() < Number(localStorage.getItem('rtokNoInstall') || 0)); } catch { setShut(false); } }, []);
  if (shut || s.installed || !(s.ready || s.ios) || path.startsWith('/admin') || path.startsWith('/product/') || path === '/cart') return null;
  const close = () => { try { localStorage.setItem('rtokNoInstall', String(Date.now() + 3 * 864e5)); } catch {} setShut(true); };
  return (<div className="ibar">
    <img src="/icon-192.png" alt="" />
    <div><b>{L.title}</b><span>{L.sub}</span></div>
    <button type="button" className="go" onClick={() => install(s.ios, L)}>{L.btn}</button>
    <button type="button" className="x" aria-label="Close" onClick={close}>✕</button>
  </div>);
}
export function InstallRow({ L, children }) {
  const s = useInstall();
  if (s.installed) return null;
  return <button type="button" onClick={() => install(s.ios, L)}>{children}<b>{L.row}</b><em>›</em></button>;
}
export function InstallCard({ L, children }) {
  const s = useInstall();
  if (s.installed) return null;
  return (<div className="dc hero"><div className="li">{children}<button type="button" className="go" onClick={() => install(s.ios, L)}>{L.btn}</button></div></div>);
}
