'use client';
import { useEffect, useRef } from 'react';
const S = { stroke: '#06431A', strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round' };
const ART = {
  all: <><rect x="4" y="4" width="10" height="10" rx="3" fill="#A9D3F5" /><rect x="18" y="4" width="10" height="10" rx="3" fill="#F4CE5B" /><rect x="4" y="18" width="10" height="10" rx="3" fill="#F0A892" /><rect x="18" y="18" width="10" height="10" rx="3" fill="#9FD8B4" /></>,
  grain: <><path d="M16 29V9" fill="none" /><path d="M16 11c-3-1-4-4-3-7 3 1 4 4 3 7zM16 11c3-1 4-4 3-7-3 1-4 4-3 7zM16 18c-4 0-7-3-7-7 4 0 7 3 7 7zM16 18c4 0 7-3 7-7-4 0-7 3-7 7zM16 25c-4 0-7-3-7-7 4 0 7 3 7 7zM16 25c4 0 7-3 7-7-4 0-7 3-7 7z" fill="#E9C94B" /></>,
  flour: <><path d="M11 9h10c6 5 8 19 1 19H10C3 28 5 14 11 9z" fill="#E9C98B" /><path d="M11 9L9 4h14l-2 5z" fill="#E9C98B" /><path d="M11 9h10M16 14v10M16 17l-3-2M16 17l3-2M16 21l-3-2M16 21l3-2" fill="none" /></>,
  masala: <><path d="M20 4l5 4-8 9-4-3z" fill="#C58B5A" /><path d="M4 15h24c0 8-5 12-9 12h-6c-4 0-9-4-9-12z" fill="#D9633B" /><path d="M11 28h10" fill="none" /></>,
  pickle: <><rect x="9" y="3" width="14" height="5" rx="2" fill="#06431A" /><rect x="7" y="8" width="18" height="20" rx="5" fill="#D9533B" /><path d="M12 22c-2-6 4-10 9-8 0 6-4 9-9 8z" fill="#F4CE5B" /></>,
  snack: <><path d="M8 4h16l-2 4 3 18a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2l3-18z" fill="#7FBF8A" /><ellipse cx="14" cy="18" rx="4.500" ry="3.500" fill="#F4CE5B" /><ellipse cx="18.500" cy="21" rx="4.500" ry="3.500" fill="#F4CE5B" /></>,
  oil: <><rect x="12" y="3" width="8" height="4" rx="1.500" fill="#06431A" /><path d="M13 7h6v3c4 2 5 4 5 7v8a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3v-8c0-3 1-5 5-7z" fill="#F4CE5B" /><path d="M16 14c3 4 4 5 4 7a4 4 0 0 1-8 0c0-2 1-3 4-7z" fill="#FFF6DE" /></>,
  beauty: <><path d="M16 27C9 27 4 23 4 16c7 0 12 4 12 11zM16 27c7 0 12-4 12-11-7 0-12 4-12 11z" fill="#9FD8B4" /><path d="M16 26c-5-5-5-13 0-21 5 8 5 16 0 21z" fill="#E8A6D6" /></>,
  craft: <><path d="M10 13c0-10 12-10 12 0" fill="none" /><path d="M4 13h24l-3 13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" fill="#E0A35B" /><path d="M6 19h20M12 13l1 15M20 13l-1 15" fill="none" /></>,
  gift: <><rect x="5" y="13" width="22" height="15" rx="2" fill="#E8A6D6" /><rect x="3" y="9" width="26" height="6" rx="2" fill="#F0A892" /><path d="M16 9v19M16 9c-8-1-7-9 0 0 7-9 8-1 0 0z" fill="#F4CE5B" /></>,
  home: <><path d="M6 14v13h20V14" fill="#FFE3A3" /><path d="M3 16L16 5l13 11z" fill="#E4695B" /><rect x="13" y="19" width="6" height="8" fill="#A9744F" /></>,
  honey: <><rect x="10" y="4" width="12" height="5" rx="2" fill="#06431A" /><path d="M9 9h14c3 3 4 5 4 9s-2 10-5 10H10c-3 0-5-6-5-10s1-6 4-9z" fill="#F2B93B" /><path d="M16 14l4 2.500v5L16 24l-4-2.500v-5z" fill="#FFF3CF" /></>,
  sweet: <><circle cx="11" cy="21" r="7" fill="#F2B93B" /><circle cx="22" cy="21" r="7" fill="#F2B93B" /><circle cx="16.500" cy="12" r="7" fill="#F4CE5B" /><path d="M14 10h.01M19 12h.01M9 20h.01M13 23h.01M21 19h.01M24 23h.01" fill="none" strokeWidth="2.200" /></>,
  cake: <><path d="M5 16h22v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="#E9B08B" /><path d="M5 16c0-5 5-7 11-7s11 2 11 7c-3 3-5-1-8 1s-4 2-6 0-5 2-8-1z" fill="#F6C6D4" /><circle cx="16" cy="6" r="3" fill="#D9533B" /></>,
  spice: <><path d="M7 25C5 13 14 5 27 5c0 13-8 22-20 20z" fill="#8DBF6B" /><path d="M7 25L22 10" fill="none" /><circle cx="24" cy="24" r="4" fill="#5B4636" /><circle cx="17" cy="28" r="3" fill="#5B4636" /></>,
  drink: <><path d="M8 10h16l-2 18H10z" fill="#FFFFFF" /><path d="M9 17h14l-1 11H10z" fill="#F59E45" /><path d="M17 10l4-7h5" fill="none" /></>,
  tea: <><path d="M5 13h19v7c0 5-4 8-9 8h-1c-5 0-9-3-9-8z" fill="#C58B5A" /><path d="M24 15c5-1 5 7-1 7" fill="none" /><path d="M11 9c-2-2 2-3 0-6M18 9c-2-2 2-3 0-6" fill="none" /></>,
  fish: <><path d="M3 16c5-9 15-9 20 0-5 9-15 9-20 0z" fill="#9DBBD8" /><path d="M23 16l6-7v14z" fill="#7FA3C6" /><circle cx="9" cy="14" r="1.400" fill="#06431A" /></>,
  dryfruit: <><path d="M10 5c6 2 9 8 7 14-1 4-6 5-9 2-4-4-3-12 2-16z" fill="#C58B5A" /><path d="M22 12c6 2 8 9 4 14-3 3-9 3-11-1 4-2 6-7 7-13z" fill="#E9C98B" /></>,
  millet: <><path d="M4 16h24c0 7-6 12-12 12S4 23 4 16z" fill="#7FBF8A" /><path d="M7 16c1-6 5-9 9-9s8 3 9 9z" fill="#E9C94B" /><path d="M12 13h.01M17 11h.01M20 14h.01M15 14h.01" fill="none" /></>,
  clean: <><path d="M11 13h10l2 4v9a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2v-9z" fill="#8FD3C8" /><path d="M13 13V8h7V4h-9l-3 3h5" fill="#06431A" /><circle cx="26" cy="8" r="2" fill="#A9D3F5" /><circle cx="27" cy="14" r="1.500" fill="#A9D3F5" /></>,
  other: <><circle cx="16" cy="16" r="12" fill="#CFE6D6" /><path d="M16 10v12M10 16h12" fill="none" strokeWidth="2.400" /></>,
};
export default function Cats({ items, cat }) {
  // the chosen category stays in view after the page changes
  const row = useRef(null);
  useEffect(() => { const el = row.current, on = el?.querySelector('a.on'); if (on) el.scrollLeft = on.offsetLeft - el.offsetLeft - (el.clientWidth - on.clientWidth) / 2; }, [cat]);
  return (<nav className="ctiles" ref={row}>{items.map(([k, l]) => <a key={k || 'all'} href={k ? `/?cat=${k}` : '/'} className={cat === k ? 'on' : ''}>
    <i><svg aria-hidden="true" width="34" height="34" viewBox="0 0 32 32" {...S}>{ART[k || 'all'] || ART.all}</svg></i><span>{l}</span></a>)}</nav>);
}
