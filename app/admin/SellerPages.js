// add a seller, change a seller's details, add a product for a seller
import { q } from '../../lib/db';
import { commission } from '../../lib/data';
import { allCats } from '../../lib/cats';
import { DISTRICTS, FOOD, SELLS, json } from '../../lib/util';
import SellerForm from '../../components/SellerForm';
import ProductForm from '../../components/ProductForm';
import Msg from '../../components/Msg';
import { productText } from '../../lib/productText';
import { adminAddSeller, adminEditSeller, adminAddProduct } from '../adminActions';

const Page = ({ title, sub, t, m, children }) => (<div className="dash"><div className="dtop"><div className="row" style={{ justifyContent: 'flex-start', gap: 10 }}><a className="dic" href="/admin?tab=sellers" aria-label={t('തിരികെ', 'Back')}>‹</a><div><h1>{title}</h1><small>{sub}</small></div></div></div>
  <div className="dwrap"><Msg m={m} t={t} /><div className="dc" style={{ padding: 0, overflow: 'hidden' }}>{children}</div></div></div>);

export default async function SellerPages({ sp, lang, t }) {
  const id = Number(sp.edit || sp.product) || 0;
  const [s] = id ? await q(`select s.*, coalesce(nullif(c.email,''), s.invite_email) email from sellers s left join customers c on c.id=s.customer_id where s.id=$1`, [id]) : [];
  const form = { lang, sells: SELLS, food: FOOD, districts: DISTRICTS };
  if (sp.add) return (<Page title={t('സെല്ലറെ ചേർക്കുക', 'Add seller')} sub={t('അഡ്മിൻ പൂരിപ്പിക്കുന്നു', 'Filled by admin')} t={t} m={sp.m}>
    <SellerForm {...form} action={adminAddSeller} mode="add" name="" email="" /></Page>);
  if (!s) return <Page title={t('സെല്ലർമാർ', 'Sellers')} sub="" t={t} m={sp.m}><div className="sec">{t('ആരുമില്ല.', 'Nobody here.')}</div></Page>;
  if (sp.product) {
    const pct = s.pct ?? await commission();
    return (<Page title={t('ഉൽപ്പന്നം ചേർക്കുക', 'Add product')} sub={s.shop} t={t} m={sp.m}>
      <ProductForm action={adminAddProduct} draft={'admin' + s.id} seller={s.id} pct={pct} cats={(await allCats()).map((c) => [c[0], t(c[1], c[2])])} L={{ ...productText(t), amount: t('സെല്ലർക്ക് കിട്ടേണ്ട തുക ₹', 'Seller’s price ₹'), save: t('സൈറ്റിൽ ചേർക്കൂ', 'Add to site') }} /></Page>);
  }
  const [k] = await q('select * from seller_kyc where seller_id=$1', [s.id]);
  const have = (await q('select kind from seller_docs where seller_id=$1', [s.id])).map((d) => d.kind);
  const old = { name: s.name, phone: s.phone, shop: s.shop, story: s.story, place: s.place, district: s.district, gst: s.gst, fssai: s.fssai,
    ...(k && { whatsapp: k.whatsapp, cats: json(k.cats, []), other: k.other_cat, house: k.house, pincode: k.pincode, pan: k.pan, gstType: k.gst_type, accName: k.acc_name, accNo: k.acc_no, accNo2: k.acc_no, ifsc: k.ifsc, upi: k.upi }) };
  return (<Page title={t('സെല്ലർ വിവരം തിരുത്തുക', 'Edit seller')} sub={s.shop} t={t} m={sp.m}>
    <SellerForm {...form} action={adminEditSeller} mode="edit" name={s.name} email={s.email} old={old} have={have} sid={s.id} /></Page>);
}
