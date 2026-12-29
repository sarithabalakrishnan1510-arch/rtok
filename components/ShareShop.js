'use client';
export default function ShareShop({ path, title, label, className, icon }) {
  const go = async () => {
    const url = window.location.origin + path;
    try { if (navigator.share) await navigator.share({ title, url }); else { await navigator.clipboard.writeText(url); alert(url); } } catch { }
  };
  return <button type="button" className={className} onClick={go}>{icon && <i>{icon}</i>}{label}</button>;
}
