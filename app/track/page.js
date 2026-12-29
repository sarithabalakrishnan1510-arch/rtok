import { getT } from '../../lib/i18n';
import { q, hasDb } from '../../lib/db';
import { clean, phone } from '../../lib/util';
import { Header } from '../../components/ui';
import Msg from '../../components/Msg';
import ClearCart from '../../components/ClearCart';
import { addReview, complain } from '../actions';
import { canReturn, isFood, badge } from '../../lib/returns';
export const dynamic = 'force-dynamic';
export default async function Track({ searchParams }) {
  const sp = await searchParams;
  const { lang, t } = await getT();
  const code = clean(sp.code, 20).toUpperCase(), ph = phone(sp.phone);
  const [o] = hasDb && code && ph ? await q(`select o.*, p.name, p.category, r.stars, x.status ret from orders o join products p on p.id=o.product_id left join reviews r on r.order_id=o.id left join returns x on x.order_id=o.id where o.code=$1 and o.phone=$2`, [code, ph]) : [];
  const S = { new: t('ഓർഡർ കിട്ടി', 'Order received'), shipped: t('അയച്ചു', 'Shipped'), delivered: t('എത്തി', 'Delivered'), cancelled: t('റദ്ദാക്കി', 'Cancelled') };
  return (<><Header lang={lang} title={t('ഓർഡർ ട്രാക്കിങ്', 'Track order')} /><Msg m={sp.m} t={t} />
    {sp.placed && <><ClearCart /><div className="note ok">{t('ഓർഡർ കിട്ടി! ഓർഡർ നമ്പർ സൂക്ഷിക്കൂ: ', 'Order placed! Keep your order number: ')}{clean(sp.placed, 200)}</div></>}
    <form className="sec" action="/track">
      <input className="f" name="code" required defaultValue={code} placeholder={t('ഓർഡർ നമ്പർ', 'Order number')} />
      <input className="f" name="phone" required defaultValue={ph} placeholder={t('ഫോൺ നമ്പർ', 'Phone number')} inputMode="numeric" />
      <button className="btn g">{t('നോക്കൂ', 'Check')}</button>
    </form>
    {code && !o && <div className="note err">{t('ഓർഡർ കണ്ടില്ല.', 'Order not found.')}</div>}
    {o && <div className="sec"><strong>{o.name} × {o.qty}</strong><div>₹{o.price * o.qty + o.ship}</div><div className="price">{S[o.status]}</div>
      {o.tracking && <div>{o.courier}: <b>{o.tracking}</b></div>}
      {['shipped', 'delivered'].includes(o.status) && !o.complaint && <details><summary style={{ minHeight: 44, fontSize: 13 }}>{t('കേടായതോ തെറ്റായതോ കിട്ടിയോ? അറിയിക്കൂ', 'Damaged or wrong item? Tell us')}</summary><form action={complain} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><input type="hidden" name="code" value={code} /><input type="hidden" name="phone" value={ph} /><textarea className="f" name="text" required /><button className="btn">{t('അയക്കൂ', 'Send')}</button></form></details>}
      {o.complaint && <div className="note">{t('പരാതി കിട്ടി: ', 'Complaint received: ')}{o.complaint}</div>}
      {(o.ret || canReturn(o)) && <a className="btn g" href={`/return?code=${encodeURIComponent(code)}&phone=${ph}`}>{o.ret ? `↩️ ${t('റിട്ടേൺ', 'Return')}: ${badge(t, o.ret)[1]}` : `↩️ ${t('സാധനം തിരിച്ചയക്കണോ?', 'Return this item')}`}</a>}
      {o.status === 'delivered' && isFood(o.category) && <div className="note">{t('ഭക്ഷണ സാധനങ്ങൾ തിരിച്ചെടുക്കില്ല.', 'Food items cannot be returned.')}</div>}
      {o.status === 'delivered' && !o.stars && <form action={addReview} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <input type="hidden" name="code" value={code} /><input type="hidden" name="phone" value={ph} />
        <select className="f" name="stars" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)}</option>)}</select>
        <textarea className="f" name="body" placeholder={t('അഭിപ്രായം', 'Your review')} /><button className="btn y">{t('റിവ്യൂ ഇടൂ', 'Post review')}</button></form>}
    </div>}
  </>);
}
