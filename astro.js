// 西洋占星引擎：行星位置（astronomy-engine）、宮位、相位、星盤圖。本命盤同卜卦占星共用。
// 回歸黃道、地心視位置。黃經單位係度，時間用 UTC 毫秒。
(()=>{
const A=typeof module!=='undefined'?require('./astronomy.js'):window.Astronomy;
const R=Math.PI/180,DAY=864e5,mod=(x,n=360)=>((x%n)+n)%n,wrap=x=>mod(x+180)-180;
const sin=x=>Math.sin(x*R),cos=x=>Math.cos(x*R),tan=x=>Math.tan(x*R);
const BODY={日:'Sun',月:'Moon',水:'Mercury',金:'Venus',火:'Mars',木:'Jupiter',土:'Saturn',天:'Uranus',海:'Neptune',冥:'Pluto'};
const NAME={日:'太陽',月:'月亮',水:'水星',金:'金星',火:'火星',木:'木星',土:'土星',天:'天王星',海:'海王星',冥:'冥王星',北:'北交點',升:'上升點',頂:'天頂'};
const P10=Object.keys(BODY),P7=P10.slice(0,7);
const SIGNS=['白羊','金牛','雙子','巨蟹','獅子','處女','天秤','天蠍','人馬','山羊','水瓶','雙魚'];
const SS=['羊','牛','雙','蟹','獅','處','秤','蠍','射','羯','瓶','魚'];
const EL=['火','土','風','水'],MODE=['開創','固定','變動'];
const ASP={0:{an:'合相',s:'合',c:'c'},60:{an:'六合',s:'六合',c:'g'},90:{an:'刑相',s:'刑',c:'b'},120:{an:'拱相',s:'拱',c:'g'},180:{an:'沖相',s:'沖',c:'b'}};
// 真黃道（當日）經緯度
const ecl=(k,ms)=>{const t=A.MakeTime(new Date(ms)),s=A.SphereFromVector(A.RotateVector(A.Rotation_EQJ_ECT(t),A.GeoVector(BODY[k],t,true)));return{lon:mod(s.lon),lat:s.lat}};
// 平均北交點（IAU 1980）
const node=ms=>{const T=A.MakeTime(new Date(ms)).tt/36525;return mod(125.0445479-1934.1362891*T+0.0020754*T*T+T*T*T/467441)};
const lonOf=(k,ms)=>k==='北'?node(ms):ecl(k,ms).lon;
const speed=(k,ms)=>wrap(lonOf(k,ms+DAY/20)-lonOf(k,ms-DAY/20))*10;
const sign=l=>Math.floor(mod(l)/30);
const fmt=l=>{let m=Math.floor(mod(l)*60+1e-6);return `${SIGNS[Math.floor(m/1800)]} ${Math.floor(m%1800/60)}°${String(m%60).padStart(2,'0')}′`};
// 黃經 λ（黃道上）→ 由斜升點同極高求宮頭
const oblique=(oa,pole,e)=>mod(Math.atan2(sin(oa),cos(oa)*cos(e)-tan(pole)*sin(e))/R);
function houses(ms,lat,lon,sys='P'){
 const t=A.MakeTime(new Date(ms)),e=A.e_tilt(t).tobl,ramc=mod(A.SiderealTime(t)*15+lon);
 const mc=oblique(ramc,0,e);let asc=oblique(ramc+90,lat,e);
 if(wrap(asc-mc)<0)asc=mod(asc+180); // 極區：上升點要喺天頂之後
 const c=Array(12);let used=sys;
 if(sys==='P'&&Math.abs(lat)>=90-e)used='W'; // 極圈內普拉西德無解
 if(used==='W')for(let i=0;i<12;i++)c[i]=sign(asc)*30+i*30;
 else if(used==='E')for(let i=0;i<12;i++)c[i]=asc+i*30;
 else{
  c[0]=asc;c[9]=mc;
  for(const [i,h,f] of [[10,30,1/3],[11,60,2/3],[1,120,2/3],[2,150,1/3]]){
   if(used==='R')c[i]=oblique(ramc+h,Math.atan(tan(lat)*sin(h))/R,e);
   else{let ra=ramc+h;for(let n=0;n<60;n++){const d=Math.atan(sin(ra)*tan(e)),x=ramc+h+f*Math.asin(Math.tan(d)*tan(lat))/R;if(Math.abs(x-ra)<1e-9)break;ra=x}c[i]=mod(Math.atan2(sin(ra),cos(ra)*cos(e))/R)}
  }
  for(const i of [0,1,2,9,10,11])c[(i+6)%12]=c[i]+180;
 }
 return{asc,mc,cusps:c.map(x=>mod(x)),sys:used};
}
const houseOf=(l,cusps)=>{for(let i=0;i<12;i++)if(mod(l-cusps[i]+1e-9)<mod(cusps[(i+1)%12]-cusps[i]))return i+1;return 1};
function chart({ms,lat,lon,sys='P',bodies=P10}){
 const h=houses(ms,lat,lon,sys),p={};
 for(const k of bodies){const e=k==='北'?{lon:node(ms),lat:0}:ecl(k,ms),v=speed(k,ms);p[k]={k,...e,speed:v,retro:v<0&&k!=='北',sign:sign(e.lon),deg:mod(e.lon,30),house:houseOf(e.lon,h.cusps)}}
 return{ms,lat,lon,...h,p};
}
const sep=(a,b)=>Math.abs(wrap(a-b));
// 本命相位容許度：涉及日月放寬
const ORB={0:8,60:5,90:7,120:7,180:8};
function aspects(p,ks=P10){
 const out=[];
 for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++){const a=p[ks[i]],b=p[ks[j]];if(!a||!b)continue;
  const s=sep(a.lon,b.lon),lum='日月'.includes(a.k)||'日月'.includes(b.k);
  for(const g of [0,60,90,120,180]){const o=Math.abs(s-g);if(o<=ORB[g]-(lum?0:2)){
   const ns=sep(a.lon+a.speed/100,b.lon+b.speed/100);out.push({a:a.k,b:b.k,g,orb:o,apply:Math.abs(ns-g)<o,...ASP[g]});break}}}
 return out.sort((x,y)=>x.orb-y.orb);
}
// 每日黃經快取，畀行運搜尋用
const memo=new Map(),dayLon=(k,d)=>{const id=k+d;let v=memo.get(id);if(v==null){v=lonOf(k,d*DAY);memo.set(id,v)}return v};
const bis=(f,a,b)=>{let fa=f(a);for(let i=0;i<40&&b-a>3e4;i++){const m=(a+b)/2,fm=f(m);if((fm<0)===(fa<0)){a=m;fa=fm}else b=m}return(a+b)/2};
// 行運：from 至 to 之間，行運星 ks 同本命點 pts{k:黃經} 嘅相位；orb 內為有效期
function transits(pts,from,to,{ks=['木','土','天','海','冥'],orb=1}={}){
 const d0=Math.floor(from/DAY),d1=Math.ceil(to/DAY),out=[];
 for(const k of ks)for(const n in pts)for(const g of [0,60,90,120,180,240,270,300]){
  const f=d=>wrap(dayLon(k,d)-pts[n]-g),fx=ms=>wrap(lonOf(k,ms)-pts[n]-g),spans=[],exact=[];let st=null,prev=f(d0),min=99;
  if(Math.abs(prev)<=orb)st=from;
  for(let d=d0;d<=d1;d++){const v=f(d);if(Math.abs(v)<=orb)min=Math.min(min,Math.abs(v));
   if(d>d0&&Math.abs(v)<20&&Math.abs(prev)<20){
    const io=Math.abs(v)<=orb,pi=Math.abs(prev)<=orb,cut=s=>bis(ms=>fx(ms)-s*orb,(d-1)*DAY,d*DAY);
    if(io&&!pi)st=cut(Math.sign(prev));
    if((v<0)!==(prev<0)){exact.push(bis(fx,(d-1)*DAY,d*DAY));min=0;if(!io&&!pi)spans.push([cut(Math.sign(prev)),cut(Math.sign(v))])}
    if(!io&&pi){spans.push([st,cut(Math.sign(v))]);st=null}
   }prev=v}
  if(st!=null)spans.push([st,to]);
  const sp=spans.map(([a,b])=>[Math.max(a,from),Math.min(b,to)]).filter(([a,b])=>b>a);
  if(sp.length){const a=g>180?360-g:g;out.push({k,n,g:a,spans:sp,exact:exact.filter(x=>x>=from&&x<=to),min,openL:sp[0][0]<=from,openR:sp[sp.length-1][1]>=to,...ASP[a]})}
 }
 return out.sort((a,b)=>a.spans[0][0]-b.spans[0][0]);
}
// 星盤圖（上升點喺左邊）。noHouse：時辰未定，唔畫宮位，白羊 0° 放左邊
function wheel(c,asp,{noHouse=false,ks=Object.keys(c.p)}={}){
 const S=400,o=S/2,base=noHouse?0:c.asc,pt=(l,r)=>{const a=(180+wrap(l-base))*R;return[(o+r*Math.cos(a)).toFixed(1),(o-r*Math.sin(a)).toFixed(1)]};
 const ln=(l,r1,r2,cl)=>{const a=pt(l,r1),b=pt(l,r2);return`<line class="${cl}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`};
 const tx=(l,r,t,cl)=>{const a=pt(l,r);return`<text class="${cl}" x="${a[0]}" y="${a[1]}">${t}</text>`};
 let s=`<circle cx="200" cy="200" r="196" class="rim"/><circle cx="200" cy="200" r="164" class="rg"/><circle cx="200" cy="200" r="98" class="rg"/>`;
 for(let i=0;i<12;i++)s+=ln(i*30,164,196,'rg')+tx(i*30+15,180,SS[i],'sg e'+i%4);
 for(let i=0;i<72;i++)s+=ln(i*5,164,i%6?160:156,'rg');
 if(!noHouse)for(let i=0;i<12;i++){const a=c.cusps[i],b=c.cusps[(i+1)%12];s+=ln(a,98,164,i%3?'hs':'ax')+tx(a+mod(b-a)/2,108,i+1,'hn')}
 // 行星避免重疊：按黃經排開最少 13°
 const L=ks.map(k=>({k,l:c.p[k].lon,v:c.p[k].lon})).sort((a,b)=>a.l-b.l),G=13;
 for(let n=0;n<200;n++){let mv=false;for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length],d=L.length>1?wrap(b.v-a.v):99;if(d<G){const m=(G-d)/2+.01;a.v-=m;b.v+=m;mv=true}}if(!mv)break}
 for(const x of asp){const a=pt(c.p[x.a].lon,98),b=pt(c.p[x.b].lon,98);if(x.g)s+=`<line class="as ${x.c}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`}
 for(const x of L){const a=pt(x.l,164),b=pt(x.v,153),q=c.p[x.k];s+=`<line class="tk" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`+tx(x.v,143,x.k,'pl')+tx(x.v,124,Math.floor(q.deg)+'°'+(q.retro?'逆':''),'dg')}
 return`<svg viewBox="-4 -4 408 408" role="img" aria-label="星盤圖">${s}</svg>`;
}
const api={A,DAY,mod,wrap,BODY,NAME,P10,P7,SIGNS,SS,EL,MODE,ASP,lonOf,speed,sign,fmt,houses,houseOf,chart,sep,aspects,transits,wheel,bis,node};
if(typeof module!=='undefined')module.exports=api;else window.Astro=api;
})();
