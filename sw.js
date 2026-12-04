const CACHE = 'kashkoli-9c1e5b02';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
let FILLING = null;
function fill() { if (FILLING) return FILLING; FILLING = caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => {})))).catch(() => {}).then(() => { FILLING = null; }); return FILLING; }
self.addEventListener('install', e => { e.waitUntil(fill().then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kashkoli-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url); if (u.origin !== location.origin) return;
  // Serve the cached app whenever it is there (covers cold starts with a restarted SW). If the cache
  // is empty or Cache Storage is unavailable, fall through to the network stack (WebView HTTP cache
  // behaves like the pre-SW version) and self-heal the cache from good responses.
  e.respondWith(
    caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true })).catch(() => null).then(hit => {
      if (hit) return hit;
      return fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)).catch(() => {}); } return res; })
        .catch(() => r.mode === 'navigate' ? caches.match('./index.html').then(m => m || Response.error()) : Response.error());
    })
  );
});
