export const CATS = [
  ['honey', 'തേൻ', 'Honey', '#FBF0D2', '#C9820F'], ['food', 'സ്നാക്സ്', 'Snacks', '#F3E8D8', '#A06A2C'], ['grain', 'ധാന്യം & പൊടി', 'Grains & flours', '#F5EDD8', '#9A7B2E'], ['masala', 'മസാല', 'Masala', '#F8E3D3', '#B4531D'], ['oil', 'ഓയിൽ & നെയ്യ്', 'Oil & ghee', '#FBF3CF', '#B8920F'], ['pickle', 'അച്ചാർ', 'Pickles', '#F9E3DC', '#B83A22'],
  ['beauty', 'സൗന്ദര്യം', 'Beauty', '#F5E4F0', '#8A4B9C'], ['craft', 'കരകൗശലം', 'Crafts', '#E2EEF7', '#2F6F9F'], ['home', 'വീട്ടു സാധനം', 'Home', '#E2F2EA', '#3D7A52'],
  ['gift', 'ഗിഫ്റ്റ് ബോക്സ്', 'Gift box', '#FDE5E0', '#C8321E']];
export const FOOD = ['honey', 'food', 'pickle', 'grain', 'masala', 'oil'];
// 'otherf' is an unlisted food product; 'cf…' is a food category the admin added
export const isFoodCat = (k) => FOOD.includes(k) || k === 'otherf' || /^cf\d+$/.test(k);
export const isOther = (k) => k === 'other' || k === 'otherf';
export const DISTRICTS = ['Thiruvananthapuram','Kollam','Pathanamthitta','Alappuzha','Kottayam','Idukki','Ernakulam','Thrissur','Palakkad','Malappuram','Kozhikode','Wayanad','Kannur','Kasaragod'];
export const json = (s, d) => { try { return JSON.parse(s) ?? d; } catch { return d; } };
export const cat = (k) => CATS.find((c) => c[0] === k) || ['', 'മറ്റുള്ളവ', 'Other', '#EEF3EC', '#3D6A4A'];
// what a seller can say they sell, and which of these are food
export const SELLS = [['pickle', 'അച്ചാർ', 'Pickles'], ['grain', 'പൊടികൾ', 'Grains & flours'], ['masala', 'മസാല', 'Masala'], ['honey', 'തേൻ', 'Honey'], ['food', 'ഫുഡ്', 'Snacks'], ['oil', 'എണ്ണ', 'Oil & ghee'], ['beauty', 'ബ്യൂട്ടി', 'Beauty'], ['craft', 'ക്രാഫ്റ്റ്', 'Crafts'], ['home', 'ഹോം', 'Home'], ['gift', 'ഗിഫ്റ്റ്', 'Gifts'], ['other', '+ മറ്റുള്ളവ', '+ Other']];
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
// home page chips: a few broad groups that any new product fits into
export const GROUPS = { grain: ['grain'], masala: ['masala'], pickle: ['pickle'], snack: ['food'], oil: ['oil', 'honey'], beauty: ['beauty'], craft: ['craft'], home: ['home'], gift: ['gift'] };
