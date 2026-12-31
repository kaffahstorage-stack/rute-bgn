/* Menyimpan aplikasi supaya tetap terbuka tanpa internet */
const NAMA = 'rute-dapur-v15';
const ISI = ['./', 'index.html', 'style.css', 'app.js', 'bagikan.js', 'bawaan.js', 'daftar.js', 'cari.js', 'hotel.js', 'logo.svg', 'data.js', 'firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-firestore-compat.js', 'leaflet.js', 'leaflet.css', 'peta.webp', 'manifest.webmanifest', 'ikon-rute-192.png', 'ikon-rute-512.png', 'overpass-latin-400-normal.woff2', 'overpass-latin-700-normal.woff2', 'overpass-latin-800-normal.woff2'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(NAMA).then((c) => c.addAll(ISI.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('rute-dapur-') && x !== NAMA).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then((r) => { if (r.ok) { const s = r.clone(); e.waitUntil(caches.open(NAMA).then((c) => c.put(e.request, s))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
