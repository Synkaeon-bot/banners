// Only cache this app's public, same-origin assets. Keep OTA requests live.
const CACHE = 'synkaeon-banners-4';
const files = [
  'index.html',
  'style.css?v=4',
  'data.js?v=4',
  'kit.js?v=4',
  'mono.js?v=4',
  'signature.js?v=4',
  'app.js?v=4',
  'scenes.js?v=4',
  'snapshot.js?v=4',
  'ota.js?v=4',
  'favicon.ico',
];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(files))));
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('synkaeon-banners-') && k !== CACHE).map((k) => caches.delete(k)),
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
