// Service Worker 版本號
const CACHE_NAME = 'gomoku-v1';
const RUNTIME_CACHE = 'gomoku-runtime-v1';

// 需要快取的檔案列表
const STATIC_CACHE_URLS = [
  '/',
  '/index.html',
  '/style.css',
  '/script.js',
  '/5390.mp3'
];

// 安裝 Service Worker
self.addEventListener('install', (event) => {
  console.log('[Service Worker] 安裝中...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] 快取檔案中...');
        return cache.addAll(STATIC_CACHE_URLS);
      })
      .then(() => {
        console.log('[Service Worker] 安裝完成');
        return self.skipWaiting(); // 立即啟用新的 Service Worker
      })
      .catch((error) => {
        console.error('[Service Worker] 安裝失敗:', error);
      })
  );
});

// 啟用 Service Worker
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] 啟用中...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // 刪除舊版本的快取
          if (cacheName !== CACHE_NAME && cacheName !== RUNTIME_CACHE) {
            console.log('[Service Worker] 刪除舊快取:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
    .then(() => {
      console.log('[Service Worker] 啟用完成');
      return self.clients.claim(); // 立即控制所有頁面
    })
  );
});

// 攔截網路請求
self.addEventListener('fetch', (event) => {
  // 只處理 GET 請求
  if (event.request.method !== 'GET') {
    return;
  }

  // 跳過非 HTTP/HTTPS 請求
  if (!event.request.url.startsWith('http')) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        // 如果有快取，直接返回
        if (cachedResponse) {
          return cachedResponse;
        }

        // 否則從網路獲取
        return fetch(event.request)
          .then((response) => {
            // 檢查回應是否有效
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // 複製回應以進行快取
            const responseToCache = response.clone();

            // 將新資源加入快取
            caches.open(RUNTIME_CACHE)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return response;
          })
          .catch(() => {
            // 如果網路請求失敗，嘗試返回快取的 index.html（用於 SPA 路由）
            if (event.request.destination === 'document') {
              return caches.match('/index.html');
            }
          });
      })
  );
});

