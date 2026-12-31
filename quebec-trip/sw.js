// Keeps a copy of the trip page so it opens with a weak signal or none.
// The page itself comes from the network first, so edits show up right away.
// Photos, fonts and the map open from the saved copy and refresh in the background.
const CACHE = 'quebec-trip';
const FILES = [
  './', 'icon.svg', 'photos/old-quebec-map.svg', 'photos/old-quebec-map-dark.svg',
  'fonts/alegreya-sans-400.woff2', 'fonts/alegreya-sans-500.woff2', 'fonts/alegreya-sans-700.woff2', 'fonts/alegreya-sans-800.woff2',
  'photos/basilica.webp', 'photos/cable-car.webp', 'photos/champlain-night.webp', 'photos/chateau.webp', 'photos/chateau-night.webp', 'photos/ciel-night.webp', 'photos/concorde.webp', 'photos/couche-tard.webp', 'photos/cover-tall.webp', 'photos/cover-night-tall.webp', 'photos/falls.webp', 'photos/ferry.webp', 'photos/funicular.webp', 'photos/ice-cone.webp', 'photos/ice-door.webp', 'photos/ice-hall.webp', 'photos/ice-suite.webp', 'photos/lobby.webp', 'photos/magog-lake.webp', 'photos/magog-road.webp', 'photos/manoir.webp', 'photos/mural.webp', 'photos/new-year.webp', 'photos/parliament.webp', 'photos/petit-champlain.webp', 'photos/place-royale.webp', 'photos/polar-bear.webp', 'photos/saint-louis.webp', 'photos/taffy.webp', 'photos/terrace.webp', 'photos/tourny.webp',
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  // Save each file on its own, so one failed photo can't stop the rest
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(FILES.map((f) => c.add(f)))));
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Google views stay live only
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const page = e.request.mode === 'navigate' && /\/(index\.html)?$/.test(url.pathname); // not a photo opened in its own tab
    const saved = await cache.match(page ? './' : e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then((r) => {
      if (r.ok) cache.put(page ? './' : e.request, r.clone());
      return r;
    });
    if (!saved) return fresh;
    fresh.catch(() => {}); // offline is fine, there's a saved copy
    if (!page) return saved;
    // Don't leave anyone waiting on one bar of signal
    const slow = new Promise((done) => setTimeout(() => done(saved), 3000));
    return Promise.race([fresh, slow]).catch(() => saved);
  })());
});
