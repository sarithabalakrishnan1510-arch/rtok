'use client';
import { useRef, useState } from 'react';
// crops the chosen picture to a small square on the phone before it is uploaded
export default function AvatarPick({ save, src, L }) {
  const form = useRef(null), data = useRef(null);
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const img = await createImageBitmap(file);
      const c = document.createElement('canvas'), s = Math.min(img.width, img.height);
      c.width = c.height = 320;
      c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 320, 320);
      data.current.value = c.toDataURL('image/jpeg', 0.82);
      form.current.requestSubmit();
    } catch { alert(L.bad); }
    setBusy(false);
  };
  return (<form ref={form} action={save} className="pick">
    <label aria-label={L.change}>
      <i className="avatar big">{src ? <img src={src} alt="" /> : L.initial}</i>
      <em><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#06431A" strokeWidth="2.2" strokeLinejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z" /></svg></em>
      <input type="file" accept="image/*" onChange={pick} disabled={busy} hidden />
    </label>
    <input type="hidden" name="photo" ref={data} />
  </form>);
}
