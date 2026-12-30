import { q } from './db';
import { json } from './util';

// a saved product put back into the shape the add-product form works with
export async function editData(p) {
  const info = json(p.specs, {}), food = p.category === 'otherf';
  const sizes = [{ unit: p.unit, amount: p.amount, mrp: p.mrp, ship: p.ship, stock: p.stock }, ...json(p.sizes, [])];
  const v = { name: p.name, stock: String(p.stock), description: p.description, ingredients: info.ingredients || '', what: info.what || '' };
  sizes.forEach((s, i) => {
    const n = i ? i + 1 : '', m = String(s.unit).match(/^([\d.]+)\s*(\S+)$/);
    Object.assign(v, { ['num' + n]: m?.[1] || '', ['kind' + n]: m?.[2] || 'g', ['amount' + n]: String(s.amount), ['mrp' + n]: String(s.mrp), ['ship' + n]: String(s.ship ?? p.ship), ['stock' + n]: String(s.stock ?? p.stock) });
  });
  for (const [k, x] of Object.entries(info.nutri || {})) v['n_' + k] = x;
  const pics = (await q('select data from photos where product_id=$1 order by n', [p.id])).map((x) => 'data:image/jpeg;base64,' + x.data);
  const photos = Array(6).fill('');
  // food needs the first and third places filled
  const at = (food || !['other', 'beauty', 'clean', 'craft', 'home', 'gift'].includes(p.category)) && pics.length === 2 ? [0, 2] : pics.map((_, i) => i);
  pics.forEach((x, i) => { photos[at[i]] = x; });
  const other = p.category === 'other' || p.category === 'otherf';
  return { step: 1, category: other ? 'other' : p.category, edible: other ? (p.category === 'otherf' ? 'yes' : 'no') : '', photos, sizes: sizes.length, pack: info.pack || '', best: info.best || '', veg: info.veg || '', pres: info.pres || '',
    allergens: info.allergens || [], store: info.store || [], mto: p.made_to_order, days: info.days || '', v };
}
