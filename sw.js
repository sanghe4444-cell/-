const CACHE_NAME = 'companion-manager-cache-v4'; // Bump version to trigger update.
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  // Icons are important for the app shell and homescreen experience
  'https://i.imgur.com/Ozt6dI5.png',
  'https://i.imgur.com/k4f7K0A.png'
];

// Install a service worker
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        // Pre-cache the essential app shell resources.
        // If any of these fail, the service worker won't install.
        return cache.addAll(urlsToCache);
      })
  );
});

// Network falling back to cache strategy
self.addEventListener('fetch', event => {
  // We only want to handle GET requests.
  if (event.request.method !== 'GET') {
    return;
  }

  event.respondWith(
    // Try to fetch from the network first.
    fetch(event.request)
      .then(res => {
        // If the fetch is successful, clone the response and cache it for offline use.
        const resClone = res.clone();
        caches.open(CACHE_NAME)
          .then(cache => {
            cache.put(event.request, resClone);
          });
        return res;
      })
      .catch(() => {
        // If the network fails (e.g., offline), try to get the response from the cache.
        return caches.match(event.request);
      })
  );
});

// Clean up old caches when a new service worker is activated.
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});  