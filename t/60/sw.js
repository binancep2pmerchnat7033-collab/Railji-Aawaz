// The app opens from its saved files, so it is quick and works without internet. A new version is saved in the background
// and starts when the person taps Update, or by itself the next time the app is opened after being closed.
const V='rs61',F=['/','/bridge.js','/bhasha6.js','/bol-hi.js','/stations.js','/rail-map.js','/local.js','/sat/all.webp','/three.min.js','/train3d.js','/icon.png','/icon-192.png','/manifest.webmanifest','/anek-latin-latin-wght-normal.woff2','/anek-devanagari-devanagari-wght-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'no-cache'}))).then(async()=>{for(const k of await caches.keys())if(k!==V)for(const q of await(await caches.open(k)).keys()){const p=new URL(q.url).pathname;if(/^\/(bh|bol)-\w+\.js$/.test(p)&&!F.includes(p))await c.add(new Request(p,{cache:'no-cache'})).catch(()=>{})}}))));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/rr/')||u.pathname.startsWith('/api/')||u.pathname.endsWith('.apk')||u.pathname==='/version.json'||u.pathname==='/sw.js')return;
 const p=u.pathname==='/index.html'?'/':u.pathname,own=F.includes(p),nav=q.mode==='navigate',had=()=>caches.open(V).then(c=>c.match(own?p:q,{ignoreSearch:true})),
 keep=r=>{if(r.ok&&!own){const c=r.clone();caches.open(V).then(x=>x.put(q,c)).catch(()=>{})}return r},
 net=()=>fetch(q).then(async r=>r.ok?keep(r):await had()||r).catch(async()=>await had()||(nav?await caches.match('/'):null)||new Promise(s=>setTimeout(s,900)).then(()=>fetch(u.href)).then(keep));
 e.respondWith(own?had().then(r=>r||net()):net())});
