// Only cache this app's public, same-origin assets. Keep OTA requests live.
const CACHE = 'synkaeon-banners-3';
const files = [
  'index.html',
  'style.css?v=3',
  'data.js?v=3',
  'kit.js?v=3',
  'app.js?v=3',
  'scenes.js?v=3',
  'snapshot.js?v=3',
  'ota.js?v=3',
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
