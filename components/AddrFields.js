import { DISTRICTS } from '../lib/util';
// shared by the address page and the cart
export default function AddrFields({ a = {}, L }) {
  const legacy = a.address && !a.house && !a.area;
  return (<>
    <div className="types">{L.types.map(([k, l]) => <label key={k}><input type="radio" name="type" value={k} defaultChecked={(a.type || 'home') === k} /><span>{l}</span></label>)}</div>
    <input className="f" name="buyer" defaultValue={a.buyer} required placeholder={L.name} autoComplete="name" />
    <input className="f" name="phone" defaultValue={a.phone} required placeholder={L.phone} inputMode="numeric" autoComplete="tel" />
    <input className="f" name="house" defaultValue={a.house} required maxLength={80} placeholder={L.house} autoComplete="address-line1" />
    <input className="f" name="street" defaultValue={legacy ? a.address.slice(0, 100) : a.street} maxLength={100} placeholder={L.street} autoComplete="address-line2" />
    <input className="f" name="area" defaultValue={a.area} required maxLength={80} placeholder={L.area} />
    <input className="f" name="landmark" defaultValue={a.landmark} maxLength={80} placeholder={L.landmark} />
    <input className="f" name="city" defaultValue={a.city} required maxLength={60} placeholder={L.city} autoComplete="address-level2" />
    <select className="f" name="district" defaultValue={a.district || ''} required><option value="" disabled>{L.district}</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select>
    <input className="f" name="pincode" defaultValue={a.pincode} required inputMode="numeric" pattern="\d{6}" maxLength={6} placeholder={L.pin} autoComplete="postal-code" />
  </>);
}
