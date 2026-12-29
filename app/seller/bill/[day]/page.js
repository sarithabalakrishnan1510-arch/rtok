import { notFound } from 'next/navigation';
import { getT } from '../../../../lib/i18n';
import { q } from '../../../../lib/db';
import { sellerId } from '../../../../lib/seller';
import { get } from '../../../../lib/payout';
import PrintButton from '../../../../components/PrintButton';
export const dynamic = 'force-dynamic';
export default async function Bill({ params }) {
  const { t } = await getT();
  const { day } = await params, sid = await sellerId();
  if (!sid || !/^\d{4}-\d{2}-\d{2}$/.test(day)) notFound();
  const rows = await q(`select o.code, o.qty, p.name, o.price*o.qty+o.ship as gross, o.commission, ${get} as net, o.utr, s.shop from orders o join products p on p.id=o.product_id join sellers s on s.id=o.seller_id
    where o.seller_id=$1 and o.paid and o.pay_id<>'' and to_char(o.paid_at at time zone 'Asia/Kolkata','YYYY-MM-DD')=$2 order by o.id`, [sid, day]);
  if (!rows.length) notFound();
  const sum = (k) => rows.reduce((a, r) => a + r[k], 0), utr = [...new Set(rows.map((r) => r.utr).filter(Boolean))].join(', ');
  return (<div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
    <div className="label" style={{ borderStyle: 'solid' }}><b>RTOK</b><div>{t('സെല്ലർ പേയ്മെൻ്റ്', 'Seller payment statement')} · {day}</div><div>{rows[0].shop}{utr && ` · UTR ${utr}`}</div><hr />
      {rows.map((r) => <div key={r.code} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13 }}><span>{r.code} · {r.name} × {r.qty}<br /><small>₹{r.gross} − ₹{r.commission}</small></span><b style={{ fontSize: 14 }}>₹{r.net}</b></div>)}
      <hr /><div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{t('കമ്മീഷൻ', 'Commission')}</span><span>₹{sum('commission')}</span></div><div style={{ display: 'flex', justifyContent: 'space-between' }}><b>{t('അയച്ച തുക', 'Amount paid')}</b><b>₹{sum('net')}</b></div></div>
    <PrintButton label={t('🖨 പ്രിൻ്റ് ചെയ്യൂ', '🖨 Print')} />
    <a className="btn noprint" href="/seller?tab=money">{t('തിരികെ', 'Back')}</a></div>);
}
