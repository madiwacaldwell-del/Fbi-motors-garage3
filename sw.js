const CACHE_NAME = 'fbi-motors-hybrid-v1';

const CORE_ASSETS = [
    './',
    './index.html',
    './garage-app.html',
    './db.js',
    './style.css',
    './manifest.json',
    './logo.png',
    './bg-main.jpg',
    './bg-hero.jpg',
    './bg-about.jpg',
    './bg-repair.jpg',
    './bg-park.jpg',
    './bg-wash.jpg',
    './bg-cleanup.jpg',
    './bg-contact.jpg',
    './bg-vip.jpg'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) =>
            Promise.allSettled(CORE_ASSETS.map((asset) => cache.add(asset)))
        )
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
            )
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    const url = new URL(event.request.url);
    const isSameOrigin = url.origin === self.location.origin;

    // For same-origin app files: cache-first so offline mode works reliably
    if (isSameOrigin) {
        event.respondWith(
            caches.match(event.request).then((cached) => {
                const networkFetch = fetch(event.request)
                    .then((res) => {
                        if (res && res.status === 200) {
                            const clone = res.clone();
                            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
                        }
                        return res;
                    })
                    .catch(() => cached);

                return cached || networkFetch;
            })
        );
        return;
    }

    // For external online resources (Google Maps, camera stream, external links):
    // try network when online, fall back cleanly when offline
    event.respondWith(
        fetch(event.request).catch(() => caches.match(event.request))
    );
});
