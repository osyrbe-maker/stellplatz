{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const SV=(t,a,...k)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const x in a)e.setAttribute(x,a[x]);e.append(...k);return e};
const WIND=['Norden','Nordosten','Osten','Südosten','Süden','Südwesten','Westen','Nordwesten'],wind=g=>WIND[Math.round(g/45)%8];
const zeit=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0'),proz=x=>Math.round(x*100)+' %',meter=x=>x.toFixed(1).replace('.',',')+' m';
const d=new Date(),heute=[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
const P={z:d.getMonth()>2&&d.getMonth()<9?'schatten':'sonne',ort:0,gps:null,tag:heute,von:600,bis:1080,uhr:d.getHours()*60+Math.floor(d.getMinutes()/10)*10,front:0};
try{const g=JSON.parse(localStorage.getItem('stellplatz')||'{}');for(const k of['ort','von','bis'])if(Number.isFinite(g[k]))P[k]=g[k]}catch{}
if(!ORTE[P.ort])P.ort=0;
let erg=null,kurs=null,an=false;

function platz(){
 const o=P.ort<0?P.gps:ORTE[P.ort],H=$('rat').firstElementChild,T=$('rat').lastElementChild;
 document.querySelectorAll('#ziel button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.z===P.z));
 const v=P.tag&&P.bis>P.von?verlauf(P.tag,P.von,P.bis,o):[];
 for(const x of['karte','jetzt','stunden','uhr','front','optimal','umdrehen'])$(x).toggleAttribute('inert',!v.length);
 try{if(P.ort>=0)localStorage.setItem('stellplatz',JSON.stringify({ort:P.ort,von:P.von,bis:P.bis}))}catch{}
 if(!v.length){erg=null;$('karte').replaceChildren();$('stunden').replaceChildren();$('jetzt').textContent='';$('dreh').hidden=true;
  H.textContent=!P.tag?'Datum fehlt':P.bis<=P.von?'Zeit passt nicht':'Keine Sonne';T.textContent=!P.tag?'Wähle unten einen Tag.':P.bis<=P.von?'„Bis“ muss später sein als „Von“.':'In dieser Zeit steht die Sonne nicht am Himmel.';return}
 const B=beste(v,P.z);erg={v,B,o};if(!an)P.front=B.top.f;
 P.uhr=Math.min(v.at(-1).m,Math.max(v[0].m,P.uhr));$('uhr').min=v[0].m;$('uhr').max=v.at(-1).m;$('uhr').value=P.uhr;
 const nah=s=>{let n=0;while(n<35&&B.alle[(B.top.f/5+s*(n+1)+144)%72].g>=B.top.g-.05)n++;return rund(B.top.f+s*n*5)};erg.a=nah(-1);erg.b=nah(1);
 H.textContent='Front nach '+wind(B.top.f);
 T.textContent=`Das sind ${B.top.f}° auf dem Kompass. Der Platz am Eingang liegt von ${zeit(v[0].m)} bis ${zeit(v.at(-1).m)} Uhr im Schnitt zu ${proz(B.top.g)} ${P.z==='schatten'?'im Schatten':'in der Sonne'}.`+(erg.a!==erg.b?` Fast gleich gut ist alles von ${erg.a}° bis ${erg.b}°.`:'');
 zeichne();tabelle();
}
const auto=()=>{const X=WOMO.l/2,Y=WOMO.b/2,r=(x,y,w,h,f,q=.1)=>SV('rect',{x,y,width:w,height:h,rx:q,fill:f});return[
 ...[[-2.2,-Y-.06],[-2.2,Y-.16],[2.1,-Y-.06],[2.1,Y-.16]].map(([x,y])=>r(x,y,.7,.22,'#1b1c1f')),
 SV('path',{d:`M${-X} ${-Y+.15}q0-.15 .15-.15H${X-.9}Q${X} ${-Y} ${X} ${-Y+.9}V${Y-.9}Q${X} ${Y} ${X-.9} ${Y}H${-X+.15}q-.15 0-.15-.15Z`,fill:'#d7dadf',stroke:'#3d3f43','stroke-width':.07}),
 SV('path',{d:`M${X-1.15} ${-Y+.22}Q${X-.25} ${-Y+.2} ${X-.22} ${-Y+.85}V${Y-.85}Q${X-.25} ${Y-.2} ${X-1.15} ${Y-.22}Q${X-.8} 0 ${X-1.15} ${-Y+.22}Z`,fill:'#2c3036'}),
 r(X-1.25,-Y-.32,.16,.36,'#3d3f43',.05),r(X-1.25,Y-.04,.16,.36,'#3d3f43',.05),
 r(-3.2,-.75,1.4,1.5,'#27364d'),r(-1.3,-.3,.6,.6,'#aeb3ba'),r(1.1,-.35,.75,.7,'#aeb3ba'),
 r(-.05,Y-.14,.95,.2,'#c4161c',.04)]};
function zeichne(){
 if(!erg)return;const{v,B,o}=erg,f=P.front,s=sonne(zeitpunkt(P.tag,P.uhr,o.tz),o.lat,o.lon),R=6.4,hoch=s.h>.5,dr=an?-f:0;
 const p=(g,r)=>[Math.sin((g+dr)*RAD)*r,-Math.cos((g+dr)*RAD)*r],lang=WOMO.h/Math.tan(Math.max(s.h,.5)*RAD);
 const X=WOMO.l/2,Y=WOMO.b/2,w=(s.az-f)*RAD,D=Math.min(lang,40),sx=-Math.cos(w)*D,sy=-Math.sin(w)*D;
 const E=[[-X,-Y],[X,-Y],[X,Y],[-X,Y]],pk=[...E,...E.map(([x,y])=>[x+sx,y+sy])].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),kr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const halb=q=>{const h=[];for(const x of q){while(h.length>1&&kr(h.at(-2),h.at(-1),x)<=0)h.pop();h.push(x)}h.pop();return h},hu=[...halb(pk),...halb(pk.reverse())];
 const ring=B.alle.map(x=>SV('polygon',{points:[p(x.f-2.5,R+.15),p(x.f+2.5,R+.15),p(x.f+2.5,R+.75),p(x.f-2.5,R+.75)].join(' '),class:'r-'+P.z,opacity:(.08+.92*x.g).toFixed(2)}));
 const t=['N','O','S','W'].map((n,i)=>{const[x,y]=p(i*90,R+1.6);return SV('text',{x,y:y+.4,class:'wind'},n)});
 const[zx,zy]=p(B.top.f,R-.1),[qx,qy]=p(s.az,R-1.1);
 $('karte').replaceChildren(SV('defs',{},SV('clipPath',{id:'kreis'},SV('circle',{r:R}))),SV('circle',{r:R,class:'boden'}),
  SV('g',{'clip-path':'url(#kreis)'},SV('g',{transform:`rotate(${f+dr-90})`},SV('rect',{x:PLATZ.x0,y:Y,width:PLATZ.x1-PLATZ.x0,height:PLATZ.tief,class:'sitz'}),...(hoch?[SV('polygon',{points:hu.map(x=>x.map(n=>n.toFixed(2)).join()).join(' '),class:'schatten'})]:[]),...auto())),
  ...ring,...t,SV('polygon',{points:'0,-1 .7,.5 -.7,.5',transform:`translate(${zx} ${zy}) rotate(${B.top.f+dr}) scale(.8)`,class:'zeiger'}),
  ...(hoch?[SV('g',{transform:`translate(${qx} ${qy}) scale(.8)`,class:'sonne'},SV('circle',{r:.6}),...[...Array(8)].map((_,i)=>SV('line',{y1:.85,y2:1.2,transform:`rotate(${i*45})`})))]:[]));
 $('uhrtext').textContent=zeit(P.uhr)+' Uhr';$('fronttext').textContent=`${wind(f)}, ${Math.round(f)%360}°`;if(document.activeElement!==$('front')||an)$('front').value=f;
 $('jetzt').textContent=`Um ${zeit(P.uhr)} Uhr steht die Sonne im ${wind(s.az)}, ${Math.round(s.h)}° hoch. Der Schatten ist ${lang>30?'über 30 m':meter(lang)} lang. Mit der Front nach ${wind(f)} sind vom Platz am Eingang ${proz(schatten(f,s)??0)} im Schatten.`;
 $('dreh').hidden=!an;
 if(an){const x=((B.top.f-f+540)%360)-180,gut=Math.abs(x)<=7;$('dreh').classList.toggle('gut',gut);
  $('dreh').firstElementChild.textContent=gut?'Passt':`${Math.round(Math.abs(x)/5)*5}° nach ${x>0?'rechts':'links'}`;
  $('dreh').lastElementChild.textContent=gut?'In diese Richtung muss die Front zeigen.':`Dreh dich weiter. Du zeigst gerade nach ${wind(f)}, ${Math.round(f)%360}°.`;
  if(gut&&!platz.gut)navigator.vibrate?.(80);platz.gut=gut}
}
function tabelle(){
 const{v}=erg,f=P.front,S=$('stunden'),bl=new Map();S.replaceChildren();
 for(const x of v){const h=Math.floor(x.m/60);if(x.m===P.bis&&x.m%60===0)continue;(bl.get(h)||bl.set(h,[]).get(h)).push(schatten(f,x))}
 for(const[h,a]of bl){const m=a.reduce((x,y)=>x+y,0)/a.length,z=P.z==='schatten'?m:1-m,r=el('div'),b=el('i','b-'+P.z),i=el('span');i.style.width=z*100+'%';b.append(i);r.append(el('span','',h+' Uhr'),b,el('span','',proz(z)));S.append(r)}
 const g=wert(f,v);S.append(el('p','hinweis',`Mit der Front nach ${wind(f)} (${Math.round(f)%360}°) liegt der Platz im Schnitt zu ${proz(P.z==='schatten'?g:1-g)} ${P.z==='schatten'?'im Schatten':'in der Sonne'}.`));
}

/* Kompass: iPhone meldet webkitCompassHeading, Android deviceorientationabsolute */
const melde=t=>{$('meldung').hidden=!t;$('meldung').textContent=t||''};
let bild=0,warte=0,sperre=null;
function lage(e){
 let g=null;
 if(typeof e.webkitCompassHeading==='number'&&e.webkitCompassHeading>=0)g=e.webkitCompassHeading;
 else if((e.absolute||e.type==='deviceorientationabsolute')&&e.alpha!=null)g=360-e.alpha;
 if(g==null||!an)return;
 clearTimeout(warte);g=rund(g+(screen.orientation?.angle??window.orientation??0));
 const a=g*RAD;kurs=kurs?[kurs[0]*.8+Math.cos(a)*.2,kurs[1]*.8+Math.sin(a)*.2]:[Math.cos(a),Math.sin(a)];
 if(e.webkitCompassAccuracy>25||e.webkitCompassAccuracy<0)melde('Der Kompass ist gerade ungenau. Beweg das Handy langsam in Form einer Acht.');else if($('meldung').dataset.ort!=='1')melde('');
 if(!bild)bild=requestAnimationFrame(()=>{bild=0;if(!an)return;P.front=rund(Math.atan2(kurs[1],kurs[0])/RAD);zeichne()});
}
const ARTEN=['deviceorientationabsolute','deviceorientation'];
function aus(t){
 an=false;kurs=null;platz.gut=false;clearTimeout(warte);for(const x of ARTEN)removeEventListener(x,lage);sperre?.release?.().catch(()=>{});sperre=null;
 $('kompass').textContent='Kompass einschalten';P.front=Math.round(P.front/5)*5%360;melde(t);if(erg){zeichne();tabelle()}
}
function standort(){
 navigator.geolocation?.getCurrentPosition(p=>{
  P.gps={lat:p.coords.latitude,lon:p.coords.longitude,tz:Intl.DateTimeFormat().resolvedOptions().timeZone};P.ort=-1;
  const S=$('ort');if(!S.querySelector('[value="-1"]'))S.prepend(new Option('Mein Standort',-1));S.value=-1;platz();
 },()=>{$('meldung').dataset.ort='1';melde('Der Standort ist nicht freigegeben. Wähle den Ort unten in der Liste.');setTimeout(()=>{delete $('meldung').dataset.ort},6000)},{maximumAge:6e5,timeout:15000});
}
$('kompass').onclick=async()=>{
 if(an)return aus();
 melde('');const D=window.DeviceOrientationEvent;let ok=!!D;
 if(D?.requestPermission)try{ok=await D.requestPermission()==='granted'}catch{ok=false}
 if(P.ort>=0)standort();
 if(!ok)return melde('Der Kompass ist nicht freigegeben. Schließe die Seite ganz, öffne sie neu und tippe dann auf „Erlauben“.');
 an=true;$('kompass').textContent='Kompass ausschalten';for(const x of ARTEN)addEventListener(x,lage);
 warte=setTimeout(()=>aus('Dieses Gerät liefert keine Kompassdaten. Nimm stattdessen die Kompass-App und die Gradzahl oben.'),4000);
 navigator.wakeLock?.request('screen').then(x=>{if(an)sperre=x;else x.release()}).catch(()=>{});
 $('karte').scrollIntoView({block:'center'});
};

/* Zurück: Die App, die hierher verlinkt, gibt ihre Kennung hinter # mit. Nur claude.ai oder bordbuch/ ist als Ziel möglich */
{let k=location.hash.slice(1);const ok=x=>/^[A-Za-z0-9]{20,24}(\.[\w-]{22})?$/.test(x||'');
 try{if(ok(k))localStorage.setItem('stellplatz-zurueck',k);else k=localStorage.getItem('stellplatz-zurueck')}catch{}
 if(ok(k)){$('zurueck').href=k.includes('.')?'bordbuch/#'+k:`https://claude.ai/artifact/${k}#stellplatz`;$('leiste').hidden=false;document.body.classList.add('mit-leiste')}}

/* Bedienung */
{let G;ORTE.forEach((o,i)=>{if(G?.label!==o.land){G=el('optgroup');G.label=o.land;$('ort').append(G)}G.append(new Option(o.n,i))})}
for(let h=5;h<23;h++)for(const x of['von-zeit','bis-zeit'])$(x).append(new Option(h+':00',h*60));
$('ort').value=P.ort;$('tag').value=P.tag;$('von-zeit').value=P.von;$('bis-zeit').value=P.bis;
document.querySelectorAll('#ziel button').forEach(b=>b.onclick=()=>{P.z=b.dataset.z;platz()});
$('ort').onchange=e=>{P.ort=+e.target.value;platz()};$('tag').onchange=e=>{P.tag=e.target.value;platz()};
$('von-zeit').onchange=e=>{P.von=+e.target.value;platz()};$('bis-zeit').onchange=e=>{P.bis=+e.target.value;platz()};
$('uhr').oninput=e=>{P.uhr=+e.target.value;zeichne()};
const dreh=g=>{if(an)aus();P.front=rund(Math.round(g/5)*5);zeichne();tabelle()};
$('front').oninput=e=>dreh(+e.target.value);$('optimal').onclick=()=>erg&&dreh(erg.B.top.f);$('umdrehen').onclick=()=>dreh(P.front+180);
platz();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
