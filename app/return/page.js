import { getT } from '../../lib/i18n';
import { q, hasDb } from '../../lib/db';
import { clean, phone } from '../../lib/util';
import { Header } from '../../components/ui';
import Msg from '../../components/Msg';
import PhotoPick from '../../components/PhotoPick';
import { Steps, rs } from '../../components/dash';
import { askReturn, sentBack } from '../returnActions';
import { canReturn, isFood, daysLeft, REASONS, stepAt, stepLabels, badge, DAYS } from '../../lib/returns';
export const dynamic = 'force-dynamic';
export default async function Return({ searchParams }) {
  const sp = await searchParams;
  const { lang, t } = await getT();
  const code = clean(sp.code, 20).toUpperCase(), ph = phone(sp.phone);
  const [o] = hasDb && code && ph ? await q(`select o.*, p.name, p.category from orders o join products p on p.id=o.product_id where o.code=$1 and o.phone=$2`, [code, ph]) : [];
  const [r] = o ? await q('select * from returns where order_id=$1', [o.id]) : [];
  const back = `/track?code=${encodeURIComponent(code)}&phone=${ph}`;
  const hid = <><input type="hidden" name="code" value={code} /><input type="hidden" name="phone" value={ph} /></>;
  const [cls, label] = r ? badge(t, r.status) : ['ok2', o && canReturn(o) ? t(`${daysLeft(o)} ദിവസം ബാക്കി`, `${daysLeft(o)} days left`) : ''];
  const msg = { approved: t('അംഗീകരിച്ചു. 5 ദിവസത്തിനകം സാധനം സെല്ലർക്ക് തിരിച്ചയച്ച് ട്രാക്കിങ് നമ്പർ ചേർക്കൂ.', 'Approved. Send it back to the seller within 5 days and enter the tracking number.'),
    asked: t('അപേക്ഷ കിട്ടി. സെല്ലർ 2 ദിവസത്തിനകം മറുപടി നൽകും.', 'Request sent. The seller replies within 2 days.'), disputed: t('RTOK പരിശോധിച്ച് തീരുമാനിക്കും.', 'RTOK is checking and will decide.'),
    sent: t('സെല്ലർക്ക് കിട്ടാൻ കാത്തിരിക്കുന്നു.', 'Waiting for the seller to receive it.'), received: r?.want === 'piece' ? t('സെല്ലർക്ക് കിട്ടി. പുതിയത് അയക്കും.', 'The seller has it. A new piece will be sent.') : t('സെല്ലർക്ക് കിട്ടി. പണം ഉടൻ തിരികെ അയക്കും.', 'The seller has it. Your money will be sent back soon.'),
    refunded: t('പണം തിരികെ അയച്ചു. 5-7 ദിവസത്തിനകം അക്കൗണ്ടിൽ എത്തും.', 'Your money has been sent back. It reaches your account in 5-7 working days.'), replaced: t('പുതിയ സാധനം അയച്ചു.', 'A new piece has been sent.'), rejected: t('റിട്ടേൺ അനുവദിച്ചില്ല. സംശയം ഉണ്ടെങ്കിൽ വിളിക്കൂ: +91 22 6971 0846', 'The return was not allowed. Questions: +91 22 6971 0846') }[r?.status];
  return (<><Header lang={lang} title={t('സാധനം തിരിച്ചയക്കൽ', 'Return item')} /><Msg m={sp.m} t={t} />
    <div className="dash" style={{ paddingBottom: 20 }}><div className="dwrap" style={{ marginTop: 0, paddingTop: 12 }}>
      {!o ? <div className="dc">{t('ഓർഡർ കണ്ടില്ല.', 'Order not found.')}</div> : <>
        <div className="dc"><div className="li"><div className="av">📦</div><div className="x"><b>{o.name} × {o.qty}</b><span className="m">{o.code} · {rs(o.price * o.qty + o.ship)}</span></div>{label && <span className={'st ' + cls}>{label}</span>}</div>
          {r && <><Steps at={stepAt(r.status)} labels={stepLabels(t, r.want)} /><div className="addr">{msg}{r.tracking && <><br />{r.courier}: {r.tracking}</>}</div></>}
          {r?.status === 'approved' && <form action={sentBack}>{hid}<label className="pct wide">{t('കൊറിയർ', 'Courier')}<input name="courier" required /></label><label className="pct wide">{t('ട്രാക്കിങ് നമ്പർ', 'Tracking number')}<input name="tracking" required /></label><div className="dacts"><button className="go" style={{ flex: 1 }}>{t('ഞാൻ അയച്ചു', 'I have sent it')}</button></div></form>}</div>
        {!r && !canReturn(o) && <div className="dc dk">{isFood(o.category) ? t('ഭക്ഷണ സാധനങ്ങൾ തിരിച്ചെടുക്കില്ല. കേടായതോ തെറ്റായതോ ആണെങ്കിൽ ട്രാക്കിങ് പേജിൽ അറിയിക്കൂ.', 'Food items cannot be returned. If it is damaged or wrong, tell us on the tracking page.') : t(`സാധനം എത്തി ${DAYS} ദിവസത്തിനകം മാത്രമേ റിട്ടേൺ ചോദിക്കാനാകൂ.`, `A return can be asked only within ${DAYS} days of delivery.`)}</div>}
        {!r && canReturn(o) && <form action={askReturn}>{hid}
          <div className="dh">{t('എന്താണ് പ്രശ്നം?', 'What is wrong?')}</div>
          <div className="dc">{Object.entries(REASONS).map(([k, [ml, en]], i) => <label key={k} className="opt"><input type="radio" name="reason" value={k} defaultChecked={!i} /> {t(ml, en)}</label>)}<textarea className="f" name="note" maxLength={400} rows={2} placeholder={t('കൂടുതൽ പറയാനുണ്ടെങ്കിൽ', 'Tell us more (optional)')} style={{ marginTop: 8 }} /></div>
          <div className="dh">{t('ഫോട്ടോ (നിർബന്ധം)', 'Add photos (needed)')}</div>
          <div className="dc"><PhotoPick label={t('ഫോട്ടോ', 'Photo')} required /></div>
          <div className="dh">{t('എന്താണ് വേണ്ടത്?', 'What do you want?')}</div>
          <div className="seg"><label><input type="radio" name="want" value="money" defaultChecked /><span>{t('പണം തിരികെ', 'Money back')}</span></label><label><input type="radio" name="want" value="piece" /><span>{t('പുതിയത്', 'New piece')}</span></label></div>
          <button className="go" style={{ width: '100%', padding: 13 }}>{t('റിട്ടേൺ അപേക്ഷ അയക്കൂ', 'Send return request')}</button></form>}
      </>}
      <a className="ol" href={back} style={{ marginTop: 10, justifyContent: 'center' }}>{t('തിരികെ', 'Back')}</a>
    </div></div></>);
}
