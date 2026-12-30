import { q, hasDb } from './db';
import { sellPrice, json, GROUPS } from './util';
import { SAMPLES, sampleIn } from './samples';
import { getT } from './i18n';
function priced(p, pct) {
  const sizes = [{ unit: p.unit, amount: p.amount, mrp: p.mrp, ship: p.ship, stock: p.stock }, ...json(p.sizes, [])].map((v) => ({ unit: v.unit, stock: v.stock ?? p.stock, amount: v.amount, mrp: v.mrp, ship: v.ship ?? p.ship, price: sellPrice(v.amount, pct) }));
  return { ...p, price: sizes[0].price, sizes, specs: json(p.specs, {}) };
}
export async function commission() {
  if (!hasDb) return 10;
  const r = await q(`select value from settings where key='commission'`);
  return r.length ? Number(r[0].value) : 10;
}
const SEL = `select p.*, s.shop, s.district, s.place, s.fssai, s.story, s.pct, s.name maker, k.house, k.pincode,
 (select count(*)::int from photos f where f.product_id=p.id) photos,
 (select round(avg(stars),1)::float from reviews r where r.product_id=p.id and not r.hidden) rating,
 (select count(*)::int from reviews r where r.product_id=p.id and not r.hidden) reviews
 from products p join sellers s on s.id=p.seller_id left join seller_kyc k on k.seller_id=s.id where p.status='live' and s.status='live' and not p.hidden and not s.holiday`;
async function sampleList({ cats, text, sort, district }) {
  const { lang } = await getT(), find = (text || '').toLowerCase();
  // a search matches the name in either language
  const l = SAMPLES.filter((p) => (!cats || cats.includes(p.category)) && (!district || p.district === district) && (!find || [p, sampleIn(p, 'en')].some((x) => x.name.toLowerCase().includes(find))))
    .map((p) => sampleIn(p, lang));
  return sort ? [...l].sort((a, b) => (sort === 'low' ? a.price - b.price : b.price - a.price)) : l;
}
const anyLive = async () => hasDb && (await q(`select 1 from products p join sellers s on s.id=p.seller_id where p.status='live' and s.status='live' limit 1`)).length > 0;
export async function listProducts({ cat, text, sort, seller, district } = {}) {
  const cats = cat ? GROUPS[cat] || [cat] : null;
  if (!seller && !(await anyLive())) return sampleList({ cats, text, sort, district });
  if (!hasDb) return [];
  const pct = await commission(), where = [], a = [];
  if (cats) where.push(`p.category in (${cats.map((c) => { a.push(c); return '$' + a.length; }).join(',')})`);
  if (text) { a.push('%' + text + '%'); where.push(`(p.name ilike $${a.length} or s.shop ilike $${a.length} or s.district ilike $${a.length})`); }
  if (district) { a.push(district); where.push(`s.district=$${a.length}`); }
  if (seller) { a.push(seller); where.push(`p.seller_id=$${a.length}`); }
  const order = sort === 'low' ? 'p.amount asc' : sort === 'high' ? 'p.amount desc' : 'p.created desc';
  const rows = await q(`${SEL}${where.map((w) => ' and ' + w).join('')} order by ${order} limit 60`, a);
  return rows.map((p) => priced(p, p.pct ?? pct));
}
export async function getProduct(id) {
  if (!Number.isInteger(id)) return null;
  if (id < 0) {
    const s = SAMPLES.find((x) => x.id === id);
    return !s || (await anyLive()) ? null : sampleIn(s, (await getT()).lang);
  }
  if (!hasDb || id < 1) return null;
  const p = (await q(`${SEL} and p.id=$1`, [id]))[0];
  return p ? priced(p, p.pct ?? await commission()) : null;
}
