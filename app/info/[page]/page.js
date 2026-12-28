import { notFound } from 'next/navigation';
import { getT } from '../../../lib/i18n';
import { Header } from '../../../components/ui';
import Footer from '../../../components/Footer';
export const dynamic = 'force-dynamic';
const PAGES = {
  about: ['ഞങ്ങളെക്കുറിച്ച്', 'About us', [['RTOK (Real Taste of Kerala) കേരളത്തിലെ വീടുകളിലും നാട്ടിലും ഉണ്ടാക്കുന്ന ഉൽപ്പന്നങ്ങൾ വിൽക്കാനും വാങ്ങാനുമുള്ള ഇടമാണ്. METROMIUM-ന്റെ സംരംഭം.', 'RTOK (Real Taste of Kerala) is a place to buy and sell home-made and local products from Kerala. A venture of METROMIUM.']]],
  terms: ['നിബന്ധനകൾ', 'Terms of use', [['RTOK വിൽക്കുന്നവരെയും വാങ്ങുന്നവരെയും ബന്ധിപ്പിക്കുന്ന മാർക്കറ്റ്പ്ലേസാണ്. ഓരോ ഉൽപ്പന്നവും അതത് സെല്ലറാണ് ഉണ്ടാക്കി വിൽക്കുന്നത്.', 'RTOK is a marketplace connecting buyers and sellers. Each product is made and sold by its seller.'], ['ഉൽപ്പന്നത്തിന്റെ ഗുണനിലവാരം, വിവരണം, ആവശ്യമായ ലൈസൻസ് (ഭക്ഷണത്തിന് FSSAI) എന്നിവ സെല്ലറുടെ ഉത്തരവാദിത്തമാണ്.', 'The seller is responsible for quality, description and required licences (FSSAI for food).'], ['നിയമവിരുദ്ധമോ തെറ്റിദ്ധരിപ്പിക്കുന്നതോ ആയ ഉൽപ്പന്നങ്ങൾ നീക്കം ചെയ്യും.', 'Unlawful or misleading listings are removed.']]],
  privacy: ['സ്വകാര്യതാ നയം', 'Privacy policy', [['ഓർഡറിനായി പേര്, ഫോൺ നമ്പർ, വിലാസം എന്നിവ ശേഖരിക്കുന്നു. ഇവ ആ സാധനം അയക്കുന്ന സെല്ലർക്കും RTOK അഡ്മിനും കാണാം.', 'For an order we collect name, phone and address. The seller shipping it and the RTOK admin can see them.'], ['Google ഉപയോഗിച്ച് ലോഗിൻ ചെയ്യുമ്പോൾ പേരും ഇമെയിലും സൂക്ഷിക്കുന്നു. പാസ്‌വേഡ് ഞങ്ങൾക്ക് കിട്ടില്ല. സേവ് ചെയ്ത വിലാസങ്ങൾ അക്കൗണ്ടിൽ നിന്ന് നീക്കാം.', 'When you sign in with Google we keep your name and email. We never receive your password. You can remove saved addresses from your account.'], ['സെല്ലർ രജിസ്ട്രേഷനിൽ നൽകുന്ന വിവരങ്ങൾ കട നടത്താൻ ഉപയോഗിക്കുന്നു. വിവരങ്ങൾ വിൽക്കുന്നില്ല. നീക്കം ചെയ്യണമെങ്കിൽ ഞങ്ങൾക്ക് എഴുതുക.', 'Seller details are used to run the shop. We do not sell data. Write to us to have yours removed.']]],
  disclaimer: ['ഡിസ്ക്ലെയിമർ', 'Disclaimer', [['ഉൽപ്പന്ന വിവരങ്ങളും ചിത്രങ്ങളും സെല്ലർമാർ നൽകുന്നവയാണ്. അലർജി ഉള്ളവർ ചേരുവകൾ സെല്ലറോട് ചോദിച്ച് ഉറപ്പാക്കുക. സൗന്ദര്യ ഉൽപ്പന്നങ്ങൾ മരുന്നല്ല.', 'Product details and photos come from sellers. If you have allergies, confirm ingredients with the seller. Beauty products are not medicines.']]],
  refund: ['റീഫണ്ട് & ക്യാൻസലേഷൻ', 'Refund and cancellation', [['സാധനം അയക്കുന്നതിനു മുമ്പ് ഓർഡർ റദ്ദാക്കാൻ ഞങ്ങളെ വിളിക്കുക.', 'To cancel before the item is shipped, contact us.'], ['കേടായതോ തെറ്റായതോ ആയ സാധനം കിട്ടിയാൽ, കിട്ടിയ ഉടൻ “എന്റെ ഓർഡർ” പേജിൽ പരാതി രേഖപ്പെടുത്തുക. പരിശോധിച്ച് മാറ്റി നൽകുകയോ പണം തിരികെ നൽകുകയോ ചെയ്യും.', 'If an item arrives damaged or wrong, report it on the order tracking page at once. After checking, it is replaced or refunded.']]],
  delivery: ['ഡെലിവറി നയം', 'Delivery policy', [['ഓരോ സെല്ലറും സ്വന്തം സാധനം പാക്ക് ചെയ്ത് കൊറിയറിൽ അയക്കുന്നു. ട്രാക്കിങ് നമ്പർ “എന്റെ ഓർഡർ” പേജിൽ കാണാം.', 'Each seller packs and ships by courier. The tracking number appears on the order tracking page.'], ['ഡെലിവറി ചാർജ് ഓർഡർ ചെയ്യുന്നതിനു മുമ്പ് കാർട്ടിൽ കാണിക്കും.', 'The delivery charge is shown in the cart before you order.']]],
  contact: ['ബന്ധപ്പെടുക', 'Contact us', [['ഫോൺ: +91 22 6971 0846\nഇമെയിൽ: metromium@gmail.com\nMETROMIUM, Zion Arcade 40/2688 A, 1st Floor, Anchumana Temple Road, Kochi, Kerala', 'Phone: +91 22 6971 0846\nEmail: metromium@gmail.com\nMETROMIUM, Zion Arcade 40/2688 A, 1st Floor, Anchumana Temple Road, Kochi, Kerala']]],
};
export default async function Info({ params }) {
  const { page } = await params;
  if (!Object.hasOwn(PAGES, page)) notFound();
  const { lang, t } = await getT();
  const [ml, en, body] = PAGES[page];
  return (<><Header lang={lang} title={t(ml, en)} />
    <div className="sec">{body.map(([a, b], i) => <p key={i} style={{ margin: 0, fontSize: 13, lineHeight: 1.8, whiteSpace: 'pre-line' }}>{t(a, b)}</p>)}</div>
    <Footer t={t} /></>);
}
