import { cookies } from 'next/headers';
export async function getT() {
  const lang = (await cookies()).get('lang')?.value === 'en' ? 'en' : 'ml';
  return { lang, t: (ml, en) => (lang === 'en' ? en : ml) };
}
