'use client';
import { useState, useTransition } from 'react';
const shrink = (file) => new Promise((res, rej) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { const k = Math.min(1, 1200 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.72)); };
  img.onerror = rej; img.src = url;
});
const E = {
  nodb: ['ഡാറ്റാബേസ് ബന്ധിപ്പിച്ചിട്ടില്ല.', 'The database is not connected.'],
  shop: ['കടയുടെ പേര് എഴുതൂ.', 'Enter the shop name.'],
  phone: ['ശരിയായ 10 അക്ക മൊബൈൽ നമ്പർ എഴുതൂ.', 'Enter a valid 10-digit mobile number.'],
  cats: ['എന്താണ് വിൽക്കുന്നതെന്ന് തിരഞ്ഞെടുക്കൂ.', 'Choose what you sell.'],
  addr: ['വിലാസം, സ്ഥലം, ജില്ല, 6 അക്ക പിൻകോഡ് എന്നിവ പൂരിപ്പിക്കൂ.', 'Fill the address, place, district and 6-digit PIN code.'],
  pan: ['PAN നമ്പർ ശരിയല്ല (ഉദാ: ABCDE1234F).', 'The PAN number is not valid.'],
  gst: ['GSTIN / Enrolment ID 15 അക്ഷരം വേണം.', 'GSTIN / Enrolment ID must be 15 characters.'],
  fssai: ['ഭക്ഷണ സാധനത്തിന് 14 അക്ക FSSAI നമ്പർ വേണം.', 'Food items need a 14-digit FSSAI number.'],
  acc: ['അക്കൗണ്ട് ഉടമയുടെ പേരും ശരിയായ അക്കൗണ്ട് നമ്പറും എഴുതൂ.', 'Enter the account holder name and a valid account number.'],
  acc2: ['രണ്ടു അക്കൗണ്ട് നമ്പറും ഒരുപോലെയല്ല.', 'The two account numbers do not match.'],
  ifsc: ['IFSC ശരിയല്ല.', 'The IFSC is not valid.'],
  upi: ['UPI ID ശരിയല്ല (ഉദാ: name@bank).', 'The UPI ID is not valid.'],
  docs: ['PAN കാർഡ്, ചെക്ക് / പാസ്‌ബുക്ക്, വിലാസ തെളിവ്, ഒപ്പ് എന്നിവയുടെ ഫോട്ടോ ചേർക്കൂ.', 'Add photos of the PAN card, cheque / passbook, address proof and signature.'],
  agree: ['രണ്ടു സമ്മതങ്ങളും ടിക്ക് ചെയ്യൂ.', 'Please tick both boxes.'],
  exists: ['ഈ ഫോൺ നമ്പർ നേരത്തെ രജിസ്റ്റർ ചെയ്തിട്ടുണ്ട്.', 'This phone number is already registered.'],
  fail: ['അയക്കാൻ പറ്റിയില്ല. വീണ്ടും ശ്രമിക്കൂ.', 'Could not send. Please try again.'],
  name: ['സെല്ലറുടെ പേര് എഴുതൂ.', 'Enter the seller’s name.'],
  email: ['Gmail വിലാസം ശരിയല്ല.', 'The Gmail address is not valid.'],
  gmail: ['ഈ Gmail വേറൊരു കടയിൽ ഉണ്ട്.', 'This Gmail already belongs to another shop.'],
  agree1: ['സെല്ലർ സമ്മതിച്ചു എന്നത് ടിക്ക് ചെയ്യൂ.', 'Tick that the seller has agreed.'],
  image: ['ഈ ഫോട്ടോ എടുക്കാൻ പറ്റിയില്ല.', 'Could not read this photo.'],
};
export default function SellerForm({ action, lang, name, email, sells, food, districts, old = {}, have = [], sid, mode }) {
  const t = (ml, en) => (lang === 'en' ? en : ml);
  const [docs, setDocs] = useState({}), [cats, setCats] = useState(old.cats || []), [gstType, setGst] = useState(old.gstType || 'gstin'), [err, setErr] = useState('');
  const [busy, start] = useTransition();
  const admin = !!mode;
  const isFood = cats.some((c) => food.includes(c));
  const submit = (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    for (const [k, v] of Object.entries(docs)) data.set('doc_' + k, v);
    setErr('');
    start(async () => {
      try { const r = await action(data); if (r?.err) setErr(r.err); }
      catch (x) { if (String(x?.digest || '').startsWith('NEXT_REDIRECT')) throw x; setErr('fail'); }
    });
  };
  const F = (n, label, ph, props = {}) => <label className="l">{label}<input className="f" name={n} placeholder={ph} defaultValue={old[n] || ''} required={label.endsWith('*')} {...props} /></label>;
  const Up = (k, label, hint) => <label className="l">{label}
    <span className={docs[k] || have.includes(k) ? 'upbox done' : 'upbox'}>{docs[k] || have.includes(k) ? <><img src={docs[k] || `/doc/${sid}/${k}`} alt="" />{t('✓ ചേർത്തു · മാറ്റാൻ അമർത്തൂ', '✓ Added · tap to change')}</> : <>📷 {t('ഫോട്ടോ ചേർക്കുക', 'Add photo')}<small>{hint}</small></>}
      <input type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { const u = await shrink(f); setDocs((d) => ({ ...d, [k]: u })); setErr(''); } catch { setErr('image'); } }} /></span></label>;
  const Sec = (n, title, children) => <div className="sec"><h2 className="step"><i>{n}</i>{title}</h2>{children}</div>;
  return (<form onSubmit={submit} noValidate>
    <p className="note">{t('* ഉള്ളവ നിർബന്ധം', '* marks required fields')}</p>
    {Sec(1, admin ? t('സെല്ലറുടെ വിവരം', 'About the seller') : t('താങ്കളുടെ വിവരം', 'About you'), <>
      <label className="l">{t('പേര് (PAN കാർഡിലേത് പോലെ) *', 'Name (as on PAN card) *')}<span className="edit"><input className="f" name="name" defaultValue={name} maxLength={80} required />{!admin && <em aria-hidden="true">✎ {t('തിരുത്താം', 'Edit')}</em>}</span></label>
      {admin ? <label className="l">{t('Gmail (സെല്ലർ ഇത് വെച്ച് ലോഗിൻ ചെയ്യും)', 'Gmail (the seller logs in with this)')}<input className="f" name="email" type="email" defaultValue={email} placeholder={t('ഉണ്ടെങ്കിൽ', 'If they have one')} autoCapitalize="none" /></label>
        : <label className="l">{t('ഇമെയിൽ', 'Email')}<input className="f lock" value={email + ' 🔒'} readOnly /></label>}
      {F('phone', t('മൊബൈൽ നമ്പർ *', 'Mobile number *'), t('10 അക്കം', '10 digits'), { inputMode: 'numeric' })}
      {F('whatsapp', t('WhatsApp നമ്പർ', 'WhatsApp number'), t('വേറെയാണെങ്കിൽ മാത്രം', 'Only if different'), { inputMode: 'numeric' })}</>)}
    {Sec(2, t('കട', admin ? 'Shop' : 'Your shop'), <>
      {F('shop', t('കടയുടെ പേര് *', 'Shop name *'), t('ഉദാ: അമ്മയുടെ അടുക്കള', 'e.g. Amma’s Kitchen'))}
      <label className="l">{t('വിൽക്കുന്നത് *', admin ? 'What they sell *' : 'What you sell *')}</label>
      <div className="picks">{sells.map(([k, ml, en]) => <label key={k}><input type="checkbox" name="cats" value={k} checked={cats.includes(k)} onChange={(e) => setCats((c) => (e.target.checked ? [...c, k] : c.filter((x) => x !== k)))} /><span>{t(ml, en)}</span></label>)}</div>
      {cats.includes('other') && <>{F('other', t('എന്താണ് വിൽക്കുന്നത്? *', admin ? 'What do they sell? *' : 'What do you sell? *'), t('സാധനത്തിന്റെ പേര്', 'Name of the item'), { maxLength: 40 })}
        <p className="hint">{t('പുതിയ കാറ്റഗറി അഡ്മിൻ അംഗീകരിച്ചാൽ മാത്രമേ സൈറ്റിൽ വരൂ.', 'A new category appears only after the admin approves it.')}</p></>}
      {F('story', t('കടയെക്കുറിച്ച് രണ്ട് വരി', admin ? 'Two lines about the shop' : 'Two lines about your shop'), t('കസ്റ്റമർക്ക് കാണാം', 'Buyers can read this'), { maxLength: 600 })}</>)}
    {Sec(3, t('പാർസൽ എടുക്കുന്ന വിലാസം', 'Parcel pickup address'), <>
      {F('house', t('വീട് / കെട്ടിടം, റോഡ് *', 'House / building, road *'), t('വിലാസം', 'Address'))}
      {F('place', t('സ്ഥലം *', 'Place *'), t('ടൗൺ / ഗ്രാമം', 'Town / village'))}
      <div className="two"><label className="l">{t('ജില്ല *', 'District *')}<select className="f" name="district" defaultValue={old.district || ''}><option value="" disabled>{t('തിരഞ്ഞെടുക്കുക', 'Choose')}</option>{districts.map((d) => <option key={d}>{d}</option>)}</select></label>
        {F('pincode', t('പിൻകോഡ് *', 'PIN code *'), t('6 അക്കം', '6 digits'), { inputMode: 'numeric', maxLength: 6 })}</div></>)}
    {Sec(4, t('ടാക്സും ലൈസൻസും', 'Tax and licences'), <>
      {F('pan', t('PAN നമ്പർ *', 'PAN number *'), t('10 അക്ഷരം', '10 characters'), { maxLength: 10, autoCapitalize: 'characters' })}
      {Up('pan', t('PAN കാർഡ് ഫോട്ടോ *', 'PAN card photo *'), t('പേരും നമ്പറും വ്യക്തമാകണം', 'Name and number must be clear'))}
      <label className="l">GST *</label>
      <div className="picks">{[['gstin', t('GSTIN ഉണ്ട്', 'I have a GSTIN')], ['enrol', t('Enrolment ID ആണ്', 'Enrolment ID')]].map(([k, l]) => <label key={k}><input type="radio" name="gstType" value={k} checked={gstType === k} onChange={() => setGst(k)} /><span>{l}</span></label>)}</div>
      {F('gst', 'GSTIN / Enrolment ID *', t('15 അക്ഷരം', '15 characters'), { maxLength: 15, autoCapitalize: 'characters' })}
      {F('fssai', t('FSSAI നമ്പർ (ഭക്ഷണ സാധനത്തിന് നിർബന്ധം)', 'FSSAI number (required for food)') + (isFood ? ' *' : ''), t('14 അക്കം', '14 digits'), { inputMode: 'numeric', maxLength: 14 })}
      {Up('fssai', t('FSSAI സർട്ടിഫിക്കറ്റ്', 'FSSAI certificate'), t('ഭക്ഷണ സാധനം വിൽക്കുന്നവർ', 'For food sellers'))}
      <p className="hint">{t('Enrolment ID ഉള്ളവർക്ക് കേരളത്തിനകത്തേക്ക് മാത്രം വിൽക്കാം.', 'With an Enrolment ID you can sell only within Kerala.')}</p></>)}
    {Sec(5, t('പണം കിട്ടേണ്ട ബാങ്ക് അക്കൗണ്ട്', 'Bank account for your money'), <>
      {F('accName', t('അക്കൗണ്ട് ഉടമയുടെ പേര് *', 'Account holder name *'), t('PAN-ലെ പേരുമായി ഒത്തുപോകണം', 'Should match the name on PAN'))}
      {F('accNo', t('അക്കൗണ്ട് നമ്പർ *', 'Account number *'), t('നമ്പർ', 'Number'), { inputMode: 'numeric', autoComplete: 'off' })}
      {F('accNo2', t('അക്കൗണ്ട് നമ്പർ വീണ്ടും *', 'Account number again *'), t('ഒരിക്കൽ കൂടി', 'Once more'), { inputMode: 'numeric', autoComplete: 'off' })}
      {F('ifsc', 'IFSC *', t('11 അക്ഷരം', '11 characters'), { maxLength: 11, autoCapitalize: 'characters' })}
      {F('upi', 'UPI ID (Google Pay / PhonePe)', 'name@bank', { autoCapitalize: 'none' })}
      {Up('cheque', t('ക്യാൻസൽ ചെയ്ത ചെക്ക് / പാസ്‌ബുക്ക് *', 'Cancelled cheque / passbook *'), t('പേരും നമ്പറും വ്യക്തമാകണം', 'Name and number must be clear'))}</>)}
    {Sec(6, t('തെളിവും സമ്മതവും', 'Proof and consent'), <>
      {Up('address', t('വിലാസ തെളിവ് *', 'Address proof *'), t('വോട്ടർ ഐഡി / ഡ്രൈവിങ് ലൈസൻസ് / പാസ്‌പോർട്ട്', 'Voter ID / driving licence / passport'))}
      {Up('sign', t('ഒപ്പ് *', 'Signature *'), t('വെള്ളക്കടലാസിൽ ഒപ്പിട്ട്', 'Sign on white paper'))}
      {mode === 'add' && <label className="chk"><input type="checkbox" name="agree1" /><span>{t('സെല്ലർ RTOK നിബന്ധനകൾ സമ്മതിച്ചു *', 'The seller has agreed to the RTOK terms *')}</span></label>}
      {!admin && <><label className="chk"><input type="checkbox" name="agree1" /><span>{t('വിവരങ്ങൾ ശരിയാണ്; ഉൽപ്പന്നം നല്ല നിലവാരത്തിലും സമയത്തും അയക്കാം *', 'The details are correct; I will send good quality products on time *')}</span></label>
      <label className="chk"><input type="checkbox" name="agree2" /><span>{t('കമ്മീഷൻ, റിട്ടേൺ നിബന്ധനകൾ സമ്മതിക്കുന്നു *', 'I accept the commission and return terms *')} <a href="/info/terms" target="_blank">({t('വായിക്കൂ', 'read')})</a></span></label></>}
      {mode === 'edit' && <><input type="hidden" name="id" value={sid} /><p className="hint">{t('ബാങ്ക് വിവരം മാറിയാൽ സെല്ലർക്ക് അറിയിപ്പ് പോകും.', 'If bank details change, the seller gets a notification.')}</p></>}
      {err && <div className="note err" role="alert">{t(...(E[err] || E.fail))}</div>}
      <button className="btn y" disabled={busy}>{busy ? t('അയക്കുന്നു…', 'Sending…') : mode === 'add' ? t('സെല്ലറെ ചേർത്ത് അംഗീകരിക്കൂ', 'Add and approve seller') : mode === 'edit' ? t('മാറ്റങ്ങൾ സേവ് ചെയ്യൂ', 'Save changes') : t('അപേക്ഷ അയക്കുക', 'Send application')}</button>
      {admin && <a className="btn" style={{ textAlign: 'center' }} href="/admin?tab=sellers">{t('വേണ്ട', 'Cancel')}</a>}
      {!admin && <p className="hint">{t('അഡ്മിൻ പരിശോധിച്ച് അംഗീകരിച്ചാൽ "എന്റെ കട" തുറക്കും. ബാങ്ക്, PAN വിവരം താങ്കൾക്കും അഡ്മിനും മാത്രമേ കാണൂ.', 'After the admin approves, “My shop” opens. Bank and PAN details are seen only by you and the admin.')}</p>}</>)}
  </form>);
}
