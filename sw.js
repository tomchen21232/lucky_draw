/* 離線開啟：有網路就抓最新版，2.5 秒內沒回應或斷線就用上次的版本。只快取程式與佈景，不含任何名單。 */
const C='lucky-draw-v1',F=['./','index.html','theme.js','theme-video.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{
    const c=await caches.open(C),old=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r;});
    if(!old)return net;
    e.waitUntil(net.catch(()=>{}));
    return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),2500))]);
  })());
});
