// Offline cache for the menu demo. HTML: network first. Images/fonts: cache first.
const V='els-v1';
const SHELL=['menu-c.html','img/cappuccino.webp','img/turkish.webp','app/menu-192.png','app/owner-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(/^(firestore|identitytoolkit|securetoken)\./.test(u.hostname))return; // live prices and owner login: never from cache
  const html=r.mode==='navigate'||r.destination==='document';
  if(html){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(u.pathname.endsWith('/')?r:new Request(u.origin+u.pathname),cp));return res}).catch(()=>caches.match(new Request(u.origin+u.pathname)).then(m=>m||caches.match('menu-c.html'))));return}
  if(r.destination==='image'||r.destination==='font'||u.hostname.includes('gstatic')||u.hostname.includes('googleapis')){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})))}
});
