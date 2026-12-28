import { getT } from '../../../lib/i18n';
import { customer } from '../../../lib/customer';
import { q } from '../../../lib/db';
import AccHead from '../../../components/AccHead';
import NeedLogin from '../../../components/NeedLogin';
export const dynamic = 'force-dynamic';
export default async function Reviews() {
  const { t } = await getT();
  const me = await customer();
  const rows = me ? await q(`select o.id, o.code, o.phone, p.name, r.stars, r.body from orders o join products p on p.id=o.product_id left join reviews r on r.order_id=o.id where o.customer_id=$1 and o.status='delivered' order by o.created desc limit 100`, [me.id]) : [];
  return (<><AccHead title={t('എൻ്റെ റിവ്യൂകൾ', 'My reviews')} back="/account" />
    {!me ? <NeedLogin next="/account/reviews" /> : !rows.length ? <div className="sec" style={{ textAlign: 'center' }}>{t('സാധനം കൈയിൽ എത്തിയശേഷം ഇവിടെ റേറ്റിങ് ഇടാം.', 'Once an item is delivered you can rate it here.')}</div>
      : rows.map((o) => <div key={o.id} className="sec" style={{ gap: 6 }}><b>{o.name}</b>{o.stars ? <><div><span className="star">{o.stars} ★</span></div><div className="mut">{o.body}</div></> : <a className="btn y" href={`/track?code=${o.code}&phone=${o.phone}`}>{t('റിവ്യൂ ഇടൂ', 'Write a review')}</a>}</div>)}
  </>);
}
