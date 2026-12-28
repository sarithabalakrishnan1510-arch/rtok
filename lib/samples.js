// Shown only while there are no real products. Cannot be ordered.
export const SAMPLES = [
  ['ശുദ്ധമായ വന തേൻ · 500g', 'honey', 385, 450, 'Wayanad'],
  ['നാടൻ മാങ്ങ അച്ചാർ · 400g', 'pickle', 165, 200, 'Kottayam'],
  ['ഏത്തക്ക ചിപ്സ് · 500g', 'food', 220, 260, 'Palakkad'],
  ['കോഴിക്കോടൻ ഹൽവ · 500g', 'food', 240, 280, 'Kozhikode'],
  ['വീട്ടിലെ ഗരം മസാല · 200g', 'food', 145, 170, 'Idukki'],
  ['ആര്യവേപ്പ് സോപ്പ് · 3 എണ്ണം', 'beauty', 180, 225, 'Thrissur'],
  ['ഹെർബൽ കാച്ചെണ്ണ · 200ml', 'beauty', 210, 250, 'Ernakulam'],
  ['ചിരട്ട ബൗൾ (കൈപ്പണി)', 'craft', 299, 399, 'Alappuzha'],
].map(([name, category, price, mrp, district], i) => ({ id: -(i + 1), name, category, price, mrp, district, amount: price, ship: 0, unit: '', sizes: [{ unit: '', price, mrp, amount: price }], specs: {}, stock: 0, made_to_order: false, shop: 'RTOK സാമ്പിൾ', seller_id: 0, rating: null, reviews: 0, photos: 0, video: '', place: '', fssai: '', story: '', description: 'ഇത് ഒരു സാമ്പിൾ ഉൽപ്പന്നമാണ്. ഓർഡർ ചെയ്യാൻ കഴിയില്ല.', sample: true, img: `/samples/${i + 1}.jpg` }));
