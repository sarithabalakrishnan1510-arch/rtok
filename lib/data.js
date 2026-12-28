import { q, hasDb } from './db';
import { sellPrice, json } from './util';
function priced(p, pct) {
  const sizes = [{ unit: p.unit, amount: p.amount, mrp: p.mrp }, ...json(p.sizes, [])].map((v) => ({ unit: v.unit, amount: v.amount, mrp: v.mrp, price: sellPrice(v.amount, pct) }));
  return { ...p, price: sizes[0].price, sizes, specs: json(p.specs, {}) };
}
export async function commission() {
  if (!hasDb) return 10;
  const r = await q(`select value from settings where key='commission'`);
  return r.length ? Number(r[0].value) : 10;
}
const SAMPLE = [['കാട്ടുതേൻ 500g', 'honey', 320, 420, 50, 'Wayanad'], ['മാങ്ങാ അച്ചാർ 250g', 'pickle', 127, 170, 40, 'Thrissur'], ['വെളിച്ചെണ്ണ 500ml', 'food', 200, 260, 50, 'Kozhikode'], ['ഹെർബൽ സോപ്പ്', 'beauty', 82, 110, 40, 'Ernakulam']]
  .map(([name, category, amount, mrp, ship, district], i) => ({ id: -(i + 1), name, category, amount, mrp, ship, district, unit: '', sizes: '[]', specs: '{}', stock: 5, shop: 'Sample', seller_id: 0, rating: null, reviews: 0, photos: 0, video: '', description: 'സാമ്പിൾ ഉൽപ്പന്നം', sample: true }));
const SEL = `select p.*, s.shop, s.district, s.place, s.fssai, s.story,
 (select count(*)::int from photos f where f.product_id=p.id) photos,
 (select round(avg(stars),1)::float from reviews r where r.product_id=p.id) rating,
 (select count(*)::int from reviews r where r.product_id=p.id) reviews
 from products p join sellers s on s.id=p.seller_id where p.status='live' and s.status='live'`;
export async function listProducts({ cat, text, sort, seller, district } = {}) {
  const pct = await commission();
  let rows;
  if (!hasDb) rows = SAMPLE.filter((p) => (!cat || p.category === cat) && (!district || p.district === district) && (!text || p.name.toLowerCase().includes(text.toLowerCase())));
  else {
    const where = [], a = [];
    if (cat) { a.push(cat); where.push(`p.category=$${a.length}`); }
    if (text) { a.push('%' + text + '%'); where.push(`(p.name ilike $${a.length} or s.shop ilike $${a.length} or s.district ilike $${a.length})`); }
    if (district) { a.push(district); where.push(`s.district=$${a.length}`); }
    if (seller) { a.push(seller); where.push(`p.seller_id=$${a.length}`); }
    const order = sort === 'low' ? 'p.amount asc' : sort === 'high' ? 'p.amount desc' : 'p.created desc';
    rows = await q(`${SEL}${where.map((w) => ' and ' + w).join('')} order by ${order} limit 60`, a);
  }
  return rows.map((p) => priced(p, pct));
}
export async function getProduct(id) {
  const pct = await commission();
  const p = !hasDb ? SAMPLE.find((x) => x.id === id) : (Number.isInteger(id) && id > 0 ? (await q(`${SEL} and p.id=$1`, [id]))[0] : null);
  return p ? priced(p, pct) : null;
}
