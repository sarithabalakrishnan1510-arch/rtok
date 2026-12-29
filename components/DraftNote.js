'use client';
import { useEffect, useState } from 'react';
import { draftKey } from '../lib/draft';
// reminds the seller of a half-filled product
export default function DraftNote({ who, text, button }) {
  const [name, setName] = useState(null);
  useEffect(() => { try { const d = JSON.parse(localStorage.getItem(draftKey(who))); if (d?.category) setName(d.v?.name || ''); } catch {} }, [who]);
  if (name === null) return null;
  return (<div className="dc" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}><div><b>📝 {text}</b>{name && <div className="dk">{name}</div>}</div><a className="go" href="/seller?tab=products&add=1">{button}</a></div>);
}
