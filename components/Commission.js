'use client';
import { useState } from 'react';
// the rate stays locked until Edit is pressed, so a stray touch cannot change prices
export default function Commission({ action, kind, id, own, def, L }) {
  const main = kind === 'commission';
  const now = main ? def : own ?? def;
  const [edit, setEdit] = useState(false);
  const [v, setV] = useState('');
  const price = (p) => 100 + p;
  const say = (s, p) => s.replace('{p}', price(p)).replace('{d}', def);
  if (!edit) return (<div className="clock"><div><small>{L.title}</small><strong>🔒 {now}%</strong>
    <small>{say(main || own == null ? L.isDefault : L.isOwn, now)}</small></div>
    <button type="button" onClick={() => { setV(String(main ? def : own ?? '')); setEdit(true); }}>✏️ {L.edit}</button></div>);
  return (<form className="clock open" action={async (f) => { await action(f); setEdit(false); }}>
    <input type="hidden" name="kind" value={kind} />{id && <input type="hidden" name="id" value={id} />}
    <small>{L.title}</small>
    <input name="to" type="number" min="0" max="50" step="1" inputMode="numeric" autoFocus required={main} value={v} onChange={(e) => setV(e.target.value)} placeholder={String(def)} aria-label={L.title} />
    <small>{say(L.will, v === '' ? def : Number(v))}{main ? '' : ' · ' + say(L.empty, def)}</small>
    <div><button type="button" onClick={() => setEdit(false)}>{L.cancel}</button><button className="fill">{L.save}</button></div></form>);
}
