'use client';
import { useEffect, useState } from 'react';
export default function Cart({ action, L, saved, needLogin, google }) {
  const [items, setItems] = useState(null);
  const [pay, setPay] = useState('cod');
  const [addr, setAddr] = useState(!!saved);
  const [ask, setAsk] = useState(false);
  const openAddr = () => (needLogin ? setAsk(true) : setAddr(true));
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem('rtokCart')) || []); } catch { setItems([]); } }, []);
  const save = (x) => { setItems(x); try { localStorage.setItem('rtokCart', JSON.stringify(x)); } catch {} };
  if (items === null) return null;
  if (!items.length) return <div className="sec" style={{ textAlign: 'center', marginTop: 8 }}>{L.empty}<a className="btn y" href="/">{L.shop}</a></div>;
  const same = (a, b) => a.id === b.id && a.size === b.size;
  const qty = (i, d) => save(i.qty + d < 1 ? items.filter((x) => !same(x, i)) : items.map((x) => same(x, i) ? { ...x, qty: Math.min(20, x.qty + d) } : x));
  const goods = items.reduce((s, i) => s + i.price * i.qty, 0), mrp = items.reduce((s, i) => s + Math.max(i.mrp || 0, i.price) * i.qty, 0), dl = items.reduce((s, i) => s + i.ship, 0);
  return (<form action={action} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
    <input type="hidden" name="items" value={JSON.stringify(items.map(({ id, size, qty }) => ({ id, size, qty })))} />
    <div className="steps">{L.steps.map((s, i) => <span key={s} className={i === 0 || (i === 1 && addr) ? 'on' : ''}>{i + 1} {s}</span>)}</div>
    <div className="stack">
      {items.map((i) => (<div key={i.id + '-' + i.size} className="sec"><div className="row" style={{ justifyContent: 'flex-start', gap: 12 }}>
        <div className="ci">{i.photo && <img src={`/img/${i.id}/0`} alt="" />}</div>
        <div><b style={{ fontSize: 14 }}>{i.name}{i.unit && ` · ${i.unit}`}</b><div className="price" style={{ fontSize: 20 }}>₹{i.price}</div>
          <div className="row" style={{ justifyContent: 'flex-start', gap: 12 }}><button type="button" className="qb" aria-label={L.less} onClick={() => qty(i, -1)}>−</button><b>{i.qty}</b><button type="button" className="qb" aria-label={L.more} onClick={() => qty(i, 1)}>+</button></div></div></div></div>))}
      <div className="sec"><h2>{L.addr}</h2>
        {!addr ? <button type="button" className="dashed" onClick={openAddr}>+ {L.addAddr}</button> : <>
          <input className="f" name="buyer" defaultValue={saved?.buyer} required placeholder={L.name} autoComplete="name" />
          <input className="f" name="phone" defaultValue={saved?.phone} required placeholder={L.phone} inputMode="numeric" autoComplete="tel" />
          <textarea className="f" name="address" defaultValue={saved?.address} required placeholder={L.address} rows={3} autoComplete="street-address" />
          <input className="f" name="pincode" defaultValue={saved?.pincode} required placeholder={L.pin} inputMode="numeric" pattern="\d{6}" maxLength={6} />
          <input className="f" name="note" maxLength={200} placeholder={L.note} />
        </>}
      </div>
      <div className="sec"><h2>{L.ph}</h2>
        <input type="hidden" name="pay" value={pay} />
        <button type="button" className={'payopt' + (pay === 'cod' ? ' on' : '')} onClick={() => setPay('cod')}>{pay === 'cod' ? '◉' : '○'} {L.cod}</button>
        <button type="button" className="payopt" disabled>○ {L.online}</button>
      </div>
      <div className="sec"><h2>{L.sum}</h2>
        <div className="row"><span>{L.mrp}</span><span>₹{mrp}</span></div><div className="row"><span>{L.disc}</span><span>−₹{mrp - goods}</span></div><div className="row"><span>{L.dl}</span><span>₹{dl}</span></div>
        <div className="row" style={{ borderTop: '1px solid var(--ln)', paddingTop: 8, fontWeight: 800 }}><span>{L.total}</span><span>₹{goods + dl}</span></div></div>
    </div>
    <div className="foot buybar row" style={{ marginTop: 'auto' }}><span className="price" style={{ fontSize: 22 }}>₹{goods + dl}</span>
      <button className="btn y" style={{ border: 0, padding: '0 34px' }} onClick={(e) => { if (needLogin || !addr) { e.preventDefault(); openAddr(); } }}>{L.order}</button></div>
    {ask && <div className="dim" onClick={() => setAsk(false)}><div className="sheet" role="dialog" aria-label={L.loginTitle} onClick={(e) => e.stopPropagation()}>
      <u /><h3>{L.loginTitle}</h3><p>{L.loginWhy}</p>{google}<p className="s">{L.agree}</p><button type="button" className="later" onClick={() => setAsk(false)}>{L.later}</button></div></div>}
  </form>);
}
