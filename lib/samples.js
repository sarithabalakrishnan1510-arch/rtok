// Shown only while there are no real products. Cannot be ordered.
const RAW = [
  ['ശുദ്ധമായ വന തേൻ · 500g', 'honey', 385, 450, 'Wayanad', ['250g', '500g', '1kg'], 'തേൻ', 'ഗ്ലാസ് ഭരണി', '12 മാസം'],
  ['നാടൻ മാങ്ങ അച്ചാർ · 400g', 'pickle', 165, 200, 'Kottayam', ['200g', '400g', '1kg'], 'മാങ്ങ, മുളകുപൊടി, ഉലുവ, കായം, എണ്ണ, ഉപ്പ്', 'ഗ്ലാസ് ഭരണി', '6 മാസം'],
  ['ഏത്തക്ക ചിപ്സ് · 500g', 'food', 220, 260, 'Palakkad', ['250g', '500g', '1kg'], 'ഏത്തക്ക, വെളിച്ചെണ്ണ, ഉപ്പ്', 'സീൽ ചെയ്ത പാക്കറ്റ്', '2 മാസം'],
  ['കോഴിക്കോടൻ ഹൽവ · 500g', 'food', 240, 280, 'Kozhikode', ['250g', '500g', '1kg'], 'മൈദ, ശർക്കര, വെളിച്ചെണ്ണ, കശുവണ്ടി', 'ബോക്സ്', '2 ആഴ്ച'],
  ['വീട്ടിലെ ഗരം മസാല · 200g', 'masala', 145, 170, 'Idukki', ['100g', '200g', '500g'], 'ഏലം, ഗ്രാമ്പൂ, കറുവപ്പട്ട, പെരുംജീരകം, കുരുമുളക്', 'സീൽ ചെയ്ത പാക്കറ്റ്', '6 മാസം'],
  ['ആര്യവേപ്പ് സോപ്പ് · 3 എണ്ണം', 'beauty', 180, 225, 'Thrissur', ['1 എണ്ണം', '3 എണ്ണം', '6 എണ്ണം'], 'വെളിച്ചെണ്ണ, ആര്യവേപ്പ്', 'പേപ്പർ കവർ', '12 മാസം'],
  ['ഹെർബൽ കാച്ചെണ്ണ · 200ml', 'beauty', 210, 250, 'Ernakulam', ['100ml', '200ml', '500ml'], 'വെളിച്ചെണ്ണ, ചെമ്പരത്തി, കറിവേപ്പില', 'കുപ്പി', '12 മാസം'],
  ['ചിരട്ട ബൗൾ (കൈപ്പണി)', 'craft', 299, 399, 'Alappuzha', null, 'ചിരട്ട', 'ബോക്സ്', ''],
];
const FACTOR = [0.55, 1, 1.9];
export const SAMPLES = RAW.map(([name, category, price, mrp, district, units, ingredients, pack, best], i) => {
  // the middle size is the listed price
  const sizes = units ? units.map((unit, n) => ({ unit, price: Math.round(price * FACTOR[n]), mrp: Math.round(mrp * FACTOR[n]) })) : [{ unit: '', price, mrp }];
  return { id: -(i + 1), name, category, price, mrp, district, amount: price, ship: 0, unit: units ? units[1] : '', sizes, start: units ? 1 : 0, specs: { ingredients, pack, best }, stock: 0, made_to_order: false, shop: 'RTOK സാമ്പിൾ', seller_id: 0, rating: null, reviews: 0, photos: 0, video: '', place: '', fssai: '[നമ്പർ]', story: '', description: 'ഇത് ഒരു സാമ്പിൾ ഉൽപ്പന്നമാണ്. സെല്ലർ എഴുതുന്ന വിവരണം ഇവിടെ വരും. ഓർഡർ ചെയ്യാൻ കഴിയില്ല.', sample: true, img: `/samples/${i + 1}.jpg`, imgs: [`/samples/${i + 1}.jpg`] };
});

// English wording of the same samples: name, sizes, ingredients, pack, best before
const EN = [
  ['Pure forest honey · 500g', null, 'Honey', 'Glass jar', '12 months'],
  ['Nadan mango pickle · 400g', null, 'Mango, chilli powder, fenugreek, asafoetida, oil, salt', 'Glass jar', '6 months'],
  ['Banana chips · 500g', null, 'Nendran banana, coconut oil, salt', 'Sealed packet', '2 months'],
  ['Kozhikode halwa · 500g', null, 'Maida, jaggery, coconut oil, cashew', 'Box', '2 weeks'],
  ['Home-made garam masala · 200g', null, 'Cardamom, clove, cinnamon, fennel, pepper', 'Sealed packet', '6 months'],
  ['Neem soap · pack of 3', ['1 pc', '3 pcs', '6 pcs'], 'Coconut oil, neem', 'Paper wrap', '12 months'],
  ['Herbal hair oil · 200ml', null, 'Coconut oil, hibiscus, curry leaves', 'Bottle', '12 months'],
  ['Coconut shell bowl (handmade)', null, 'Coconut shell', 'Box', ''],
];
export function sampleIn(p, lang) {
  if (lang !== 'en') return p;
  const [name, units, ingredients, pack, best] = EN[-p.id - 1];
  const sizes = units ? p.sizes.map((v, i) => ({ ...v, unit: units[i] })) : p.sizes;
  return { ...p, name, sizes, unit: sizes[p.start].unit, specs: { ingredients, pack, best }, shop: 'RTOK Sample', fssai: '[number]', description: 'This is a sample product. The seller\'s description will appear here. It cannot be ordered.' };
}
