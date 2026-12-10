// オフラインでも開けるようにアプリ本体をキャッシュする
// 更新を配信するときは VERSION を上げる
const VERSION = 'v30';
const CACHE = 'tangocho-' + VERSION;
const FONT_CACHE = 'tangocho-fonts';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'sync.js', 'firebase-config.js', 'privacy.html', 'manifest.webmanifest',
               'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== FONT_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// ネット優先・失敗したらキャッシュ（更新がすぐ反映され、圏外でも使える）
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const host = new URL(e.request.url).hostname;
  // 書体（Google Fonts）は一度読んだら端末に置いておき、圏外でも同じ見た目にする
  // 同期のしくみ（Firebase）の本体も端末に置いておき、圏外でも起動できるようにする
  const firebaseLib = host === 'www.gstatic.com' && new URL(e.request.url).pathname.startsWith('/firebasejs/');
  if (host === 'fonts.googleapis.com' || host === 'fonts.gstatic.com' || firebaseLib) {
    e.respondWith(caches.open(FONT_CACHE).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok || res.type === 'opaque') c.put(e.request, res.clone());
      return res;
    }))));
    return;
  }
  if (new URL(e.request.url).origin !== location.origin) return; // 翻訳・Wikipedia はそのまま通す
  // GitHub Pages はファイルを最大10分ブラウザに置かせるので、毎回サーバーに「新しいのある？」と確かめる
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(res => {
        if (res.ok && new URL(e.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
