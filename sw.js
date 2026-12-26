// 通信できるときは最新版を取得し、できないときは保存した版を使う(レシピのデータには触れない)
const CACHE = 'kondate-v1'
const FILES = ['./', 'index.html', 'admin.html', 'style.css', 'app.js', 'admin.js', 'store.js', 'recipes.json']
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))) })
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)) }
    return res
  }).catch(() => caches.match(e.request)))
})
