// Lets the Ops Console open without a connection. Controls /ops only.
// Company records are not kept here: Firestore keeps its own copy.
const CACHE = 'ops-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add('/ops')).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith('ops-') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

const save = async (key, response) => {
  if (response.ok) await (await caches.open(CACHE)).put(key, response.clone());
  return response;
};

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  // The page itself: newest version first, saved copy when offline.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((r) => save('/ops', r)).catch(() => caches.match('/ops')));
    return;
  }
  // Built files have a new name whenever they change, so a saved copy is always right.
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((r) => save(request, r))));
  }
});
