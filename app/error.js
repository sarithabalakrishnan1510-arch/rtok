'use client';
import { useEffect } from 'react';
import { report } from '../lib/report';
export default function Error({ error }) {
  useEffect(() => { report('page', error); }, [error]);
  return (<div className="sec" style={{ textAlign: 'center', paddingTop: 80 }}>
    <h2>ഒരു പ്രശ്നം ഉണ്ടായി · Something went wrong</h2>
    <div className="mut" style={{ wordBreak: 'break-word' }}>{String(error?.message || '').slice(0, 200)}</div>
    <button className="btn y" onClick={() => location.reload()}>വീണ്ടും തുറക്കൂ · Reload</button></div>);
}
