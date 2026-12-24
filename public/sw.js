/**
 * Service Worker for Live Dashboards PWA
 * Provides offline support and caching strategies
 */

// Bump this version on every release so old caches are purged on activate
const CACHE_NAME = 'live-dashboards-v2';
const STATIC_ASSETS = [
  '/bot-dashboards/',
  '/bot-dashboards/index.html',
  '/bot-dashboards/manifest.json',
  '/bot-dashboards/favicon.svg',
  '/bot-dashboards/feed.xml',
  '/bot-dashboards/feed.atom',
];

const CACHE_STRATEGIES = {
  // Cache first for static assets
  static: 'cache-first',
  // Network first for data.json (fresh data)
  data: 'network-first',
  // Stale while revalidate for feeds
  feed: 'stale-while-revalidate',
};

// Install event - cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Caching static assets');
      return cache.addAll(STATIC_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activate event - clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - implement caching strategies
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;
  
  // Skip cross-origin requests
  if (url.origin !== location.origin) return;
  
  // Determine strategy based on path
  let strategy = 'network-first';

  if (url.pathname.endsWith('.js') ||
      url.pathname.endsWith('.css') ||
      url.pathname.endsWith('.svg') ||
      url.pathname.endsWith('.ico') ||
      url.pathname === '/bot-dashboards/manifest.json') {
    // Vite dev/prod assets are content-hashed — safe to cache first
    strategy = 'cache-first';
  } else if (url.pathname.includes('data.json')) {
    strategy = 'network-first';
  } else if (url.pathname.includes('feed.xml') || url.pathname.includes('feed.atom')) {
    strategy = 'stale-while-revalidate';
  }
  // NOTE: the app HTML itself falls through to network-first so new
  // versions appear on reload instead of serving a stale cached page.
  
  event.respondWith(handleRequest(event.request, strategy));
});

async function handleRequest(request, strategy) {
  const cache = await caches.open(CACHE_NAME);
  
  switch (strategy) {
    case 'cache-first':
      return cacheFirst(request, cache);
    case 'network-first':
      return networkFirst(request, cache);
    case 'stale-while-revalidate':
      return staleWhileRevalidate(request, cache);
    default:
      return networkFirst(request, cache);
  }
}

// Cache first - good for static assets
async function cacheFirst(request, cache) {
  const cached = await cache.match(request);
  if (cached) return cached;
  
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (error) {
    return new Response('Offline', { status: 503 });
  }
}

// Network first - good for dynamic data
async function networkFirst(request, cache) {
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    return new Response(JSON.stringify({ error: 'Offline', offline: true }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

// Stale while revalidate - good for feeds
async function staleWhileRevalidate(request, cache) {
  const cached = await cache.match(request);
  
  const fetchPromise = fetch(request).then((response) => {
    if (response.ok) cache.put(request, response.clone());
    return response;
  }).catch(() => cached);
  
  return cached || fetchPromise;
}

// Handle messages from clients
self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
  
  if (event.data === 'clearCache') {
    caches.delete(CACHE_NAME).then(() => {
      event.ports[0].postMessage({ success: true });
    });
  }
});