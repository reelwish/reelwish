// Reelwish service worker.
// CACHE is stamped with the git commit by the deploy workflow, so every release invalidates old caches.
const CACHE = 'reelwish-dev';
const SHELL = ['./', './index.html', './config.js', './cloud.js', './auth.js', './install.js', './export.js', './social.js', './home.js', './library.js', './creations.js', './profile.js', './rec.js', './circle.js', './trial.js', './growth.js', './share.js', './scrap.js', './art.js', './photos.js', './privacy.html', './terms.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/cover.jpg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!sameOrigin && !isFont) return; // API calls (Supabase, PostHog...) always go straight to the network

  // Pages and app code: network first, so users get new releases; cache is the offline fallback.
  const fresh = req.mode === 'navigate' || /\.(html|js)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (fresh) {
    e.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }
  // Static assets (icons, fonts): cache first, refresh in background.
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
