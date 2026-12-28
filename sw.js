const version='bonsai-20261229-2'
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','index.html','app.js','garden.js','style.css','tree.png','scene.png','font.woff2','lucide.min.js','manifest.webmanifest','icon192.png','icon512.png'].map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bonsai-')&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{
 if(!e.request.url.startsWith(self.registration.scope)||e.request.method!=='GET')return
 e.respondWith(caches.open(version).then(async cache=>(await cache.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
}
self.onnotificationclick=e=>{
 e.notification.close()
 e.waitUntil(clients.matchAll({type:'window'}).then(list=>list.find(c=>c.url.startsWith(self.registration.scope))?.focus()||clients.openWindow(self.registration.scope)))
}
