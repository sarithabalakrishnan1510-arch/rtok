// the six photo boxes: [icon, Malayalam title, English title, Malayalam hint, English hint]
export const FOOD_SLOTS = [
  ['🍌', 'ഉൽപ്പന്നം', 'Product', 'മുന്നിൽ നിന്ന്. വെള്ള / ഒറ്റ നിറ പശ്ചാത്തലം, എഴുത്ത് വേണ്ട', 'Front view. Plain background, no writing'],
  ['🔍', 'അടുത്ത് നിന്ന്', 'Close-up', 'നിറവും ഘടനയും കാണാൻ', 'Colour and texture'],
  ['📦', 'പാക്കറ്റ്', 'Pack', 'പാക്കറ്റിൻ്റെ മുൻവശം, വായിക്കാവുന്നത്', 'Front of the pack, readable'],
  ['🏷️', 'ലേബൽ', 'Label', 'പേര്, തൂക്കം, MRP, തീയതി, FSSAI', 'Name, weight, MRP, date, FSSAI'],
  ['🧾', 'ചേരുവ ലേബൽ', 'Ingredient label', 'ചേരുവ, പോഷക വിവരം', 'Ingredients, nutrition'],
  ['🍽️', 'വിളമ്പിയത്', 'Served', 'പ്ലേറ്റിൽ / അളവ് മനസ്സിലാക്കാൻ', 'On a plate, to show the amount'],
];
export const OTHER_SLOTS = [
  ['🧺', 'ഉൽപ്പന്നം', 'Product', 'മുന്നിൽ നിന്ന്. വെള്ള / ഒറ്റ നിറ പശ്ചാത്തലം, എഴുത്ത് വേണ്ട', 'Front view. Plain background, no writing'],
  ['🔄', 'പിൻഭാഗം / വശം', 'Back / side', 'മറ്റൊരു ആംഗിൾ', 'Another angle'],
  ['🔍', 'അടുത്ത് നിന്ന്', 'Close-up', 'പണിയും വസ്തുവും', 'Work and material'],
  ['📏', 'വലിപ്പം', 'Size', 'കൈയിൽ / സ്കെയിൽ വെച്ച്', 'In hand or with a ruler'],
  ['🏠', 'ഉപയോഗത്തിൽ', 'In use', 'വീട്ടിൽ വെച്ചാൽ എങ്ങനെ', 'How it looks at home'],
  ['📦', 'പാക്കിങ്', 'Packing', 'അയക്കുന്ന രൂപം', 'As it is sent'],
];
// boxes that must be filled: the product photo, and for food the front of the pack
export const requiredSlots = (food) => (food ? [0, 2] : [0]);
