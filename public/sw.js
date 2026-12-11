const CACHE_NAME = 'noahs-adventure-v3';
const APP_BASE = new URL(self.registration.scope).pathname;
const APP_SHELL = ['.', 'index.html', 'manifest.webmanifest', 'icons/icon.svg']
  .map((path) => new URL(path, self.registration.scope).href);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    const html = await fetch(new URL('index.html', self.registration.scope));
    const documentText = await html.text();
    const assets = [...documentText.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)]
      .map((match) => new URL(match[1], self.registration.scope).href);
    await cache.addAll(assets);
  })());
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key.startsWith('noahs-adventure-') && key !== CACHE_NAME).map((key) => caches.delete(key))),
    ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const requestUrl = new URL(request.url);
  if (
    request.method !== 'GET' ||
    requestUrl.origin !== self.location.origin ||
    !requestUrl.pathname.startsWith(APP_BASE)
  ) return;
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (response.ok) {
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone())));
          }
          return response;
        })
        .catch(() => caches.match(new URL('index.html', self.registration.scope).href));
    }),
  );
});
