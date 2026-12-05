const V='sakina-v10.3';
const CORE=['./','index.html','manifest.json','search.js','worship.js','features-plus.js','tajweed.js','icon-192.png','icon-512.png','fonts/ArefRuqaa-Regular.ttf','fonts/ArefRuqaa-Bold.ttf','data/quran.json','data/tafsir.json','data/hisn.json','data/nawawi40.json','data/riyad.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(h=>h||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(cached=>cached||(r.destination==='document'?caches.match('index.html'):new Response('',{status:503,statusText:'Offline'}))))));
});
