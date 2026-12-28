import { getT } from '../../lib/i18n';
import { Header } from '../../components/ui';
import Msg from '../../components/Msg';
import Cart from '../../components/Cart';
import { placeOrder } from '../actions';
import { customer, addresses } from '../../lib/customer';
import { clientId } from '../../lib/google';
import GoogleButton from '../../components/GoogleButton';
import { addrLabels, MAX_ADDRESSES } from '../../lib/address';
export const dynamic = 'force-dynamic';
export default async function Page({ searchParams }) {
  const { lang, t } = await getT();
  const me = await customer();
  const saved = (me ? await addresses(me.id) : []).slice(0, MAX_ADDRESSES).map(({ id, type, buyer, phone, house, street, area, landmark, city, district, pincode, address }) => ({ id, type, buyer, phone, house, street, area, landmark, city, district, pincode, address }));
  return (<><Header lang={lang} title={t('കാർട്ട്', 'Cart')} /><Msg m={(await searchParams).m} t={t} />
    <Cart action={placeOrder} saved={saved} A={addrLabels(t)} needLogin={!me && !!clientId()}
      google={<GoogleButton next="/cart" enabled label={t('Google ഉപയോഗിച്ച് തുടരൂ', 'Continue with Google')} />} L={{ empty: t('കാർട്ട് ഒഴിഞ്ഞതാണ്.', 'Your cart is empty.'), shop: t('ഉൽപ്പന്നങ്ങൾ കാണൂ', 'Browse products'), steps: [t('കാർട്ട്', 'Cart'), t('വിലാസം', 'Address'), t('പേയ്മെന്റ്', 'Payment')], less: t('കുറയ്ക്കുക', 'Decrease'), more: t('കൂട്ടുക', 'Increase'), addr: t('ഡെലിവറി വിലാസം', 'Delivery address'), addAddr: t('വിലാസം ചേർക്കുക', 'Add address'), fresh: t('+ പുതിയ വിലാസം', '+ New address'), edit: t('ഈ വിലാസം തിരുത്തൂ', 'Edit this address'), note: t('സമ്മാനമാണെങ്കിൽ സന്ദേശം (വേണമെങ്കിൽ)', 'Gift message (optional)'), ph: t('പണം നൽകുന്ന രീതി', 'Payment method'), cod: t('ക്യാഷ് ഓൺ ഡെലിവറി', 'Cash on delivery'), online: t('ഓൺലൈൻ (UPI / കാർഡ്) – ഉടൻ വരും', 'Online (UPI / card) – coming soon'), sum: t('വില വിവരം', 'Price details'), mrp: t('ആകെ MRP', 'Total MRP'), disc: t('കിഴിവ്', 'Discount'), dl: t('ഡെലിവറി ചാർജ്', 'Delivery charge'), total: t('ആകെ തുക', 'Total'), order: t('ഓർഡർ ചെയ്യൂ', 'Place order'), loginTitle: t('ഓർഡർ ചെയ്യാൻ ലോഗിൻ ചെയ്യൂ', 'Sign in to order'), loginWhy: t('ഓർഡർ ട്രാക്ക് ചെയ്യാനും വിലാസം സേവ് ചെയ്യാനും', 'To track your order and save your address'), agree: t('പാസ്‌വേഡ് വേണ്ട. തുടരുന്നതിലൂടെ നിബന്ധനകളും സ്വകാര്യതാ നയവും സമ്മതിക്കുന്നു.', 'No password needed. By continuing you accept the terms and privacy policy.'), later: t('ഇപ്പോൾ വേണ്ട', 'Not now') }} />
  </>);
}
