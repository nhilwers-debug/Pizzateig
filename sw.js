const V='pz-1798403323',F=['./','index.html','store.js','config.js','sofia.woff2','sofia-eng.woff2',...['neap','ital','start','mix','knet','ruh','ball','fertig','nico','nico-gross','urtak','urtak-gross'].map(x=>`img/${x}.webp`)];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(x=>new Request(x,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V&&x!='pz-pics').map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
 // Erst Netz, damit neue Versionen sofort ankommen, sonst aus dem Speicher
 e.respondWith(fetch(e.request.mode=='navigate'?e.request.url:e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
