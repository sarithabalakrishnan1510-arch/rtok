import { notFound } from 'next/navigation';
import { getT } from '../../../../lib/i18n';
import { q } from '../../../../lib/db';
import { sellerId } from '../../../../lib/seller';
import PrintButton from '../../../../components/PrintButton';
export const dynamic = 'force-dynamic';
export default async function Label({ params }) {
  const { t } = await getT();
  const id = Number((await params).id), sid = await sellerId();
  const [o] = sid && Number.isInteger(id) && id > 0 ? await q(`select o.*, p.name, s.shop, s.phone sphone, s.place, s.district, coalesce(k.house,'') house, coalesce(k.pincode,'') spin
    from orders o join products p on p.id=o.product_id join sellers s on s.id=o.seller_id left join seller_kyc k on k.seller_id=s.id where o.id=$1 and o.seller_id=$2`, [id, sid]) : [];
  if (!o) notFound();
  return (<div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
    <div className="label"><small>TO</small><b>{o.buyer}</b><div>{o.address} - {o.pincode}</div><div>📞 {o.phone}</div>
      <hr /><small>FROM</small><div><b style={{ fontSize: 14 }}>{o.shop}</b><br />{[o.house, o.place, o.district].filter(Boolean).join(', ')} {o.spin}<br />📞 {o.sphone}</div>
      <hr /><div>{o.code} · {o.name} {o.unit} × {o.qty}{o.pay_id && ' · PREPAID'}</div></div>
    <PrintButton label={t('🖨 പ്രിൻ്റ് ചെയ്യൂ', '🖨 Print')} />
    <a className="btn noprint" href="/seller?tab=orders">{t('തിരികെ', 'Back')}</a></div>);
}
