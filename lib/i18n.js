import { cookies } from 'next/headers';
export async function getT() {
  // English unless the person picks Malayalam
  const lang = (await cookies()).get('rtok_lang')?.value === 'ml' ? 'ml' : 'en';
  return { lang, t: (ml, en) => (lang === 'en' ? en : ml) };
}
