import { q } from './db';
import { allCats } from './cats';
import { FOOD, clean, int, youtubeId } from './util';

// returns an error code, or '' when the product is saved
export async function createProduct(f, sid, fssai, status) {
  const name = clean(f.get('name'), 80), category = clean(f.get('category')), unit = clean(f.get('unit'), 30), description = clean(f.get('description'), 1500);
  const amount = int(f.get('amount'), 1, 100000), ship = int(f.get('ship'), 0, 5000), mrp = int(f.get('mrp') || 0, 0, 200000), stock = int(f.get('stock') || 0, 0, 10000);
  const link = clean(f.get('video'), 200), video = youtubeId(link);
  const sizes = [];
  for (const i of [2, 3]) {
    const u = clean(f.get('unit' + i), 30), a = int(f.get('amount' + i) || 0, 0, 100000), m = int(f.get('mrp' + i) || 0, 0, 200000);
    if (u && a && m !== null) sizes.push({ unit: u, amount: a, mrp: m });
  }
  if (sizes.length && !unit) return 'bad';
  const specs = JSON.stringify({ ingredients: clean(f.get('ingredients'), 200), pack: clean(f.get('pack'), 80), best: clean(f.get('best'), 80) });
  if (!name || !(await allCats()).some((c) => c[0] === category) || amount === null || ship === null || mrp === null || stock === null) return 'bad';
  if (link && !video) return 'video';
  if (FOOD.includes(category) && !fssai) return 'fssai';
  const photos = [];
  for (const d of f.getAll('photo').slice(0, 3)) {
    const m = String(d).match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/);
    if (m && m[1].length < 900000) photos.push(m[1]);
  }
  if (!photos.length) return 'photo';
  const [p] = await q(`insert into products(seller_id,name,category,unit,amount,mrp,ship,stock,made_to_order,description,video,sizes,specs,status) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) returning id`,
    [sid, name, category, unit, amount, mrp, ship, stock, f.get('mto') === 'on', description, video, JSON.stringify(sizes), specs, status]);
  for (let i = 0; i < photos.length; i++) await q(`insert into photos(product_id,n,mime,data) values($1,$2,'image/jpeg',$3)`, [p.id, i, photos[i]]);
  return '';
}
