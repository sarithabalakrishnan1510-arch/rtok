import { q } from './db';
import { allCats } from './cats';
import { isFoodCat, isOther, clean, int, youtubeId } from './util';
import { requiredSlots } from './photoSlots';
import { PACKS, BEST, VEG, ALLERGENS, STORE, PRES, DAYS, NUTRI } from './options';

const known = (list, k) => (list.some((o) => o[0] === k) ? k : '');
const several = (list, all) => [...new Set(all.map(String))].filter((k) => known(list, k));

// returns an error code, or '' when the product is saved
// with `id`, changes that product instead, as long as it is still waiting for approval
export async function createProduct(f, sid, fssai, status, id, only = 'pending,rejected') {
  const name = clean(f.get('name'), 80), unit = clean(f.get('unit'), 30), description = clean(f.get('description'), 1500);
  const amount = int(f.get('amount'), 1, 100000), ship = int(f.get('ship'), 0, 5000), mrp = int(f.get('mrp') || 0, 0, 200000), stock = int(f.get('stock') || 0, 0, 10000);
  const link = clean(f.get('video'), 200), video = youtubeId(link);
  let category = clean(f.get('category'));
  const what = clean(f.get('what'), 40), edible = clean(f.get('edible'));
  if (category === 'other') {
    if (!what || !['yes', 'no'].includes(edible)) return 'bad';
    category = edible === 'yes' ? 'otherf' : 'other';
  } else if (isOther(category)) return 'bad';
  const sizes = [];
  for (const i of [2, 3]) {
    const u = clean(f.get('unit' + i), 30), a = int(f.get('amount' + i) || 0, 0, 100000), m = int(f.get('mrp' + i) || 0, 0, 200000);
    if (!u && !a && !m) continue;
    if (!u || !a || !m) return 'bad';
    const h = int(f.get('ship' + i) || f.get('ship'), 0, 5000);
    if (h === null) return 'bad';
    const n = int(f.get('stock' + i) || 0, 0, 10000);
    if (n === null) return 'bad';
    sizes.push({ unit: u, amount: a, mrp: m, ship: h, stock: n });
  }
  if (sizes.length && !unit) return 'bad';
  const info = { ingredients: clean(f.get('ingredients'), 200), pack: known(PACKS, clean(f.get('pack'))) };
  if (isOther(category)) info.what = what;
  if (f.get('mto') === 'on') {
    info.days = known(DAYS, clean(f.get('days')));
    if (!info.days) return 'bad';
  }
  if (isFoodCat(category)) {
    Object.assign(info, { pres: known(PRES, clean(f.get('pres'))), best: known(BEST, clean(f.get('best'))), veg: known(VEG, clean(f.get('veg'))), allergens: several(ALLERGENS, f.getAll('allergen')), store: several(STORE, f.getAll('store')),
      nutri: Object.fromEntries(NUTRI.map(([k]) => [k, clean(f.get('n_' + k), 10)]).filter(([, v]) => /^\d+(\.\d+)?$/.test(v))) });
    if (!info.best || !info.veg || !info.pres || !info.ingredients || !unit) return 'bad';
  }
  const specs = JSON.stringify(info);
  if (!name || !(isOther(category) || (await allCats()).some((c) => c[0] === category)) || amount === null || ship === null || !mrp || stock === null) return 'bad';
  if (link && !video) return 'video';
  if (isFoodCat(category) && !fssai) return 'fssai';
  const jpeg = (d) => { const m = String(d).match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/); return m && m[1].length < 900000 ? m[1] : null; };
  const slots = [0, 1, 2, 3, 4, 5].map((i) => jpeg(f.get('photo' + i)));
  if (requiredSlots(isFoodCat(category)).some((i) => !slots[i])) return 'photo';
  const photos = slots.filter(Boolean);
  const vals = [sid, name, category, unit, amount, mrp, ship, stock, f.get('mto') === 'on', description, video, JSON.stringify(sizes), specs, status];
  const [p] = id
    ? await q(`update products set name=$2, category=$3, unit=$4, amount=$5, mrp=$6, ship=$7, stock=$8, made_to_order=$9, description=$10, sizes=$11, specs=$12 where id=$13 and seller_id=$1 and status = any(string_to_array($14, ',')) returning id`,
      [...vals.slice(0, 10), vals[11], vals[12], id, only])
    : await q(`insert into products(seller_id,name,category,unit,amount,mrp,ship,stock,made_to_order,description,video,sizes,specs,status) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) returning id`, vals);
  if (!p) return 'bad';
  if (id) await q('delete from photos where product_id=$1', [p.id]);
  for (let i = 0; i < photos.length; i++) await q(`insert into photos(product_id,n,mime,data) values($1,$2,'image/jpeg',$3)`, [p.id, i, photos[i]]);
  return '';
}
