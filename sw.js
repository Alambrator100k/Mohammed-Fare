const CACHE = 'kashkoli-7274234c';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
let READY = false, FILLING = null;
function fill() { if (FILLING) return FILLING; FILLING = caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => {})))).then(() => caches.open(CACHE)).then(c => c.keys()).then(ks => { READY = ks.length > 0; FILLING = null; }).catch(() => { FILLING = null; }); return FILLING; }
self.addEventListener('install', e => { e.waitUntil(fill().then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.open(CACHE).then(c => c.keys()).then(ks => { READY = READY || ks.length > 0; }).catch(() => {}).then(() => caches.keys()).then(ks => Promise.all(ks.filter(k => k.startsWith('kashkoli-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url); if (u.origin !== location.origin) return;
  // If Cache Storage is empty or unavailable, stay transparent so the browser/WebView HTTP cache behaves like the pre-SW version, and refill in the background.
  if (!READY) { fill(); return; }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; }).catch(() => r.mode === 'navigate' ? caches.match('./index.html').then(m => m || Response.error()) : Response.error())));
});
