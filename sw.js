const C='coach-v5',LIB='coach-lib-v2';
const F=['./','index.html','anim.js','pompes.js','manifest.json','icon-192.png','icon-512.png'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>c.addAll(F)).catch(()=>{}));
  self.skipWaiting();
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(k=>Promise.all(
      k.filter(n=>n.startsWith('coach-')&&n!==C&&n!==LIB).map(n=>caches.delete(n))
    )).then(()=>clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);

  // MediaPipe (JS + WASM + modèle) : cache-first, longue durée
  const lib=u.host==='cdn.jsdelivr.net'||u.host==='storage.googleapis.com';
  if(!lib&&u.origin!==location.origin)return;

  const save=(name,res)=>{
    if(res.ok){const k=res.clone();caches.open(name).then(c=>c.put(r,k))}
    return res;
  };

  e.respondWith(
    lib
      ? caches.match(r).then(m=>m||fetch(r).then(x=>save(LIB,x)))
      : fetch(r).then(x=>save(C,x)).catch(()=>caches.match(r,{ignoreSearch:true}))
  );
});
