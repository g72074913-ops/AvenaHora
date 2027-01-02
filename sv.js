const CACHE = 'myplanboard-v45';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'index.html']))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('myplanboard') && n !== CACHE).map(n => caches.delete(n)))).then(() => clients.claim())); });
// сразу отдаём из кэша (не ждём медленную сеть), а обновление скачиваем в фоне
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin))
        return;
    const fresh = caches.open(CACHE).then(c => fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok)
        c.put(e.request, r.clone()); return r; }));
    e.waitUntil(fresh.catch(() => { }));
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fresh));
});
self.addEventListener('notificationclick', e => {
    e.notification.close();
    e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow('./')));
});

