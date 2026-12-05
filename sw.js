const CACHE_NAME = 'slow-japanese-study-v5';
const urlsToCache = [
  './',
  './index.html',
  './style.css',
  './i18n.js',
  './script.js',
  './manifest.json',
  './words.json',
  './icon-192.png',
  './icon-512.png',
  './lib/jszip.min.js',
  './lib/sql-wasm.js',
  './lib/sql-wasm.wasm'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) {
    return;
  }
  // Network-first so updates are always reflected immediately when online; fall back to cache when offline
  event.respondWith(
    fetch(event.request)
      .then(networkRes => {
        if (networkRes && networkRes.status === 200 && event.request.method === 'GET') {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return networkRes;
      })
      .catch(() => caches.match(event.request))
  );
});
