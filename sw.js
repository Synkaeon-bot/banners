// Works offline with whatever was used before. This app's own files only: device data always comes live from Synkaeon/OTA.
// Raise the number together with ?v= in index.html.
const CACHE = 'synkaeon-banners-24';
const V = '?v=24';
const CORE = [
  'index.html',
  'assets/css/style.css' + V,
  'assets/css/studio.css' + V,
  ...['data', 'fonts', 'kit', 'mono', 'signature', 'release', 'hero', 'scenery', 'sheets', 'presets', 'collection', 'edit', 'export', 'ota', 'snapshot', 'app', 'studio', 'motion', 'qr', 'publish'].map(
    (name) => `assets/js/${name}.js${V}`,
  ),
  'assets/fonts/google-sans-flex/google-sans-flex-variable.woff2',
  'assets/fonts/lexend/lexend-variable.woff2',
  'assets/data/planned.json',
  'assets/data/photos.json',
  'assets/images/backgrounds/lunar.webp',
  'assets/images/devices/marble.webp',
  'assets/images/devices/myron.webp',
  'assets/images/icons/favicon.ico',
];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE))));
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
  const scope = self.registration.scope,
    url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(scope)) return;
  const path = url.href.slice(scope.length).split(/[?#]/)[0];
  const page = !path || path === 'index.html';
  if (!page && !path.startsWith('assets/')) return;
  const key = page ? scope + 'index.html' : url.href;
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      try {
        const r = await fetch(e.request);
        if (r.status === 200) e.waitUntil(cache.put(key, r.clone()));
        return r;
      } catch (error) {
        const saved = await cache.match(key);
        if (saved) return saved;
        throw error;
      }
    })(),
  );
});
