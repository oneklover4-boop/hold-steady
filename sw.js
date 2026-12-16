// The old Hold Steady app installed an offline helper with this name.
// This version clears it so phones and browsers load the current site.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.map(k=>caches.delete(k)))).then(()=>self.registration.unregister()).then(()=>self.clients.matchAll({type:'window'})).then(ws=>ws.forEach(w=>w.navigate(w.url)))));
