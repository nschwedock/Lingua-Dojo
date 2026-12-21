/* Lingua Dojo — offline support.
   Saves a copy of the app on the device so it opens without a connection,
   for example from an iPhone Home Screen on the train.

   Strategy: always try the network first, so a new version is picked up the
   next time the app opens online; fall back to the saved copy when offline.
   Progress is not stored here: it lives in the browser's own storage. */
'use strict';

var CACHE = 'lingua-dojo-v1';

/* Everything the app needs to start. Keep in step with index.html. */
var FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'assets/icon.svg',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'assets/apple-touch-icon.png',
  'assets/icon-maskable-512.png',
  'js/core/util.js',
  'js/core/kana.js',
  'js/core/srs.js',
  'js/core/store.js',
  'js/core/audio.js',
  'js/core/course.js',
  'js/core/session.js',
  'js/lang/ja/kana.js',
  'js/lang/ja/conjugate.js',
  'js/lang/ja/course.js',
  'js/lang/ja/kanji.js',
  'js/lang/ja/strokes.js',
  'js/lang/ja/index.js',
  'js/ui/dom.js',
  'js/ui/cards.js',
  'js/ui/study.js',
  'js/ui/views.js',
  'js/platform.js',
  'js/ui/app.js'
];

var FONT_HOSTS = { 'fonts.googleapis.com': true, 'fonts.gstatic.com': true };

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      /* one missing file must not stop the rest from being saved */
      return Promise.all(FILES.map(function (f) { return cache.add(f).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE && k.indexOf('lingua-dojo-') === 0; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  var own = url.origin === self.location.origin;
  if (!own && !FONT_HOSTS[url.hostname]) return;

  if (!own) {
    /* typefaces rarely change: use the saved copy at once and refresh it quietly */
    event.respondWith(caches.open(CACHE).then(function (cache) {
      return cache.match(req).then(function (hit) {
        var fresh = fetch(req).then(function (res) { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; }).catch(function () { return hit; });
        return hit || fresh;
      });
    }));
    return;
  }

  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (cache) { cache.put(req, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error());
      });
    })
  );
});
