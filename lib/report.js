// sends a phone-side error to the server log, so the cause can be read there
export function report(where, err, note = '') {
  try {
    fetch('/api/oops', { method: 'POST', keepalive: true, body: JSON.stringify({ where, message: String(err?.message || err), stack: String(err?.stack || '').slice(0, 1500), note, url: location.pathname + location.search }) });
  } catch {}
}
