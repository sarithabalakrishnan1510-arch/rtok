import { getT } from '../../lib/i18n';
import { q, hasDb } from '../../lib/db';
import { Header } from '../../components/ui';
export const dynamic = 'force-dynamic';
export default async function Shops() {
  const { lang, t } = await getT();
  const shops = hasDb ? await q(`select id, shop, place, district from sellers where status='live' order by created desc limit 100`) : [];
  return (<><Header lang={lang} title={t('കടകൾ', 'Shops')} cartLink />
    <div className="sec"><a className="btn g" href="/track">{t('എന്റെ ഓർഡർ നോക്കൂ', 'Track my order')}</a></div>
    <div className="sec">{!shops.length && <div className="mut">{t('കടകൾ ഉടൻ വരുന്നു.', 'Shops coming soon.')}</div>}
      {shops.map((s) => <a key={s.id} href={`/shop/${s.id}`} className="row" style={{ borderBottom: '1px solid var(--ln)', paddingBottom: 10 }}><i className="avatar">{[...s.shop][0]}</i><span style={{ flex: 1 }}><b>{s.shop}</b><br /><span className="mut">{s.place}, {s.district}</span></span><span>›</span></a>)}</div>
  </>);
}
