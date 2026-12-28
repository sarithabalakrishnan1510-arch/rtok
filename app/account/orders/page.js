import { getT } from '../../../lib/i18n';
import { customer } from '../../../lib/customer';
import { q } from '../../../lib/db';
import AccHead from '../../../components/AccHead';
import NeedLogin from '../../../components/NeedLogin';
export const dynamic = 'force-dynamic';
export default async function Orders() {
  const { t } = await getT();
  const me = await customer();
  const rows = me ? await q('select o.*, p.name from orders o join products p on p.id=o.product_id where o.customer_id=$1 order by o.created desc limit 100', [me.id]) : [];
  const S = { new: t('ഓർഡർ കിട്ടി', 'Order received'), shipped: t('അയച്ചു', 'Shipped'), delivered: t('എത്തി', 'Delivered'), cancelled: t('റദ്ദാക്കി', 'Cancelled') };
  return (<><AccHead title={t('എൻ്റെ ഓർഡറുകൾ', 'My orders')} back="/account" />
    {!me ? <NeedLogin next="/account/orders" /> : !rows.length ? <div className="sec" style={{ textAlign: 'center' }}>{t('ഓർഡറുകൾ ഒന്നുമില്ല.', 'No orders yet.')}<a className="btn y" href="/">{t('ഉൽപ്പന്നങ്ങൾ കാണൂ', 'Browse products')}</a></div>
      : rows.map((o) => <a key={o.id} className="sec" href={`/track?code=${o.code}&phone=${o.phone}`} style={{ color: 'var(--ink)', gap: 4 }}><b>{o.name} × {o.qty}</b><div>₹{o.price * o.qty + o.ship} · {o.code}</div><div className="off">{S[o.status]}</div>{o.tracking && <div className="mut">{o.courier}: {o.tracking}</div>}</a>)}
  </>);
}
