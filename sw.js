// Keeps the app working with no signal: serves the app's own files from the phone.
const CACHE = 'fieldex-v28';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'exif.js', 'florida.js', 'store.js', 'species.js', 'family-photos.js', 'colors.js', 'rangemap.js', 'state-maps.js', 'ranges-fl.js', 'ranges-nc.js', 'manifest.webmanifest', 'icon.svg', 'sil.js', 'bird-id.js', 'logo.svg', 'logo-mark.svg', 'splash.jpg', 'catch.jpg', 'ob-cards.jpg', 'ob-camera.jpg', 'ob-pin.jpg', 'badges/first-catch.jpg', 'badges/road-trip.jpg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== MODELS).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// The bird ID model and its engine are big and rarely change: keep them in their own cache, served from the phone.
const MODELS = 'fieldex-models-v1';
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (/\/(vendor|models)\//.test(url.pathname)) {
    e.respondWith(caches.open(MODELS).then((c) => c.match(e.request).then((hit) => hit || fetch(e.request).then((res) => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request))
  );
});
