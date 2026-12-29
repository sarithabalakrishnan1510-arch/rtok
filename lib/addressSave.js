import { q } from './db';
import { addresses } from './customer';
import { TYPES, MAX_ADDRESSES } from './address';
import { DISTRICTS, clean, phone } from './util';

export const addrFrom = (f) => {
  const a = { type: clean(f.get('type'), 10), buyer: clean(f.get('buyer'), 80), phone: phone(f.get('phone')), house: clean(f.get('house'), 80), street: clean(f.get('street'), 100),
    area: clean(f.get('area'), 80), landmark: clean(f.get('landmark'), 80), city: clean(f.get('city'), 60), district: clean(f.get('district'), 30), pincode: clean(f.get('pincode'), 6) };
  if (!TYPES.some((x) => x[0] === a.type)) a.type = 'home';
  if (!a.buyer || !a.phone || !a.house || !a.area || !a.city || !DISTRICTS.includes(a.district) || !/^\d{6}$/.test(a.pincode)) return null;
  a.address = [a.house, a.street, a.area, a.landmark && `Near ${a.landmark}`, a.city, a.district].filter(Boolean).join(', ');
  return a;
};
const COLS = ['type', 'buyer', 'phone', 'house', 'street', 'area', 'landmark', 'city', 'district', 'pincode', 'address'];
// the newest "created" one is used on the home page and in the cart
export async function saveAddress(cid, a, id) {
  const list = await addresses(cid);
  const old = list.find((x) => x.id === id) || list.find((x) => x.buyer === a.buyer && x.phone === a.phone && x.address === a.address && x.pincode === a.pincode);
  const vals = COLS.map((c) => a[c]);
  if (old) await q(`update addresses set ${COLS.map((c, i) => `${c}=$${i + 1}`).join(', ')}${id ? '' : ', created=now()'} where id=$${COLS.length + 1} and customer_id=$${COLS.length + 2}`, [...vals, old.id, cid]);
  else if (list.length < MAX_ADDRESSES) await q(`insert into addresses(${COLS.join(',')},customer_id) values(${COLS.map((c, i) => `$${i + 1}`).join(',')},$${COLS.length + 1})`, [...vals, cid]);
  else return false;
  return true;
}
