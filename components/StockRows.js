// one line per size: the number in stock, changeable in place
export default function StockRows({ id, sizes, action, t }) {
  return (<div className="srows">{sizes.map((z) => <form key={z.unit} action={action} className="srow"><input type="hidden" name="id" value={id} /><input type="hidden" name="unit" value={z.unit} />
    <b>{z.unit || t('സ്റ്റോക്ക്', 'Stock')}</b><span>{z.stock <= 0 && <em>{t('തീർന്നു', 'Sold out')}</em>}</span>
    <input key={z.stock} name="n" type="number" min="0" max="10000" inputMode="numeric" defaultValue={z.stock} className={z.stock <= 0 ? 'out' : ''} aria-label={`${z.unit} ${t('സ്റ്റോക്ക്', 'stock')}`} />
    <button>{t('സേവ്', 'Save')}</button></form>)}</div>);
}
