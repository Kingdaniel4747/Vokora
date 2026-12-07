const BUILD = '__BUILD_ID__';
const CACHE = 'vokora-shell-' + BUILD;
const FILES = __PRECACHE__;
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES))));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('message', event => {
  if (event.data?.type === 'ACTIVATE_UPDATE') self.skipWaiting();
  if (event.data?.type === 'VERSION') event.ports[0]?.postMessage({ build: BUILD });
  if (event.data?.type === 'CLIENT_READY' && event.data.build === BUILD) event.waitUntil((async () => {
    // Keep old assets while other tabs may still run an older surface.
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (clients.length <= 1) for (const key of await caches.keys()) if (key.startsWith('vokora-shell-') && key !== CACHE) await caches.delete(key);
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(caches.open(CACHE).then(cache => cache.match('/index.html')).then(cached => cached || fetch(event.request)));
    return;
  }
  if (FILES.includes(url.pathname) || url.pathname.startsWith('/assets/')) event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
});
