const CACHE="croc-snap-v12";
const ASSETS=["./","./index.html","./style.css","./game.js","./manifest.webmanifest","./assets/mouth.webp","./assets/empty.webp","./assets/icon.png","./audio/tension.mp3","./audio/click.mp3","./audio/snap.mp3"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("croc-snap-v12")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{if(event.request.method!=="GET"||!event.request.url.startsWith(self.registration.scope))return;event.respondWith(caches.match(event.request).then(hit=>hit||fetch(event.request)))});
