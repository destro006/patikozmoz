// Pati Paneli hizmet çalışanı: paneli çevrimdışı da açar.
// Sayfalar: önce ağ (her zaman güncel), ağ yoksa önbellek. Sürümlü varlıklar ve görseller: önce önbellek.
const CACHE = 'pati-paneli-v1';
const SHELL = ['/panel/', '/manifest.webmanifest', '/icons/paw.svg', '/icons/cart.svg', '/favicon.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('pati-paneli-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && url.pathname.startsWith('/panel')) caches.open(CACHE).then((c) => c.put('/panel/', res.clone()));
          return res;
        })
        .catch(() => caches.match(url.pathname.startsWith('/panel') ? '/panel/' : req).then((r) => r || caches.match('/panel/')))
    );
    return;
  }
  if (/^\/(assets|images|icons)\//.test(url.pathname)) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copy));
            }
            return res;
          })
      )
    );
  }
});
