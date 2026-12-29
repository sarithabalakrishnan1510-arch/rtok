// one seller's whole application on one page, with a tick for each thing checked
import { q } from '../../lib/db';
import { SELLS, json } from '../../lib/util';
import Msg from '../../components/Msg';
import { adminSet } from '../actions';

const Row = ({ a, b }) => (<div className="arow"><span>{a}</span><b>{b || '—'}</b></div>);

export default async function Application({ id, m, t, wa }) {
  const [s] = Number.isInteger(id) && id > 0 ? await q(`select s.*, to_char(s.created at time zone 'Asia/Kolkata','DD Mon, HH12:MI am') as applied from sellers s where id=$1`, [id]) : [];
  if (!s) return <div className="dash"><div className="dwrap" style={{ marginTop: 0, padding: 20 }}><a className="ol" href="/admin?tab=sellers">‹ {t('സെല്ലർമാർ', 'Sellers')}</a></div></div>;
  const [k] = await q(`select k.*, coalesce(nullif(c.email,''), x.invite_email) email from seller_kyc k join sellers x on x.id=k.seller_id left join customers c on c.id=x.customer_id where k.seller_id=$1`, [id]);
  const has = (await q('select kind from seller_docs where seller_id=$1', [id])).map((d) => d.kind);
  const pending = s.status === 'pending';
  const Tick = ({ name, children }) => pending && <label className="atick"><input type="checkbox" name={'ck_' + name} form="approve" required /><span>{children}</span></label>;
  const Doc = ({ kind, label }) => (<><div className="dk" style={{ marginTop: 10 }}>{label}</div>{has.includes(kind)
    ? <a className="adoc" href={`/doc/${id}/${kind}`}><img src={`/doc/${id}/${kind}`} alt={label} /><i>🔍 {t('വലുതായി കാണാൻ അമർത്തൂ', 'Tap to see full size')}</i></a>
    : <div className="dk" style={{ padding: '6px 0' }}>{t('അപ്‌ലോഡ് ചെയ്തിട്ടില്ല', 'Not uploaded')}</div>}</>);
  const ext = (href, label) => <div className="dacts"><a className="ol" href={href} target="_blank" rel="noreferrer">{label} ↗</a></div>;
  const sec = (h, body) => (<><div className="dh">{h}</div><div className="dc">{body}</div></>);
  const cats = k ? json(k.cats, []).map((c) => { const x = SELLS.find((y) => y[0] === c); return c === 'other' ? k.other_cat : x && t(x[1], x[2]); }).filter(Boolean).join(', ') : '';
  const hidden = (to) => (<><input type="hidden" name="kind" value="seller" /><input type="hidden" name="id" value={id} /><input type="hidden" name="to" value={to} /><input type="hidden" name="from" value="app" /></>);
  const STATUS = { pending: ['w', t('കാത്ത്', 'Waiting')], live: ['ok2', t('ലൈവ്', 'Live')], blocked: ['no', t('തടഞ്ഞു', 'Blocked')], rejected: ['no', t('തള്ളി', 'Rejected')] };
  return (<div className="dash"><div className="dtop"><div className="row" style={{ justifyContent: 'flex-start', gap: 10 }}><a className="dic" href="/admin?tab=sellers" aria-label={t('തിരികെ', 'Back')}>‹</a><div><h1>{t('സെല്ലർ അപേക്ഷ', 'Seller application')}</h1><small>{s.shop} · {STATUS[s.status]?.[1]}</small></div></div></div>
    <div className="dwrap"><Msg m={m} t={t} />
      <div className="dc"><div className="li"><div className="av">{s.shop.charAt(0).toUpperCase()}</div><div className="x"><b>{s.shop}</b><span className="m">{t('അപേക്ഷിച്ചത്', 'Applied')} {s.applied}</span></div><span className={'st ' + STATUS[s.status]?.[0]}>{STATUS[s.status]?.[1]}</span></div>
        <div className="dacts"><a className="ol" href={`tel:+91${s.phone}`}>📞 {t('വിളിക്കൂ', 'Call')}</a><a className="ol" target="_blank" rel="noreferrer" href={wa(k?.whatsapp || s.phone, `RTOK: ${s.shop}`)}>WhatsApp</a></div></div>
      {s.status === 'rejected' && <div className="dc addr">{t('തള്ളിയ കാരണം', 'Rejected because')}: {s.reason}</div>}
      {sec(t('1. ആളും കടയും', '1. Person and shop'), <><Row a={t('പേര്', 'Name')} b={s.name} /><Row a={t('കടയുടെ പേര്', 'Shop name')} b={s.shop} /><Row a={t('മൊബൈൽ', 'Mobile')} b={s.phone} /><Row a="WhatsApp" b={k?.whatsapp || s.phone} /><Row a={t('ഇമെയിൽ', 'Email')} b={k?.email} /><Row a={t('കടയെക്കുറിച്ച്', 'About the shop')} b={s.story} />
        <Tick name="phone">{t('വിളിച്ച് ഉറപ്പാക്കി', 'Called and confirmed')}</Tick></>)}
      {k && <>
        {sec(t('2. വിൽക്കുന്നത്', '2. What they sell'), <Row a={t('കാറ്റഗറി', 'Categories')} b={cats} />)}
        {sec(t('3. വിലാസം', '3. Address'), <><Row a={t('വീട് / കെട്ടിടം', 'House / building')} b={k.house} /><Row a={t('സ്ഥലം', 'Place')} b={s.place} /><Row a={t('ജില്ല', 'District')} b={s.district} /><Row a={t('പിൻകോഡ്', 'Pincode')} b={k.pincode} />
          <Doc kind="address" label={t('വിലാസ തെളിവ്', 'Address proof')} /><Tick name="addr">{t('വിലാസം തെളിവുമായി ഒത്തുപോകുന്നു', 'Address matches the proof')}</Tick></>)}
        {sec(t('4. PAN, GST', '4. PAN and GST'), <><Row a="PAN" b={k.pan} /><Doc kind="pan" label={t('PAN കാർഡ്', 'PAN card')} /><Row a={k.gst_type === 'enrol' ? 'Enrolment ID' : 'GSTIN'} b={s.gst} />
          {ext('https://services.gst.gov.in/services/searchtp', t('GST സൈറ്റിൽ നോക്കൂ', 'Check on GST site'))}<Tick name="pan">{t('PAN, GST നോക്കി, പേര് ഒത്തുപോകുന്നു', 'PAN and GST checked, name matches')}</Tick></>)}
        {sec(t('5. FSSAI (ഫുഡ് ലൈസൻസ്)', '5. FSSAI (food licence)'), s.fssai ? <><Row a={t('നമ്പർ', 'Number')} b={s.fssai} /><Doc kind="fssai" label={t('FSSAI സർട്ടിഫിക്കറ്റ്', 'FSSAI certificate')} />
          {ext('https://foscos.fssai.gov.in/', t('FoSCoS-ൽ നോക്കൂ', 'Check on FoSCoS'))}<Tick name="fssai">{t('FSSAI നോക്കി', 'FSSAI checked')}</Tick></> : <Row a={t('നമ്പർ', 'Number')} b={t('ഭക്ഷണം വിൽക്കുന്നില്ല', 'Not selling food')} />)}
        {sec(t('6. ബാങ്ക്', '6. Bank'), <><Row a={t('അക്കൗണ്ട് ഉടമ', 'Account holder')} b={k.acc_name} /><Row a={t('അക്കൗണ്ട് നമ്പർ', 'Account no.')} b={k.acc_no} /><Row a="IFSC" b={k.ifsc} /><Row a="UPI" b={k.upi} />
          <Doc kind="cheque" label={t('ചെക്ക് / പാസ്‌ബുക്ക്', 'Cheque / passbook')} /><Tick name="acc">{t('ബാങ്ക് വിവരം ചെക്കുമായി ഒത്തുപോകുന്നു', 'Bank details match the cheque')}</Tick></>)}
        {sec(t('7. ഒപ്പ്', '7. Signature'), <><Doc kind="sign" label={t('ഒപ്പ്', 'Signature')} /><Row a={t('നിബന്ധനകൾ സമ്മതിച്ചു', 'Agreed to terms')} b={t('ഉവ്വ് ✓', 'Yes ✓')} /></>)}
      </>}
      {pending && <><form id="approve" action={adminSet}>{hidden('live')}<button className="abig go">✓ {t('സെല്ലറെ അംഗീകരിക്കൂ', 'Approve seller')}</button></form>
        <form action={adminSet} className="dc">{hidden('rejected')}<div className="dk">{t('എന്തെങ്കിലും തെറ്റുണ്ടോ? കാരണം എഴുതൂ (സെല്ലർ ഇത് കാണും)', 'Something wrong? Write the reason (the seller sees this)')}</div>
          <textarea className="f" name="reason" rows={2} required maxLength={300} style={{ margin: '8px 0' }} placeholder={t('ഉദാ: PAN ഫോട്ടോ വ്യക്തമല്ല', 'Example: PAN photo is not clear')} />
          <button className="abig no2">{t('തിരുത്താൻ തിരിച്ചയക്കൂ', 'Send back for correction')}</button></form></>}
    </div></div>);
}
