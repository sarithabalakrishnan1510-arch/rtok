import { getT } from '../../../lib/i18n';
import { customer, addresses } from '../../../lib/customer';
import { TYPES, MAX_ADDRESSES, addrLabels } from '../../../lib/address';
import AccHead from '../../../components/AccHead';
import AddrFields from '../../../components/AddrFields';
import NeedLogin from '../../../components/NeedLogin';
import Msg from '../../../components/Msg';
import { saveAddressForm, delAddress, useAddress } from '../../actions';
export const dynamic = 'force-dynamic';
export default async function Addresses({ searchParams }) {
  const { t } = await getT();
  const me = await customer();
  const list = me ? await addresses(me.id) : [];
  const sp = await searchParams;
  const edit = list.find((a) => String(a.id) === sp.edit);
  const adding = !edit && list.length < MAX_ADDRESSES && (sp.add === '1' || !list.length);
  const label = (k) => { const x = TYPES.find((y) => y[0] === k) || TYPES[0]; return t(x[1], x[2]); };
  return (<><AccHead title={t('സേവ് ചെയ്ത വിലാസങ്ങൾ', 'Saved addresses')} back="/account" /><Msg m={sp.m} t={t} />
    {!me ? <NeedLogin next="/account/addresses" /> : <>
      {!edit && !(adding && list.length) && list.map((a, i) => <div key={a.id} className="sec" style={{ gap: 4 }}>
        <div className="row"><span className="atype">{label(a.type)}</span>{i === 0 && <span className="deft">✓ {t('ഇവിടേക്ക് ഡെലിവറി', 'Delivering here')}</span>}</div>
        <b>{a.buyer}</b><div className="mut">{a.address} – {a.pincode}</div><div className="mut">{a.phone}</div>
        <div className="acts"><a className="btn" href={`/account/addresses?edit=${a.id}`}>{t('തിരുത്തൂ', 'Edit')}</a>
          <form action={delAddress}><input type="hidden" name="id" value={a.id} /><button className="btn">{t('നീക്കൂ', 'Remove')}</button></form>
          {i > 0 && <form action={useAddress}><input type="hidden" name="id" value={a.id} /><button className="btn g">{t('ഇവിടേക്ക് അയക്കൂ', 'Deliver here')}</button></form>}</div></div>)}
      {!edit && !adding && (list.length < MAX_ADDRESSES ? <div className="sec"><a className="dashed" href="/account/addresses?add=1">+ {t('പുതിയ വിലാസം ചേർക്കൂ', 'Add new address')}</a></div>
        : <div className="sec mut">{t('4 വിലാസങ്ങൾ വരെ സേവ് ചെയ്യാം.', 'You can save up to 4 addresses.')}</div>)}
      {(adding || edit) && <form key={edit?.id || 'new'} className="sec" action={saveAddressForm}>
        <h2>{edit ? t('വിലാസം തിരുത്തൂ', 'Edit address') : t('പുതിയ വിലാസം', 'New address')}</h2>
        {edit && <input type="hidden" name="id" value={edit.id} />}
        <AddrFields a={edit} L={addrLabels(t)} />
        <button className="btn g">{t('സേവ് ചെയ്യൂ', 'Save')}</button>
        {list.length > 0 && <a className="btn" href="/account/addresses">{t('വേണ്ട', 'Cancel')}</a>}</form>}
    </>}
  </>);
}
