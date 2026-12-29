'use client';
import { InstallCard } from './Install';
export default function AdminInstall({ here, url, L }) {
  const Icon = <img src="/admin-192.png" alt="" style={{ width: 52, height: 52, borderRadius: 13, flex: 'none' }} />;
  if (here) return <InstallCard L={L}>{Icon}<div className="x"><b>{L.title}</b><span className="m">{L.sub}</span></div></InstallCard>;
  return (<div className="dc hero"><div className="li">{Icon}<div className="x"><b>{L.title}</b><span className="m">{L.sub}</span></div><a className="go" href={url}>{L.open}</a></div></div>);
}
