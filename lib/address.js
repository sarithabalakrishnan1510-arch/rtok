export const TYPES = [['home', 'ഹോം', 'Home'], ['office', 'ഓഫീസ്', 'Office'], ['business', 'ബിസിനസ്', 'Business'], ['other', 'മറ്റുള്ളത്', 'Other']];
export const MAX_ADDRESSES = 4;
export const addrLabels = (t) => ({
  types: TYPES.map(([k, ml, en]) => [k, t(ml, en)]), name: t('കിട്ടേണ്ട ആളുടെ പേര്', 'Recipient name'), phone: t('ഫോൺ നമ്പർ', 'Phone number'),
  house: t('വീട്ടു നമ്പർ / വീട്ടുപേര് / കെട്ടിടം', 'House no. / name / building'), street: t('സ്ട്രീറ്റ് / റോഡ്', 'Street / road'), area: t('സ്ഥലം / ഏരിയ', 'Area / locality'),
  landmark: t('അടുത്തുള്ള അടയാളം (വേണമെങ്കിൽ)', 'Landmark (optional)'), city: t('പോസ്റ്റ് / ടൗൺ', 'Post office / town'), district: t('ജില്ല', 'District'), pin: t('പിൻകോഡ്', 'Pincode'),
});
