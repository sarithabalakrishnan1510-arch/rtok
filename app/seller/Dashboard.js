import { q } from '../../lib/db';
import { commission } from '../../lib/data';
import { allCats } from '../../lib/cats';
import { sellPrice, clean } from '../../lib/util';
import { today, week, monthOf, notRefunded } from '../../lib/stats';
import { get, held, ready, notGone, nextFriday } from '../../lib/payout';
import { Top, Kpi, Li, Chips, Steps, DNav, rs } from '../../components/dash';
import ShareShop from '../../components/ShareShop';
import ProductForm from '../../components/ProductForm';
import Notify from '../../components/Notify';
import { notifyText } from '../../lib/notifyText';
import Msg from '../../components/Msg';
import { addProduct, ship, logout } from '../actions';
import { sellerReturn } from '../returnActions';
import PhotoPick from '../../components/PhotoPick';
import { REASONS, stepAt, stepLabels, badge } from '../../lib/returns';
import { packOrder, stockStep, hideProduct, copyProduct, editProduct, replyReview, holiday } from '../dashActions';

const To = ({ id, v }) => <><input type="hidden" name="id" value={id} /><input type="hidden" name="to" value={v} /></>;
const HELP = 'tel:+912269710846';
export default async function Dashboard({ s, sp, lang, t, oldLogin }) {
  const tab = ['orders', 'products', 'money', 'shop'].includes(sp.tab) ? sp.tab : 'home';
  const f = clean(sp.f, 12), find = clean(sp.s, 40);
  const pct = s.pct ?? await commission();
  const NAV = [['home', '🏠', t('ഹോം', 'Home')], ['orders', '🧾', t('ഓർഡർ', 'Orders')], ['products', '📦', t('ഉൽപ്പന്നം', 'Products')], ['money', '💰', t('പണം', 'Money')], ['shop', '⭐', t('എൻ്റെ കട', 'My shop')]];
  const shell = (title, sub, children) => (<div className="dash"><Top title={title} sub={sub} lang={lang} help={[HELP, '📞', t('RTOK-നെ വിളിക്കൂ', 'Call RTOK')]} /><div className="dwrap"><Msg m={sp.m} t={t} />
    {s.status === 'blocked' && <div className="dc note err">{t('താങ്കളുടെ കട തടഞ്ഞിരിക്കുന്നു. RTOK-നെ ബന്ധപ്പെടൂ: metromium@gmail.com', 'Your shop is blocked. Contact RTOK: metromium@gmail.com')}</div>}{children}</div><DNav base="/seller" on={tab} items={NAV} /></div>);
  const [dueRow] = await q(`select coalesce(sum(${get}),0)::int v from orders o where o.seller_id=$1 and ${ready}`, [s.id]);
  const [bank] = await q('select acc_no from seller_kyc where seller_id=$1', [s.id]);
  const acc = bank?.acc_no ? t(`അക്കൗണ്ട് …${bank.acc_no.slice(-4)}`, `Account ending ${bank.acc_no.slice(-4)}`) : t('ബാങ്ക് വിവരം ഇല്ല', 'No bank details');
  const lowStock = `select id, name, stock from products where seller_id=$1 and status='live' and not hidden and not made_to_order and stock<=3 order by stock`;

  if (tab === 'home') {
    const td = await today(s.id), w = await week(s.id), max = Math.max(1, ...w.map((x) => x.v));
    const [c] = await q(`select count(*) filter (where status='new' and not packed)::int pack, count(*) filter (where status='new' and packed)::int send from orders where seller_id=$1`, [s.id]);
    const low = await q(lowStock, [s.id]);
    const [rv] = await q(`select count(*)::int n from reviews r join products p on p.id=r.product_id where p.seller_id=$1 and r.reply='' and not r.hidden`, [s.id]);
    const [rt] = await q(`select count(*) filter (where r.status='asked')::int ask, count(*) filter (where r.status in ('sent','received'))::int act from returns r join orders o on o.id=r.order_id where o.seller_id=$1`, [s.id]);
    const todo = [rt.ask && ['↩️', t(`${rt.ask} റിട്ടേൺ അപേക്ഷ`, `${rt.ask} return request(s)`), t('2 ദിവസത്തിനകം മറുപടി നൽകൂ', 'Reply within 2 days'), '/seller?tab=orders&f=ret', t('നോക്കൂ', 'See')],
      rt.act && ['📦', t(`${rt.act} റിട്ടേൺ സാധനം`, `${rt.act} returned item(s)`), t('കിട്ടിയാൽ അറിയിക്കൂ', 'Confirm when it reaches you'), '/seller?tab=orders&f=ret#progress', t('തുറക്കൂ', 'Open')],
      c.pack && ['📦', t(`${c.pack} ഓർഡർ പാക്ക് ചെയ്യണം`, `${c.pack} order(s) to pack`), t('2 ദിവസത്തിനകം അയക്കൂ', 'Send within 2 days'), '/seller?tab=orders&f=pack', t('തുറക്കൂ', 'Pack')],
      c.send && ['🚚', t(`${c.send} ഓർഡർ അയക്കണം`, `${c.send} order(s) to send`), t('ട്രാക്കിങ് നമ്പർ ചേർക്കൂ', 'Add the tracking number'), '/seller?tab=orders&f=send', t('അയക്കൂ', 'Send')],
      low.length && ['⚠', t(`${low[0].name}: ${low[0].stock} എണ്ണം മാത്രം`, `${low[0].name}: only ${low[0].stock} left`), t('സ്റ്റോക്ക് ചേർക്കൂ', 'Add stock'), '/seller?tab=products&f=low', t('ചേർക്കൂ', 'Add')],
      rv.n && ['⭐', t(`${rv.n} പുതിയ റിവ്യൂ`, `${rv.n} new review(s)`), t('നന്ദി പറയൂ', 'Say thank you'), '/seller?tab=shop', t('മറുപടി', 'Reply')]].filter(Boolean);
    return shell(s.shop, s.holiday ? t('ഹോളിഡേ മോഡ്: കട അടച്ചിരിക്കുന്നു', 'Holiday mode: shop is paused') : t('താങ്കളുടെ കട തുറന്നിരിക്കുന്നു', 'Your shop is open'), <>
      <div className="g2"><Kpi hero label={t('ഇന്നത്തെ വിൽപ്പന', "Today's sales")} value={rs(td.v)} sub={t(`${td.n} ഓർഡർ`, `${td.n} orders`)} /><Kpi hero label={t(`ബാങ്കിൽ വരാനുള്ളത് (${nextFriday(lang)})`, `Coming to bank, ${nextFriday(lang)}`)} value={rs(dueRow.v)} sub={acc} /></div>
      <div className="dh">{t('ഇപ്പോൾ ചെയ്യേണ്ടത്', 'Do this now')}</div>
      <div className="dc">{todo.length ? todo.map(([i, a, b, href, btn]) => <Li key={btn + href} icon={i} title={a} sub={b}><a className="go" href={href}>{btn}</a></Li>) : <div className="dk">{t('ഇപ്പോൾ ഒന്നുമില്ല ✓', 'Nothing right now ✓')}</div>}</div>
      <div className="g2">{s.status === 'live' && <a className="dc dbig" href="/seller?tab=products&add=1"><i>➕</i>{t('ഉൽപ്പന്നം ചേർക്കൂ', 'Add product')}</a>}<a className="dc dbig" href="/seller?tab=products"><i>🏷️</i>{t('ഓഫർ ഇടൂ', 'Make an offer')}</a>
        <ShareShop className="dc dbig" icon="📤" path={`/shop/${s.id}`} title={s.shop + ' – RTOK'} label={t('എൻ്റെ കട പങ്കുവെക്കൂ', 'Share my shop')} /><a className="dc dbig" href={HELP}><i>📞</i>{t('RTOK-നെ വിളിക്കൂ', 'Call RTOK')}</a></div>
      <div className="dh">{t('വിൽപ്പന, 7 ദിവസം', 'Sales, last 7 days')}</div>
      <div className="dc"><div className="bars">{w.map((x, i) => <i key={i} title={rs(x.v)} style={{ height: (100 * x.v) / max + '%' }} />)}</div><div className="row" style={{ gap: 9, marginTop: 5 }}>{w.map((x, i) => <span key={i} className="dk" style={{ flex: 1, textAlign: 'center' }}>{x.d}</span>)}</div></div>
      <Notify role="seller" L={notifyText(t)} /></>);
  }

  if (tab === 'orders') {
    const W = { pack: `o.status='new' and not o.packed`, send: `o.status='new' and o.packed`, way: `o.status='shipped'`, done: `o.status in ('delivered','cancelled')` };
    const [c] = await q(`select ${Object.entries(W).map(([k, w]) => `count(*) filter (where ${w})::int ${k === 'send' ? 'tosend' : k}`).join(', ')} from orders o where seller_id=$1`, [s.id]);
    const rets = await q(`select r.*, o.code, o.buyer, o.address, o.pincode, o.price, o.qty, o.ship, o.commission, p.name, (select count(*)::int from return_photos h where h.order_id=r.order_id and h.n<10) pics
      from returns r join orders o on o.id=r.order_id join products p on p.id=o.product_id where o.seller_id=$1 order by r.updated desc limit 100`, [s.id]);
    const isNew = (r) => r.status === 'asked', closed = (r) => ['refunded', 'replaced', 'rejected'].includes(r.status);
    const chips = (on) => <Chips base="/seller?tab=orders" on={on} items={[['pack', `${t('പാക്ക്', 'To pack')} ${c.pack}`], ['send', `${t('അയക്കാൻ', 'To send')} ${c.tosend}`], ['way', `${t('വഴിയിൽ', 'On the way')} ${c.way}`], ['done', `${t('കഴിഞ്ഞത്', 'Done')} ${c.done}`], ['ret', `${t('റിട്ടേൺ', 'Returns')} ${rets.filter((r) => !closed(r)).length}`]]} />;
    if (f === 'ret') {
      const Card = (r) => { const [cls, label] = badge(t, r.status); return (<div key={r.order_id} className="dc">
        <Li icon="↩️" title={r.name} sub={`${r.code} · ${r.buyer} · ${rs(r.price * r.qty + r.ship)}`}><span className={'st ' + cls}>{label}</span></Li>
        <div className="addr">{t('കാരണം', 'Reason')}: {t(...REASONS[r.reason])}{r.note && <>. “{r.note}”</>}<br />{t('കസ്റ്റമർ ചോദിക്കുന്നത്', 'Customer wants')}: {r.want === 'piece' ? t('പുതിയത്', 'a new piece') : t('പണം തിരികെ', 'money back')}{r.tracking && <><br />{r.courier}: {r.tracking}</>}</div>
        <div className="pics">{Array.from({ length: r.pics }, (_, i) => <a key={i} href={`/return-photo/${r.order_id}/${i}`} target="_blank" rel="noreferrer"><img src={`/return-photo/${r.order_id}/${i}`} alt="" /></a>)}</div>
        {!closed(r) && <div className="pct">{t('ഈ ഓർഡറിലെ താങ്കളുടെ തുക', 'Your amount for this order')} {rs(r.price * r.qty + r.ship - r.commission)}<b style={{ color: '#A12F14' }}>{t('തടഞ്ഞുവെച്ചു', 'ON HOLD')}</b></div>}
        {r.status !== 'rejected' && <Steps at={stepAt(r.status)} labels={stepLabels(t, r.want)} />}
        {r.status === 'asked' && <><form action={sellerReturn} className="dacts"><To v="accept" id={r.order_id} /><button className="go">{t('റിട്ടേൺ സമ്മതിക്കുന്നു', 'Accept return')}</button></form>
          <details className="fold"><summary className="dacts"><span className="ol">{t('ഞാൻ സമ്മതിക്കുന്നില്ല', 'I do not agree')}</span></summary><form action={sellerReturn}><To v="disagree" id={r.order_id} /><textarea className="f" name="note" required maxLength={400} rows={2} placeholder={t('കാരണം എഴുതൂ', 'Say why')} /><PhotoPick max={1} label={t('ഫോട്ടോ', 'Photo')} /><button className="go" style={{ width: '100%', marginTop: 8 }}>{t('RTOK-ന് അയക്കൂ', 'Send to RTOK')}</button></form></details>
          <div className="dk" style={{ marginTop: 8 }}>{t('2 ദിവസത്തിൽ മറുപടി ഇല്ലെങ്കിൽ RTOK തീരുമാനിക്കും.', 'No reply in 2 days: RTOK decides.')}</div></>}
        {r.status === 'sent' && <form action={sellerReturn} className="dacts"><To v="received" id={r.order_id} /><button className="go">{t('സാധനം കിട്ടി', 'Received')}</button></form>}
        {r.status === 'received' && (r.want === 'piece' ? <form action={sellerReturn} className="dacts"><To v="replaced" id={r.order_id} /><button className="go">{t('പുതിയത് അയച്ചു', 'New piece sent')}</button></form>
          : <div className="addr">{t(`RTOK ${rs(r.price * r.qty + r.ship)} കസ്റ്റമർക്ക് തിരികെ അയക്കും.`, `RTOK will send ${rs(r.price * r.qty + r.ship)} back to the customer.`)}</div>)}
      </div>); };
      const groups = [['new', t('പുതിയത്', 'New'), rets.filter(isNew)], ['progress', t('നടക്കുന്നത്', 'In progress'), rets.filter((r) => !isNew(r) && !closed(r))], ['closed', t('കഴിഞ്ഞത്', 'Closed'), rets.filter(closed)]];
      return shell(t('റിട്ടേൺ', 'Returns'), t('ഭക്ഷണ സാധനങ്ങൾക്ക് റിട്ടേൺ ഇല്ല', 'Food items cannot be returned'), <>{chips('ret')}
        {!rets.length && <div className="dc dk">{t('റിട്ടേൺ ഒന്നുമില്ല.', 'No returns.')}</div>}
        {groups.filter((g) => g[2].length).map(([k, title, list]) => <div key={k} id={k}><div className="dh">{title} {list.length}</div>{list.map(Card)}</div>)}</>);
    }
    const st = W[f] ? f : c.pack ? 'pack' : c.tosend ? 'send' : 'way';
    const rows = await q(`select o.*, p.name, (select count(*)::int from photos h where h.product_id=p.id) photos from orders o join products p on p.id=o.product_id where o.seller_id=$1 and ${W[st]} order by o.created desc limit 100`, [s.id]);
    const labels = [t('പുതിയത്', 'New'), t('പാക്ക്', 'Packed'), t('അയച്ചു', 'Sent'), t('എത്തി', 'Delivered')];
    return shell(t('ഓർഡറുകൾ', 'Orders'), t('ഓരോ ഘട്ടമായി ചെയ്യൂ', 'Follow the steps, one by one'), <>
      {chips(st)}
      {!rows.length && <div className="dc dk">{t('ഇവിടെ ഓർഡർ ഇല്ല.', 'No orders here.')}</div>}
      {rows.map((o) => { const at = o.status === 'delivered' ? 4 : o.status === 'shipped' ? 3 : o.packed ? 2 : 0; return (<div key={o.id} className="dc">
        <div className="li">{o.photos ? <img className="dthumb" src={`/img/${o.product_id}/0`} alt="" /> : <div className="av">📦</div>}<div className="x"><b>{o.name} {o.unit} × {o.qty}</b><span className="m">{o.code} · {rs(o.price * o.qty + o.ship)} · {o.pay_id ? t('ഓൺലൈനായി പണം കിട്ടി', 'Paid online') : ''}</span></div>
          <span className={'st ' + (o.status === 'cancelled' ? 'no' : at ? 'ok2' : 'w')}>{o.status === 'cancelled' ? t('റദ്ദാക്കി', 'Cancelled') : labels[at === 0 ? 0 : at === 2 ? 1 : at === 3 ? 2 : 3]}</span></div>
        {o.status !== 'cancelled' && <Steps at={at} labels={labels} />}
        <div className="addr">{o.buyer}, {o.address} - {o.pincode}, 📞 <a href={`tel:+91${o.phone}`}>{o.phone}</a>{o.note && <><br />🎁 {o.note}</>}{o.complaint && <><br /><b>⚠ {o.complaint}</b></>}</div>
        {o.status === 'new' && !o.packed && <div className="dacts"><form action={packOrder}><input type="hidden" name="id" value={o.id} /><button className="go">✓ {t('പാക്ക് ചെയ്തു', 'Packed')}</button></form><a className="ol" href={`/seller/label/${o.id}`}>🖨 {t('അഡ്രസ്സ് പ്രിൻ്റ്', 'Print address')}</a></div>}
        {((o.status === 'new' && o.packed) || o.status === 'shipped') && <form action={ship}><input type="hidden" name="id" value={o.id} />
          <label className="pct wide">{t('കൊറിയർ', 'Courier')}<input name="courier" required list="couriers" defaultValue={o.courier} /></label>
          <label className="pct wide">{t('ട്രാക്കിങ് നമ്പർ', 'Tracking number')}<input name="tracking" required defaultValue={o.tracking} /></label>
          <div className="dacts"><button className="go" style={{ flex: 1 }}>{o.status === 'new' ? `✓ ${t('അയച്ചു', 'Sent')}` : t('തിരുത്തുക', 'Update')}</button>{o.status === 'new' && <a className="ol" href={`/seller/label/${o.id}`}>🖨 {t('അഡ്രസ്സ്', 'Address')}</a>}</div></form>}
      </div>); })}
      <datalist id="couriers">{['India Post', 'DTDC', 'Delhivery', 'Blue Dart', 'Professional Couriers'].map((x) => <option key={x} value={x} />)}</datalist></>);
  }

  if (tab === 'products') {
    if (sp.add && s.status === 'live') return shell(t('പുതിയ ഉൽപ്പന്നം', 'Add product'), '', <div className="dc" style={{ padding: 0, overflow: 'hidden' }}><ProductForm action={addProduct} pct={pct} cats={(await allCats()).map((c) => [c[0], t(c[1], c[2])])} L={{ title: t('പുതിയ ഉൽപ്പന്നം ചേർക്കുക', 'Add new product'), photo: t('ഫോട്ടോ (3 വരെ)', 'Photos (up to 3)'), name: t('പേര്', 'Name'), cat: t('വിഭാഗം', 'Category'), unit: t('തൂക്കം / അളവ്', 'Weight / size'), amount: t('താങ്കൾക്ക് കിട്ടേണ്ട തുക ₹', 'Amount you want ₹'), shown: t('സൈറ്റിലെ വില:', 'Price on site:'), ship: t('ഷിപ്പിംഗ് ചാർജ് ₹', 'Shipping charge ₹'), mrp: t('MRP ₹ (ഉണ്ടെങ്കിൽ)', 'MRP ₹ (if any)'), stock: t('എത്ര എണ്ണം ഉണ്ട്', 'Stock'), mto: t('ഓർഡർ കിട്ടിയ ശേഷം ഉണ്ടാക്കുന്നത്', 'Made to order'), desc: t('വിവരണം', 'Description'), size2: t('രണ്ടാമത്തെ തൂക്കം (വേണമെങ്കിൽ)', 'Second size (optional)'), size3: t('മൂന്നാമത്തെ തൂക്കം (വേണമെങ്കിൽ)', 'Third size (optional)'), ingredients: t('ചേരുവകൾ', 'Ingredients'), pack: t('പാക്ക് (ഉദാ: ഗ്ലാസ് ഭരണി)', 'Pack'), best: t('കാലാവധി', 'Best before'), voice: t('മലയാളത്തിൽ പറഞ്ഞു ചേർക്കൂ', 'Speak in Malayalam'), novoice: t('ഈ ഫോണിൽ വോയ്സ് ലഭ്യമല്ല.', 'Voice input is not available here.'), video: t('YouTube Shorts ലിങ്ക്', 'YouTube Shorts link'), save: t('ചേർക്കുക', 'Add') }} /></div>);
    const all = await q(`select p.*, (select count(*)::int from photos h where h.product_id=p.id) photos from products p where seller_id=$1 order by created desc`, [s.id]);
    const is = { low: (p) => p.status === 'live' && !p.hidden && !p.made_to_order && p.stock <= 3, pending: (p) => p.status === 'pending', hidden: (p) => p.hidden };
    const rows = all.filter((p) => (!is[f] || is[f](p)) && (!find || p.name.toLowerCase().includes(find.toLowerCase())));
    return shell(t('എൻ്റെ ഉൽപ്പന്നങ്ങൾ', 'My products'), t(`${all.length} ഉൽപ്പന്നം`, `${all.length} products`), <>
      <form action="/seller"><input type="hidden" name="tab" value="products" /><input className="dsearch" name="s" defaultValue={find} placeholder={'🔍 ' + t('എൻ്റെ ഉൽപ്പന്നം തിരയൂ', 'Search my products')} aria-label="Search" /></form>
      <Chips base="/seller?tab=products" on={is[f] ? f : 'all'} items={[['all', `${t('എല്ലാം', 'All')} ${all.length}`], ['low', `${t('സ്റ്റോക്ക് കുറവ്', 'Low stock')} ${all.filter(is.low).length}`], ['pending', `${t('കാത്ത്', 'Waiting')} ${all.filter(is.pending).length}`], ['hidden', `${t('മറച്ചത്', 'Hidden')} ${all.filter(is.hidden).length}`]]} />
      {!rows.length && <div className="dc dk">{t('ഒന്നുമില്ല.', 'Nothing here.')}</div>}
      {rows.map((p) => { const tag = p.status === 'blocked' ? ['no', t('തടഞ്ഞു', 'Blocked')] : p.hidden ? ['no', t('മറച്ചു', 'Hidden')] : p.status === 'pending' ? ['w', t('കാത്ത്', 'Waiting')] : is.low(p) ? ['no', t('കുറവ്', 'Low')] : ['ok2', t('ലൈവ്', 'Live')];
        const F = (name, label, v, extra = {}) => <label className="pct wide">{label}<input name={name} defaultValue={v} {...extra} /></label>;
        return (<div key={p.id} className="dc"><div className="li">{p.photos ? <img className="dthumb" src={`/img/${p.id}/0`} alt="" /> : <div className="av">📦</div>}<div className="x"><b>{p.name} {p.unit}</b><span className="m">{t('താങ്കൾക്ക്', 'You get')} ₹{p.amount} · {t('സൈറ്റിലെ വില', 'Site price')} ₹{sellPrice(p.amount, pct)}</span></div><span className={'st ' + tag[0]}>{tag[1]}</span></div>
          {!p.made_to_order && <div className="pct"><span>{t('സ്റ്റോക്ക്', 'Stock')}</span><span className="row" style={{ gap: 12 }}><form action={stockStep}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="d" value="-1" /><button className="ol" aria-label="Less">−</button></form><b>{p.stock}</b><form action={stockStep}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="d" value="1" /><button className="ol" aria-label="More">+</button></form></span></div>}
          <details className="fold"><summary className="dacts"><span className="ol">✏️ {t('എഡിറ്റ് / ഓഫർ', 'Edit / offer')}</span></summary>
            <form action={editProduct}><input type="hidden" name="id" value={p.id} />{F('name', t('പേര്', 'Name'), p.name, { required: true })}{F('amount', t('താങ്കൾക്ക് ₹', 'You get ₹'), p.amount, { required: true, inputMode: 'numeric' })}{F('mrp', t('പഴയ വില (ഓഫറിന്) ₹', 'Old price (for offer) ₹'), p.mrp || '', { inputMode: 'numeric' })}{F('ship', t('ഷിപ്പിംഗ് ₹', 'Shipping ₹'), p.ship, { required: true, inputMode: 'numeric' })}{F('stock', t('സ്റ്റോക്ക്', 'Stock'), p.stock, { inputMode: 'numeric' })}
              <textarea className="f" name="description" rows={3} defaultValue={p.description} style={{ marginTop: 10 }} aria-label="Description" /><div className="dk" style={{ margin: '6px 0' }}>{t('പേരോ വിവരണമോ മാറ്റിയാൽ വീണ്ടും അംഗീകാരം വേണം.', 'Changing the name or description needs approval again.')}</div><button className="go" style={{ width: '100%' }}>{t('സേവ്', 'Save')}</button></form></details>
          <div className="dacts"><form action={copyProduct}><input type="hidden" name="id" value={p.id} /><button className="ol">{t('കോപ്പി', 'Copy')}</button></form><form action={hideProduct}><input type="hidden" name="id" value={p.id} /><button className="ol">{p.hidden ? t('കാണിക്കൂ', 'Show') : t('മറയ്ക്കൂ', 'Hide')}</button></form></div></div>); })}
      {s.status === 'live' && <a className="fab" href="/seller?tab=products&add=1">＋ {t('ഉൽപ്പന്നം', 'Add product')}</a>}</>);
  }

  if (tab === 'money') {
    const [m] = await q(`select coalesce(sum(${get}) filter (where o.status='delivered' and ${monthOf('coalesce(o.delivered_at,o.created)')} and ${notRefunded} and ${notGone}),0)::int as month,
      coalesce(sum(${get}) filter (where not o.paid and o.pay_id<>'' and o.status<>'cancelled' and ${notGone} and not (${ready})),0)::int as waiting from orders o where o.seller_id=$1`, [s.id]);
    const [last] = await q(`select * from orders o where o.seller_id=$1 and o.status='delivered' and ${notRefunded} and ${notGone} order by coalesce(o.delivered_at,o.created) desc limit 1`, [s.id]);
    const hist = await q(`select to_char(o.paid_at at time zone 'Asia/Kolkata','DD Mon') d, to_char(o.paid_at at time zone 'Asia/Kolkata','YYYY-MM-DD') as day, sum(${get})::int v, count(*)::int n, max(o.paid_at) m from orders o where o.seller_id=$1 and o.paid and o.pay_id<>'' group by d, day order by m desc limit 20`, [s.id]);
    return shell(t('എൻ്റെ പണം', 'My money'), t('എല്ലാ വെള്ളിയാഴ്ചയും ബാങ്കിലേക്ക്', 'Paid to your bank on Fridays'), <>
      <div className="dc hero" style={{ textAlign: 'center' }}><div className="dk">{t(`${nextFriday(lang)} വെള്ളിയാഴ്ച ബാങ്കിൽ വരും`, `Coming to your bank on Friday, ${nextFriday(lang)}`)}</div><div className="dv" style={{ fontSize: 32 }}>{rs(dueRow.v)}</div><div className="ds">{acc}</div></div>
      <div className="g2"><Kpi label={t('ഈ മാസം', 'This month')} value={rs(m.month)} sub={t('താങ്കൾ നേടി', 'you earned')} /><Kpi label={t('കാത്തിരിക്കുന്നത്', 'Waiting')} value={rs(m.waiting)} sub={t('എത്താനുണ്ട് / റിട്ടേൺ ദിവസം', 'not delivered / return days')} /></div>
      {last && <><div className="dh">{t('ഒരു ഓർഡർ, വ്യക്തമായി', 'One order, clearly')}</div><div className="dc"><div className="sum"><span>{t('കസ്റ്റമർ നൽകിയത്', 'Customer paid')} ({last.code})</span><b>{rs(last.price * last.qty + last.ship)}</b></div><div className="sum"><span>{t('അതിൽ ഷിപ്പിംഗ് (താങ്കൾക്ക്)', 'Includes shipping (yours)')}</span><b>{rs(last.ship)}</b></div><div className="sum"><span>{t('RTOK കമ്മീഷൻ', 'RTOK commission')}</span><b style={{ color: '#A12F14' }}>− {rs(last.commission)}</b></div><div className="sum t"><span>{t('താങ്കൾക്ക്', 'You get')}</span><b>{rs(last.price * last.qty + last.ship - last.commission)}</b></div></div></>}
      <div className="dh">{t('താങ്കൾക്ക് അയച്ചത്', 'Paid to you')}</div><div className="dc">{hist.length ? hist.map((x) => <Li key={x.day} icon="✓" title={rs(x.v)} sub={`${x.d} · ${x.n} ${t('ഓർഡർ', 'orders')}`}><a className="ol" href={`/seller/bill/${x.day}`}>{t('ബിൽ', 'Bill')}</a></Li>) : <div className="dk">{t('ഇതുവരെ ഇല്ല.', 'None yet.')}</div>}</div></>);
  }

  // my shop
  const [x] = await q(`select (select count(*)::int from orders where seller_id=$1 and status='new' and created < now() - interval '2 days') late,
    (select count(*)::int from orders where seller_id=$1 and complaint<>'' and created > now() - interval '30 days') cm,
    (select count(*)::int from products p where seller_id=$1 and (select count(*) from photos h where h.product_id=p.id)<2) fewphotos,
    (select round(avg(stars),1)::float from reviews r join products p on p.id=r.product_id where p.seller_id=$1 and not r.hidden) rating,
    (select count(*)::int from reviews r join products p on p.id=r.product_id where p.seller_id=$1 and not r.hidden) reviews`, [s.id]);
  const reviews = await q(`select r.*, p.name pname from reviews r join products p on p.id=r.product_id where p.seller_id=$1 and not r.hidden order by r.created desc limit 20`, [s.id]);
  const docs = await q('select kind from seller_docs where seller_id=$1', [s.id]);
  const good = !x.late && !x.cm && (x.rating === null || x.rating >= 4);
  const Row = ({ ok, title, sub }) => <Li icon={ok ? '✓' : '!'} title={title} sub={sub}><span className={'st ' + (ok ? 'ok2' : 'w')}>{ok ? t('നല്ലത്', 'Good') : t('മെച്ചപ്പെടുത്തൂ', 'Improve')}</span></Li>;
  return shell(t('എൻ്റെ കട', 'My shop'), t('കസ്റ്റമർ കാണുന്ന രീതി', 'How customers see you'), <>
    <div className="dc" style={{ textAlign: 'center' }}><div className="dk">{t('കടയുടെ സ്കോർ', 'Shop score')}</div><div className="dv" style={{ fontSize: 32, color: good ? '#12823A' : '#A06A00' }}>{good ? t('നല്ലത് 👍', 'Good 👍') : t('ശ്രദ്ധിക്കൂ', 'Needs care')}</div><div className="ds">{x.reviews ? `★ ${x.rating} · ${x.reviews} ${t('റിവ്യൂ', 'reviews')}` : t('റിവ്യൂ ഇതുവരെ ഇല്ല', 'No reviews yet')}</div></div>
    <div className="dc"><Row ok={!x.late} title={t('സമയത്ത് അയക്കൽ', 'Sent on time')} sub={t(`${x.late} ഓർഡർ വൈകി`, `${x.late} order(s) late now`)} /><Row ok={!x.cm} title={t('പരാതി', 'Complaints')} sub={t(`30 ദിവസത്തിൽ ${x.cm}`, `${x.cm} in the last 30 days`)} /><Row ok={!x.fewphotos} title={t('ഫോട്ടോ', 'Photos')} sub={t(`${x.fewphotos} ഉൽപ്പന്നത്തിന് ഒരു ഫോട്ടോ മാത്രം`, `${x.fewphotos} product(s) have only one photo`)} /></div>
    {reviews.length > 0 && <div className="dh">{t('റിവ്യൂകൾ', 'Latest reviews')}</div>}
    {reviews.map((r) => <div key={r.order_id} className="dc"><Li title={`${'★'.repeat(r.stars)}  ${r.name} · ${r.pname}`} sub={r.body} /><details className="fold"><summary className="dacts"><span className="ol">{r.reply ? t('മറുപടി തിരുത്തൂ', 'Edit reply') : t('മറുപടി', 'Reply')}</span></summary><form action={replyReview}><input type="hidden" name="id" value={r.order_id} /><textarea className="f" name="reply" maxLength={300} defaultValue={r.reply} rows={2} /><button className="go" style={{ width: '100%', marginTop: 8 }}>{t('അയക്കൂ', 'Send')}</button></form></details></div>)}
    <div className="dc"><Li icon="🌴" title={t('ഹോളിഡേ മോഡ്', 'Holiday mode')} sub={s.holiday ? t('ഓൺ: പുതിയ ഓർഡർ വരില്ല', 'On: no new orders') : t('കുറച്ചു ദിവസം ഓർഡർ നിർത്താം', 'Stop new orders for some days')}><form action={holiday}><input type="hidden" name="on" value={s.holiday ? '0' : '1'} /><button className={s.holiday ? 'go' : 'ol'}>{s.holiday ? t('ഓഫ് ആക്കൂ', 'Turn off') : t('ഓൺ ആക്കൂ', 'Turn on')}</button></form></Li>
      <details className="fold"><summary><Li icon="🏦" title={t('രേഖകൾ', 'Bank and documents')} sub={t('സേവ് ചെയ്തവ', 'Saved documents')}><span className="ol">{t('കാണൂ', 'View')}</span></Li></summary>{docs.map((d) => <a key={d.kind} href={`/doc/${s.id}/${d.kind}`} target="_blank" rel="noreferrer" style={{ marginRight: 14, fontSize: 13, fontWeight: 700 }}>📎 {d.kind.toUpperCase()}</a>)}{!docs.length && <div className="dk">—</div>}</details></div>
    {s.status === 'live' && <div className="dc"><a className="go" style={{ width: '100%', marginBottom: 8 }} href={`/shop/${s.id}`}>{t('എൻ്റെ കട കാണൂ', 'See my shop')}</a><ShareShop className="ol" path={`/shop/${s.id}`} title={s.shop + ' – RTOK'} label={t('കട പങ്കുവെക്കൂ', 'Share my shop')} /></div>}
    <Notify role="seller" L={notifyText(t)} />
    {oldLogin && <form action={logout}><button className="ol" style={{ width: '100%' }}>{t('ലോഗൗട്ട്', 'Log out')}</button></form>}</>);
}
