// 卜卦占星規則：代表星、完成方式（直接相位、傳光、聚光、同宮）、阻隔、月空、廟旺陷弱、應期
(()=>{
const W=typeof module!=='undefined'?require('./astro.js'):window.Astro;
const K=W.P7,DAY=W.DAY,N=W.NAME,{mod,wrap}=W;
const RUL=['火','金','水','月','日','水','金','火','木','土','土','木'];
const EXA=['日','月',null,'木',null,'水','土',null,null,'火',null,'金'];
const TRI=[['日','木'],['金','月'],['土','水'],['火','火']]; // 火土風水，日／夜（Lilly）
// 埃及界
const TERM=[['木6金6水8火5土5'],['金8水6木8土5火3'],['水6木6金5火7土6'],['火7金6水6木7土4'],['木6金5土7水6火6'],['水7金10木4火7土2'],['土6水8木7金7火2'],['火7金4水8木5土6'],['木12金5水4土5火4'],['水7木7金8土4火4'],['水7金6木7火5土5'],['金12木4水3火9土2']].map(([s])=>[...s.matchAll(/(\D)(\d+)/g)].map(m=>[m[1],+m[2]]));
const FACE=['火','日','金','水','月','土','木'];
const termOf=l=>{let d=mod(l,30);for(const [k,n] of TERM[W.sign(l)]){if(d<n)return k;d-=n}return TERM[W.sign(l)][4][0]};
const faceOf=l=>FACE[Math.floor(mod(l)/10)%7];
const ORB={日:15,月:12,水:7,金:7,火:8,木:9,土:9},moi=(a,b)=>(ORB[a]+ORB[b])/2;
const AVG={日:.9856,月:13.176,水:.9856,金:.9856,火:.524,木:.083,土:.0335};
const HNAME=['自己','錢財','兄弟鄰里、消息','屋企、物業','戀愛、子女、投機','健康、工作','對方','他人資金、危機','遠行、學業','事業','朋友、願望','隱藏、困境'];
const TOPICS={
 '求財':{h:2,n:'第 2 宮睇錢財。'},
 '投資投機':{h:5,n:'短炒投機睇第 5 宮。'},
 '工作求職':{h:10,n:'第 10 宮睇職位同事業。'},
 '生意合作':{h:7,n:'第 7 宮睇合伙人或者簽約對方。'},
 '感情婚姻':{h:7,n:'第 7 宮睇對方；任何性別伴侶都一樣。'},
 '買樓搬屋':{h:4,n:'第 4 宮睇物業同居所。'},
 '考試學業':{h:9,n:'第 9 宮睇高等學業同考試。'},
 '短途、消息':{h:3,n:'第 3 宮睇短途同消息。'},
 '遠行移居':{h:9,n:'第 9 宮睇遠行同外地。'},
 '借貸追數':{h:8,n:'第 8 宮睇人哋嘅錢。'},
 '子女生育':{h:5,n:'第 5 宮睇子女。'},
 '朋友願望':{h:11,n:'第 11 宮睇朋友同期望。'},
 '尋失物':{h:2,find:1,n:'第 2 宮睇自己嘅物件。'},
 '官非競爭':{h:7,vs:1,n:'第 1 宮係自己，第 7 宮係對手，比較兩邊力量。'},
 '健康':{h:6,vs:1,n:'第 1 宮係自己，第 6 宮係病氣。只可以當養生提示，唔可以當診斷，有唔舒服要睇醫生。'}};
function build({ms,lat,lon,sys='R'}){
 const c=W.chart({ms,lat,lon,sys,bodies:K});c.day=mod(c.p.日.lon-c.asc)>=180;
 // 宮頭前 5° 內當入下一宮
 for(const k of K)c.p[k].house=W.houseOf(c.p[k].lon+5,c.cusps);
 for(const k of K)Object.assign(c.p[k],power(c,k));
 const edge={};
 const step=k=>k==='月'?.1:1;
 // 離開而家星座嘅時間；dir=-1 係入座時間
 const exit=(k,dir)=>edge[k+dir]??=(()=>{const s=c.p[k].sign,st=step(k)*DAY*dir;let a=ms;for(let i=0;i<(k==='月'?40:1200);i++){const b=a+st;if(W.sign(W.lonOf(k,b))!==s){let x=a,y=b;while(Math.abs(y-x)>6e4){const m=(x+y)/2;W.sign(W.lonOf(k,m))===s?x=m:y=m}return x}a=b}return a})();
 const cache={};
 // 兩星喺而家星座內下一次（或者上一次）正相位
 const hit=(a,b,dir=1)=>{const id=[a,b].sort().join('')+dir;if(id in cache)return cache[id];
  const d=mod(c.p[a].sign-c.p[b].sign,12),g=[0,30,60,90,120,150,180,150,120,90,60,30][d];
  if(g===30||g===150)return cache[id]=null;
  const f=t=>wrap(W.lonOf(a,t)-W.lonOf(b,t)-d*30),end=dir>0?Math.min(exit(a,1),exit(b,1)):Math.max(exit(a,-1),exit(b,-1)),st=Math.min(step(a),step(b))*DAY*dir;
  let t=ms,v=f(t);
  for(;;){let u=t+st;if((end-u)*dir<0)u=end;const w=f(u);if((w<0)!==(v<0)){const at=dir>0?W.bis(f,t,u):W.bis(f,u,t);return cache[id]={a,b,g,at,orb:Math.abs(f(ms)),inOrb:Math.abs(f(ms))<=moi(a,b),...W.ASP[g]}}if(u===end)break;t=u;v=w}
  return cache[id]=null};
 return Object.assign(c,{exit,hit});
}
function power(c,k){
 const q=c.p[k],l=q.lon,s=q.sign,t=[],o=mod(s+6,12);let e=0,a=0;const E=(n,x)=>{t.push(n);e+=x},Ac=(n,x)=>{if(n)t.push(n);a+=x};
 if(RUL[s]===k)E('入廟',5);if(EXA[s]===k)E('得旺',4);if(TRI[s%4][c.day?0:1]===k)E('得三分',3);if(termOf(l)===k)E('得界',2);if(faceOf(l)===k)E('得面',1);
 if(!e)E('外遊（無本質力量）',-5);
 if(RUL[o]===k)E('失勢',-5);if(EXA[o]===k)E('入弱',-4);
 const h=q.house;Ac([1,4,7,10].includes(h)?'在角宮':[3,6,9,12].includes(h)?'在降宮':'',{1:5,10:5,7:4,4:4,11:4,2:3,5:3,9:2,3:1,12:-5,8:-2,6:-2}[h]);
 if(!'日月'.includes(k))q.retro?Ac('逆行',-5):a+=4;
 if(k!=='日'){const d=W.sep(l,c.p.日.lon);if(d<17/60)Ac('在日核',5);else if(d<8.5&&c.p.日.sign===s)Ac('焦傷',-5);else if(d<17)Ac('日光下',-4);else a+=5;a+=Math.abs(q.speed)>=AVG[k]?2:-2}
 return{tags:t,ess:e,acc:a,score:e+a,lv:e+a>=8?'強':e+a>=-2?'中':'弱'};
}
// r 接納 k：k 落喺 r 嘅廟或者旺位
const receive=(c,r,k)=>RUL[c.p[k].sign]===r?'廟':EXA[c.p[k].sign]===r?'旺':'';
const house=(c,h)=>RUL[W.sign(c.cusps[h-1])];
function analyse(c,topic){
 const T=TOPICS[topic],q1=house(c,1),qx=house(c,T.h),same=q1===qx,why=[],out={topic,note:T.n,h:T.h,q1,qx,same,why};
 const add=(b,t,good)=>why.push({b,t,good});
 const moonFree=q1!=='月'&&qx!=='月';
 // 直接相位
 const cand=[];if(!same)cand.push([q1,qx,'自己']);if(moonFree)cand.push(['月',qx,'月亮（你嘅副代表）']);
 const ev=cand.map(([a,b,who])=>{const x=c.hit(a,b);if(!x)return null;
  const rec=receive(c,b,a)||receive(c,a,b);let pt={0:3,60:3,120:3,90:rec?2:1.5,180:1}[x.g];
  const mid=K.filter(k=>k!==a&&k!==b&&!(k==='月'&&moonFree)).flatMap(k=>[c.hit(k,a),c.hit(k,b)].filter(y=>y&&y.at<x.at)).sort((p,q)=>p.at-q.at);
  const stop=mid.filter(y=>y.c!=='g');if(stop.length)pt-=1;const far=!x.inOrb&&a!=='月'&&b!=='月';if(far)pt-=1;
  return{...x,a,b,who,rec,pt,stop,far}}).filter(Boolean).sort((p,q)=>q.pt-p.pt||p.at-q.at);
 const best=ev[0]||null;out.best=best;
 for(const x of ev){
  add(`${N[x.a]}${x.s}${N[x.b]}`,`${x.who}將會同所問之事成${x.an}${x.g===180?'，成咗亦易反悔或者分開':x.g===90?(x.rec?'，有互相接納，費力但可成':'，要費力爭取'):'，屬順利訊號'}${x.far?'；不過而家未入容許度，仲有排':''}。`,x.pt>=3?true:x.pt<1?false:undefined);
  if(x.stop.length){const y=x.stop[0],o=y.a===x.a||y.a===x.b?y.b:y.a,w=y.a===x.a||y.b===x.a?x.a:x.b;add('中途阻隔',`成相之前，${N[w]}先同${N[o]}成${y.an}，可能有人或者事插入。`,false)}
 }
 // 傳光、聚光
 const third=[];
 if(!same&&!ev.some(x=>x.a===q1||x.b===q1))for(const k of K){if(k===q1||k===qx)continue;const sp=x=>AVG[x]*(x==='水'?1.4:x==='金'?1.2:1);
  if(sp(k)>sp(q1)&&sp(k)>sp(qx))for(const [f,t] of [[q1,qx],[qx,q1]]){const p=c.hit(k,f,-1),n=c.hit(k,t);if(p&&n){third.push(k);add('傳光',`${N[k]}啱啱離開${N[f]}，再去會${N[t]}：經第三者傳話或者撮合先成事。`,true);break}}
  if(sp(k)<sp(q1)&&sp(k)<sp(qx)&&c.hit(q1,k)&&c.hit(qx,k)){third.push(k);add('聚光',`兩粒代表星都會去會${N[k]}：要靠一個有份量嘅中間人。`,true)}}
 // 落宮
 const dwell=[];
 if(!same&&c.p[qx].house===1)dwell.push(`所問之事嘅${N[qx]}落第 1 宮，事情自己行埋嚟`);
 if(!same&&T.h!==1&&c.p[q1].house===T.h)dwell.push(`你嘅${N[q1]}落第 ${T.h} 宮，你好着緊呢件事`);
 if(moonFree&&c.p.月.house===T.h)dwell.push(`月亮落第 ${T.h} 宮，心思已經喺件事度`);
 dwell.forEach(t=>add('落宮',t+'。',true));
 if(same)add('同一粒星',`你同所問之事都由${N[q1]}代表，成唔成主要睇呢粒星力量：${c.p[q1].lv}（${c.p[q1].tags.join('、')}）。`);
 // 月亮
 const mx=c.exit('月',1),next=K.filter(k=>k!=='月').map(k=>c.hit('月',k)).filter(Boolean).sort((a,b)=>a.at-b.at),prev=K.filter(k=>k!=='月').map(k=>c.hit('月',k,-1)).filter(Boolean).sort((a,b)=>b.at-a.at);
 out.next=next;out.prev=prev;out.voc=!next.length;out.moonExit=mx;
 const okv=[1,3,8,11].includes(c.p.月.sign);
 if(out.voc)add('月空',`月亮離開${W.SIGNS[c.p.月.sign]}之前唔會再成相位，傳統講法係多數冇下文${okv?'；不過月亮落金牛、巨蟹、人馬、雙魚，影響較輕':''}。`,false);
 // 判斷
 const sA=c.p[q1],sB=c.p[qx];let v;
 if(T.vs){const d=sA.score-sB.score;
  out.word=same?'難分高下':d>=5?'自己較強':d<=-5?(topic==='健康'?'病氣較重':'對方較強'):'旗鼓相當';out.cls=same||Math.abs(d)<5?2:d>0?1:3;
  out.head=same?'兩邊由同一粒星代表，要睇月亮同其他線索。':`自己${N[q1]}：${sA.lv}（${sA.score}）；${topic==='健康'?'病氣':'對方'}${N[qx]}：${sB.lv}（${sB.score}）。`;
 }else{
  const s=best?best.pt:0;
  if(same)v=sA.score>=8?(out.voc?2:1):sA.score>=-2?2:3;
  else if(s>=3)v=1;else if(s>=1||third.length||dwell.length)v=2;else v=3;
  if(v===1&&out.voc&&!(best&&best.a!=='月'&&best.b!=='月')&&!same)v=2;
  out.cls=v;out.word=['','偏向成','有條件','偏向不成'][v];
  if(!why.some(x=>x.good!==undefined&&x.b!=='月空')&&!best&&!same)add('無相位','兩粒代表星喺離開而家星座之前唔會成主要相位，亦冇第三粒星幫手連繫。',false);
  out.head=same?'睇嗰粒共同代表星嘅力量。':best?`${N[best.a]}同${N[best.b]}將成${best.an}${best.stop.length?'，但中途有阻隔':''}。`:third.length?'要經第三者先連得到。':dwell.length?'冇成相位，但有落宮嘅連繫。':'代表星之間冇連繫。';
 }
 // 應期：快星行到正相位要幾多度
 if(best&&!T.vs){const f=Math.abs(c.p[best.a].speed)>=Math.abs(c.p[best.b].speed)?best.a:best.b,d=Math.abs(wrap(W.lonOf(f,best.at)-c.p[f].lon)),h=c.p[f].house,ty=[1,4,7,10].includes(h)?0:[2,5,8,11].includes(h)?1:2,u=[['日','個月','星期'],['星期','年','個月'],['個月',null,'年']][ty][c.p[f].sign%3];
  out.time={at:best.at,deg:d,f,unit:u,n:Math.max(1,Math.round(d)),type:['角宮','續宮','降宮'][ty],mode:W.MODE[c.p[f].sign%3]}}
 // 可判性
 const a=mod(c.asc,30),rad=[];out.rad=rad;const ra=(b,t)=>rad.push({b,t,good:false});
 if(a<3)ra('上升度數太早',`上升點 ${a.toFixed(1)}°，未夠 3°：問得太早，事情未成形。`);
 if(a>27)ra('上升度數太遲',`上升點 ${a.toFixed(1)}°，過咗 27°：事情可能已成定局，或者你心入面已有答案。`);
 if(c.p.月.lon>=195&&c.p.月.lon<=225)ra('月入燃燒之路','月亮喺天秤 15° 至天蠍 15°，情況混亂或者情緒影響判斷。');
 if(mod(c.p.月.lon,30)>=27)ra('月亮喺星座尾','月亮過咗 27°，事情接近尾聲或者好快轉變。');
 if(c.p.土.house===7)ra('土星落第 7 宮','傳統提醒：解盤嘅人易睇錯，要多覆核。');
 if(c.p.土.house===1)ra('土星落第 1 宮','傳統提醒：事情易有拖延，問題可能問得唔清楚。');
 if(out.voc)ra('月空','睇上面「月空」。');
 // 尋物
 if(T.find){const q=c.p[qx],el=q.sign%4;out.find=[{b:'方向',t:`${['東','南','西','北'][el]}方為主（代表星落${W.EL[el]}象星座）。`},{b:'環境',t:['近熱源、電器、牆邊或者高啲嘅位','貼地、角落、地庫、較暗嘅位','高處、通風、近窗、上層架','近水、廚房、浴室、較低嘅位'][el]+'。'},{b:'遠近',t:[1,4,7,10].includes(q.house)?'落角宮，多數喺屋企或者你常去嘅地方，唔遠。':[2,5,8,11].includes(q.house)?'落續宮，離開常用位置少少，要搵耐啲。':'落降宮，可能已經離開咗屋企，較難搵。'}]}
 return out;
}
const sigLine=(c,k,who)=>{const q=c.p[k];return{b:`${who}：${N[k]}`,t:`落${W.fmt(q.lon)}、第 ${q.house} 宮，力量${q.lv}（${q.score}）：${q.tags.join('、')}。`,good:q.lv==='強'?true:q.lv==='弱'?false:undefined}};
const api={TOPICS,HNAME,RUL,TERM,termOf,faceOf,build,analyse,sigLine,receive,house,TRI,EXA};
if(typeof module!=='undefined')module.exports=api;else window.HoraryRules=api;
})();
