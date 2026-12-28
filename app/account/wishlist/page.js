import { cookies } from 'next/headers';
import { getT } from '../../../lib/i18n';
import { getProduct } from '../../../lib/data';
import AccHead from '../../../components/AccHead';
import { ProductCard } from '../../../components/ui';
export const dynamic = 'force-dynamic';
export default async function Wishlist() {
  const { t } = await getT();
  const ids = String((await cookies()).get('wish')?.value || '').split('.').map(Number).filter(Boolean).slice(-30).reverse();
  const items = (await Promise.all(ids.map((id) => getProduct(id)))).filter(Boolean);
  return (<><AccHead title={t('ഇഷ്ടപ്പെട്ടവ', 'Favourites')} back="/account" />
    {items.length ? <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} t={t} />)}</div>
      : <div className="sec" style={{ textAlign: 'center' }}>{t('ഹാർട്ട് അടിച്ച സാധനങ്ങൾ ഇവിടെ കാണാം.', 'Items you tap the heart on appear here.')}<a className="btn y" href="/">{t('ഉൽപ്പന്നങ്ങൾ കാണൂ', 'Browse products')}</a></div>}
  </>);
}
