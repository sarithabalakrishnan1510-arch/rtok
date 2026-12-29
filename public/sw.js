// RTOK phone notifications
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
// if the app is open on screen it plays the RTOK sound itself; otherwise the phone's sound is used
const appRings = (wins) => new Promise((done) => {
  const open = wins.filter((w) => w.visibilityState === 'visible');
  if (!open.length) return done(false);
  const ch = new MessageChannel();
  const late = setTimeout(() => done(false), 700);
  ch.port1.onmessage = (m) => { clearTimeout(late); done(!!m.data); };
  open[0].postMessage('rtok-ring', [ch.port2]);
});
self.addEventListener('push', (e) => {
  let m = {}; try { m = e.data.json(); } catch {}
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(appRings).then((rang) =>
    self.registration.showNotification(m.title || 'RTOK', {
      body: m.body || '', icon: '/icon-192.png', tag: m.tag, renotify: !!m.tag, data: { url: m.url || '/' },
      ...(rang ? { silent: true } : { vibrate: [120, 60, 120, 60, 300] }),
    })));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || '/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((wins) => (wins.length ? wins[0].focus().then((w) => w.navigate(url)).catch(() => self.clients.openWindow(url)) : self.clients.openWindow(url))));
});
