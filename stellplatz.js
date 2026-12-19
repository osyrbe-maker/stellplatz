/* Stellplatz ausrichten: Sonnenstand, Schatten des Fahrzeugs und beste Richtung.
   Maße aus dem Datenblatt: Länge, Breite, Höhe in Metern. */
const WOMO={l:7.29,b:2.36,h:2.99},PLATZ={x0:-1.8,x1:2.7,tief:2.5}; // Sitzplatz vor dem Eingang, so lang wie die Markise (4,5 m)
const RAD=Math.PI/180,rund=x=>((x%360)+360)%360;

/* Sonnenstand nach dem Verfahren der NOAA: Höhe und Himmelsrichtung in Grad (0 = Nord, 90 = Ost) */
function sonne(ms,lat,lon){
 const T=(ms/864e5+2440587.5-2451545)/36525,L=rund(280.46646+T*(36000.76983+T*.0003032)),M=357.52911+T*(35999.05029-.0001537*T),m=M*RAD,
  e=.016708634-T*.000042037,c=Math.sin(m)*(1.914602-T*.004817)+Math.sin(2*m)*(.019993-.000101*T)+Math.sin(3*m)*.000289,
  o=125.04-1934.136*T,la=(L+c-.00569-.00478*Math.sin(o*RAD))*RAD,ep=(23.43929-.0130042*T+.00256*Math.cos(o*RAD))*RAD,
  de=Math.asin(Math.sin(ep)*Math.sin(la)),y=Math.tan(ep/2)**2,l=L*RAD,
  eq=4/RAD*(y*Math.sin(2*l)-2*e*Math.sin(m)+4*e*y*Math.sin(m)*Math.cos(2*l)-.5*y*y*Math.sin(4*l)-1.25*e*e*Math.sin(2*m)),
  min=(ms/6e4)%1440,ha=(((min+eq+4*lon)%1440+1440)%1440/4-180)*RAD,f=lat*RAD,
  h=Math.asin(Math.sin(f)*Math.sin(de)+Math.cos(f)*Math.cos(de)*Math.cos(ha)),
  az=Math.atan2(Math.sin(ha),Math.cos(ha)*Math.sin(f)-Math.tan(de)*Math.cos(f));
 return{h:h/RAD,az:rund(az/RAD+180)};
}
/* Uhrzeit am Ort (Datum JJJJ-MM-TT, Minuten seit Mitternacht) als Zeitpunkt */
function zeitpunkt(tag,min,tz){
 const[a,b,c]=tag.split('-').map(Number),w=Date.UTC(a,b-1,c,0,min),f=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'});
 const ab=t=>{const p=Object.fromEntries(f.formatToParts(t).map(x=>[x.type,+x.value]));return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-t};
 return w-ab(w-ab(w));
}
/* Anteil des Sitzplatzes im Schatten des Fahrzeugs. Fahrzeugachsen: x nach vorn, y nach rechts zum Eingang */
function schatten(front,s){
 if(s.h<=.5)return null;
 const w=(s.az-front)*RAD,dx=Math.cos(w),dy=Math.sin(w),D=WOMO.h/Math.tan(s.h*RAD),X=WOMO.l/2,Y=WOMO.b/2;let n=0,z=0;
 for(let i=0;i<9;i++)for(let j=0;j<5;j++){
  const x=PLATZ.x0+(i+.5)/9*(PLATZ.x1-PLATZ.x0),y=Y+(j+.5)/5*PLATZ.tief;let a=0,b=D;
  for(const[p,d,g]of[[x,dx,X],[y,dy,Y]]){if(Math.abs(d)<1e-9){if(Math.abs(p)>g)b=-1}else{const u=(-g-p)/d,v=(g-p)/d;a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v))}}
  n++;if(a<b)z++;
 }
 return z/n;
}
/* Verlauf über die gewählte Zeit, alle 10 Minuten, nur solange die Sonne scheint */
function verlauf(tag,von,bis,o){const r=[];for(let m=von;m<=bis;m+=10){const s=sonne(zeitpunkt(tag,m,o.tz),o.lat,o.lon);if(s.h>.5)r.push({m,...s})}return r}
function wert(front,v){if(!v.length)return 0;let n=0;for(const s of v)n+=schatten(front,s);return n/v.length}
/* Bei Gleichstand zählt, ob die Sonne auf die Eingangsseite scheint */
function beste(v,ziel){
 const a=[];for(let f=0;f<360;f+=5){
  const s=wert(f,v),w=v.reduce((n,x)=>n+Math.max(0,Math.cos((x.az-f-90)*RAD))*Math.cos(x.h*RAD),0)/(v.length||1);
  a.push({f,g:ziel==='schatten'?s:1-s,p:ziel==='schatten'?s-.1*w:1-s+.1*w})}
 return{alle:a,top:a.reduce((x,y)=>y.p>x.p+1e-9?y:x)};
}
/* Orte: Name, Breite, Länge, Zeitzone. Auf 30 km kommt es beim Sonnenstand nicht an */
const ORTE=[['Deutschland','Europe/Berlin',['München und Alpenrand',47.95,11.55],['Augsburg und Ulm',48.4,10.5],['Bodensee',47.65,9.3],['Schwarzwald',48.2,8.2],['Nürnberg',49.45,11.08],['Frankfurt',50.11,8.68],['Mosel und Eifel',50.1,6.9],['Köln',50.94,6.96],['Leipzig und Dresden',51.2,13.1],['Berlin',52.52,13.4],['Hannover und Harz',52.1,10.1],['Hamburg',53.55,10],['Nordsee',54,8.2],['Ostsee und Rügen',54.2,12.8]],
['Österreich und Schweiz','Europe/Vienna',['Salzburg',47.8,13.04],['Tirol',47.27,11.4],['Wien',48.2,16.37],['Kärnten',46.65,14],['Zürich',47.37,8.54],['Tessin',46.1,8.8]],
['Italien','Europe/Rome',['Südtirol',46.6,11.3],['Gardasee',45.6,10.7],['Venedig und Adria Nord',45.4,12.5],['Toskana',43.4,11.1],['Rom',41.9,12.5],['Apulien',40.8,17],['Kalabrien',39,16.5],['Sardinien',40,9],['Sizilien',37.5,14.2]],
['Kroatien und Slowenien','Europe/Zagreb',['Slowenien',46,14.5],['Istrien',45.1,13.8],['Split',43.5,16.4],['Dubrovnik',42.65,18.1]],
['Frankreich','Europe/Paris',['Elsass',48.3,7.4],['Paris',48.86,2.35],['Bretagne',48.1,-3.5],['Atlantik bei Bordeaux',44.8,-1.1],['Provence',43.8,5.5],['Côte d’Azur',43.5,7],['Korsika',42.1,9.1]],
['Spanien','Europe/Madrid',['Costa Brava',42,3.1],['Valencia',39.5,-.4],['Andalusien',36.8,-4.5],['Galicien',42.8,-8.5]],
['Portugal','Europe/Lisbon',['Porto',41.15,-8.6],['Lissabon',38.7,-9.1],['Algarve',37.1,-8.2]],
['Griechenland','Europe/Athens',['Nordgriechenland',40.4,23],['Peloponnes',37.3,22.3],['Kreta',35.3,24.9]],
['Benelux','Europe/Brussels',['Niederlande',52.2,5.2],['Belgien',50.8,4.4]],
['Nordeuropa','Europe/Oslo',['Dänemark',56,9.5],['Südschweden',57.5,14],['Stockholm',59.3,18],['Südnorwegen',60,8],['Lofoten',68.2,14.2],['Nordkap',71.2,25.8]],
['Großbritannien und Irland','Europe/London',['Südengland',51,-1.5],['Schottland',57,-4.5],['Irland',53.3,-7.5]],
['Osteuropa','Europe/Warsaw',['Prag',50.08,14.4],['Polen',52.2,19.5],['Masuren',53.9,21.5],['Ungarn, Plattensee',46.8,17.7]]]
.flatMap(([land,tz,...o])=>o.map(([n,lat,lon])=>({land,n,lat,lon,tz})));
if(typeof module!=='undefined')module.exports={sonne,zeitpunkt,schatten,verlauf,wert,beste,ORTE};
