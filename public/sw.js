// AIS-OS Cockpit service worker.
//
// Strategy:
//   - SPA shell HTML (`/`, `/index.html`) → network-first. The HTML embeds
//     hashed asset filenames that change on every deploy; caching the HTML
//     itself cache-first traps users on a stale build whose referenced
//     bundle 404s (blank page). Network-first refreshes on every visit and
//     falls back to cache when offline.
//   - Hashed assets (`/assets/*`), icons, manifest → cache-first. These are
//     content-addressable (filename includes content hash), so a cached
//     copy is always correct for its URL; new deploys produce new URLs.
//   - `/api/*` and `/briefings/*` → pass through. Always live, no caching.

const CACHE = 'ais-os-cockpit-v2';
// Things safe to precache: stable URLs whose content rarely changes.
const SHELL = [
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

// Is this a request for the SPA shell HTML?
function isShellRequest(req, url) {
  if (req.mode === 'navigate') return true;
  if (url.pathname === '/' || url.pathname === '/index.html') return true;
  return false;
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // Live data: always try the network. If offline, surface the failure so
  // the app's loading/error UI handles it — never pretend we have fresh data.
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/briefings/')) {
    return; // let the browser handle it normally
  }

  if (e.request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  // SPA shell HTML → network-first. The HTML references hashed asset URLs
  // that move on every deploy, so a cached HTML can reference assets that
  // 404 → blank page. Always try the network; fall back to cache offline.
  if (isShellRequest(e.request, url)) {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, clone));
          }
          return res;
        })
        .catch(() => caches.match(e.request).then((hit) => hit || Response.error()))
    );
    return;
  }

  // Hashed assets / static files → cache-first; fall through to network.
  e.respondWith(
    caches.match(e.request).then((hit) =>
      hit || fetch(e.request).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, clone));
        }
        return res;
      }).catch(() => hit)
    )
  );
});
