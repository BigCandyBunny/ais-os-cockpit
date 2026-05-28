// AIS-OS Cockpit service worker.
//
// Strategy:
//   - SPA shell (`/`, app's hashed JS/CSS, icons, manifest) → cache-first.
//     Loads instantly when the OS resumes the app, even before tailnet reconnects.
//   - `/api/*` and `/briefings/*` → network-first with no-cache fallback.
//     Always try the live tunnel; never serve stale ClickUp counts.

const CACHE = 'ais-os-cockpit-v1';
const SHELL = [
  '/',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // Live data: always try the network. If offline, surface the failure so
  // the app's loading/error UI handles it — never pretend we have fresh data.
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/briefings/')) {
    return; // let the browser handle it normally
  }

  // Same-origin GETs: cache-first, fall through to network and re-cache.
  if (e.request.method === 'GET' && url.origin === self.location.origin) {
    e.respondWith(
      caches.match(e.request).then((hit) =>
        hit || fetch(e.request).then((res) => {
          // Only cache 200 responses; ignore errors, opaque, etc.
          if (res && res.status === 200 && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, clone));
          }
          return res;
        }).catch(() => hit) // double-check
      )
    );
  }
});
