import LangToggle from './LangToggle';
export const rs = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export const Top = ({ title, sub, lang, help }) => (<div className="dtop"><div className="row">
  <a href="/" style={{ minWidth: 0 }}><h1>{title}</h1><small>{sub}</small></a>
  <div className="row" style={{ gap: 8 }}><LangToggle lang={lang} />{help && <a className="dic" href={help[0]} aria-label={help[2]}>{help[1]}</a>}</div></div></div>);
export const Kpi = ({ label, value, sub, hero }) => (<div className={'dc' + (hero ? ' hero' : '')}><div className="dk">{label}</div><div className="dv">{value}</div><div className="ds">{sub}</div></div>);
export const Li = ({ icon, title, sub, children }) => (<div className="li">{icon && <div className="av">{icon}</div>}<div className="x"><b>{title}</b>{sub && <span className="m">{sub}</span>}</div>{children}</div>);
export const Chips = ({ base, on, items }) => (<div className="chips">{items.map(([k, label]) => <a key={k} className={on === k ? 'on' : ''} href={`${base}&f=${k}`}>{label}</a>)}</div>);
export const Steps = ({ at, labels }) => (<div className="steps">{labels.map((l, i) => <div key={i} className={i < at ? 'd' : i === at ? 'n' : ''}><i>{i < at ? '✓' : i + 1}</i>{l}</div>)}</div>);
export const DNav = ({ base, on, items }) => (<nav className="nav2">{items.map(([k, icon, label]) => <a key={k} className={on === k ? 'on' : ''} href={k === 'home' ? base : `${base}?tab=${k}`}><i>{icon}</i>{label}</a>)}</nav>);
