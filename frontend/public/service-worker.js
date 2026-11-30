// Simple offline-friendly service worker for Dev.Vibe
// v2: v1 cached '/' and '/index.html' once at install and never refreshed them,
// so a visitor whose first-ever load fell back to that snapshot (e.g. a flaky
// connection) could stay stuck on an arbitrarily old build forever — old form
// markup posting to a backend that had since added required fields. Bumping
// the cache name forces every existing visitor's stale v1 cache to be dropped
// on next activate (see below), and the fetch handler now refreshes its own
// fallback copy on every successful load instead of trusting the install-time one.
const CACHE = 'devvibe-v2';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/favicon.ico',
  '/logo192.png',
  '/logo512.png',
  '/manifest.json',
  '/og-image.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Skip cross-origin or API
  if (url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  const offlineFallback = () => new Response(
    '오프라인 상태입니다. 네트워크 연결을 확인한 뒤 새로고침 해주세요.',
    { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
  );

  // Network-first for HTML, cache-first for assets
  if (req.mode === 'navigate' || req.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          // Keep the offline fallback copy fresh so it never drifts far from
          // whatever build is actually live.
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put('/index.html', copy));
          return res;
        })
        .catch(() => caches.match('/index.html'))
        .then((res) => res || offlineFallback())
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => cached);
    }).then((res) => res || offlineFallback())
  );
});
