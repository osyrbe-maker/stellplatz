/* Öffnet das Offline-Bordbuch. Alles in app.bin und d/ ist verschlüsselt, der Schlüssel steht nur im Link hinter # */
{
const $=i=>document.getElementById(i),SP='bordbuch-daten';
const m=/^#(neu-)?([A-Za-z0-9]{20,24})(?:\.([\w-]{22}))?$/.exec(location.hash);
let k=m?.[3],id=m?.[2];
try{if(k)localStorage.setItem('bordbuch-schluessel',id+'.'+k);else{const g=(localStorage.getItem('bordbuch-schluessel')||'').split('.');if(g[1]&&(!id||id===g[0])){id=g[0];k=g[1]}}}catch{}
const ki=id&&'https://claude.ai/artifact/'+id,zeig=i=>{for(const x of['anleitung','leer','warte'])$(x).hidden=x!==i};
const b64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
let schl,A;
async function auf(b){
 schl??=await crypto.subtle.importKey('raw',b64(k),'AES-GCM',false,['decrypt']);
 const d=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},schl,b.slice(12));
 return new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('gzip')));
}
async function datei(n){
 const c=await caches.open(SP).catch(()=>null);let r=await c?.match(n);
 if(!r){r=await fetch(n);if(!r.ok)throw new Error(n);await c?.put(n,r.clone()).catch(()=>{})}
 return r.arrayBuffer();
}
function diktat(){
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R||navigator.standalone)return null;
 let r=null,P,F,Z;
 return{active:()=>!!r,stop:async()=>r?.stop(),onPartial:f=>P=f,onFinal:f=>F=f,onState:f=>Z=f,
  start:({language})=>new Promise((ja,nein)=>{r=new R();r.lang='de-DE';r.interimResults=true;
   r.onresult=e=>{const x=e.results[e.results.length-1],t=x[0].transcript;if(x.isFinal)F?.({text:' '+t.trim()});else P?.({text:t.trim()})};
   r.onerror=e=>{r=null;Z?.({state:'idle'});nein({code:/no-speech|aborted/.test(e.error)?'stopped':'unavailable'})};
   r.onend=()=>{r=null;Z?.({state:'idle'});ja()};r.start();Z?.({state:'listening'})})};
}
async function start(){
 zeig('warte');
 A=await(await auf(await(await fetch('app.bin')).arrayBuffer())).json();
 window.ablage=async u=>{if(!A.dateien[u])throw new Error(u);return auf(await datei(A.dateien[u]))};
 window.kiAdresse=ki;window.claude={use:async n=>n==='dictation'?diktat():null};
 document.title=A.titel;const s=document.createElement('style');s.textContent=A.css;$('eigen').remove();document.head.append(s);
 document.body.innerHTML=A.html;$('mit-kompass').href='../#'+id+'.'+k;
 for(const j of A.js){const x=document.createElement('script');x.textContent=j;document.body.append(x)}
 speichern();
}
/* Alle Originalseiten aufs Handy laden */
async function speichern(){
 const K=$('speichern'),alle=Object.entries(A.dateien),c=await caches.open(SP).catch(()=>null);if(!c){K.hidden=true;return}
 const da=new Set((await c.keys()).map(r=>'d/'+r.url.split('/').pop())),soll=new Set(Object.values(A.dateien));
 for(const n of da)if(!soll.has(n))c.delete(n);
 let fehlt=alle.filter(([,n])=>!da.has(n));const mb=L=>Math.max(1,Math.round(L.reduce((a,[p])=>a+A.groesse[p],0)/1e6)),fertig='Alle Originalseiten sind auf dem Handy gespeichert.';
 if(!fehlt.length){K.textContent=fertig;K.disabled=true;return}
 K.textContent=`Alle Originalseiten aufs Handy laden (${mb(fehlt)} MB, am besten im WLAN)`;
 K.onclick=async()=>{
  K.disabled=true;navigator.storage?.persist?.().catch(()=>{});let ok=true;
  while(fehlt.length){K.textContent=`Lädt, noch ${mb(fehlt)} MB. Lass die App offen.`;
   const t=fehlt.slice(0,4);try{await Promise.all(t.map(async([,n])=>{const r=await fetch(n);if(!r.ok)throw 0;await c.put(n,r)}));fehlt=fehlt.slice(4)}catch{ok=false;break}}
  if(ok)K.textContent=fertig;else{K.disabled=false;K.textContent='Das Laden hat gestoppt. Zum Fortsetzen tippen.'}
 };
}
if('serviceWorker'in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{});
const los=()=>start().catch(()=>{if(document.getElementById('leer')){zeig('leer');$('grund').textContent='Das Bordbuch ließ sich nicht öffnen. Prüfe das Internet und lade die Seite neu. Hilft das nicht, füge den vollständigen Link noch einmal ein.'}});
if(m?.[1]&&k){history.replaceState(null,'','#'+id+'.'+k);zeig('anleitung');$('auf').onclick=los}
else if(k)los();else if(m)location.replace(ki);else zeig('leer');
$('einfuegen').onsubmit=e=>{e.preventDefault();const h=$('link').value.trim().split('#')[1];if(h){location.hash=h.replace('neu-','');location.reload()}};
}
