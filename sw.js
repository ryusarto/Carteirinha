'use strict';

// Increase this version whenever a published asset or student data changes.
const VERSION = 'v1';
const CACHED_RELEASES = new Set(['0.2.0', '0.3.0', '0.4.0']);
const SCOPE = self.registration.scope;
const CACHE_PREFIX = `carteirinha:${new URL(SCOPE).pathname}:`;
const CACHE_NAME = `${CACHE_PREFIX}${VERSION}`;
const FILES = [
  './', './index.html', './styles.css', './app.js', './student.js',
  './manifest.webmanifest', './assets/henrique.jpg', './assets/icon.svg',
  './assets/apple-touch-icon.png', './assets/icon-192.png', './assets/icon-512.png', './assets/carteirinha-qr.svg',
  ...Array.from({ length: 8 }, (_, index) => `./assets/qr-${index}.svg`),
];
const ASSETS = new Set(FILES.map((path) => new URL(path, SCOPE).href));

self.addEventListener('install', (event) => {
  // Installation only succeeds if every file, including the portrait, is saved.
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll([...ASSETS]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.hash = '';
  // Only normalize releases this worker knows. A newer release must reach the
  // network instead of being trapped in an older worker's application cache.
  for (const parameter of ['release', 'v']) {
    const requested = url.searchParams.get(parameter);
    if (requested !== null && !CACHED_RELEASES.has(requested)) return;
  }
  url.searchParams.delete('release');
  url.searchParams.delete('v');
  const key = url.href;
  // Restrict caching to this app's known assets; other Pages projects are untouched.
  if (!ASSETS.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    return (await cache.match(key)) || fetch(event.request);
  })());
});
