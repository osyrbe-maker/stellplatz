/* Damit die Seiten auch ohne Internet aufgehen: zuerst Netz (höchstens 4 Sekunden), sonst Speicher.
   bordbuch/d/ verwaltet bordbuch/lade.js selbst */
const N='stellplatz-5',D=['./','index.html','seite.css','seite.js','stellplatz.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','bordbuch/','bordbuch/lade.js','bordbuch/app.bin','bordbuch/icon-180.png','bordbuch/icon-192.png'];
addEventListener('install',e=>{e.waitUntil(caches.open(N).then(c=>c.addAll(D)));skipWaiting()});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('stellplatz-')&&x!==N).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/bordbuch/d/'))return;
 const netz=fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(N).then(c=>c.put(e.request,k)))}return r});
 const alt=()=>caches.match(e.request,{ignoreSearch:true});
 e.respondWith(Promise.race([netz.catch(()=>null),new Promise(r=>setTimeout(r,4000))]).then(async r=>r||await alt()||netz));
});
