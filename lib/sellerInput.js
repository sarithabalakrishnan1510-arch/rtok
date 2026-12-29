// the seller form is read and checked the same way whether the seller or the admin sends it
import { DISTRICTS, FOOD, SELLS, DOCS, clean, phone } from './util';

export function readSeller(f, { fallbackName = '', have = [], needDocs = true } = {}) {
  const v = (k, max = 80) => clean(f.get(k), max);
  const code = (k) => v(k, 40).replace(/[\s-]/g, '').toUpperCase();
  const name = v('name') || fallbackName, shop = v('shop'), ph = phone(f.get('phone')), wa = f.get('whatsapp') ? phone(f.get('whatsapp')) : '';
  const cats = [...new Set(f.getAll('cats').map(String))].filter((k) => SELLS.some((c) => c[0] === k));
  const other = cats.includes('other') ? v('other', 40) : '';
  const house = v('house', 150), place = v('place'), district = v('district'), pincode = v('pincode', 6);
  const pan = code('pan'), gstType = f.get('gstType') === 'enrol' ? 'enrol' : 'gstin', gst = code('gst'), fssai = code('fssai');
  const accName = v('accName'), accNo = code('accNo'), accNo2 = code('accNo2'), ifsc = code('ifsc'), upi = v('upi');
  if (!shop) return { err: 'shop' };
  if (!ph || (f.get('whatsapp') && !wa)) return { err: 'phone' };
  if (!cats.length || (cats.includes('other') && !other)) return { err: 'cats' };
  if (!house || !place || !DISTRICTS.includes(district) || !/^\d{6}$/.test(pincode)) return { err: 'addr' };
  if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(pan)) return { err: 'pan' };
  if (!/^[A-Z0-9]{15}$/.test(gst)) return { err: 'gst' };
  const food = cats.some((c) => FOOD.includes(c));
  if ((food && !fssai) || (fssai && !/^\d{14}$/.test(fssai))) return { err: 'fssai' };
  if (!accName || !/^\d{9,18}$/.test(accNo)) return { err: 'acc' };
  if (accNo !== accNo2) return { err: 'acc2' };
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) return { err: 'ifsc' };
  if (upi && !/^[\w.\-]{2,}@[A-Za-z][\w.\-]+$/.test(upi)) return { err: 'upi' };
  const docs = {};
  for (const k of DOCS) {
    const m = String(f.get('doc_' + k) || '').match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/);
    if (m && m[1].length < 900000) docs[k] = m[1];
  }
  if (needDocs && ['pan', 'cheque', 'address', 'sign'].some((k) => !docs[k] && !have.includes(k))) return { err: 'docs' };
  return { name, shop, ph, wa, cats, other, house, place, district, pincode, pan, gstType, gst, fssai, accName, accNo, ifsc, upi, story: v('story', 600), docs };
}

// one statement: the seller, the private details and the photos are saved together or not at all.
// `head` inserts or updates the sellers row and returns its id; it uses $1..$9
export const sellerArgs = (x, ninth) => [x.name, x.shop, x.ph, x.district, x.place, x.fssai, x.gst, x.story, ninth];
export function sellerSql(head, x, args) {
  args.push(x.wa || '', JSON.stringify(x.cats), x.other, x.house, x.pincode, x.pan, x.gstType, x.accName, x.accNo, x.ifsc, x.upi);
  const n = args.length - 10;
  const at = (i) => '$' + (n + i);
  const kyc = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(at);
  const rows = Object.entries(x.docs).map(([k, d]) => { args.push(k, d); return `($${args.length - 1}::text,$${args.length}::text)`; });
  return `with s as (${head}),
    k as (insert into seller_kyc(seller_id,whatsapp,cats,other_cat,house,pincode,pan,gst_type,acc_name,acc_no,ifsc,upi) select id,${kyc.join(',')} from s
      on conflict(seller_id) do update set whatsapp=excluded.whatsapp,cats=excluded.cats,other_cat=excluded.other_cat,house=excluded.house,pincode=excluded.pincode,pan=excluded.pan,gst_type=excluded.gst_type,acc_name=excluded.acc_name,acc_no=excluded.acc_no,ifsc=excluded.ifsc,upi=excluded.upi)${rows.length ? `,
    d as (insert into seller_docs(seller_id,kind,data) select s.id, x.kind, x.data from s, (values ${rows.join(',')}) as x(kind,data) on conflict(seller_id,kind) do update set data=excluded.data)` : ''}
    select id from s`;
}
