const M = {
  nodb: ['ഡാറ്റാബേസ് ഇതുവരെ ബന്ധിപ്പിച്ചിട്ടില്ല.', 'The database is not connected yet.'],
  bad: ['വിവരങ്ങൾ ശരിയായി പൂരിപ്പിക്കൂ (പാസ്‌വേഡ് കുറഞ്ഞത് 8 അക്ഷരം).', 'Please check the details (password: 8+ characters).'],
  exists: ['ഈ ഫോൺ നമ്പർ നേരത്തെ രജിസ്റ്റർ ചെയ്തിട്ടുണ്ട്.', 'This phone number is already registered.'],
  login: ['ഫോൺ നമ്പർ അല്ലെങ്കിൽ പാസ്‌വേഡ് തെറ്റാണ്.', 'Wrong phone number or password.'],
  short: ['പാസ്‌വേഡ് കുറഞ്ഞത് 10 അക്ഷരം വേണം.', 'Password needs 10+ characters.'],
  wait: ['അംഗീകാരം കിട്ടിയശേഷം ഉൽപ്പന്നം ചേർക്കാം.', 'You can add products after approval.'],
  video: ['YouTube ലിങ്ക് ശരിയല്ല.', 'That is not a YouTube link.'],
  fssai: ['ഭക്ഷണ സാധനങ്ങൾക്ക് FSSAI നമ്പർ വേണം.', 'Food items need an FSSAI number.'],
  photo: ['ഒരു ഫോട്ടോയെങ്കിലും ചേർക്കൂ.', 'Add at least one photo.'],
  added: ['ചേർത്തു. അംഗീകാരത്തിന് ശേഷം സൈറ്റിൽ വരും.', 'Added. It appears after approval.'],
  saved: ['സേവ് ചെയ്തു.', 'Saved.'],
  stock: ['ഈ ഉൽപ്പന്നം തീർന്നു.', 'Sorry, out of stock.'],
  glogin: ['ലോഗിൻ നടന്നില്ല. വീണ്ടും ശ്രമിക്കൂ.', 'Sign-in did not work. Please try again.'],
  needlogin: ['ഓർഡർ ചെയ്യാൻ ലോഗിൻ ചെയ്യൂ.', 'Please sign in to order.'],
  thanks: ['റിവ്യൂവിന് നന്ദി.', 'Thanks for the review.'],
};
export default function Msg({ m, t }) { if (!Object.hasOwn(M, m || '')) return null; return <div className={'note ' + (['added', 'saved', 'thanks'].includes(m) ? 'ok' : 'err')}>{t(...M[m])}</div>; }
