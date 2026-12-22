// Makes the game work offline. Relative URLs, so it runs under any GitHub Pages sub-path.
const PREFIX = 'biskut-box-';
const CACHE = PREFIX + 'v1';
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

// The first visit loads the page before this worker exists, so fetch the page's own files here.
async function precache() {
  const cache = await caches.open(CACHE);
  await cache.addAll(['./', './manifest.json', './icon-192.png']);
  const html = await (await cache.match('./')).text();
  const assets = [...html.matchAll(/(?:src|href)="([^"]*assets[^"]*)"/g)].map((m) => m[1]);
  await cache.addAll(assets);
}

self.addEventListener('install', (e) => e.waitUntil(precache().then(() => self.skipWaiting())));

self.addEventListener('activate', (e) => {
  // other games can share this origin, so only clean up our own old caches
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function fetchAndStore(req) {
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(req, copy));
  }
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin !== self.location.origin && !FONT_HOSTS.includes(url.hostname)) return;
  if (req.mode === 'navigate') {
    // network first, so a new version shows up; the saved page when offline
    e.respondWith(fetchAndStore(req).catch(async () => (await caches.match(req)) ?? caches.match('./')));
    return;
  }
  // built files have a hash in their name and never change
  e.respondWith(caches.match(req).then((hit) => hit ?? fetchAndStore(req)));
});
