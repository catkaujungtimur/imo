/* Service worker IMO: halaman dibuka dari jaringan (selalu versi terbaru); bila jaringan lambat (>2,5 dtk) atau mati, pakai salinan tersimpan. Panggilan ke Google Apps Script tidak pernah disentuh. */
const CACHE='imo-shell-v1';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL).catch(()=>{})).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url); if(u.origin!==location.origin) return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const net=fetch(r).then(res=>{ if(res&&res.ok) c.put(r,res.clone()); return res; });
    const hit=await c.match(r,{ignoreSearch:true});
    if(!hit) return net;
    return Promise.race([net.catch(()=>hit), new Promise(ok=>setTimeout(()=>ok(hit),2500))]);
  })());
});
