/* Service worker: lưu sẵn toàn bộ app để chạy offline.
 * Mỗi lần phát hành bản mới: tăng VERSION (khớp CONFIG.version) để máy người chơi nhận bản mới. */
const VERSION = '1.3.2';
const CACHE = 'party-games-' + VERSION;
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/config.js',
  './js/words.js',
  './js/storage.js',
  './js/app.js',
  './js/spy-locations.js',
  './js/games/onenight.js',
  './js/games/spy.js',
  './js/games/werewolf.js',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('party-games-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// App hỏi phiên bản (để báo "Có bản mới x.y.z") và lệnh cập nhật khi người dùng bấm "Cập nhật"
self.addEventListener('message', (e) => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
  if (e.data === 'VERSION' && e.ports[0]) e.ports[0].postMessage(VERSION);
});

// Ưu tiên bản đã lưu (nhanh, chạy offline); không có thì lấy từ mạng
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
