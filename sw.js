// Keeps the app working without internet: every file is stored on the device.
const CACHE='matbakhi-6b78d9ecec';const FILES=["./", "index.html", "manifest.json", "img/b_cat.jpg", "img/b_fb.jpg", "img/b_ig.jpg", "img/b_rec.jpg", "img/b_tip.jpg", "img/b_yt.jpg", "img/d_basil.jpg", "img/d_shl.jpg", "img/d_shr.jpg", "img/d_tom.jpg", "img/d_veg.jpg", "img/dajaj.jpg", "img/foot.jpg", "img/halawiyat.jpg", "img/hero.jpg", "img/lahm.jpg", "img/maajanat.jpg", "img/marq.jpg", "img/mashrubat.jpg", "img/muqabbilat.jpg", "img/ruz.jpg", "img/salata.jpg", "img/samak.jpg", "img/shorba.jpg", "fonts/0dd1a6b4b1.woff2", "fonts/4d199ea9c3.woff2", "fonts/93eb798906.woff2", "fonts/e063772311.woff2", "fonts/fonts.css", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('matbakhi-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return res}).catch(()=>hit);
    return hit||net}))});
