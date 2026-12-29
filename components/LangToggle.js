'use client';
export default function LangToggle({ lang }) {
  const set = (l) => { document.cookie = `rtok_lang=${l};path=/;max-age=31536000;samesite=lax`; location.reload(); };
  return (<div className="lang"><button className={lang === 'en' ? 'on' : ''} onClick={() => set('en')}>EN</button><button className={lang === 'ml' ? 'on' : ''} onClick={() => set('ml')}>മല</button></div>);
}
