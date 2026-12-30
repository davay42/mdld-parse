// Offline shell. Network first, so a new release shows at once without version
// bumps; the cached copy answers when the network fails or stalls.
const CACHE = 'mdld';
const SHELL = ['./', 'manifest.webmanifest', 'icon.svg', 'icon-192.png'];

self.addEventListener('install', (e) => e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
    const { request } = e;
    if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
    const cache = caches.open(CACHE);
    const fresh = fetch(request).then(async (response) => {
        if (response.status === 200) await (await cache).put(request, response.clone());
        return response;
    });
    e.waitUntil(fresh.catch(() => { }));
    e.respondWith((async () => {
        const hit = await (await cache).match(request, { ignoreSearch: request.mode === 'navigate' });
        if (!hit) return fresh;
        const slow = new Promise(done => setTimeout(done, 3000, hit));
        return Promise.race([fresh.then(r => r.status < 500 ? r : hit, () => hit), slow]);
    })());
});
