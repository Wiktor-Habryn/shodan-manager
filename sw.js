// SHODAN Manager - lekki Service Worker (PWA)
// Cache'uje wyłącznie pliki powłoki (HTML, manifest, ikony, tabele rozmiarów).
// Nigdy nie cache'uje zapytań API (Apps Script, Firebase), aby nie przechowywać danych osobowych.

const CACHE_NAME = 'shodan-shell-v5';
const SHELL_URLS = [
  './',
  './index.html',
  './hub.html',
  './manifest.json',
  './manifest-hub.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './favicon.svg',
  './sizechart-basic.png',
  './sizechart-premium.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first dla plików lokalnych: świeża wersja z sieci, fallback na cache offline.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
