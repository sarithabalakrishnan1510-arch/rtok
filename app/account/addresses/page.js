import { getT } from '../../../lib/i18n';
import { customer, addresses } from '../../../lib/customer';
import AccHead from '../../../components/AccHead';
import NeedLogin from '../../../components/NeedLogin';
import Msg from '../../../components/Msg';
import { addAddress, delAddress } from '../../actions';
export const dynamic = 'force-dynamic';
export default async function Addresses({ searchParams }) {
  const { t } = await getT();
  const me = await customer();
  const list = me ? await addresses(me.id) : [];
  return (<><AccHead title={t('സേവ് ചെയ്ത വിലാസങ്ങൾ', 'Saved addresses')} back="/account" /><Msg m={(await searchParams).m} t={t} />
    {!me ? <NeedLogin next="/account/addresses" /> : <>
      {list.map((a) => <div key={a.id} className="sec" style={{ gap: 4 }}><b>{a.buyer}</b><div className="mut">{a.address} – {a.pincode}</div><div className="mut">{a.phone}</div>
        <form action={delAddress}><input type="hidden" name="id" value={a.id} /><button className="btn" style={{ minHeight: 40 }}>{t('നീക്കൂ', 'Remove')}</button></form></div>)}
      <form className="sec" action={addAddress}><h2>{t('പുതിയ വിലാസം', 'New address')}</h2>
        <input className="f" name="buyer" required placeholder={t('കിട്ടേണ്ട ആളുടെ പേര്', 'Recipient name')} autoComplete="name" />
        <input className="f" name="phone" required placeholder={t('ഫോൺ നമ്പർ', 'Phone number')} inputMode="numeric" autoComplete="tel" />
        <textarea className="f" name="address" required rows={3} placeholder={t('വിലാസം', 'Address')} autoComplete="street-address" />
        <input className="f" name="pincode" required pattern="\d{6}" maxLength={6} inputMode="numeric" placeholder={t('പിൻകോഡ്', 'Pincode')} />
        <button className="btn g">{t('സേവ് ചെയ്യൂ', 'Save')}</button></form></>}
  </>);
}
