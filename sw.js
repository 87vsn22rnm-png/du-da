/* Offline shell. The page itself comes from the network when there is one, else from the cache. The ledger is in localStorage and never touched here. */
const C = 'so-thu-chi-1';
const FILES = ['./', 'vendor.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  ...[400, 600, 700, 800].flatMap(w => ['latin', 'latin-ext', 'vietnamese'].map(s => `fonts/${s}-${w}.woff2`))];
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('so-thu-chi-') && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    const net = fetch(r).then(x => { if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(C).then(c => c.put('./', y))); return x; } throw 0; });
    const slow = new Promise((_, no) => setTimeout(no, 2500));
    e.respondWith(Promise.race([net, slow]).catch(() => caches.match('./').then(x => x || net)));
  } else e.respondWith(caches.match(r).then(x => x || fetch(r)));
});
