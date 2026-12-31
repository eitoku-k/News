// まず通信で最新を取り、だめなら前回の内容を出す。
const CACHE = 'news-v1';
const FILES = ['./', 'it.html', 'general.html', 'sns.html', 'a11y.html', 'app.js', 'style.css', 'news.json', 'manifest.webmanifest', 'icon.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await fetch(e.request.url, { cache: 'no-cache' });
      if (r.ok) await c.put(e.request.url, r.clone());
      return r;
    } catch (err) {
      return (await c.match(e.request.url, { ignoreSearch: true })) || Response.error();
    }
  })());
});
