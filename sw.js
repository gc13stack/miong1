// Change the version when releasing new game files.
const prefix = 'miong-' + self.registration.scope + '-';
const version = prefix + 'v4';
const home = self.registration.scope;
const files = [
  './', 'style.css', 'art.js', 'game.js', 'manifest.webmanifest',
  'apple-touch-icon.png', 'icon-192.png', 'icon-512.png',
].map(file => new URL(file, home).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll(files.map(url => new Request(url, { cache: 'reload', redirect: 'error' })))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const stale = keys.filter(key => key.startsWith(prefix) && key !== version);
    await Promise.all(stale.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = request.url === home + 'index.html' ? home : request.url;
  if (!files.includes(url)) return;

  // Allow the host to check sign-in when online. Only the game is cached.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(url, { cacheName: version })));
    return;
  }
  event.respondWith(caches.match(url, { cacheName: version }).then(hit => hit || fetch(request)));
});
