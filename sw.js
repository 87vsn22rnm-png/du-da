/* Offline shell, one whole version at a time. The ledger lives in localStorage and IndexedDB: this file never sees or stores it. */
const VERSION = '2.11.1';
const HOME = new URL('./', location).href, NAME = 'so-thu-chi|' + HOME + '|', C = NAME + VERSION;
const FILES = ['./', 'css/app.css', 'js/vendor.js', 'js/core.js', 'js/store.js', 'js/app.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  ...[400, 600, 700, 800].flatMap(w => ['latin', 'latin-ext', 'vietnamese'].map(s => `fonts/${s}-${w}.woff2`))];
const OURS = new Set(FILES.map(f => new URL(f, HOME).href));
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))));
addEventListener('message', e => { if (e.data === 'go') skipWaiting(); });
/* only this address's own old caches: other apps, and the TEST copy, share the same origin */
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(NAME) && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); let key = u.origin + u.pathname;
  if (r.mode === 'navigate' && key === HOME + 'index.html') key = HOME;
  if (!OURS.has(key)) return;
  e.respondWith(caches.open(C).then(c => c.match(key)).then(x => x || fetch(r)));
});
