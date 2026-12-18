const CACHE_NAME = 'jb-naughty-list-shell-v1';
const APP_SHELL = [
  '/',
  '/index.html',
  '/packages.css?v=20261218-holiday-redesign1',
  '/package-config.js?v=20261218-1',
  '/packages-page.js?v=20261218-1',
  '/manifest.webmanifest',
  '/pwa-install.js?v=20261218-1',
  '/gallery.html',
  '/daily.html',
  '/pwa-icon.svg',
  '/jb-christmas-hero.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('jb-naughty-list-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(async () => {
        const cached = await caches.match(request);
        return cached || caches.match('/index.html');
      })
    );
    return;
  }

  // Only cache the public app shell. Do not cache private gallery media,
  // signed URLs, checkout responses, or account data for offline access.
  if (APP_SHELL.some(path => url.pathname + url.search === path || url.pathname === path.split('?')[0])) {
    event.respondWith(
      caches.match(request).then(cached => cached || fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }))
    );
  }
});