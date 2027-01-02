// 本命盤同行運嘅解讀文字。所有內容係傳統象意嘅簡化，冇計分。
(()=>{
const W=typeof module!=='undefined'?require('./astro.js'):window.Astro;
const SG=[
['主動直接、行先死後','開創力同膽量','急躁、三分鐘熱度'],['穩陣務實、重安全感','耐力同理財觸覺','固執、唔肯變'],['腦筋快、好奇多變','溝通同學習','分心、講多過做'],['重感情、顧家護短','照顧人同記憶力','情緒化、難放低'],
['自信大方、想被睇見','領導同表演','好面子、唔認錯'],['細心、講求方法','分析同執行','過分挑剔、焦慮'],['講公平、重關係','協調同審美','猶豫、怕得罪人'],['深沉專注、愛恨分明','洞察同韌力','多疑、控制慾'],
['樂觀、愛自由同遠方','視野同信念','誇大、冇手尾'],['自律、有野心','規劃同承擔','壓抑、太過計算'],['獨立、諗嘢同人唔同','創新同客觀','抽離、反叛'],['敏感、有同理心','想像力同包容','界線模糊、逃避']];
const PL={日:'自我、人生方向',月:'情緒、安全感',水:'思考、溝通',金:'喜好、金錢觀、感情',火:'行動力、衝勁',木:'機會、擴展',土:'責任、限制、功課',天:'突變、獨立',海:'理想、迷惘',冥:'深層轉化、權力',北:'成長方向',升:'個人形象、身體、開始',頂:'事業、名聲'};
const HS=['自己、外表、身體','正財、收入、擁有物','溝通、兄弟鄰里、短途、學習','屋企、父母、房屋','戀愛、子女、創作、投機','日常工作、健康、同事','伴侶、合伙人、對手','共同資源、借貸、遺產、危機','遠行、高等教育、信念、法律','事業、地位、上司','朋友、團體、願望','幕後、休息、獨處、隱藏嘅事'];
const HN=i=>`第 ${i} 宮`;
const RUL=['火','金','水','月','日','水','金','冥','木','土','天','海'],OLD={7:'火',10:'土',11:'木'};
// 古典力量：入廟、失勢、旺、弱
const DIG={日:[[4],[10],0,6],月:[[3],[9],1,7],水:[[2,5],[8,11],5,11],金:[[1,6],[0,7],11,5],火:[[0,7],[1,6],9,3],木:[[8,11],[2,5],3,9],土:[[9,10],[3,4],6,0]};
const digOf=(k,s)=>{const d=DIG[k];if(!d)return'';if(d[0].includes(s))return'廟';if(d[2]===s)return'旺';if(d[1].includes(s))return'陷';if(d[3]===s)return'弱';return''};
const DT={廟:'喺自己星座，力量順手',旺:'得位，容易發揮',陷:'喺對面星座，要多花力氣',弱:'失位，發揮比較迂迴'};
const TOPICS={
 '整體運勢':{ks:['日','月'],hs:[1,10],n:'睇太陽、月亮、上升同第 1、10 宮。'},
 '事業工作':{ks:['日','土','木'],hs:[10,6,2],ang:['頂'],n:'第 10 宮睇事業地位，第 6 宮睇日常工作，第 2 宮睇收入。'},
 '財運':{ks:['金','木'],hs:[2,8,11],n:'第 2 宮係自己賺嘅錢，第 8 宮係共同資源同借貸，第 11 宮係事業帶嚟嘅收益。'},
 '投資投機':{ks:['木','海','天','水'],hs:[5,8,2],n:'第 5 宮睇投機，第 8 宮睇槓桿同他人資金。海王星易睇錯，天王星多波動。'},
 '感情婚姻':{ks:['金','月','火'],hs:[7,5,8],n:'第 7 宮睇伴侶關係，第 5 宮睇戀愛；任何性別伴侶都係一樣睇法。'},
 '家宅':{ks:['月','土'],hs:[4],n:'第 4 宮睇屋企、父母同物業。'},
 '健康作息':{ks:['日','月','火','土'],hs:[1,6,12],ang:['升'],n:'第 1 宮睇體質，第 6 宮睇作息。只可以當養生提示，唔可以當診斷。'},
 '學業考試':{ks:['水','木'],hs:[3,9],n:'第 3 宮睇學習，第 9 宮睇高等教育同考試。'},
 '出行移居':{ks:['木','水','月'],hs:[9,3,4],n:'第 9 宮睇遠行同外地，第 4 宮睇居所。'},
 '人際貴人':{ks:['金','木','水'],hs:[11,7,3],n:'第 11 宮睇朋友同團體，第 7 宮睇合作對象。'}};
const AT={0:'兩股力量合埋一齊，互相放大',60:'有機會互相配合，要主動用',90:'有拉扯，逼你調整',120:'自然順手，容易當係理所當然',180:'兩邊拉鋸，要搵平衡'};
// 行運：合、順、緊
const TR={木:['機會同擴展，易有新開始','有助力、多機會，宜主動爭取','易過分樂觀、花費或者承諾過多'],土:['責任加重，要落實同定型','努力有成果，適合打基礎、定長線計劃','壓力、延誤或者限制，要減負同守規矩'],天:['突變同重新開始，唔好綁死','有新意同突破，適合試新方法','突發變動、想掙脫，唔好衝動決定'],海:['界線變模糊，理想同迷惘並存','靈感同直覺較強，適合創作、進修','易睇錯、被誤導，簽約同投資要核實清楚'],冥:['深層轉變，舊嘢要完結','有力量重整，適合徹底改善','權力角力或者執著，唔好硬碰']};
const DOM={日:'自我方向同精力',月:'情緒、屋企同生活習慣',水:'溝通、文件同學習',金:'感情、人緣同金錢',火:'行動、競爭同體力',木:'信念、機會同擴展',土:'責任、事業根基',天:'對自由同改變嘅需要（同輩人相近）',海:'理想同信仰（同輩人相近）',冥:'深層轉變（同輩人相近）',升:'個人形象、身體同新開始',頂:'事業同名聲'};
const trText=t=>`${TR[t.k][t.g===0?0:t.c==='g'?1:2]}。影響${DOM[t.n]}。`;
const MAJOR='日月水金火升頂';
// 時間範圍 lo–hi（毫秒）內，邊啲資料穩定
function certainty(mk,lo,hi){
 const step=Math.max(4*6e4,(hi-lo)/400),cs=[];for(let t=lo;;t+=step){cs.push(mk(Math.min(t,hi)));if(t>=hi)break}
 const runs=f=>{const r=[];for(const c of cs){const v=f(c);if(!r.length||r[r.length-1].v!==v)r.push({v,a:c.ms,b:c.ms});else r[r.length-1].b=c.ms}for(let i=1;i<r.length;i++)r[i].a=r[i-1].b=(r[i-1].b+r[i].a)/2;return r};
 const o={asc:runs(c=>W.sign(c.asc)),mc:runs(c=>W.sign(c.mc)),moon:runs(c=>c.p.月.sign),moonSpan:W.mod(cs[cs.length-1].p.月.lon-cs[0].p.月.lon),moonLo:cs[0].p.月.lon,moonHi:cs[cs.length-1].p.月.lon,house:{},sign:{}};
 for(const k of Object.keys(cs[0].p)){o.house[k]=[...new Set(cs.map(c=>c.p[k].house))];o.sign[k]=[...new Set(cs.map(c=>c.p[k].sign))]}
 return o;
}
function patterns(c,asp){
 const ks=W.P10,out=[],h=(a,b,g)=>asp.some(x=>x.g===g&&(x.a===a&&x.b===b||x.a===b&&x.b===a)),nm=l=>l.map(k=>W.NAME[k]).join('、');
 for(let i=0;i<12;i++){const l=ks.filter(k=>c.p[k].sign===i);if(l.length>=3)out.push({b:'星群 '+W.SIGNS[i],t:`${nm(l)}聚喺同一個星座，${SG[i][0]}嘅特質特別明顯。`})}
 for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){const a=ks[i],b=ks[j];
  if(h(a,b,120))for(let m=j+1;m<10;m++)if(h(a,ks[m],120)&&h(b,ks[m],120))out.push({b:'大三角',t:`${nm([a,b,ks[m]])}互相拱照，天生有一套順手做法，要避免太舒服唔郁。`});
  if(h(a,b,180))for(const k of ks)if(h(a,k,90)&&h(b,k,90))out.push({b:'三刑會沖',t:`${nm([a,b])}相沖，壓力集中喺${W.NAME[k]}（${PL[k]}），係推動力亦係磨練。`})}
 return out;
}
function balance(c){const e=[0,0,0,0],m=[0,0,0];for(const k of W.P10){e[c.p[k].sign%4]++;m[c.p[k].sign%3]++}return{e,m}}
const ET=['行動、熱情','務實、耐性','思考、溝通','感受、直覺'];
// 按事類：coarse = 時間未準，唔講宮位
function topic(c,asp,name,coarse){
 const T=TOPICS[name],lines=[],keys=new Set(T.ks);
 if(!coarse)for(const h of T.hs){
  const s=W.sign(c.cusps[h-1]),r=RUL[s],q=c.p[r],inn=W.P10.filter(k=>c.p[k].house===h);if(MAJOR.includes(r)||'木土'.includes(r))keys.add(r);inn.forEach(k=>keys.add(k));
  lines.push({b:HN(h),t:`主${HS[h-1]}。宮頭${W.SIGNS[s]}，宮主星${W.NAME[r]}落${W.SIGNS[q.sign]}、${HN(q.house)}（${HS[q.house-1]}）${OLD[s]?`，傳統宮主星係${W.NAME[OLD[s]]}`:''}。${inn.length?'宮內有'+inn.map(k=>W.NAME[k]).join('、')+'。':'宮內無星，以宮主星為主。'}`})}
 for(const k of T.ks){const q=c.p[k],d=digOf(k,q.sign),as=asp.filter(x=>x.a===k||x.b===k).slice(0,3);
  lines.push({b:W.NAME[k],t:`主${PL[k]}。落${W.SIGNS[q.sign]}${coarse?'':'、'+HN(q.house)}，風格${SG[q.sign][0]}${d?`；${d}，${DT[d]}`:''}${q.retro?'；出生時逆行，傾向內化、反覆思考':''}。${as.length?'主要相位：'+as.map(x=>`同${W.NAME[x.a===k?x.b:x.a]}${x.s}`).join('、')+'。':''}`})}
 if(!coarse&&T.ang)T.ang.forEach(k=>keys.add(k));
 if(name==='整體運勢'&&!coarse){keys.add('升');keys.add('頂')}
 return{name,note:T.n,lines,keys:[...keys]};
}
const aspLine=x=>({b:`${W.NAME[x.a]}${x.s}${W.NAME[x.b]}`,c:x.c,t:`${PL[x.a]}同${PL[x.b]}：${AT[x.g]}。（差 ${x.orb.toFixed(1)}°${x.apply?'，入相':'，出相'}）`});
const api={SG,PL,HS,HN,RUL,OLD,TOPICS,digOf,DT,DIG,trText,MAJOR,certainty,patterns,balance,ET,topic,aspLine,AT};
if(typeof module!=='undefined')module.exports=api;else window.NatalRules=api;
})();
