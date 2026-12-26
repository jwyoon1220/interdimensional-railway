// 통신이 끊겨도 한 번 본 이면위키 문서는 열리게 한다. 언제나 새 글을 먼저 받고, 실패할 때만 저장본을 쓴다.
const CACHE = 'imyeon-net-1';
const PAGE = /^\/(wiki|rail|board|cam|ira)(\/|$)/;
const ASSET = /^\/(assets|img)\//;

self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.add('/wiki')).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  const {request} = e;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  const page = request.mode === 'navigate' && PAGE.test(url.pathname);
  if (!page && !ASSET.test(url.pathname)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = page ? url.pathname : request;
    try {
      const fresh = await fetch(request);
      if (fresh.ok) e.waitUntil(cache.put(key, fresh.clone()));
      return fresh;
    } catch {
      return (await cache.match(key)) ?? (page && (await cache.match('/wiki'))) ?? Response.error();
    }
  })());
});
