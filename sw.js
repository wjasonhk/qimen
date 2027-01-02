// 快取名帶住網址範圍：同一個網域下面嘅舊網址（/qimen/）同新網址（/fate/）互不刪走對方嘅快取。
const SCOPE=self.registration.scope,C='v12:'+SCOPE;
const OLD=k=>k!==C&&(k.endsWith(SCOPE)||/^qimen-v\d+$/.test(k)&&SCOPE.endsWith('/qimen/'));
const FILES=['./','index.html','zonghe.js','zonghe-page.js','qimen.html','qimen.js','rules.js','stock.js','yijing.html','yijing.js','liuyao.js','ziwei.html','ziwei.js','ziwei-rules.js','bazi.html','bazi.js','bazi-rules.js','liuren.html','liuren.js','liuren-rules.js','feixing.html','feixing.js','feixing-rules.js','zeri.html','zeri.js','natal.html','natal-page.js','natal-rules.js','horary.html','horary-page.js','horary-rules.js','tarot.html','tarot-page.js','tarot.js','qian.html','qian-page.js','qian.js','west.js','west.css','astro.js','astronomy.js','backup.js','lunar.js','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(OLD).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const cached=()=>caches.match(e.request,{ignoreSearch:true});
  // 伺服器答 404（例如網址改咗）都用返快取，等舊圖示仍然開到，可以匯出記錄。
  e.respondWith(fetch(e.request).then(async r=>{
    if(new URL(e.request.url).origin!==location.origin)return r;
    if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}
    return await cached()||r;
  }).catch(cached));
});
