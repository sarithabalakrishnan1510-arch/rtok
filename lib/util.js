export const CATS = [
  ['honey', 'തേൻ', 'Honey', '#FBF0D2', '#C9820F'], ['food', 'ഭക്ഷണം', 'Food', '#F3E8D8', '#A06A2C'], ['pickle', 'അച്ചാർ', 'Pickles', '#F9E3DC', '#B83A22'],
  ['beauty', 'സൗന്ദര്യം', 'Beauty', '#F5E4F0', '#8A4B9C'], ['craft', 'കരകൗശലം', 'Crafts', '#E2EEF7', '#2F6F9F'], ['home', 'വീട്ടു സാധനം', 'Home', '#E2F2EA', '#3D7A52'],
  ['gift', 'ഗിഫ്റ്റ് ബോക്സ്', 'Gift box', '#FDE5E0', '#C8321E']];
export const FOOD = ['honey', 'food', 'pickle'];
export const DISTRICTS = ['Thiruvananthapuram','Kollam','Pathanamthitta','Alappuzha','Kottayam','Idukki','Ernakulam','Thrissur','Palakkad','Malappuram','Kozhikode','Wayanad','Kannur','Kasaragod'];
export const json = (s, d) => { try { return JSON.parse(s) ?? d; } catch { return d; } };
export const cat = (k) => CATS.find((c) => c[0] === k) || CATS[0];
// seller says what they want to receive; the site adds commission
export const sellPrice = (amount, pct) => Math.ceil(amount * (1 + pct / 100));
export function youtubeId(url) {
  const m = String(url || '').trim().match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#/].*)?$/);
  return m ? m[1] : '';
}
export const clean = (v, max = 200) => String(v ?? '').trim().slice(0, max);
export const int = (v, min, max) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= min && n <= max ? n : null; };
export const phone = (v) => { const d = String(v || '').replace(/\D/g, '').slice(-10); return /^[6-9]\d{9}$/.test(d) ? d : ''; };
// home page chips: a few broad groups that any new product fits into
export const GROUPS = { eat: ['honey', 'food', 'pickle'], beauty: ['beauty'], craft: ['craft', 'gift'], home: ['home'] };
