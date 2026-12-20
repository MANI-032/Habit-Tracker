const CACHE_PREFIX = 'habit-tracker-';
const SHELL_CACHE = 'habit-tracker-shell-v1';
const ASSETS_CACHE = 'habit-tracker-assets-v1';
const ACTIVE_CACHES = new Set([SHELL_CACHE, ASSETS_CACHE]);

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-192.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && !ACTIVE_CACHES.has(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Warm immutable Vite-hashed /assets/* files discovered on the page's first load.
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'CACHE_ASSETS' || !Array.isArray(data.urls)) return;

  event.waitUntil(
    caches.open(ASSETS_CACHE).then(async (cache) => {
      await Promise.all(
        data.urls.map(async (rawUrl) => {
          try {
            const url = new URL(rawUrl, self.location.origin);
            if (url.origin !== self.location.origin || !url.pathname.startsWith('/assets/')) {
              return;
            }
            const existing = await cache.match(url.href);
            if (!existing) {
              const response = await fetch(url.href);
              if (response.ok && response.type === 'basic') {
                await cache.put(url.href, response);
              }
            }
          } catch {
            // Ignore individual warm-cache errors; fetch handler will retry when needed.
          }
        })
      );
    })
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache service worker script or potential API routes.
  if (url.pathname === '/sw.js' || url.pathname.startsWith('/api/')) return;

  // SPA navigations: network-first so new deployments load cleanly, fallback to cached app shell offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(async () => {
          const cachedIndex = await caches.match('/index.html');
          if (cachedIndex) return cachedIndex;
          const cachedRoot = await caches.match('/');
          return cachedRoot || Response.error();
        })
    );
    return;
  }

  // Hashed Vite build assets: cache-first (immutable filenames).
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.open(ASSETS_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok && response.type === 'basic') {
          cache.put(request, response.clone());
        }
        return response;
      })
    );
    return;
  }

  // Other same-origin static files (icons, manifest, favicon): stale-while-revalidate.
  event.respondWith(
    caches.open(SHELL_CACHE).then(async (cache) => {
      const cached = await cache.match(request);
      const networkFetch = fetch(request)
        .then((response) => {
          if (response.ok && response.type === 'basic') {
            cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => undefined);

      if (cached) {
        event.waitUntil(networkFetch);
        return cached;
      }
      const networkResponse = await networkFetch;
      return networkResponse || Response.error();
    })
  );
});
