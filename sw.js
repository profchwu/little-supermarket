// 離線快取：先向網路拿最新版，沒有網路時才用上次的檔案
const NAME = 'little-supermarket';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const same = e.request.url.startsWith(self.registration.scope), font = /fonts\.(googleapis|gstatic)\.com/.test(e.request.url);
  if (e.request.method !== 'GET' || !(same || font)) return;
  e.respondWith(caches.open(NAME).then(async c => {
    if (font) { const hit = await c.match(e.request); if (hit) return hit; }
    // no-cache：每次都向伺服器確認有沒有新版
    try { const r = await (same ? fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(e.request)); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch (err) { const hit = await c.match(e.request, { ignoreSearch: true }); if (hit) return hit; throw err; }
  }));
});
