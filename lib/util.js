export const CATS = [
  ['food', 'സ്നാക്സ്', 'Snacks', '#F3E8D8', '#A06A2C'],
  ['spice', 'സുഗന്ധ വ്യഞ്ജനങ്ങൾ', 'Spices', '#E6F0DC', '#55752C'],
  ['masala', 'മസാല', 'Masala', '#F8E3D3', '#B4531D'],
  ['pickle', 'അച്ചാർ', 'Pickles', '#F9E3DC', '#B83A22'],
  ['sweet', 'സ്വീറ്റ്സ്', 'Sweets', '#FBE6EC', '#B04A6A'],
  ['oil', 'എണ്ണ, നെയ്യ്', 'Oil & ghee', '#FBF3CF', '#B8920F'],
  ['tea', 'ചായ, കാപ്പിപ്പൊടി', 'Tea & coffee', '#EFE4DA', '#7A4E2D'],
  ['flour', 'പൊടികൾ', 'Flours', '#F4F0E2', '#8C7A55'],
  ['grain', 'ധാന്യങ്ങൾ', 'Grains', '#F5EDD8', '#9A7B2E'],
  ['honey', 'തേൻ', 'Honey', '#FBF0D2', '#C9820F'],
  ['dryfruit', 'ഡ്രൈ ഫ്രൂട്ട്സ്', 'Dry fruits', '#F4E6D4', '#935F25'],
  ['cake', 'കേക്ക്', 'Cake', '#F7E5DA', '#9C5A34'],
  ['fish', 'ഡ്രൈ ഫിഷ്', 'Dry fish', '#E3EAF2', '#44658A'],
  ['millet', 'മില്ലറ്റ്സ്', 'Millets', '#F3EFD6', '#8A7A24'],
  ['drink', 'സോഫ്റ്റ് ഡ്രിങ്ക്സ്', 'Soft drinks', '#E0F0F5', '#2A7D94'],
  ['beauty', 'ബ്യൂട്ടി', 'Beauty', '#F5E4F0', '#8A4B9C'],
  ['clean', 'ക്ലീനിങ്', 'Cleaning', '#DEF1EE', '#2C8078'],
  ['home', 'ഹൗസ്ഹോൾഡ്', 'Household', '#E2F2EA', '#3D7A52'],
  ['craft', 'കരകൗശലം', 'Crafts', '#E2EEF7', '#2F6F9F'],
  ['gift', 'ഗിഫ്റ്റ് ബോക്സ്', 'Gift box', '#FDE5E0', '#C8321E'],];
export const FOOD = ['food', 'sweet', 'cake', 'pickle', 'grain', 'flour', 'masala', 'spice', 'honey', 'oil', 'drink', 'tea', 'fish', 'dryfruit', 'millet'];
// 'otherf' is an unlisted food product; 'cf…' is a food category the admin added
export const isFoodCat = (k) => FOOD.includes(k) || k === 'otherf' || /^cf\d+$/.test(k);
export const isOther = (k) => k === 'other' || k === 'otherf';
export const DISTRICTS = ['Thiruvananthapuram','Kollam','Pathanamthitta','Alappuzha','Kottayam','Idukki','Ernakulam','Thrissur','Palakkad','Malappuram','Kozhikode','Wayanad','Kannur','Kasaragod'];
export const json = (s, d) => { try { return JSON.parse(s) ?? d; } catch { return d; } };
export const cat = (k) => CATS.find((c) => c[0] === k) || ['', 'മറ്റുള്ളവ', 'Other', '#EEF3EC', '#3D6A4A'];
// what a seller can say they sell, and which of these are food
export const SELLS = [...CATS.map((c) => c.slice(0, 3)), ['other', '+ മറ്റുള്ളവ', '+ Other']];
export const DOCS = ['fssai', 'pan', 'cheque', 'address', 'sign'];
// seller says what they want to receive; the site adds commission
export const sellPrice = (amount, pct) => Math.ceil((amount * (100 + pct)) / 100);
export function youtubeId(url) {
  const m = String(url || '').trim().match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#/].*)?$/);
  return m ? m[1] : '';
}
export const clean = (v, max = 200) => String(v ?? '').trim().slice(0, max);
export const int = (v, min, max) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= min && n <= max ? n : null; };
export const phone = (v) => { const d = String(v || '').replace(/\D/g, '').slice(-10); return /^[6-9]\d{9}$/.test(d) ? d : ''; };
// home page filter: one chip for each category ('snack' is the old name of the 'food' chip)
export const GROUPS = { ...Object.fromEntries(CATS.map((c) => [c[0], [c[0]]])), snack: ['food'], other: ['other', 'otherf'] };
