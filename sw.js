const C='coach-v1',LIB='coach-lib-v1';
const F=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('coach-')&&n!==C&&n!==LIB).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 const lib=u.host==='cdn.jsdelivr.net'||u.host==='storage.googleapis.com';
 if(!lib&&u.origin!==location.origin)return;
 const save=(n,res)=>{if(res.ok){const k=res.clone();caches.open(n).then(c=>c.put(r,k))}return res};
 e.respondWith(lib?caches.match(r).then(m=>m||fetch(r).then(x=>save(LIB,x)))
  :fetch(r).then(x=>save(C,x)).catch(()=>caches.match(r,{ignoreSearch:true})));
});
