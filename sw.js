const StaticDB = "Cyber-Static-v3";
const DynamicDB = "Cyber-Dynamic-v3";

// Map all paths based on your folder architecture
const FilesToCache = [
    '/',
    '/index.html',
    '/CSS/main.css',
    '/CSS/page1.css',
    '/CSS/page2.css',
    '/Scripts/main.js',
    '/Scripts/page1.js',
    '/Scripts/page2.js',
    '/Manifest/manifest.json',
    '/Pages/page1.html',
    '/Pages/page2.html',
    '/Pages/error.html',
    '/Pages/offline.html'
];

self.addEventListener('install', (event) => {
    console.log('Service Worker: Installing...');
    self.skipWaiting();
    event.waitUntil(
        caches.open(StaticDB)
        .then((cache) => {
            console.log('Service Worker: Caching Core Files');
            return cache.addAll(FilesToCache);
        })
    );
});

self.addEventListener('activate', (event) => {
    console.log('Service Worker: Activated');
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(keys.map((key) => {
                if (key !== StaticDB && key !== DynamicDB) {
                    console.log('Service Worker: Deleting Old Cache', key);
                    return caches.delete(key);
                }
            }));
        })
    );
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    event.respondWith(
        caches.match(event.request)
        .then((cachedResponse) => {
            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(event.request)
            .then((networkResponse) => {
                // Return 404 custom page from cache
                if (networkResponse.status === 404) {
                    return caches.match('/Pages/error.html');
                }

                // Save dynamic caches
                const responseClone = networkResponse.clone();
                caches.open(DynamicDB).then((cache) => {
                    cache.put(event.request.url, responseClone);
                });

                return networkResponse;
            })
            .catch((err) => {
                // Return offline page from cache if network fails
                if (event.request.headers.get('accept').includes('text/html')) {
                    return caches.match('/Pages/offline.html');
                }
            });
        })
    );
});