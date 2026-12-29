// choices on the product form: [key, Malayalam, English]
export const UNITS = [['g', 'ഗ്രാം', 'g'], ['kg', 'കിലോ', 'kg'], ['ml', 'മില്ലി', 'ml'], ['L', 'ലിറ്റർ', 'Litre'], ['pcs', 'എണ്ണം', 'Pieces']];
export const PACKS = [['pouch', 'കവർ / പൗച്ച്', 'Pouch'], ['tub', 'പ്ലാസ്റ്റിക് ഡബ്ബ', 'Plastic tub'], ['jar', 'ഗ്ലാസ് ഭരണി', 'Glass jar'], ['bottle', 'കുപ്പി', 'Bottle'], ['box', 'ബോക്സ്', 'Box']];
export const BEST = [['1w', '1 ആഴ്ച', '1 week'], ['2w', '2 ആഴ്ച', '2 weeks'], ['1m', '1 മാസം', '1 month'], ['2m', '2 മാസം', '2 months'], ['3m', '3 മാസം', '3 months'], ['6m', '6 മാസം', '6 months'], ['9m', '9 മാസം', '9 months'], ['1y', '1 വർഷം', '1 year']];
export const VEG = [['v', '🟢 വെജ്', '🟢 Veg'], ['n', '🔴 നോൺ-വെജ്', '🔴 Non-veg']];
export const ALLERGENS = [['peanut', 'കപ്പലണ്ടി', 'Peanut'], ['nuts', 'അണ്ടിപ്പരിപ്പ് / ബദാം', 'Cashew / almond'], ['milk', 'പാൽ', 'Milk'], ['wheat', 'ഗോതമ്പ്', 'Wheat'], ['sesame', 'എള്ള്', 'Sesame'], ['soy', 'സോയ', 'Soy'], ['egg', 'മുട്ട', 'Egg'], ['fish', 'മീൻ / ചെമ്മീൻ', 'Fish / prawns'], ['mustard', 'കടുക്', 'Mustard']];
export const STORE = [['cool', 'തണുത്ത ഉണങ്ങിയ സ്ഥലത്ത്', 'In a cool, dry place'], ['air', 'അടച്ചുറപ്പുള്ള പാത്രത്തിൽ', 'In an airtight container'], ['sun', 'വെയിൽ കൊള്ളാതെ', 'Away from sunlight'], ['spoon', 'നനയാത്ത സ്പൂൺ ഉപയോഗിക്കുക', 'Use a dry spoon'], ['opened', 'തുറന്നാൽ ഫ്രിഡ്ജിൽ', 'Refrigerate after opening'], ['fridge', 'ഫ്രിഡ്ജിൽ', 'In the fridge'], ['freezer', 'ഫ്രീസറിൽ', 'In the freezer']];
export const PRES = [['no', 'ഇല്ല', 'No'], ['yes', 'ഉണ്ട്', 'Yes']];
export const DAYS = [1, 2, 3, 5, 7, 10, 15].map((n) => [String(n), `${n} ദിവസം`, n === 1 ? '1 day' : `${n} days`]);
export const NUTRI = [['kcal', 'ഊർജ്ജം (kcal)', 'Energy (kcal)'], ['protein', 'പ്രോട്ടീൻ (g)', 'Protein (g)'], ['carb', 'കാർബോഹൈഡ്രേറ്റ് (g)', 'Carbohydrate (g)'], ['sugar', 'പഞ്ചസാര (g)', 'Sugar (g)'], ['fat', 'കൊഴുപ്പ് (g)', 'Fat (g)'], ['sodium', 'സോഡിയം (mg)', 'Sodium (mg)']];
