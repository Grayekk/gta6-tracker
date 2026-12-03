// Service worker: tracker działa bez internetu.
// Strony i pliki z tej witryny: najpierw sieć (zawsze świeża wersja), bez sieci – kopia z pamięci.
// Czcionki Google: najpierw pamięć. Przy zmianie listy plików podbij wersję w C.
const C = 'gta6-v1';
const PRE = ['./', 'index.html', 'baza.html', 'qrcode.js', 'manifest.webmanifest',
  'logo.svg', 'logo-180.png', 'logo-192.png', 'logo-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(PRE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const own = u.origin === location.origin;
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!own && !font) return;
  const put = res => { if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; };
  if (own) {
    e.respondWith(fetch(r).then(put).catch(() =>
      caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
  } else {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(put)));
  }
});
