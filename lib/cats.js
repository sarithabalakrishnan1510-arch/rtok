import { q, hasDb } from './db';
import { CATS } from './util';
// built-in categories plus the ones the admin has approved
export async function customCats() {
  if (!hasDb) return [];
  return (await q('select id, ml, en from categories order by id')).map((c) => ['c' + c.id, c.ml, c.en || c.ml, '#EEF3EC', '#3D6A4A']);
}
export const allCats = async () => [...CATS, ...(await customCats())];
