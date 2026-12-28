// Only cache this app's public, same-origin assets. Keep OTA requests live.
const CACHE = 'synkaeon-banners-5';
const files = [
  'index.html',
  'style.css?v=5',
  'data.js?v=5',
  'kit.js?v=5',
  'mono.js?v=5',
  'signature.js?v=5',
  'release.js?v=5',
  'app.js?v=5',
  'scenes.js?v=5',
  'snapshot.js?v=5',
  'ota.js?v=5',
  'favicon.ico',
];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(files))));
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('synkaeon-banners-') && k !== CACHE)
            .map((k) => caches.delete(k)),
        ),
      ),
  ),
);
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (!url.href.startsWith(self.registration.scope)) return;
  const path = url.pathname.slice(new URL(self.registration.scope).pathname.length);
  const key = path ? path + url.search : 'index.html';
  const resource = path === 'index.html' ? 'index.html' : key;
  if (files.includes(resource))
    e.respondWith(fetch(e.request).catch(async () => (await caches.open(CACHE)).match(resource)));
});
