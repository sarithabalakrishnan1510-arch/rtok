import { getT } from '../../lib/i18n';
import { Header } from '../../components/ui';
import Msg from '../../components/Msg';
import Cart from '../../components/Cart';
import { placeOrder } from '../actions';
export default async function Page({ searchParams }) {
  const { lang, t } = await getT();
  return (<><Header lang={lang} title={t('കാർട്ട്', 'Cart')} /><Msg m={(await searchParams).m} t={t} />
    <Cart action={placeOrder} L={{ empty: t('കാർട്ട് ഒഴിഞ്ഞതാണ്.', 'Your cart is empty.'), shop: t('ഉൽപ്പന്നങ്ങൾ കാണൂ', 'Browse products'), steps: [t('കാർട്ട്', 'Cart'), t('വിലാസം', 'Address'), t('പേയ്മെന്റ്', 'Payment')], less: t('കുറയ്ക്കുക', 'Decrease'), more: t('കൂട്ടുക', 'Increase'), addr: t('ഡെലിവറി വിലാസം', 'Delivery address'), addAddr: t('വിലാസം ചേർക്കുക', 'Add address'), name: t('കിട്ടേണ്ട ആളുടെ പേര്', 'Recipient name'), phone: t('ഫോൺ നമ്പർ', 'Phone number'), address: t('വിലാസം', 'Address'), pin: t('പിൻകോഡ്', 'Pincode'), note: t('സമ്മാനമാണെങ്കിൽ സന്ദേശം (വേണമെങ്കിൽ)', 'Gift message (optional)'), ph: t('പണം നൽകുന്ന രീതി', 'Payment method'), cod: t('ക്യാഷ് ഓൺ ഡെലിവറി', 'Cash on delivery'), online: t('ഓൺലൈൻ (UPI / കാർഡ്) – ഉടൻ വരും', 'Online (UPI / card) – coming soon'), sum: t('വില വിവരം', 'Price details'), mrp: t('ആകെ MRP', 'Total MRP'), disc: t('കിഴിവ്', 'Discount'), dl: t('ഡെലിവറി ചാർജ്', 'Delivery charge'), total: t('ആകെ തുക', 'Total'), order: t('ഓർഡർ ചെയ്യൂ', 'Place order') }} />
  </>);
}
