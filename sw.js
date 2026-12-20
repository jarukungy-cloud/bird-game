// Cache-first service worker so the game runs with no signal once installed.
// Bump the version whenever any file changes, so phones fetch the new copies.
const CACHE = 'retro-games-v13';
const FILES = [
  './', './index.html', './bird.html', './brick.html', './lights.html', './2048.html', './words.html', './race.html', './zombie.html',
  './music.html',
  './crocodile-snap-v12/index.html',
  './crocodile-snap-v12/style.css?v=audio3',
  './crocodile-snap-v12/game.js?v=audio3',
  './crocodile-snap-v12/manifest.webmanifest',
  './crocodile-snap-v12/assets/mouth.webp',
  './crocodile-snap-v12/assets/empty.webp',
  './crocodile-snap-v12/assets/icon.png',
  './crocodile-snap-v12/audio/tension.mp3',
  './crocodile-snap-v12/audio/click.mp3',
  './crocodile-snap-v12/audio/snap.mp3',
  './crocodile-snap-v12/sw.js?v=audio3',
  './manifest.webmanifest', './icon.svg',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('retro-games-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).pathname.includes('/crocodile-snap-v12/')) {
    e.respondWith((async()=>{ const cache=await caches.open(CACHE); const hit=await cache.match(e.request,{ignoreSearch:true}); if(!hit)return fetch(e.request); const range=e.request.headers.get('range'); if(!range)return hit; const m=/^bytes=(\d+)-(\d*)$/.exec(range); if(!m)return fetch(e.request); const data=await hit.arrayBuffer(); const start=+m[1],end=m[2]?Math.min(+m[2],data.byteLength-1):data.byteLength-1; if(start>end)return new Response(null,{status:416}); return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${start}-${end}/${data.byteLength}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}}); })()); return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).catch(() => caches.match('./index.html')))
  );
});
