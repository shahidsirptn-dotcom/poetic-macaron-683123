/* Tulip Series IX — Service Worker v2 */
const CACHE = 'tulip-ix-v2';
const FONT_CACHE = 'tulip-fonts-v2';

self.addEventListener('install', function(e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(function(cache) {
      /* cache the main app page */
      return fetch('./tulip-series-9th-EXPERT.html')
        .then(function(r) { return cache.put('./tulip-series-9th-EXPERT.html', r); })
        .catch(function() {});
    })
  );
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(k){ return k!==CACHE && k!==FONT_CACHE; })
            .map(function(k){ return caches.delete(k); })
      );
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e) {
  var url = e.request.url;

  /* Fonts — stale-while-revalidate */
  if (url.includes('fonts.googleapis.com') || url.includes('fonts.gstatic.com')) {
    e.respondWith(
      caches.open(FONT_CACHE).then(function(cache) {
        return cache.match(e.request).then(function(cached) {
          var net = fetch(e.request).then(function(r) {
            if (r.ok) cache.put(e.request, r.clone());
            return r;
          }).catch(function(){ return cached; });
          return cached || net;
        });
      })
    );
    return;
  }

  /* Main app — network first, fall back to cache */
  if (e.request.mode === 'navigate' || url.includes('tulip-series-9th-EXPERT')) {
    e.respondWith(
      fetch(e.request).then(function(r) {
        if (r.ok) {
          var clone = r.clone();
          caches.open(CACHE).then(function(c){ c.put(e.request, clone); });
        }
        return r;
      }).catch(function() {
        return caches.match(e.request)
          .then(function(r){ return r || caches.match('./tulip-series-9th-EXPERT.html'); });
      })
    );
    return;
  }

  /* Everything else — cache first */
  e.respondWith(
    caches.match(e.request).then(function(r){
      return r || fetch(e.request).catch(function(){});
    })
  );
});

self.addEventListener('message', function(e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
