// Chỉ lưu lớp vỏ để mở được khi mất mạng. Không lưu dữ liệu của app.
const KHO = 'vo-3', TEP = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icon-192-v2.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(KHO).then(c => c.addAll(TEP)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== KHO).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const b = r.clone(); caches.open(KHO).then(c => c.put(e.request, b)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
