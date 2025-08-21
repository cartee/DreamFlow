const CACHE_NAME = 'crew-gear-v1.0.0';
const API_CACHE_NAME = 'crew-gear-api-v1.0.0';

// Core app shell resources that should always be cached
const CORE_RESOURCES = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json'
];

// API endpoints that can be cached
const CACHEABLE_API_ROUTES = [
  '/api/equipment',
  '/api/categories',
  '/api/locations',
  '/api/crews'
];

// Install event - cache core resources
self.addEventListener('install', (event) => {
  console.log('[ServiceWorker] Installing');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[ServiceWorker] Caching core resources');
        return cache.addAll(CORE_RESOURCES.filter(url => url !== '/'));
      })
      .catch((error) => {
        console.error('[ServiceWorker] Failed to cache core resources:', error);
      })
  );
  
  // Skip waiting to activate immediately
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[ServiceWorker] Activating');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME && cacheName !== API_CACHE_NAME) {
            console.log('[ServiceWorker] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  
  // Claim all clients immediately
  return self.clients.claim();
});

// Fetch event - implement caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }
  
  // Skip chrome-extension and other non-http requests
  if (!url.protocol.startsWith('http')) {
    return;
  }
  
  // Handle API requests
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(handleApiRequest(request));
    return;
  }
  
  // Handle app shell requests
  if (url.pathname === '/' || url.pathname.startsWith('/equipment') || 
      url.pathname.startsWith('/reservations') || url.pathname.startsWith('/requests')) {
    event.respondWith(handleAppShellRequest(request));
    return;
  }
  
  // Handle other static resources
  event.respondWith(handleStaticRequest(request));
});

// Strategy for API requests: Network first, then cache
async function handleApiRequest(request) {
  const url = new URL(request.url);
  const isCacheable = CACHEABLE_API_ROUTES.some(route => 
    url.pathname.startsWith(route)
  );
  
  if (!isCacheable) {
    // For non-cacheable API requests, just try network
    try {
      return await fetch(request);
    } catch (error) {
      console.error('[ServiceWorker] API request failed:', error);
      return new Response(
        JSON.stringify({ error: 'Network unavailable' }), 
        { 
          status: 503, 
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
  }
  
  try {
    // Try network first
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cache successful responses
      const cache = await caches.open(API_CACHE_NAME);
      cache.put(request, networkResponse.clone());
      return networkResponse;
    }
    
    // If network response is not ok, try cache
    return await getCachedResponse(request, API_CACHE_NAME);
  } catch (error) {
    console.log('[ServiceWorker] Network failed, trying cache:', error);
    
    // Network failed, try cache
    const cachedResponse = await getCachedResponse(request, API_CACHE_NAME);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return offline response
    return new Response(
      JSON.stringify({ 
        error: 'Offline - data not available in cache',
        cached: false 
      }), 
      { 
        status: 503, 
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// Strategy for app shell: Cache first, then network
async function handleAppShellRequest(request) {
  try {
    // Try cache first
    const cachedResponse = await getCachedResponse(request, CACHE_NAME);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // If not in cache, try network
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cache the response
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.error('[ServiceWorker] App shell request failed:', error);
    
    // Return fallback HTML for navigation requests
    if (request.mode === 'navigate') {
      return caches.match('/') || new Response(
        '<!DOCTYPE html><html><head><title>Crew Gear - Offline</title></head><body><h1>Offline</h1><p>Please check your internet connection.</p></body></html>',
        { headers: { 'Content-Type': 'text/html' } }
      );
    }
    
    return new Response('Offline', { status: 503 });
  }
}

// Strategy for static resources: Cache first, then network
async function handleStaticRequest(request) {
  try {
    // Try cache first
    const cachedResponse = await getCachedResponse(request, CACHE_NAME);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // If not in cache, fetch from network
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cache successful responses
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.error('[ServiceWorker] Static request failed:', error);
    return new Response('Offline', { status: 503 });
  }
}

// Helper function to get cached response
async function getCachedResponse(request, cacheName) {
  const cache = await caches.open(cacheName);
  return await cache.match(request);
}

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('[ServiceWorker] Background sync:', event.tag);
  
  if (event.tag === 'sync-offline-actions') {
    event.waitUntil(syncOfflineActions());
  }
});

// Sync offline actions when connection is restored
async function syncOfflineActions() {
  try {
    // Get offline queue from IndexedDB or similar storage
    const offlineActions = await getOfflineQueue();
    
    for (const action of offlineActions) {
      try {
        await fetch(action.url, {
          method: action.method,
          headers: action.headers,
          body: action.body
        });
        
        // Remove successful action from queue
        await removeFromOfflineQueue(action.id);
        
        console.log('[ServiceWorker] Synced offline action:', action.type);
      } catch (error) {
        console.error('[ServiceWorker] Failed to sync action:', action.type, error);
      }
    }
  } catch (error) {
    console.error('[ServiceWorker] Background sync failed:', error);
  }
}

// Placeholder functions for offline queue management
// In a real implementation, these would use IndexedDB
async function getOfflineQueue() {
  // Return stored offline actions
  return [];
}

async function removeFromOfflineQueue(actionId) {
  // Remove action from storage
  console.log('[ServiceWorker] Removed action from queue:', actionId);
}

// Push notification handling
self.addEventListener('push', (event) => {
  console.log('[ServiceWorker] Push received');
  
  const options = {
    body: 'You have new updates in Crew Gear',
    icon: '/manifest-icon-192.png',
    badge: '/manifest-icon-192.png',
    vibrate: [200, 100, 200],
    data: {
      url: '/'
    },
    actions: [
      {
        action: 'open',
        title: 'Open App',
        icon: '/manifest-icon-192.png'
      },
      {
        action: 'dismiss',
        title: 'Dismiss'
      }
    ]
  };
  
  if (event.data) {
    const pushData = event.data.json();
    options.body = pushData.message || options.body;
    options.data.url = pushData.url || options.data.url;
  }
  
  event.waitUntil(
    self.registration.showNotification('Crew Gear', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('[ServiceWorker] Notification clicked');
  
  event.notification.close();
  
  if (event.action === 'dismiss') {
    return;
  }
  
  const urlToOpen = event.notification.data?.url || '/';
  
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        // Check if app is already open
        for (const client of clients) {
          if (client.url === urlToOpen && 'focus' in client) {
            return client.focus();
          }
        }
        
        // Open new window/tab
        if (self.clients.openWindow) {
          return self.clients.openWindow(urlToOpen);
        }
      })
  );
});

// Message handling for communication with main app
self.addEventListener('message', (event) => {
  console.log('[ServiceWorker] Message received:', event.data);
  
  if (event.data && event.data.type) {
    switch (event.data.type) {
      case 'SKIP_WAITING':
        self.skipWaiting();
        break;
        
      case 'GET_CACHE_STATUS':
        event.ports[0].postMessage({
          cacheSize: 0 // Would calculate actual cache size
        });
        break;
        
      case 'CLEAR_CACHE':
        caches.keys().then(cacheNames => {
          return Promise.all(
            cacheNames.map(cacheName => caches.delete(cacheName))
          );
        });
        break;
        
      default:
        console.log('[ServiceWorker] Unknown message type:', event.data.type);
    }
  }
});

// Error handling
self.addEventListener('error', (event) => {
  console.error('[ServiceWorker] Error:', event.error);
});

self.addEventListener('unhandledrejection', (event) => {
  console.error('[ServiceWorker] Unhandled promise rejection:', event.reason);
});

console.log('[ServiceWorker] Loaded');
