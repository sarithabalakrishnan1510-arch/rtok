import { getT } from '../../lib/i18n';
import { q, hasDb } from '../../lib/db';
import { session } from '../../lib/auth';
import { commission } from '../../lib/data';
import { allCats, customCats } from '../../lib/cats';
import { clean, sellPrice, json, isOther, isFoodCat } from '../../lib/util';
import { week, today, notRefunded, monthOf } from '../../lib/stats';
import { adminReturn } from '../returnActions';
import { REASONS, badge, stepAt, stepLabels } from '../../lib/returns';
import Commission from '../../components/Commission';
import ConfirmButton from '../../components/ConfirmButton';
import { dueBySeller, nextFriday, held, get, notGone, ready } from '../../lib/payout';
import { onlineOn, testMode } from '../../lib/pay';
import { Header } from '../../components/ui';
import Notify from '../../components/Notify';
import { notifyText } from '../../lib/notifyText';
import Msg from '../../components/Msg';
import { Top, Kpi, Li, Chips, DNav, rs, Steps } from '../../components/dash';
import { adminLogin, adminSet, adminSetup } from '../actions';
import { headers } from 'next/headers';
import { ADMIN_HOST, isAdminHost } from '../../lib/adminHost';
import { installText } from '../../lib/install';
import AdminInstall from '../../components/AdminInstall';
import Application from './Application';
import SellerPages from './SellerPages';
import { adminTrack } from '../adminActions';
export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false } };
const Ret = ({ id, v, label, cls = 'ol' }) => (<form action={adminReturn}><input type="hidden" name="id" value={id} /><input type="hidden" name="to" value={v} /><button className={cls}>{label}</button></form>);
const Act = ({ kind, id, to, label, cls = 'ol' }) => (<form action={adminSet}><input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} /><input type="hidden" name="to" value={to} /><button className={cls}>{label}</button></form>);
const rateText = (title, t) => ({ title, edit: t('മാറ്റുക', 'Edit'), cancel: t('വേണ്ട', 'Cancel'), save: t('സേവ് ചെയ്ത് പൂട്ടുക', 'Save & lock'),
  isDefault: t('സാധാരണ നിരക്ക് · ₹100 സാധനം ₹{p}-ന് വിൽക്കും', 'Default rate · ₹100 item sells at ₹{p}'), isOwn: t('പ്രത്യേക നിരക്ക് · ₹100 സാധനം ₹{p}-ന് വിൽക്കും', 'Own rate · ₹100 item sells at ₹{p}'),
  will: t('₹100 സാധനം ₹{p}-ന് വിൽക്കും', '₹100 item will sell at ₹{p}'), empty: t('ഒഴിച്ചിട്ടാൽ സാധാരണ നിരക്ക് ({d}%)', 'Leave empty for default ({d}%)') });
const wa = (ph, text) => `https://wa.me/91${ph}?text=${encodeURIComponent(text)}`;
export default async function Admin({ searchParams }) {
  const sp = await searchParams, m = sp.m;
  const { lang, t } = await getT();
  const ok = hasDb && (await session('admin')) !== null;
  const install = <AdminInstall here={isAdminHost((await headers()).get('host'))} url={`https://${ADMIN_HOST}/admin`} L={{ ...installText(t), title: t('RTOK Admin ഇൻസ്റ്റാൾ ചെയ്യൂ', 'Install RTOK Admin'), sub: t('ഫോണിൽ വേറെ ഐക്കണായി', 'Separate icon on your phone'), open: t('തുറക്കൂ', 'Open') }} />;
  if (!ok) {
    const first = hasDb && !process.env.ADMIN_PASSWORD && !(await q(`select 1 from settings where key='admin'`)).length;
    return (<><Header lang={lang} title="Admin" /><Msg m={m} t={t} />
      {!hasDb && <div className="note err">{t('ഡാറ്റാബേസ് ഇതുവരെ ബന്ധിപ്പിച്ചിട്ടില്ല.', 'The database is not connected yet.')}</div>}
      <form className="sec" action={first ? adminSetup : adminLogin}>
        {first && <h2>{t('ആദ്യമായി: അഡ്മിൻ പാസ്‌വേഡ് ഉണ്ടാക്കൂ', 'First time: create the admin password')}</h2>}
        <input className="f" name="pass" type="password" required minLength={first ? 10 : undefined} autoComplete={first ? 'new-password' : 'current-password'} placeholder={first ? t('പുതിയ പാസ്‌വേഡ് (10+ അക്ഷരം)', 'New password (10+ characters)') : t('പാസ്‌വേഡ്', 'Password')} />
        <button className="btn g">{first ? t('സേവ് ചെയ്യൂ', 'Save') : t('ലോഗിൻ', 'Log in')}</button></form>
      <div style={{ padding: '0 12px' }}>{install}</div></>);
  }
  const tab = ['sellers', 'products', 'orders', 'payments', 'more'].includes(sp.tab) ? sp.tab : 'home';
  const f = clean(sp.f, 12), s = clean(sp.s, 40), like = '%' + s + '%';
  const pct = await commission();
  const n = (await q(`select (select count(*)::int from sellers where status='pending') sp, (select count(*)::int from sellers) sa,
    (select count(*)::int from products where status='pending') pp, (select count(*)::int from products) pa,
    (select count(*)::int from orders where complaint<>'' and not complaint_done and status<>'cancelled') cm,
    (select count(*)::int from orders where status='new' and created < now() - interval '2 days') late,
    (select count(*)::int from returns where status in ('disputed','received') or (status='asked' and created < now() - interval '2 days')) ret`))[0];
  const NAV = [['home', '🏠', t('ഹോം', 'Home')], ['sellers', '👥', t('സെല്ലർ', 'Sellers')], ['products', '📦', t('ഉൽപ്പന്നം', 'Products')], ['orders', '🧾', t('ഓർഡർ', 'Orders')], ['payments', '💰', t('പേയ്മെൻ്റ്', 'Payments')]];
  const shell = (title, sub, children) => (<div className="dash"><Top title={title} sub={sub} lang={lang} help={['/admin?tab=more', '⚙️', t('കൂടുതൽ', 'More')]} /><div className="dwrap"><Msg m={m} t={t} />{children}</div><DNav base="/admin" on={tab === 'more' ? 'home' : tab} items={NAV} /></div>);
  const search = (ph) => <form action="/admin"><input type="hidden" name="tab" value={tab} />{f && <input type="hidden" name="f" value={f} />}<input className="dsearch" name="s" defaultValue={s} placeholder={'🔍 ' + ph} aria-label={ph} /></form>;

  if (tab === 'home') {
    const td = await today(), w = await week(), max = Math.max(1, ...w.map((x) => x.v));
    const [c] = await q(`select coalesce(sum(commission),0)::int v from orders o where status='delivered' and ${monthOf('coalesce(delivered_at,created)')} and ${notRefunded}`);
    const todo = [n.sp && ['👤', t(`${n.sp} സെല്ലർ കാത്തിരിക്കുന്നു`, `${n.sp} seller(s) waiting`), t('രേഖകൾ നോക്കി അംഗീകരിക്കൂ', 'Check documents and approve'), '/admin?tab=sellers&f=pending'],
      n.pp && ['📦', t(`${n.pp} ഉൽപ്പന്നം കാത്തിരിക്കുന്നു`, `${n.pp} product(s) waiting`), t('സൈറ്റിൽ കാണിക്കാൻ അംഗീകരിക്കൂ', 'Approve to show on the site'), '/admin?tab=products&f=pending'],
      n.ret && ['↩️', t(`${n.ret} റിട്ടേൺ`, `${n.ret} return(s)`), t('തീരുമാനം വേണം', 'Need your action'), '/admin?tab=orders&f=returns'],
      n.cm && ['⚠', t(`${n.cm} പരാതി`, `${n.cm} customer complaint(s)`), t('ഓർഡർ നോക്കൂ', 'See the order'), '/admin?tab=orders&f=complaint'],
      n.late && ['⏰', t(`${n.late} ഓർഡർ വൈകി`, `${n.late} late order(s)`), t('2 ദിവസമായി അയച്ചിട്ടില്ല', 'Not sent for 2 days'), '/admin?tab=orders&f=late']].filter(Boolean);
    return shell('RTOK Admin', t('ഡാഷ്‌ബോർഡ്', 'Dashboard'), <>
      {install}
      <div className="g2"><Kpi hero label={t('ഇന്നത്തെ വിൽപ്പന', "Today's sales")} value={rs(td.v)} sub={t(`${td.n} ഓർഡർ`, `${td.n} orders`)} /><Kpi hero label={t('എൻ്റെ കമ്മീഷൻ', 'My commission')} value={rs(c.v)} sub={t('ഈ മാസം', 'this month')} />
        <Kpi label={t('സെല്ലർമാർ', 'Sellers')} value={n.sa} sub={t(`${n.sp} കാത്ത്`, `${n.sp} waiting`)} /><Kpi label={t('ഉൽപ്പന്നങ്ങൾ', 'Products')} value={n.pa} sub={t(`${n.pp} കാത്ത്`, `${n.pp} waiting`)} /></div>
      <div className="dh">{t('താങ്കൾ ചെയ്യേണ്ടത്', 'Needs your action')}</div>
      <div className="dc">{todo.length ? todo.map(([i, a, b, href]) => <Li key={href} icon={i} title={a} sub={b}><a className="go" href={href}>{t('തുറക്കൂ', 'Open')}</a></Li>) : <div className="dk">{t('ഇപ്പോൾ ഒന്നുമില്ല ✓', 'Nothing right now ✓')}</div>}</div>
      <div className="dh">{t('വിൽപ്പന, 7 ദിവസം', 'Sales, last 7 days')}</div>
      <div className="dc"><div className="bars">{w.map((x, i) => <i key={i} title={rs(x.v)} style={{ height: (100 * x.v) / max + '%' }} />)}</div><div className="row" style={{ gap: 9, marginTop: 5 }}>{w.map((x, i) => <span key={i} className="dk" style={{ flex: 1, textAlign: 'center' }}>{x.d}</span>)}</div></div>
      <Notify role="admin" L={notifyText(t)} /></>);
  }

  if (tab === 'sellers' && sp.app) return <Application id={Number(sp.app)} m={m} t={t} wa={wa} />;

  if (tab === 'sellers' && (sp.add || sp.edit || sp.product)) return <SellerPages sp={sp} lang={lang} t={t} />;

  if (tab === 'sellers') {
    const counts = Object.fromEntries((await q('select status, count(*)::int c from sellers group by status')).map((x) => [x.status, x.c]));
    const sellers = await q(`select s.*, (select count(*)::int from products p where p.seller_id=s.id) np,
      coalesce((select sum(price*qty+ship) from orders o where o.seller_id=s.id and o.status='delivered'),0)::int sales,
      coalesce((select sum(${get}) from orders o where o.seller_id=s.id and ${ready}),0)::int due
      from sellers s where ($1='' or s.status=$1) and ($2='' or s.shop ilike $3 or s.name ilike $3 or s.phone like $3) order by (status='pending') desc, created desc limit 100`, [['pending', 'live', 'blocked', 'rejected'].includes(f) ? f : '', s, like]);
    const kycs = Object.fromEntries((await q('select seller_id, whatsapp, other_cat from seller_kyc')).map((k) => [k.seller_id, k]));
    const extra = await customCats();
    const TAG = { pending: ['w', t('കാത്ത്', 'Waiting')], live: ['ok2', t('ലൈവ്', 'Live')], blocked: ['no', t('തടഞ്ഞു', 'Blocked')], rejected: ['no', t('തള്ളി', 'Rejected')] };
    return shell(t('സെല്ലർമാർ', 'Sellers'), t(`${n.sa} സെല്ലർ`, `${n.sa} sellers`), <>
      <a className="abig go" href="/admin?tab=sellers&add=1">+ {t('സെല്ലറെ ചേർക്കുക', 'Add seller')}</a>
      {search(t('കട, പേര്, ഫോൺ', 'Search shop, name or phone'))}
      <Chips base="/admin?tab=sellers" on={f || 'all'} items={[['all', `${t('എല്ലാം', 'All')} ${n.sa}`], ['pending', `${t('കാത്ത്', 'Waiting')} ${counts.pending || 0}`], ['live', `${t('ലൈവ്', 'Live')} ${counts.live || 0}`], ['blocked', `${t('തടഞ്ഞത്', 'Blocked')} ${counts.blocked || 0}`]]} />
      {!sellers.length && <div className="dc dk">{t('ആരുമില്ല.', 'Nobody here.')}</div>}
      {sellers.map((x) => (<div key={x.id} className="dc">
        <Li icon={x.shop.charAt(0).toUpperCase()} title={x.shop} sub={`${x.name} · ${x.district} · ${x.np} ${t('ഉൽപ്പന്നം', 'products')}`}><span className={'st ' + TAG[x.status]?.[0]}>{TAG[x.status]?.[1]}</span></Li>
        {x.status === 'live' && <><Commission action={adminSet} kind="sellerpct" id={x.id} own={x.pct} def={pct} L={rateText(t('ഈ സെല്ലറുടെ കമ്മീഷൻ', 'Commission'), t)} />
          <div className="pct"><span>{t('വിൽപ്പന', 'Sales')} {rs(x.sales)} · {t('നൽകാനുള്ളത്', 'to pay')}</span><b style={{ color: '#A12F14' }}>{rs(x.due)}</b></div></>}
        {x.status === 'rejected' && <div className="addr">{t('തള്ളിയ കാരണം', 'Rejected because')}: {x.reason}</div>}
        {x.status === 'pending' && <div className="dacts"><a className="go" href={`/admin?tab=sellers&app=${x.id}`}>{t('പരിശോധിച്ച് അംഗീകരിക്കൂ', 'Check & approve')}</a></div>}
        {kycs[x.id]?.other_cat && !extra.some((c) => c[1] === kycs[x.id].other_cat) && <form action={adminSet} style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 10 }}><input type="hidden" name="kind" value="category" /><input type="hidden" name="id" value={x.id} />
          <b style={{ fontSize: 13 }}>{t('പുതിയ കാറ്റഗറി അപേക്ഷ', 'New category request')}</b><label className="row" style={{ justifyContent: 'flex-start' }}><input type="checkbox" name="food" /> {t('ഇത് ഭക്ഷണ വിഭാഗമാണ്', 'This is a food category')}</label><input className="f" name="ml" defaultValue={kycs[x.id].other_cat} maxLength={30} aria-label="Category name" /><input className="f" name="en" placeholder={t('ഇംഗ്ലീഷ് പേര് (വേണമെങ്കിൽ)', 'English name (optional)')} maxLength={30} /><button className="ol">{t('കാറ്റഗറി ചേർക്കുക', 'Add category')}</button></form>}
        {x.status !== 'pending' && <div className="dacts"><a className="ol" href={`/admin?tab=sellers&edit=${x.id}`}>✏️ {t('വിവരം തിരുത്തുക', 'Edit details')}</a>{x.status === 'live' && <a className="ol" href={`/admin?tab=sellers&product=${x.id}`}>＋ {t('ഉൽപ്പന്നം', 'Add product')}</a>}</div>}
        <div className="dacts">{x.status !== 'pending' && <a className="ol" href={`/admin?tab=sellers&app=${x.id}`}>{t('മുഴുവൻ വിവരം', 'Full details')}</a>}<a className="ol" href={`tel:+91${x.phone}`}>📞 {t('വിളിക്കൂ', 'Call')}</a>
          {x.status !== 'pending' && <a className="ol" target="_blank" rel="noreferrer" href={wa(kycs[x.id]?.whatsapp || x.phone, x.status === 'live' ? `RTOK: Your shop "${x.shop}" is approved. You can add products now: https://rtok.vercel.app/seller` : x.status === 'rejected' ? `RTOK: Your application needs a correction: ${x.reason}. Please correct and send again: https://rtok.vercel.app/seller` : `RTOK: ${x.shop}`)}>WhatsApp</a>}
          {x.status === 'blocked' && <Act kind="seller" id={x.id} to="live" label={t('തടസ്സം നീക്കുക', 'Unblock')} />}{x.status === 'live' && <Act kind="seller" id={x.id} to="blocked" label={t('തടയുക', 'Block')} />}</div>
      </div>))}</>);
  }

  if (tab === 'products') {
    const counts = Object.fromEntries((await q('select status, count(*)::int c from products group by status')).map((x) => [x.status, x.c]));
    const st = ['pending', 'live', 'blocked'].includes(f) ? f : n.pp ? 'pending' : 'live';
    const rows = await q(`select p.id,p.name,p.unit,p.status,p.video,p.amount,p.category,p.specs,s.shop,s.pct,(select count(*)::int from photos h where h.product_id=p.id) photos from products p join sellers s on s.id=p.seller_id
      where p.status=$1 and ($2='' or p.name ilike $3 or s.shop ilike $3) order by p.created desc limit 100`, [st, s, like]);
    const cats = await allCats();
    return shell(t('ഉൽപ്പന്നങ്ങൾ', 'Products'), t(`${n.pa} ഉൽപ്പന്നം`, `${n.pa} products`), <>
      {search(t('ഉൽപ്പന്നം അല്ലെങ്കിൽ കട', 'Search product or shop'))}
      <Chips base="/admin?tab=products" on={st} items={[['pending', `${t('കാത്ത്', 'Waiting')} ${counts.pending || 0}`], ['live', `${t('ലൈവ്', 'Live')} ${counts.live || 0}`], ['blocked', `${t('തടഞ്ഞത്', 'Blocked')} ${counts.blocked || 0}`]]} />
      {!rows.length && <div className="dc dk">{t('ഒന്നുമില്ല.', 'Nothing here.')}</div>}
      {rows.map((p) => { const price = sellPrice(p.amount, p.pct ?? pct); return (<div key={p.id} className="dc"><div className="li">{p.photos ? <img className="dthumb" src={`/img/${p.id}/0`} alt="" /> : <div className="av">📦</div>}<div className="x"><b>{p.name} {p.unit}</b><span className="m">{p.shop}</span><span className="m">{t('വില', 'Site')} ₹{price} · {t('സെല്ലർ', 'Seller')} ₹{p.amount} · <b style={{ display: 'inline', color: 'var(--ok)' }}>{t('താങ്കൾ', 'You')} ₹{price - p.amount}</b></span></div></div>
        <div className="dacts">{p.status !== 'live' && !isOther(p.category) && <Act kind="product" id={p.id} to="live" cls="go" label={t('അംഗീകരിക്കുക', 'Approve')} />}
          {p.status === 'live' && <a className="ol" href={`/product/${p.id}`}>{t('കാണൂ', 'View')}</a>}{p.video && <a className="ol" target="_blank" rel="noreferrer" href={`https://youtube.com/shorts/${p.video}`}>▶ {t('വീഡിയോ', 'Video')}</a>}
          {p.status !== 'blocked' && <Act kind="product" id={p.id} to="blocked" label={t('തടയുക', 'Block')} />}</div>
        {isOther(p.category) && p.status !== 'blocked' && <form action={adminSet} style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 10 }}>
          <input type="hidden" name="kind" value="product" /><input type="hidden" name="id" value={p.id} /><input type="hidden" name="to" value="live" />
          <b style={{ fontSize: 13 }}>{t('പട്ടികയിൽ ഇല്ലാത്തത്', 'Not in the list')}: {json(p.specs, {}).what} ({p.category === 'otherf' ? t('ഭക്ഷണം', 'food') : t('ഭക്ഷണം അല്ല', 'not food')})</b>
          <select className="f" name="cat" defaultValue=""><option value="">{t('"മറ്റുള്ളവ"-ൽ തന്നെ വെക്കുക', 'Keep under Other')}</option>{cats.filter((c) => isFoodCat(c[0]) === (p.category === 'otherf')).map((c) => <option key={c[0]} value={c[0]}>{t(c[1], c[2])}</option>)}</select>
          <input className="f" name="newml" maxLength={30} placeholder={t('അല്ലെങ്കിൽ പുതിയ വിഭാഗം (മലയാളം)', 'Or a new category (Malayalam)')} />
          <input className="f" name="newen" maxLength={30} placeholder={t('പുതിയ വിഭാഗം (English)', 'New category (English)')} />
          <button className="abig go">{p.status === 'live' ? t('വിഭാഗം മാറ്റുക', 'Change category') : t('അംഗീകരിക്കുക', 'Approve')}</button>
        </form>}</div>); })}</>);
  }

  if (tab === 'orders') {
    const counts = Object.fromEntries((await q('select status, count(*)::int c from orders group by status')).map((x) => [x.status, x.c]));
    const st = ['new', 'shipped', 'delivered', 'cancelled', 'complaint', 'late', 'returns'].includes(f) ? f : 'new';
    const W = { complaint: `o.complaint<>'' and not o.complaint_done and o.status<>'cancelled'`, late: `o.status='new' and o.created < now() - interval '2 days'`, returns: 'false' }[st] || `o.status='${st}'`;
    const rets = await q(`select r.*, o.code, o.buyer, o.phone, o.price, o.qty, o.ship, p.name, s.shop, s.phone sphone, (select count(*)::int from return_photos h where h.order_id=r.order_id and h.n<10) pics, (select count(*)::int from return_photos h where h.order_id=r.order_id and h.n=10) spic
      from returns r join orders o on o.id=r.order_id join products p on p.id=o.product_id join sellers s on s.id=o.seller_id order by r.updated desc limit 200`);
    const closed = (r) => ['refunded', 'replaced', 'rejected'].includes(r.status), decide = (r) => r.status === 'disputed' || (r.status === 'asked' && Date.now() - new Date(r.created) > 2 * 864e5);
    const tabs = <Chips base="/admin?tab=orders" on={st} items={[['new', `${t('പുതിയത്', 'New')} ${counts.new || 0}`], ['shipped', `${t('അയച്ചത്', 'Shipped')} ${counts.shipped || 0}`], ['delivered', `${t('എത്തി', 'Delivered')} ${counts.delivered || 0}`], ['cancelled', `${t('റദ്ദ്', 'Cancelled')} ${counts.cancelled || 0}`], ['returns', `${t('റിട്ടേൺ', 'Returns')} ${rets.filter((r) => !closed(r)).length}`], ['complaint', `${t('പരാതി', 'Complaints')} ${n.cm}`], ['late', `${t('വൈകി', 'Late')} ${n.late}`]]} />;
    if (st === 'returns') {
      const pic = (r, i, label) => <a key={i} href={`/return-photo/${r.order_id}/${i}`} target="_blank" rel="noreferrer" title={label}><img src={`/return-photo/${r.order_id}/${i}`} alt={label} /></a>;
      const Card = (r) => { const [cls, label] = badge(t, r.status); return (<div key={r.order_id} className="dc">
        <Li icon="↩️" title={`${r.name} · ${rs(r.price * r.qty + r.ship)}`} sub={`${r.code} · ${r.shop}`}><span className={'st ' + cls}>{label}</span></Li>
        <div className="addr"><b>{t('കസ്റ്റമർ', 'Customer')} ({r.buyer}):</b> {t(...REASONS[r.reason])}{r.note && `. ${r.note}`} · {r.want === 'piece' ? t('പുതിയത് വേണം', 'wants a new piece') : t('പണം തിരികെ വേണം', 'wants money back')}{r.seller_note && <><br /><b>{t('സെല്ലർ', 'Seller')}:</b> {r.seller_note}</>}{r.tracking && <><br />{r.courier}: {r.tracking}</>}</div>
        <div className="pics">{Array.from({ length: r.pics }, (_, i) => pic(r, i, 'customer'))}{r.spic > 0 && pic(r, 10, 'seller')}</div>
        {r.status !== 'rejected' && <Steps at={stepAt(r.status)} labels={stepLabels(t, r.want)} />}
        <div className="dacts">
          {['asked', 'disputed'].includes(r.status) && <><Ret id={r.order_id} v="allow" cls="go" label={t('റിട്ടേൺ അനുവദിക്കൂ', 'Allow return')} /><Ret id={r.order_id} v="reject" label={t('നിരസിക്കൂ', 'Reject')} /></>}
          {r.status === 'rejected' && <Ret id={r.order_id} v="allow" label={t('വീണ്ടും അനുവദിക്കൂ', 'Allow after all')} />}
          {r.status === 'received' && r.want === 'money' && <form action={adminReturn}><input type="hidden" name="id" value={r.order_id} /><input type="hidden" name="to" value="refunded" /><ConfirmButton className="go" ask={t(`${rs(r.price * r.qty + r.ship)} തിരികെ അയക്കട്ടേ?`, `Send ${rs(r.price * r.qty + r.ship)} back to the buyer?`)} label={t(`${rs(r.price * r.qty + r.ship)} റീഫണ്ട്`, `Refund ${rs(r.price * r.qty + r.ship)}`)} /></form>}
          {r.status === 'received' && r.want === 'piece' && <Ret id={r.order_id} v={r.want === 'piece' ? 'replaced' : 'refunded'} cls="go" label={r.want === 'piece' ? t('പുതിയത് അയച്ചു', 'New piece sent') : t(`${rs(r.price * r.qty + r.ship)} തിരികെ നൽകി`, 'Mark refunded')} />}
        </div>
        {!closed(r) && <div className="dacts"><a className="ol" href={`tel:+91${r.phone}`}>📞 {t('കസ്റ്റമർ', 'Call customer')}</a><a className="ol" href={`tel:+91${r.sphone}`}>📞 {t('സെല്ലർ', 'Call seller')}</a></div>}
      </div>); };
      const groups = [['decide', t('തീരുമാനിക്കണം', 'Decide'), rets.filter(decide)], ['due', t('പണം / പുതിയത് നൽകണം', 'Refund due'), rets.filter((r) => r.status === 'received')], ['open', t('നടക്കുന്നത്', 'Open'), rets.filter((r) => !closed(r) && !decide(r) && r.status !== 'received')], ['closed', t('കഴിഞ്ഞത്', 'Closed'), rets.filter(closed)]];
      return shell(t('റിട്ടേൺ', 'Returns'), t('അന്തിമ തീരുമാനം താങ്കളുടേത്', 'Final decision is yours'), <>{tabs}
        {!rets.length && <div className="dc dk">{t('റിട്ടേൺ ഒന്നുമില്ല.', 'No returns.')}</div>}
        {groups.filter((g) => g[2].length).map(([k, title, list]) => <div key={k}><div className="dh">{title} {list.length}</div>{list.map(Card)}</div>)}</>);
    }
    const rows = await q(`select o.*, p.name, s.shop, s.phone sphone from orders o join products p on p.id=o.product_id join sellers s on s.id=o.seller_id
      where ${W} and ($1='' or o.code ilike $2 or o.phone like $2) order by o.created desc limit 100`, [s, like]);
    const S = { new: ['w', t('പുതിയത്', 'New')], shipped: ['ok2', t('അയച്ചു', 'Shipped')], delivered: ['ok2', t('എത്തി', 'Delivered')], cancelled: ['no', t('റദ്ദാക്കി', 'Cancelled')] };
    return shell(t('ഓർഡറുകൾ', 'Orders'), '', <>
      {search(t('ഓർഡർ നമ്പർ അല്ലെങ്കിൽ ഫോൺ', 'Search order number or phone'))}
      {tabs}
      {!rows.length && <div className="dc dk">{t('ഒന്നുമില്ല.', 'Nothing here.')}</div>}
      {rows.map((o) => (<div key={o.id} className="dc"><Li title={`${o.code} · ${rs(o.price * o.qty + o.ship)}`} sub={`${o.name} ${o.unit} × ${o.qty} · ${o.shop}`}><span className={'st ' + (o.complaint ? 'no' : S[o.status][0])}>{o.complaint ? t('പരാതി', 'Complaint') : S[o.status][1]}</span></Li>
        <div className="addr">{o.buyer} · {o.phone} · {t('കമ്മീഷൻ', 'commission')} ₹{o.commission}{o.tracking && <><br />{o.courier}: {o.tracking}</>}{o.complaint && <><br />⚠ {o.complaint}</>}</div>
        <div className="dacts">{['new', 'shipped'].includes(o.status) && <Act kind="order" id={o.id} to="delivered" cls="go" label={t('എത്തി', 'Delivered')} />}
          <a className="ol" target="_blank" rel="noreferrer" href={wa(o.sphone, 'RTOK: ' + o.code + ' https://rtok.vercel.app/seller')}>{t('സെല്ലറെ WhatsApp', 'WhatsApp seller')}</a>
          {['new', 'shipped'].includes(o.status) && <form action={adminSet}><input type="hidden" name="kind" value="order" /><input type="hidden" name="id" value={o.id} /><input type="hidden" name="to" value="cancelled" /><ConfirmButton className="ol" ask={t(`ഓർഡർ റദ്ദാക്കി ${rs(o.price * o.qty + o.ship)} തിരികെ അയക്കട്ടേ?`, `Cancel this order and send ${rs(o.price * o.qty + o.ship)} back to the buyer?`)} label={o.pay_id ? t('റദ്ദ് + റീഫണ്ട്', 'Cancel & refund') : t('റദ്ദാക്കുക', 'Cancel')} /></form>}
          {o.complaint && !o.complaint_done && <Act kind="solved" id={o.id} to="" label={t('പരാതി തീർന്നു', 'Solved')} />}
          {o.complaint && !o.complaint_done && o.pay_id && !o.refund_id && !o.paid && o.status !== 'cancelled' && <form action={adminSet}><input type="hidden" name="kind" value="refund" /><input type="hidden" name="id" value={o.id} /><ConfirmButton className="ol" ask={t(`${rs(o.price * o.qty + o.ship)} തിരികെ അയക്കട്ടേ?`, `Send ${rs(o.price * o.qty + o.ship)} back to the buyer?`)} label={t('റീഫണ്ട്', 'Refund')} /></form>}</div>
        {['new', 'shipped'].includes(o.status) && <details className="fold"><summary className="dacts"><span className="ol">🚚 {o.tracking ? t('ട്രാക്കിങ് തിരുത്തുക', 'Change tracking') : t('ട്രാക്കിങ് ID ചേർക്കുക', 'Add tracking ID')}</span></summary>
          <form action={adminTrack}><input type="hidden" name="id" value={o.id} /><label className="pct wide">{t('കൊറിയർ', 'Courier')}<input name="courier" required list="couriers" defaultValue={o.courier} /></label><label className="pct wide">{t('ട്രാക്കിങ് നമ്പർ', 'Tracking number')}<input name="tracking" required defaultValue={o.tracking} /></label><div className="dacts"><button className="go" style={{ flex: 1 }}>✓ {t('അയച്ചു', 'Sent')}</button></div></form></details>}</div>))}
      <datalist id="couriers">{['India Post', 'DTDC', 'Delhivery', 'Blue Dart', 'Professional Couriers'].map((x) => <option key={x} value={x} />)}</datalist></>);
  }

  if (tab === 'payments') {
    const due = await dueBySeller();
    const hold = await q(`select s.shop, count(*)::int n, sum(${get})::int v from orders o join sellers s on s.id=o.seller_id where o.status='delivered' and not o.paid and o.pay_id<>'' and ${held} group by s.shop order by v desc`);
    const [mine] = await q(`select coalesce(sum(commission),0)::int v from orders o where o.status='delivered' and ${monthOf('coalesce(o.delivered_at,o.created)')} and ${notRefunded} and ${notGone}`);
    const hist = await q(`select s.shop, to_char(o.paid_at at time zone 'Asia/Kolkata','DD Mon') d, sum(${get})::int v, max(o.utr) utr, max(o.paid_at) m from orders o join sellers s on s.id=o.seller_id where o.paid and o.pay_id<>'' group by s.shop, d order by m desc limit 30`);
    return shell(t('പേയ്മെൻ്റ്', 'Payments'), t('ഓൺലൈൻ പേയ്മെൻ്റ്', 'Online payments'), <>
      {!onlineOn() && <div className="dc note err">{t('Razorpay ഇതുവരെ ബന്ധിപ്പിച്ചിട്ടില്ല. ഓർഡർ അടഞ്ഞിരിക്കുന്നു.', 'Razorpay is not connected yet. Ordering is closed.')}</div>}
      {onlineOn() && testMode() && <div className="dc note err">{t('Razorpay ടെസ്റ്റ് മോഡിലാണ്.', 'Razorpay is in test mode.')}</div>}
      <div className="g2"><Kpi hero label={t(`സെല്ലർക്ക് നൽകണം (${nextFriday(lang)})`, `Pay sellers Friday, ${nextFriday(lang)}`)} value={rs(due.reduce((a, x) => a + x.v, 0))} sub={t(`${due.length} സെല്ലർ`, `${due.length} sellers`)} /><Kpi hero label={t('എൻ്റെ കമ്മീഷൻ', 'My commission')} value={rs(mine.v)} sub={t('ഈ മാസം', 'this month')} /></div>
      <div className="dacts" style={{ margin: '0 0 10px' }}><a className="go" href="/admin/report?type=bank" download>⬇ {t('ബാങ്ക് ലിസ്റ്റ്', 'Download bank list')}</a><a className="ol" href="/admin/report?type=orders" download>⬇ {t('CA-ക്ക് റിപ്പോർട്ട്', 'Report for CA')}</a></div>
      <div className="dc">{due.map((x) => <div key={x.id}><Li icon={x.shop.charAt(0)} title={x.shop} sub={`${x.n} ${t('ഓർഡർ', 'orders')} · ${rs(x.gross)} − ${rs(x.commission)}`}><b>{rs(x.v)}</b></Li>
          <div className="dk">{x.acc_name} · A/c {x.acc_no} · {x.ifsc}{x.upi && ` · ${x.upi}`}</div>
          <form action={adminSet} className="pct wide"><input type="hidden" name="kind" value="payout" /><input type="hidden" name="id" value={x.id} /><input type="hidden" name="ids" value={x.ids} /><input name="utr" placeholder={t('UTR നമ്പർ (വേണമെങ്കിൽ)', 'UTR no. (optional)')} aria-label="UTR" /><ConfirmButton className="go" ask={t(`${x.shop}-ന് ${rs(x.v)} അയച്ചോ?`, `Have you sent ${rs(x.v)} to ${x.shop}?`)} label={t('അയച്ചു', 'Mark paid')} /></form></div>)}
        {hold.map((x) => <Li key={'h' + x.shop} icon={x.shop.charAt(0)} title={x.shop} sub={t(`${x.n} ഓർഡർ: പരാതി / റിട്ടേൺ`, `${x.n} order(s): complaint or return`)}><div style={{ textAlign: 'right' }}><b>{rs(x.v)}</b><br /><span className="st no">HOLD</span></div></Li>)}
        {!due.length && !hold.length && <div className="dk">{t('ഇപ്പോൾ നൽകാനൊന്നുമില്ല ✓', 'Nothing to pay now ✓')}</div>}</div>
      <div className="dk" style={{ margin: '0 4px 10px' }}>{t('ഭക്ഷണം എത്തിയ ഉടനും, മറ്റുള്ളവ 3 റിട്ടേൺ ദിവസം കഴിഞ്ഞും ഇവിടെ വരും.', 'Food shows here once delivered; other items after the 3 return days.')}</div>
      <div className="dc"><Commission action={adminSet} kind="commission" def={pct} L={rateText(t('സാധാരണ കമ്മീഷൻ', 'Default commission'), t)} /></div>
      <div className="dh">{t('അയച്ചത്', 'Paid to sellers')}</div>
      <div className="dc">{hist.length ? hist.map((x, i) => <Li key={i} icon="✓" title={x.shop} sub={x.d + (x.utr ? ' · UTR ' + x.utr : '')}><b style={{ color: 'var(--ok)' }}>{rs(x.v)}</b></Li>) : <div className="dk">{t('ഇതുവരെ ഇല്ല.', 'None yet.')}</div>}</div></>);
  }

  // more tools
  const [banner] = await q(`select value from settings where key='banner'`);
  const reviews = await q(`select r.*, p.name pname from reviews r join products p on p.id=r.product_id order by r.created desc limit 30`);
  const extra = await customCats();
  const top = await q(`select p.name, s.district, sum(o.qty)::int n, sum(o.price*o.qty)::int v from orders o join products p on p.id=o.product_id join sellers s on s.id=o.seller_id where o.status<>'cancelled' and ${monthOf('o.created')} group by p.name, s.district order by v desc limit 5`);
  const Fold = ({ icon, title, sub, children }) => (<details className="dc fold"><summary><Li icon={icon} title={title} sub={sub}><span className="ol">{t('തുറക്കൂ', 'Open')}</span></Li></summary>{children}</details>);
  return shell(t('കൂടുതൽ', 'More tools'), 'Admin', <>
    <div className="dc"><Li icon="⚠" title={t('പരാതി, റിട്ടേൺ', 'Complaints and returns')} sub={t(`${n.cm + n.ret} തുറന്നത്`, `${n.cm + n.ret} open`)}><a className="go" href={n.ret ? "/admin?tab=orders&f=returns" : "/admin?tab=orders&f=complaint"}>{t("തുറക്കൂ", "Open")}</a></Li>
      <Li icon="⏰" title={t('വൈകിയ ഓർഡർ', 'Late orders')} sub={t(`${n.late} എണ്ണം`, `${n.late} not sent after 2 days`)}><a className="ol" href="/admin?tab=orders&f=late">{t('തുറക്കൂ', 'Open')}</a></Li></div>
    <Fold icon="🖼️" title={t('ഹോം പേജ് ഓഫർ ബാനർ', 'Home page offer banner')} sub={banner?.value || t('ഇപ്പോൾ ഇല്ല', 'Off')}><form action={adminSet} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><input type="hidden" name="kind" value="banner" /><input className="f" name="text" defaultValue={banner?.value} maxLength={120} placeholder={t('ഉദാ: ക്രിസ്മസ് ഓഫർ', 'e.g. New Year offers are here')} /><button className="go">{t('സേവ് (കാലിയാക്കിയാൽ മാറും)', 'Save (empty removes it)')}</button></form></Fold>
    <Fold icon="⭐" title={t('കസ്റ്റമർ റിവ്യൂ', 'Customer reviews')} sub={t('തെറ്റായതോ മോശമായതോ മറയ്ക്കാം', 'Hide wrong or rude ones')}>{reviews.length ? reviews.map((r) => <Li key={r.order_id} title={`${'★'.repeat(r.stars)} ${r.name} · ${r.pname}`} sub={r.body}><Act kind="review" id={r.order_id} to={r.hidden ? 'show' : 'hide'} label={r.hidden ? t('കാണിക്കൂ', 'Show') : t('മറയ്ക്കൂ', 'Hide')} /></Li>) : <div className="dk">{t('റിവ്യൂ ഇല്ല.', 'No reviews yet.')}</div>}</Fold>
    <Fold icon="📣" title={t('എല്ലാ സെല്ലർക്കും മെസേജ്', 'Message all sellers')} sub={t('ഫോൺ നോട്ടിഫിക്കേഷൻ', 'Phone notification')}><form action={adminSet} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><input type="hidden" name="kind" value="message" /><textarea className="f" name="text" required maxLength={200} rows={2} /><button className="go">{t('അയക്കൂ', 'Send')}</button></form></Fold>
    <Fold icon="🗂️" title={t('കാറ്റഗറി', 'Categories')} sub={t('പുതിയത് ചേർക്കാം', 'Add a new one')}>{extra.map((c) => <Li key={c[0]} title={c[1]} sub={c[2]} />)}<form action={adminSet} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}><input type="hidden" name="kind" value="category" /><input className="f" name="ml" required maxLength={30} placeholder={t('പേര് (മലയാളം)', 'Name (Malayalam)')} /><input className="f" name="en" maxLength={30} placeholder={t('ഇംഗ്ലീഷ് പേര്', 'English name')} /><label className="row" style={{ justifyContent: 'flex-start' }}><input type="checkbox" name="food" /> {t('ഇത് ഭക്ഷണ വിഭാഗമാണ്', 'This is a food category')}</label><button className="go">{t('ചേർക്കൂ', 'Add')}</button></form></Fold>
    <Fold icon="📊" title={t('റിപ്പോർട്ട്', 'Reports')} sub={t('ഈ മാസം കൂടുതൽ വിറ്റത്', 'Best sellers and this month')}>{top.map((x, i) => <Li key={i} title={x.name} sub={`${x.district} · ${x.n}`}><b>{rs(x.v)}</b></Li>)}<div className="dacts"><a className="ol" href="/admin/report?type=orders" download>⬇ {t('ഓർഡർ (Excel)', 'Orders (Excel)')}</a><a className="ol" href="/admin/report?type=sellers" download>⬇ {t('സെല്ലർ (Excel)', 'Sellers (Excel)')}</a></div></Fold>
    <Notify role="admin" L={notifyText(t)} /></>);
}
