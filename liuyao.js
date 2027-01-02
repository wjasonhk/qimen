// 六爻納甲：排盤（八宮、納甲、世應、六親、六神、伏神、旬空月破）同解盤（用神、旺衰、應期）
// 節氣同日干支靠 lunar.js（window.Solar）。爻由下至上，index 0 = 初爻，1 陽 0 陰。
(function(root){
'use strict';
const GAN='甲乙丙丁戊己庚辛壬癸',ZHI='子丑寅卯辰巳午未申酉戌亥',WX='木火土金水'; // 五行按相生次序
const ZWX=[4,2,0,0,2,1,1,2,3,3,2,4];
const mod=(n,m=12)=>((n%m)+m)%m,pad=n=>String(n).padStart(2,'0');
const KIN=['兄弟','子孫','妻財','官鬼','父母']; // 爻五行減宮五行
const GOD6=['青龍','朱雀','勾陳','螣蛇','白虎','玄武'];
const POSN=['初爻','二爻','三爻','四爻','五爻','上爻'];
// 納甲：內卦干支、外卦干支
const NA={'111':['甲子寅辰','壬午申戌'],'000':['乙未巳卯','癸丑亥酉'],'100':['庚子寅辰','庚午申戌'],'011':['辛丑亥酉','辛未巳卯'],
 '010':['戊寅辰午','戊申戌子'],'101':['己卯丑亥','己酉未巳'],'001':['丙辰午申','丙戌子寅'],'110':['丁巳卯丑','丁亥酉未']};
const PAL={'111':['乾',3],'110':['兌',3],'101':['離',1],'100':['震',0],'011':['巽',0],'010':['坎',4],'001':['艮',2],'000':['坤',2]};
const TOMB=[7,10,4,1,4],BIRTH=[11,2,8,5,8],END=[8,11,5,2,5]; // 木火土金水（水土同宮）
const chong=z=>mod(z+6),he=z=>mod(1-z),isHe=(a,b)=>he(a)===b,isChong=(a,b)=>chong(a)===b;
const sheng=(a,b)=>mod(b-a,5)===1,ke=(a,b)=>mod(b-a,5)===2; // a 生 b、a 克 b
const ADV={2:3,5:6,8:9,11:0,1:4,4:7,7:10,10:1},RET={3:2,6:5,9:8,0:11,4:1,7:4,10:7,1:10};
const flip=(b,is)=>[...b].map((c,i)=>is.includes(i)?(c==='1'?'0':'1'):c).join('');

// 京房八宮：本宮、一世至五世、游魂、歸魂
const GONG={};
for(const t in PAL){
 const p=t+t,seq=[[[],6,'本宮'],[[0],1,'一世'],[[0,1],2,'二世'],[[0,1,2],3,'三世'],[[0,1,2,3],4,'四世'],[[0,1,2,3,4],5,'五世'],[[0,1,2,4],4,'游魂'],[[4],3,'歸魂']];
 for(const [f,shi,gen] of seq)GONG[flip(p,f)]={palace:PAL[t][0],wx:PAL[t][1],pure:p,shi:shi-1,ying:mod(shi+2,6),gen};
}
function najia(bits){
 const a=NA[bits.slice(0,3)][0],b=NA[bits.slice(3)][1];
 return [1,2,3].map(i=>[a[0],a[i]]).concat([1,2,3].map(i=>[b[0],b[i]])).map(([g,z])=>{const n=ZHI.indexOf(z);return {gan:g,zhi:n,wx:ZWX[n]}});
}
const kin=(wx,pwx)=>KIN[mod(wx-pwx,5)];
function gua(bits){
 const g=GONG[bits],ls=najia(bits).map(l=>({...l,kin:kin(l.wx,g.wx)}));
 const pairs=[0,1,2].map(i=>[ls[i].zhi,ls[i+3].zhi]);
 return {bits,...g,lines:ls,chong:pairs.every(([a,b])=>isChong(a,b)),he:pairs.every(([a,b])=>isHe(a,b))};
}
const nm=l=>`${l.kin}${ZHI[l.zhi]}${WX[l.wx]}`;

/* ---------- 時間 ---------- */
const f8=ms=>{const d=new Date(ms+8*3600000);return root.Solar.fromYmdHms(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds())};
const ms8=s=>Date.UTC(s.getYear(),s.getMonth()-1,s.getDay(),s.getHour(),s.getMinute(),s.getSecond())-8*3600000;
// time：「YYYY-MM-DD HH:MM」當地鐘面時間。月建睇節氣真實時刻，日辰睇當地日期，23:00 換日
function gzOf(time){
 const [y,m,d,h,mi]=time.split(/[- :]/).map(Number);
 const mon=f8(new Date(y,m-1,d,h,mi).getTime()).getLunar().getMonthInGanZhiExact();
 const day=root.Solar.fromYmd(y,m,d).next(h>=23?1:0).getLunar().getDayInGanZhi();
 return {month:mon,day};
}
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
// 由起卦日起，下一個（唔計當日）逢某地支嘅日
function anchor(time){const [y,m,d,h]=time.split(/[- :]/).map(Number);return new Date(y,m-1,d+(h>=23?1:0),12)}
function nextDays(time,dayZ,z,n){
 const a=anchor(time),o=mod(z-dayZ)||12;
 return Array.from({length:n},(_,i)=>ymd(new Date(a.getFullYear(),a.getMonth(),a.getDate()+o+12*i,12)));
}
// 未來十二個節月嘅起訖
function nextMonths(time){
 const [y,m,d,h,mi]=time.split(/[- :]/).map(Number);let ms=new Date(y,m-1,d,h,mi).getTime();
 const cuts=[];for(let i=0;i<13;i++){const t=ms8(f8(ms).getLunar().getNextJie().getSolar());cuts.push(t);ms=t+86400000}
 return cuts.slice(0,12).map((t,i)=>({zhi:ZHI.indexOf(f8(t+3600000).getLunar().getMonthInGanZhiExact()[1]),from:ymd(new Date(t)),to:ymd(new Date(cuts[i+1]))}));
}

/* ---------- 排盤 ---------- */
// o：{vals:[6]、month:'甲子'、day:'乙丑'、time?}
function chart(o){
 const Y=o.vals.map(v=>v%2),mv=o.vals.map(v=>v===6||v===9);
 const B=gua(Y.join('')),any=mv.some(Boolean),Z=any?gua(Y.map((y,i)=>mv[i]?1-y:y).join('')):null;
 const mZ=ZHI.indexOf(o.month[1]),dG=GAN.indexOf(o.day[0]),dZ=ZHI.indexOf(o.day[1]);
 const k0=mod(dZ-dG-2),kong=[k0,mod(k0+1)];
 const g0=[0,0,1,1,2,3,4,4,5,5][dG];
 const have=new Set(B.lines.map(l=>l.kin)),pure=gua(B.pure).lines;
 const lines=B.lines.map((l,i)=>{
  const r={...l,pos:i,yang:Y[i],move:mv[i],god:GOD6[mod(g0+i,6)],shi:i===B.shi,ying:i===B.ying,kong:kong.includes(l.zhi),po:isChong(l.zhi,mZ)};
  if(mv[i]){const c=Z.lines[i];r.to={...c,kin:kin(c.wx,B.wx),pos:i,kong:kong.includes(c.zhi),po:isChong(c.zhi,mZ)}}
  if(!have.has(pure[i].kin))r.fu={...pure[i],pos:i,kong:kong.includes(pure[i].zhi),po:isChong(pure[i].zhi,mZ)};
  return r;
 });
 const c={vals:o.vals,time:o.time||null,month:o.month,day:o.day,mZ,dZ,dG,kong,ben:B,bian:Z,lines,mv:lines.filter(l=>l.move)};
 for(const l of lines)l.st=strength(c,l);
 for(const l of lines){l.an=l.st.an;l.ripo=l.st.ripo}
 // 第二轉先計動爻（包括暗動）生克
 for(const l of lines)addMoves(c,l,l.st);
 for(const l of lines)if(l.fu){l.fu.st=strength(c,l.fu);addMoves(c,l.fu,l.fu.st)}
 // 伏吟、反吟（內外卦有動，而變出嘅爻支相同或者相沖）
 c.fuyin=[];c.fanyin=[];
 [0,3].forEach(s=>{const t=lines.slice(s,s+3);if(!t.some(l=>l.move))return;const a=t.map(l=>l.zhi),b=Z.lines.slice(s,s+3).map(l=>l.zhi),w=s?'外卦':'內卦';
  if(a.every((x,i)=>x===b[i]))c.fuyin.push(w);if(a.every((x,i)=>isChong(x,b[i])))c.fanyin.push(w)});
 c.ju=sanhe(c);
 return c;
}
// 爻對月建、日辰同自身變化嘅力量。權重係自訂簡化
function strength(c,l){
 const r=[],add=(s,t)=>{if(s||t)r.push({s,t})};const {mZ,dZ}=c,z=l.zhi,w=l.wx,mw=ZWX[mZ],dw=ZWX[dZ];let an=false,ripo=false,zk=false;
 if(z===mZ)add(2,'臨月建，當令');
 else if(l.po)add(-2,`月破（${ZHI[mZ]}月沖${ZHI[z]}）`);
 else if(mw===w)add(1.5,'月建比扶');
 else if(sheng(mw,w))add(isHe(z,mZ)?2.5:2,isHe(z,mZ)?'月建生合':'月建生');
 else if(ke(mw,w))add(isHe(z,mZ)?-1:-2,isHe(z,mZ)?'月建合中帶克':'月建克');
 else add(isHe(z,mZ)?0.5:-1,isHe(z,mZ)?'與月建合':'月令休囚');
 const m=r[0].s;
 if(z===dZ)add(2,'臨日辰');
 else if(isChong(z,dZ)){
  if(l.move)add(0,'動而逢日沖，動意更急');
  else if(l.kong)add(0,'旬空逢日沖，沖空則實');
  else if(m>0){an=true;add(0.5,'旺相逢日沖，暗動')}
  else{ripo=true;add(-2,'休囚逢日沖，日破')}
 }
 else if(dw===w)add(1,'日辰比扶');
 else if(sheng(dw,w))add(isHe(z,dZ)?2.5:2,isHe(z,dZ)?'日辰生合':'日辰生');
 else if(ke(dw,w))add(BIRTH[w]===dZ||isHe(z,dZ)?-1:-2,BIRTH[w]===dZ?'日辰克，但得長生於日':isHe(z,dZ)?'日辰合中帶克':'日辰克');
 else if(isHe(z,dZ))add(1,'與日辰合');
 else if(BIRTH[w]===dZ)add(1,'長生於日');
 const ruD=TOMB[w]===dZ&&z!==dZ;
 if(ruD)add(w===2?0:-1,'入日墓，待沖開');
 if(END[w]===dZ&&!sheng(dw,w))add(-0.5,'絕於日');
 let t=null;
 if(l.to){
  const x=l.to,xw=x.wx;
  if(ADV[z]===x.zhi){add(1,'化進神');t='進'}
  else if(RET[z]===x.zhi){add(-1,'化退神');t='退'}
  else if(z===x.zhi)add(-0.5,'化伏吟，欲動難動');
  else if(isChong(z,x.zhi))add(ke(xw,w)?-2:-1,ke(xw,w)?'回頭沖克':'化回頭沖，反覆');
  else if(sheng(xw,w))add(isHe(z,x.zhi)?2:1.5,isHe(z,x.zhi)?'化回頭生合':'化回頭生');
  else if(ke(xw,w)){add(isHe(z,x.zhi)?-1:-2,isHe(z,x.zhi)?'回頭合中帶克':'化回頭克');t='克'}
  if(!t&&TOMB[w]===x.zhi&&w!==2){add(-1,'化墓');t='墓'}
  if(!t&&END[w]===x.zhi&&!sheng(xw,w))add(-1,'化絕');
  if(isHe(z,x.zhi))add(0,'化合，有合住之象');
  if(x.kong)add(-0.5,'化空');if(x.po)add(-0.5,'化破');
 }
 const sum=r.reduce((a,x)=>a+x.s,0);
 if(l.kong){
  if(l.move)add(0,'旬空但發動，動不為空');
  else if(isChong(z,dZ))add(0,'');
  else if(sum>0)add(-0.5,'旬空，但旺相，出空有用');
  else{add(-1.5,'旬空又休囚，近乎真空');zk=true}
 }
 return {r:r.filter(x=>x.t),an,ripo,zk,ru:ruD,tomb:t==='墓'};
}
// 發動爻有幾多力：空、破、回頭克打折
function force(l){if(!l.move&&!l.an)return 0;let f=1;if(l.kong&&!l.an)f*=.6;if(l.po)f*=.6;if(l.ripo)f*=.5;if(l.st.r.some(x=>/回頭(沖)?克/.test(x.t)))f*=.3;else if(l.st.r.some(x=>/^化(墓|絕|退神|空|破)/.test(x.t)))f*=.6;return f}
function addMoves(c,l,st){
 const act=c.lines.filter(x=>x!==l&&(x.move||x.an));
 const yuan=act.filter(x=>sheng(x.wx,l.wx)),ji=act.filter(x=>ke(x.wx,l.wx)),bi=act.filter(x=>x.wx===l.wx);
 const strongY=yuan.some(x=>force(x)>=.6),w=x=>`${POSN[x.pos]}${nm(x)}${x.an?'暗動':'發動'}`,weak=x=>force(x)<1?'，但力弱':'';
 for(const x of yuan)st.r.push({s:1.5*force(x),t:`元神動：${w(x)}來生${weak(x)}`});
 for(const x of ji)st.r.push(strongY?{s:0,t:`忌神${w(x)}，但元神同動，貪生忘克`}:{s:-1.5*force(x),t:`忌神動：${w(x)}來克${weak(x)}`});
 for(const x of bi)st.r.push({s:.5*force(x),t:`${w(x)}比扶`});
 st.sum=Math.round(st.r.reduce((a,x)=>a+x.s,0)*10)/10;
 st.lv=st.sum>=2?'旺':st.sum<=-2||st.zk?'弱':'平';
}
// 三合局（依《增刪卜易》）：本卦三支齊而最少兩爻動；初三爻或四六爻同動，連變爻湊成；兩爻動而日月補足。
// 兩爻動（包括中神）而欠一支，係虛一待用
function sanhe(c){
 const L=c.lines,act=L.filter(l=>l.move||l.an).map(l=>l.zhi),ben=L.map(l=>l.zhi);
 const pair=(a,b)=>L[a].move&&L[b].move?[L[a].zhi,L[b].zhi,L[a].to.zhi,L[b].to.zhi]:[];
 const in_=pair(0,2),out_=pair(3,5),out=[];
 [[8,0,4,4],[11,3,7,0],[2,6,10,1],[5,9,1,3]].forEach(([a,b,d,w])=>{
  const t=[a,b,d],name=t.map(z=>ZHI[z]).join(''),has=s=>t.every(z=>s.includes(z)),m=t.filter(z=>act.includes(z)),miss=t.find(z=>!act.includes(z));
  if((has(ben)&&m.length>=2)||has(in_)||has(out_)||(m.length===2&&act.includes(b)&&(miss===c.mZ||miss===c.dZ)))out.push({name,wx:w,full:true});
  else if(m.length===2&&act.includes(b))out.push({name,wx:w,full:false,miss});
 });
 return out;
}

/* ---------- 事類同用神 ---------- */
const TOPICS={
 求財:{y:'妻財',note:'妻財為財，子孫為財源，兄弟為劫財、競爭。'},
 股票投資:{y:'妻財',note:'同求財一樣以妻財為主。子孫動為財源，兄弟動為破財，官鬼動主風險同驚恐。無論吉凶都要設止蝕。'},
 事業求職:{y:'官鬼',note:'官鬼為職位、功名，父母為文書、合約、公司，子孫為克官之神。'},
 考試文書:{y:'父母',note:'父母為試卷、文書、合約、證件，官鬼為名次同批核機關。'},
 '感情（以應爻為對方）':{y:'應爻',note:'世爻為自己，應爻為對方，任何性別嘅伴侶都適用。'},
 '感情（以妻財為對方）':{y:'妻財',note:'傳統男問女用妻財。同性伴侶可以揀最貼近對方角色嘅一項，或者用應爻。'},
 '感情（以官鬼為對方）':{y:'官鬼',note:'傳統女問男用官鬼。同性伴侶可以揀最貼近對方角色嘅一項，或者用應爻。'},
 健康:{y:'世爻',note:'問自己以世爻為主，官鬼為病，子孫為醫藥。代人問就將用神改做對方嘅六親。卦象唔能夠代替睇醫生。'},
 家宅搬屋:{y:'父母',note:'父母爻為屋宅，世爻為住嘅人，官鬼動主屋內不安。'},
 出行:{y:'世爻',note:'世爻為出行人，應爻為目的地，父母為車船行李，官鬼動主阻滯。'},
 合作交易:{y:'應爻',vs:true,note:'世爻為自己，應爻為對方，妻財為利潤。世應相生相合易成。'},
 官非爭執:{y:'世爻',vs:true,note:'世爻為自己，應爻為對手，官鬼為官府。睇邊個較旺。'},
 失物:{y:'妻財',note:'一般物件用妻財；證件、衫、車用父母，可以自行改用神。'},
 等人等消息:{y:'應爻',note:'等朋友或者陌生人用應爻；等家人改用相應六親；等文件、消息用父母。'},
 其他:{y:'世爻',note:'冇明確事類時以世爻為主，可以自行改用神。'}
};
const YONG=['妻財','官鬼','父母','子孫','兄弟','世爻','應爻'];
const YHINT={妻財:'財、貨物、妻子',官鬼:'工作、官府、丈夫、病',父母:'長輩、屋、車、文件',子孫:'子女、醫藥、寵物',兄弟:'兄弟姊妹、朋友、同行',世爻:'自己',應爻:'對方、陌生人'};
// 兩現取用：先持世，後發動，再睇旺衰，不空不破優先（古法）
const pickScore=l=>(l.shi?3:0)+(l.move?2.5:0)+(l.an?1:0)+(l.ying?.5:0)+l.st.sum*.5-(l.kong?1:0)-(l.po?1:0);
function findYong(c,y,pos){
 if(y==='世爻')return {l:c.lines[c.ben.shi],all:[]};
 if(y==='應爻')return {l:c.lines[c.ben.ying],all:[]};
 const a=c.lines.filter(l=>l.kin===y).sort((p,q)=>pickScore(q)-pickScore(p));
 if(a.length)return {l:a.find(l=>l.pos===pos)||a[0],all:a};
 const h=c.lines.find(l=>l.fu&&l.fu.kin===y);
 return {l:h.fu,fei:h,all:[]};
}
function analyse(c,topic,yong,pos){
 const T=TOPICS[topic]||TOPICS.其他,y=yong||T.y,{l:U,fei,all}=findYong(c,y,pos);
 const shi=c.lines[c.ben.shi],ying=c.lines[c.ben.ying],R=[],add=(s,t)=>R.push({s,t});
 const un=fei?`伏神${nm(U)}`:`${POSN[U.pos]}${nm(U)}`,cl=(v,m)=>Math.max(-m,Math.min(m,v)),sick=topic==='健康';
 add(cl(U.st.sum/2,2.5),`用神${un}${{旺:'旺相有力',平:'力量中等',弱:'衰弱無力'}[U.st.lv]}`);
 if(fei){
  add(-1,`${y}不上卦，伏於${POSN[fei.pos]}${nm(fei)}之下，事情未現或者要等`);
  if(sheng(fei.wx,U.wx))add(.5,'飛神生伏神，伏而有氣');else if(ke(fei.wx,U.wx))add(-.5,'飛神克伏神，受壓難出');
  if(fei.kong||fei.po)add(.3,'飛神空破，伏神較易透出');
  const dm=[['日辰',c.dZ],['月建',c.mZ]].filter(([,z])=>kin(ZWX[z],c.ben.wx)===y);
  if(dm.length)add(dm.length>1?1.5:.5,`${dm.map(([n,z])=>n+ZHI[z]).join('、')}就係${y}，日月可以代替用神，近事有望`);
 }
 if(U.st.zk)add(-1,'用神真空，事情易落空');
 const mine=U===shi;
 if(!mine){
  if(sheng(U.wx,shi.wx))add(1,`${y}生世，利我`);
  else if(ke(U.wx,shi.wx)){
   if(y==='妻財')add(.5,'財爻克世，財來就我');
   else if(y==='官鬼'&&/事業/.test(topic))add(shi.st.lv==='弱'?-1:0,shi.st.lv==='弱'?'官鬼克世而世弱，壓力大於機會':'官鬼克世，職責迫身');
   else add(-.5,`${y}克世，對我有壓力`);
  }
  else if(sheng(shi.wx,U.wx))add(-.3,`世生${y}，要我主動付出`);
  else if(ke(shi.wx,U.wx)&&y==='妻財')add(.3,'世克財，靠自己出力去攞');
  if(isHe(U.zhi,shi.zhi))add(1,`${y}與世相合，有緣有份`);
  else if(isChong(U.zhi,shi.zhi))add(-.5,`${y}與世相沖，易散易變`);
  if(shi.st.lv==='弱')add(-1,`世爻${nm(shi)}衰弱，自己條件或者底氣不足`);
  if(shi.kong&&!shi.move)add(-.5,'世爻旬空，心意未定或者未到位');
  if(shi.kin==='兄弟'&&y==='妻財')add(shi.st.lv==='旺'?-2:-1,shi.st.lv==='旺'?'兄弟持世而且當旺，財難聚':'兄弟持世，求財先有破耗');
  if(shi.kin==='子孫'&&y==='官鬼')add(shi.st.lv==='旺'?-2:-1,'子孫持世克官，不利求職求名');
 }else if(U.kin===y){const k=U.st.lv==='弱';add(k?.5:1.5,`${y}持世，事在自己手上${k?'，但爻弱把握唔大':''}`)}
 if(T.vs){const d=shi.st.sum-ying.st.sum;if(topic==='官非爭執')add(cl(d/2,1.5),d>=1?'世旺過應，我方較有利':d<=-1?'應旺過世，對方較有利':'世應力量相若');
  else{const r=sheng(ying.wx,shi.wx)?1:sheng(shi.wx,ying.wx)?.3:0;if(r)add(0,r===1?'應生世，對方有心成事':'世生應，我方較主動')}}
 const ofKin=k=>c.lines.filter(l=>l.kin===k&&(l.move||l.an));
 if(/求財|股票|合作/.test(topic)&&y!=='兄弟'&&ofKin('兄弟').length&&y==='應爻')add(-.5,'兄弟發動，利潤易被分薄');
 if(topic==='股票投資'&&ofKin('官鬼').length)add(-.5,'官鬼發動，波動同風險較大');
 if(sick){
  if(shi.kin==='官鬼')add(-1,'官鬼持世，不適較纏身');
  if(ofKin('官鬼').length)add(-1,'官鬼發動，要留意身體變化');
  if(shi.kin==='子孫')add(1,'子孫持世，較易復原');
  if(ofKin('子孫').length)add(1,'子孫發動，醫藥得力');
 }
 if(/出行|家宅/.test(topic)&&ofKin('官鬼').length)add(-.5,'官鬼發動，過程有阻滯');
 if(/事業|考試/.test(topic)){const k=y==='官鬼'?'父母':'官鬼',b=c.lines.filter(l=>l.kin===k);if(b.some(l=>l.st.lv==='旺'))add(.5,`${k}亦旺，${k==='父母'?'文書合約得力':'名次批核有力'}`)}
 if(sick){if(c.ben.chong||(c.bian&&c.bian.chong))add(0,'卦逢六沖：古法新病易好，久病要小心')}
 else if(c.ben.he&&c.bian&&c.bian.chong)add(-1,'六合變六沖，先成後散');
 else if(c.ben.chong&&c.bian&&c.bian.he)add(1,'六沖變六合，先散後成');
 else{
  if(c.ben.chong)add(-.5,'六沖卦，事情易散、來去快');if(c.ben.he)add(.5,'六合卦，事情有牽連、易成但較慢');
  if(c.bian&&c.bian.chong)add(-.5,'變卦六沖，後勁易散');if(c.bian&&c.bian.he)add(.5,'變卦六合，後段有和合之象');
 }
 if(c.fanyin.length)add(-1,`${c.fanyin.join('、')}反吟，事情反覆`);
 if(c.fuyin.length)add(-.5,`${c.fuyin.join('、')}伏吟，拖延、不如意`);
 if(c.ben.gen==='游魂')add(0,'游魂卦，心思不定、易變動');
 if(c.ben.gen==='歸魂')add(topic==='出行'?-.5:0,topic==='出行'?'歸魂卦，古法不宜遠行':'歸魂卦，事情回到原處');
 for(const j of c.ju.filter(j=>j.full)){const w=j.wx,s=w===U.wx?1.5:sheng(w,U.wx)?1.5:ke(w,U.wx)?-1.5:0;add(s,`${j.name}三合${WX[w]}局，${s>0?'助用神':s<0?'克用神':'與用神無直接生克'}`)}
 const sum=Math.round(R.reduce((a,x)=>a+x.s,0)*10)/10;
 const verdict=sum>=2?'偏吉':sum<=-2?'偏凶':'吉凶參半';
 const alt=all.filter(l=>l!==U);
 return {topic,y,auto:!yong,note:T.note,U,un,fei:fei||null,all,alt,reasons:R,sum,verdict,
  yuan:KIN[mod(U.wx-1-c.ben.wx,5)],ji:KIN[mod(U.wx-2-c.ben.wx,5)],timing:timing(c,U,fei,alt,y,shi)};
}
// 應期：靜逢值沖、動逢合值、空逢填沖、破逢填合、入墓待沖、合住待沖、衰待生旺、太旺待墓
function timing(c,U,fei,alt,y,shi){
 const T=[],z=U.zhi,w=U.wx;
 const add=(why,zs)=>{zs.forEach(([zh,how])=>{const e=T.find(t=>t.zhi===zh);if(e){if(!e.why.includes(why))e.why.push(why)}else T.push({zhi:zh,how,why:[why]})})};
 const who=fei?'伏神':'用神';
 if(fei){
  add('伏神逢值而透出',[[z,'值伏神']]);add('沖開飛神，伏神得出',[[chong(fei.zhi),'沖飛神']]);
  if(kin(ZWX[c.dZ],c.ben.wx)===y||kin(ZWX[c.mZ],c.ben.wx)===y)add(`日月代用神，逢${y}之日`,ZWX.map((x,i)=>kin(x,c.ben.wx)===y?[i,'值']:null).filter(Boolean));
 }else if(U.kong){add(`${who}旬空，出空逢值`,[[z,'填實']]);if(!isChong(z,c.dZ))add(`${who}旬空，逢沖則起`,[[chong(z),'沖空']])}
 else if(U.po)add(`${who}月破，逢值填實、逢合則補`,[[z,'填實'],[he(z),'逢合']]);
 else if(U.move)add(`${who}發動，逢值逢合`,[[z,'逢值'],[he(z),'逢合']]);
 else add(`${who}安靜，逢值逢沖`,[[z,'逢值'],[chong(z),'逢沖']]);
 if(U.to&&ADV[z]===U.to.zhi)add('化進神，逢變爻之值',[[U.to.zhi,'值變爻']]);
 if((U.move||U.an)&&(isHe(z,c.dZ)||isHe(z,c.mZ)||(U.to&&isHe(z,U.to.zhi))))add(`${who}被合住，逢沖而開`,[[chong(z),'沖開']]);
 if((U.st.ru||U.st.tomb))add(`${who}入墓，沖開墓庫`,[[chong(TOMB[w]),'沖墓']]);
 if(U.st.sum>=5)add(`${who}太旺，逢墓而收`,[[TOMB[w],'入墓']]);
 if(U.st.lv==='弱')add(`${who}衰弱，待生旺`,[[BIRTH[w],'長生'],...[...ZWX.keys()].filter(i=>ZWX[i]===w&&i!==z&&w!==2).map(i=>[i,'逢旺'])]);
 for(const l of c.lines)if(l!==U&&(l.move||l.an)&&ke(l.wx,w)&&force(l)>=.6)add('忌神發動，待沖去忌神',[[chong(l.zhi),'沖忌神']]);
 if(shi!==U&&shi.kong)add('世爻旬空，待世爻出空',[[shi.zhi,'世出空']]);
 if(c.mv.length===1&&c.mv[0]!==U)add(`獨發之爻（${POSN[c.mv[0].pos]}${nm(c.mv[0])}），逢值逢合`,[[c.mv[0].zhi,'逢值'],[he(c.mv[0].zhi),'逢合']]);
 for(const j of c.ju.filter(j=>!j.full))add(`${j.name}三合欠${ZHI[j.miss]}，虛一待用`,[[j.miss,'補齊']]);
 for(const l of alt)if(l.kong||l.po)add(`另一個${y}（${POSN[l.pos]}${ZHI[l.zhi]}${WX[l.wx]}）逢${l.kong?'空':'破'}，《增刪卜易》常應於此`,[[l.zhi,l.kong?'出空':'實破']]);
 T.forEach((t,i)=>{t.main=i<2});
 if(c.time){const ms=nextMonths(c.time);T.forEach(t=>{t.days=nextDays(c.time,c.dZ,t.zhi,2);const m=ms.find(m=>m.zhi===t.zhi);t.month=m?`${m.from} 至 ${m.to}`:''})}
 return T;
}
function tags(c,l){const t=[];if(l.kong)t.push('旬空');if(l.po)t.push('月破');if(l.zhi===c.mZ)t.push('臨月');if(l.zhi===c.dZ)t.push('臨日');if(l.an)t.push('暗動');if(l.ripo)t.push('日破');
 if(l.to)l.st.r.forEach(x=>{const m=x.t.match(/^化(進神|退神|回頭生|回頭克|墓|絕|空|破)/);if(m)t.push(m[0]);else if(/^回頭/.test(x.t))t.push(x.t)});return t}
function toText(c,a){
 const o=[];
 o.push(`月建${c.month}，日辰${c.day}，旬空${c.kong.map(z=>ZHI[z]).join('')}`);
 o.push(`本卦屬${c.ben.palace}宮（${WX[c.ben.wx]}），${c.ben.gen}卦${c.ben.chong?'，六沖':''}${c.ben.he?'，六合':''}；世在${POSN[c.ben.shi]}，應在${POSN[c.ben.ying]}`);
 if(c.bian)o.push(`變卦${c.bian.chong?'六沖':c.bian.he?'六合':'非六沖六合'}${c.fanyin.length?'，'+c.fanyin.join('、')+'反吟':''}${c.fuyin.length?'，'+c.fuyin.join('、')+'伏吟':''}`);
 o.push('六爻（由上至下；六神｜六親納甲｜世應｜動變｜狀態）：');
 [...c.lines].reverse().forEach(l=>o.push(`${POSN[l.pos]}　${l.god}｜${nm(l)}（${l.gan}${ZHI[l.zhi]}，${l.yang?'陽':'陰'}）｜${l.shi?'世':l.ying?'應':'－'}｜${l.to?`動，化${nm(l.to)}`:'靜'}｜${[l.st.lv,...tags(c,l)].join('、')}${l.fu?`｜伏神${nm(l.fu)}`:''}`));
 if(c.ju.length)o.push('三合：'+c.ju.map(j=>j.full?`${j.name}成${WX[j.wx]}局`:`${j.name}欠${ZHI[j.miss]}，虛一待用`).join('；'));
 if(a){
  o.push(`事類：${a.topic}；用神：${a.y}（${a.un}）；元神：${a.yuan}；忌神：${a.ji}${a.alt.length?`；用神多現，另有${a.alt.map(l=>POSN[l.pos]+nm(l)).join('、')}`:''}`);
  o.push(`用神旺衰：${a.U.st.lv}（${a.U.st.r.map(x=>x.t).join('；')}）`);
  o.push(`程式初判（自訂簡化計分，只供參考）：${a.verdict}。${a.reasons.map(x=>x.t).join('；')}`);
  o.push(`可能應期：${a.timing.map(t=>`${ZHI[t.zhi]}日／${ZHI[t.zhi]}月（${t.why.join('；')}${t.days?`；最近${ZHI[t.zhi]}日 ${t.days.join('、')}，${ZHI[t.zhi]}月 ${t.month}`:''}）`).join('；')}`);
 }
 return o.join('\n');
}
root.Liuyao={GAN,ZHI,WX,KIN,POSN,TOPICS,YONG,YHINT,gua,gzOf,chart,analyse,tags,toText,nm};
})(typeof window!=='undefined'?window:globalThis);
