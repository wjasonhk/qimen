const C='qimen-v10';
const FILES=['./','index.html','zonghe.js','zonghe-page.js','qimen.html','qimen.js','rules.js','stock.js','yijing.html','yijing.js','liuyao.js','ziwei.html','ziwei.js','ziwei-rules.js','bazi.html','bazi.js','bazi-rules.js','liuren.html','liuren.js','liuren-rules.js','feixing.html','feixing.js','feixing-rules.js','zeri.html','zeri.js','natal.html','natal-page.js','natal-rules.js','horary.html','horary-page.js','horary-rules.js','tarot.html','tarot-page.js','tarot.js','west.js','west.css','astro.js','astronomy.js','backup.js','lunar.js','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
