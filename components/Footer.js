import { sellerLink } from '../lib/seller';
const EMAIL = 'metromium@gmail.com';
const PAGES = [['about', 'ഞങ്ങളെക്കുറിച്ച്', 'About us'], ['terms', 'നിബന്ധനകൾ', 'Terms'], ['privacy', 'സ്വകാര്യതാ നയം', 'Privacy'], ['disclaimer', 'ഡിസ്ക്ലെയിമർ', 'Disclaimer'], ['refund', 'റീഫണ്ട് & ക്യാൻസലേഷൻ', 'Refund & cancellation'], ['delivery', 'ഡെലിവറി നയം', 'Delivery policy'], ['contact', 'ബന്ധപ്പെടുക', 'Contact us']];
export default async function Footer({ t }) {
  const sell = await sellerLink(t);
  return (<footer className="sitefoot"><details>
    <summary>A venture of <b>METRO<i>MIUM</i></b></summary>
    <div className="fc">
      <p><a href="tel:+912269710846"><b>+91 22 6971 0846</b></a></p>
      <p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      <p>RTOK – a venture of METROMIUM (Proprietorship)<br />Zion Arcade 40/2688 A, 1st Floor<br />Anchumana Temple Road, Kochi<br />Kerala</p>
      <hr />
      <a className="join" href="/seller">{sell.join}</a>
      <div className="lk">{PAGES.map(([k, ml, en]) => <a key={k} href={`/info/${k}`}>{t(ml, en)}</a>)}</div>
      <p>GSTIN: <b>32BOZPS8892A1Z7</b></p>
    </div>
  </details></footer>);
}
