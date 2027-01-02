// 綜合批算：一條問題，同一刻用奇門、六爻、大六壬、卜卦占星各自起盤判斷，塔羅抽三張做提示。
// 只係並排同數方向，唔會將唔同術數嘅分數加埋或者平均。事類由關鍵字估，用家可以改。
(()=>{
const G=typeof window!=='undefined'?window:globalThis;
const {Qimen,QimenRules,QimenStock,Liuren,LiurenRules,Liuyao,Yijing,HoraryRules,Tarot,Astro}=G;
const ZHI='子丑寅卯辰巳午未申酉戌亥',pad=n=>String(n).padStart(2,'0');
// kw 關鍵字；其餘係各工具入面對應嘅事類。main：奇門主用神；zeri：擇日用事
const TOPICS={
 求財:{kw:'求財 財運 搵錢 賺錢 賺到錢 收入 正財 偏財 生意額 獎金 花紅 加薪 人工 收數 中獎 六合彩 橫財 money income',qm:'求財：正財',main:'生門',ly:'求財',lr:'求財',ho:'求財',zw:'財運',bz:'財運',na:'財運',zeri:'求財'},
 投資股票:{kw:'投資 股票 股價 買股 炒股 短炒 炒賣 基金 加密貨幣 比特幣 期權 期貨 入市 入貨 出貨 沽出 沽貨 止蝕 美股 港股 大市 持有 升到 跌到 股 stock bitcoin btc etf',qm:'股票投資',ly:'股票投資',lr:'投資買賣',ho:'投資投機',zw:'財運',bz:'財運',na:'投資投機'},
 事業工作:{kw:'工作 事業 轉工 搵工 見工 面試 升職 辭職 離職 入職 請我 聘請 聘用 offer 老闆 上司 同事 公司 職位 份工 裁員 job interview career work',qm:'事業',main:'開門',ly:'事業求職',lr:'事業工作',ho:'工作求職',zw:'事業',bz:'事業',na:'事業工作'},
 生意合作:{kw:'合作 合伙 合夥 簽約 合約 生意 客戶 客人 開業 開舖 開張 創業 拍檔 談判 傾成 供應商 deal contract business',qm:'求財：偏財',main:'生門',ly:'合作交易',lr:'合作見人',ho:'生意合作',zw:'事業',bz:'事業',na:'人際貴人',zeri:'簽約'},
 感情婚姻:{kw:'感情 愛情 戀愛 拍拖 結婚 婚姻 男朋友 女朋友 男友 女友 老公 老婆 伴侶 對象 復合 分手 曖昧 表白 桃花 佢鍾意 鍾意我 愛我 另一半 前度 離婚 love relationship marry',qm:'感情婚姻：日干時干',main:'時干',ly:'感情（以應爻為對方）',lr:'感情婚姻',ho:'感情婚姻',zw:'感情婚姻',bz:'感情婚姻',na:'感情婚姻'},
 家宅物業:{kw:'家宅 屋企 買樓 賣樓 租樓 租屋 搬屋 搬家 入伙 裝修 單位 物業 層樓 間屋 業主 租客 按揭 風水 house flat rent',qm:'家宅',main:'生門',ly:'家宅搬屋',lr:'家宅',ho:'買樓搬屋',zw:'家宅',bz:'家宅',na:'家宅',zeri:'搬屋入伙',fx:true},
 考試學業:{kw:'考試 讀書 學業 成績 入學 升學 大學 報讀 課程 牌照 考牌 合格 及格 溫書 論文 證書 exam study school university',qm:'其他',main:'時干',ly:'考試文書',lr:'考試文書',ho:'考試學業',zw:'事業',bz:'學業考試',na:'學業考試',zeri:'入學'},
 出行移居:{kw:'出行 旅行 旅遊 去旅行 出差 機票 航班 移民 移居 簽證 回港 返香港 返英國 行程 搬去 外地 trip travel visa flight',qm:'出行',main:'開門',ly:'出行',lr:'出行搬遷',ho:'遠行移居',zw:'出行遷移',bz:'出行遷移',na:'出行移居',zeri:'出行'},
 健康:{kw:'健康 身體 生病 病情 睇醫生 手術 覆診 康復 復原 失眠 唔舒服 病 痛 懷孕 health sick surgery',qm:'健康',main:'天心',ly:'健康',lr:'健康',ho:'健康',zw:'健康',bz:'健康',na:'健康作息'},
 失物尋人:{kw:'失物 唔見咗 唔見左 遺失 搵返 搵唔到 搵得返 跌咗 跌左 漏咗 失蹤 被偷 唔見 lost missing',qm:'其他',main:'時干',ly:'失物',lr:'失物尋人',ho:'尋失物'},
 官非爭執:{kw:'官非 官司 訴訟 告我 告人 律師 法庭 打官司 投訴 爭執 糾紛 索償 賠償 罰款 court lawsuit dispute',qm:'其他',main:'時干',ly:'官非爭執',lr:'官非口舌',ho:'官非競爭',zw:'整體命格',bz:'整體命格',na:'整體運勢'},
 等消息:{kw:'消息 回覆 覆我 聯絡 批核 審批 結果 通知 等緊 幾時有 回音 信件 申請 reply news',qm:'其他',main:'時干',ly:'等人等消息',lr:'綜合',ho:'短途、消息'},
 其他:{kw:'',qm:'其他',main:'時干',ly:'其他',lr:'綜合',ho:'朋友願望',zw:'整體命格',bz:'整體命格',na:'整體運勢'}};
for(const t of Object.values(TOPICS))t.list=t.kw.split(' ').filter(Boolean);
const hasWord=(q,w)=>/^[a-z]+$/.test(w)?new RegExp(`\\b${w}`).test(q):q.includes(w);
function classify(q){
 const s=String(q).toLowerCase();let best='其他',n=0,hit=[];
 for(const k in TOPICS){
  // 長詞已經包住嘅短詞唔重複計
  const h=TOPICS[k].list.filter(w=>hasWord(s,w)).filter((w,_,a)=>!a.some(x=>x!==w&&x.includes(w))),p=h.reduce((a,w)=>a+(/^[a-z]+$/.test(w)?2:w.length),0)*(k==='等消息'?.7:1);
  if(p>n){n=p;best=k;hit=h}
 }
 return{topic:best,hit};
}
// 一次過問兩件事，或者冇明確問題
function hints(q){
 const o=[];
 if(/定係|還是|抑或|二選一|定唔定|[^一肯決穩固約安指鎖制設訂規]定[^要會係位期時律額]{1,8}好/.test(q))o.push('好似係二選一嘅問題。一個盤只可以判一件事，最好將每個選擇分開問，例如「揀甲會唔會順利？」');
 if((q.match(/[？?]/g)||[]).length>1)o.push('一次問咗多過一條問題，結果只會對應第一件事。分開問會清楚好多。');
 return o;
}

/* ---------- 奇門（一般事類） ---------- */
const PWX={1:4,2:2,3:0,4:0,6:3,7:3,8:2,9:1},PZ={1:'子',2:'未申',3:'卯',4:'辰巳',6:'戌亥',7:'酉',8:'丑寅',9:'午'}; // 木火土金水
const sheng=(a,b)=>(b-a+5)%5===1,ke=(a,b)=>(b-a+5)%5===2;
const REL=(a,b,w)=>a===b?[.5,`${w}同你五行比和，平穩`]:sheng(a,b)?[1,`${w}生你，事情利你`]:ke(b,a)?[.5,`你克${w}，掌握得到，但要花力`]:sheng(b,a)?[-.5,`你生${w}，要多付出`]:[-1,`${w}克你，有壓力`];
function qimen(c,T){
 const a=QimenRules.analyse(c,T.qm),S=QimenStock,why=[],time=[];let sum=0;
 const spot=(y,name,w)=>{
  const d=y&&y.detail[0];if(!d)return null;
  // 搵門、星做用神時，唔再計佢自己嗰分
  let p=(y.label===d.door?0:S.DOOR_PT[d.door]||0)+(S.GOD_PT[d.god]||0)+(d.star.split('/').includes(y.label)?0:S.STAR_PT[d.star.split('/')[0]]||0);
  const flaw=d.marks.filter(m=>m==='空亡'||m==='門迫'||(y.stem&&(m===y.stem+'入墓'||m===y.stem+'擊刑'))),ge=d.marks.filter(m=>/^.加.：/.test(m)&&/吉|凶/.test(m));
  p-=flaw.length;for(const m of ge)p+=/（吉）/.test(m)?.5:/（凶）/.test(m)?-.5:0;
  if(d.season)p+=/旺|相/.test(d.season)?.5:/囚|死/.test(d.season)?-.5:0;
  p*=w;sum+=p;
  why.push({b:`${name}：${y.label}`,t:`落${d.name}，${d.god}、${d.star}、${d.door}${d.season?`，月令${d.season}`:''}${flaw.length||ge.length?`；${[...flaw,...ge].join('、')}`:''}。`,good:p>=1?true:p<=-1?false:null});
  return d;
 };
 const me=spot(a.yong.find(y=>y.label.startsWith('日干')),'你',.6),find=n=>a.yong.find(y=>y.label.startsWith(n)),sick=T.qm==='健康';
 const it=spot(find(T.main),sick?'醫藥':'所問之事',1);
 if(me&&it){const same=me.palace===it.palace,[p,t]=same?[1,'你同所問之事落同一宮，關係直接']:REL(PWX[it.palace],PWX[me.palace],sick?'醫藥宮':'所問之事');sum+=p;why.push({b:'關係',t:t+'。',good:p>0?true:p<0?false:null})}
 if(sick){const b=find('天芮')?.detail[0];if(b){const k=b.marks.includes('空亡'),hit=ke(PWX[b.palace],PWX[me.palace]),p=(k?1:0)-(hit?1:0);sum+=p;why.push({b:'病星天芮',t:`落${b.name}${k?'，落空亡，病氣較虛':''}${hit?'，克日干宮，要留神身體':''}。`,good:p>0?true:p<0?false:null})}}
 if(it){const z=PZ[it.palace];
  if(it.marks.includes('空亡'))time.push(`所問之事落空亡，逢${c.kong.join('、')}日（或者月）填實先易落實`);
  else time.push(`所問之事落${it.name}，可以留意${[...z].join('、')}日（或者月）`);
  if(it.marks.includes('馬星'))time.push('同宮有馬星，變化會較快')}
 sum=Math.round(sum*10)/10;
 const dir=sum>=QT[0]?1:sum<=QT[1]?-1:0;
 return{dir,word:dir>0?'偏順':dir<0?'偏阻':'參半',head:why.length>2?why[2].t.replace(/。$/,'')+(it?`；用神宮見${it.door}、${it.god}。`:'。'):'',why,time,sum,text:Qimen.toText(c)+'\n\n'+QimenRules.toText(a,c)};
}
const QT=[.8,-2.3]; // 隨機盤大約各有兩成落喺兩邊，唔係準確度
function stock(c,short){
 const a=QimenStock.analyse(c),v=short?a.shortVerdict:a.verdict,o=short?a.verdict:a.shortVerdict,dir=v==='進取'?1:v==='保守'?-1:0;
 const top=a.reasons.filter(r=>r.scope!==(short?'long':'short')).sort((x,y)=>Math.abs(y.pt)-Math.abs(x.pt)).slice(0,5);
 return{dir,word:v,head:`${short?'短炒（傷門）':'中長線（生門）'}：${v}；${short?'中長線':'短炒'}：${o}。無論點都要設止蝕。`,why:top.map(r=>({b:r.pt>0?'有利':'不利',t:r.text+'。',good:r.pt>0})),time:a.yingqi,text:Qimen.toText(c)+'\n\n'+QimenStock.toText(a)};
}

/* ---------- 六爻、六壬、卜卦 ---------- */
function liuyao(vals,gz,time,T){
 const r=Yijing.reading(vals),c=Liuyao.chart({vals,...gz,time}),a=Liuyao.analyse(c,T.ly),dir=a.verdict==='偏吉'?1:a.verdict==='偏凶'?-1:0;
 const top=a.reasons.filter(x=>x.s).sort((x,y)=>Math.abs(y.s)-Math.abs(x.s)).slice(0,5);
 return{dir,word:a.verdict,head:`${r.ben.full}${r.bian?`變${r.bian.full}`:'，六爻皆靜'}。用神${a.y}（${a.un}）。`,why:top.map(x=>({b:x.s>0?'有利':'不利',t:x.t+'。',good:x.s>0})),
  time:a.timing.slice(0,3).map(t=>`${ZHI[t.zhi]}日（${t.days.join('、')}）：${t.why.join('；')}`),zhi:a.timing.slice(0,3).map(t=>t.zhi),gua:r,text:Yijing.toText(r)+'\n\n'+Liuyao.toText(c,a)};
}
function liuren(o,T){
 const c=Liuren.chart({...o,trueSolar:true}),a=LiurenRules.analyse(c,T.lr);
 return{dir:a.cls===1?1:a.cls===3?-1:0,word:a.word,head:`三傳${c.chuan.map(x=>x.name).join('')}。${a.head}`,why:[a.lines[2],a.chuan[2],...a.lei.slice(0,2)].filter(Boolean).map(({b,t,good})=>({b,t,good})),
  time:a.timing.map(x=>`${x.b}：${x.t.replace(/。$/,'')}`),zhi:[c.chuan[0].zhi,c.chuan[2].zhi],text:LiurenRules.toText(c,a)};
}
function horary(o,T){
 const ms=Date.UTC(o.year,o.month-1,o.day,o.hour,o.minute)-o.tzOffset*36e5,c=HoraryRules.build({ms,lat:o.lat,lon:o.longitude}),a=HoraryRules.analyse(c,T.ho),N=Astro.NAME;
 const at=t=>{const d=new Date(t+o.tzOffset*36e5);return`${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`},time=a.time?[`${a.time.unit?`傳統度數推算大約 ${a.time.n} ${a.time.unit}；`:''}天上實際成相係 ${at(a.time.at)}`]:[];
 const text=[`上升點 ${Astro.fmt(c.asc)}，天頂 ${Astro.fmt(c.mc)}，Regiomontanus 宮位`,...Astro.P7.map(k=>{const q=c.p[k];return`${N[k]} ${Astro.fmt(q.lon)} 第${q.house}宮 ${q.tags.join('、')}（${q.score}）`}),`事類：${a.topic}。自己＝${N[a.q1]}；所問之事＝第${a.h}宮主${N[a.qx]}`,`程式初步判斷：${a.word}。${a.head}`,...[...a.why,...(a.find||[])].map(x=>`${x.b}：${x.t}`),...time.map(t=>'應期：'+t),a.rad.length?'可判性提醒：'+a.rad.map(x=>x.b+'，'+x.t).join(''):''].filter(Boolean).join('\n');
 return{dir:a.cls===1?1:a.cls===3?-1:0,word:a.word,head:a.head,why:[...(a.find||[]),...a.why,...a.rad.slice(0,1)].slice(0,5).map(({b,t,good})=>({b,t,good:good??null})),time,text};
}
const SP=()=>Tarot.SPREADS.three.p;
function tarot(cards){
 return{cards:cards.map(([id,r],i)=>{const k=Tarot.CARDS[id];return{pos:SP()[i][0],name:k.name+(r?'（逆位）':''),t:r?k.rv:k.up}}),text:cards.map(([id,r],i)=>{const k=Tarot.CARDS[id];return`${SP()[i][0]}：${k.name}${r?'逆位':'正位'}，${r?k.rv:k.up}`}).join('\n')};
}

/* ---------- 合參 ---------- */
function summary(ms){
 const ok=ms.filter(m=>!m.err),by=d=>ok.filter(m=>m.dir===d),g=by(1),n=by(0),b=by(-1),nm=l=>l.map(m=>m.name).join('、'),N=ok.length;
 let word,cls=2,t;
 if(!N)return{word:'未能起盤',cls:2,t:'請檢查日期、時間同地點。',g,n,b};
 if(g.length&&b.length){word='意見分歧';t=`${nm(g)}睇順，${nm(b)}睇阻。唔同方法講法相反，唔好只揀啱聽嗰個；呢個結果即係未有明確答案。`;
  if(g.length>=3||b.length>=3){const up=g.length>=3;word=up?'多數偏順，有異見':'多數偏阻，有異見';t=`${nm(up?g:b)}${up?'偏順':'偏阻'}，但${nm(up?b:g)}講法相反。落決定之前，先睇清楚相反嗰個嘅理由。`}}
 else if(g.length||b.length){const up=!!g.length,l=up?g:b;cls=l.length>=2?(up?1:3):2;
  word=l.length===N&&N>1?`一致${up?'偏順':'偏阻'}`:l.length>=2?`傾向${up?'順':'阻'}`:'未見明確方向';
  t=l.length===N&&N>1?`${N} 個方法方向相同。`:`${nm(l)}${up?'偏順':'偏阻'}，${nm(n)}睇法中性，冇方法講相反。`}
 else{word='未見明確方向';t='全部方法都係中性，冇明顯順逆。'}
 return{word,cls,t,g,n,b};
}
// o：{topic,short,date,time,lon,lat,tz,vals,cards}
function cast(o){
 const T=TOPICS[o.topic]||TOPICS.其他,[year,month,day]=o.date.split('-').map(Number),[hour,minute]=o.time.split(':').map(Number),opt={year,month,day,hour,minute,longitude:+o.lon,lat:+o.lat,tzOffset:+o.tz};
 const wrap=(k,name,page,f)=>{try{return{k,name,page,...f()}}catch(e){return{k,name,page,err:e.message||'計唔到',dir:null,why:[],time:[],text:''}}};
 let qc=null;
 const ms=[
  wrap('qm','奇門遁甲','qm',()=>{qc=Qimen.chart({...opt,trueSolar:true});return T.qm==='股票投資'?stock(qc,o.short):qimen(qc,T)}),
  wrap('ly','六爻','ly',()=>{const t=`${o.date} ${o.time}`;return liuyao(o.vals,{month:(qc||Qimen.chart(opt)).pillars.month,day:Liuyao.gzOf(t).day},t,T)}),
  wrap('lr','大六壬','lr',()=>liuren(opt,T)),
  wrap('ho','卜卦占星','ho',()=>horary(opt,T))];
 const y=ms[1].zhi||[],l=ms[2].zhi||[],both=[...new Set(y.filter(z=>l.includes(z)))].map(z=>ZHI[z]);
 return{T,ms,sum:summary(ms),tarot:o.cards?tarot(o.cards):null,both,pillars:qc?.pillars};
}
const toss=()=>Array.from({length:6},()=>Yijing.toss().value),draw=()=>Tarot.shuffle(true).slice(0,3);

/* ---------- 長線背景（要出生資料；唔計入上面嘅合參） ---------- */
// b：{date,time,gd,lon,lat,tz,sure,ts}；時辰未定就三個時辰一齊計，一致先至講
function background(b,T,now){
 const out=[],[y,m,d]=b.date.split('-').map(Number),[h,mi]=b.time.split(':').map(Number),opt=k=>{const t=new Date(Date.UTC(y,m-1,d,h+k,mi));return{year:t.getUTCFullYear(),month:t.getUTCMonth()+1,day:t.getUTCDate(),hour:t.getUTCHours(),minute:t.getUTCMinutes(),longitude:+b.lon,tzOffset:+b.tz,gender:b.gd,trueSolar:b.ts!==false}},ks=b.sure?[0]:[-2,0,2];
 const say=(name,what,vs,extra)=>{const same=vs.every(v=>v===vs[0]);out.push({b:name,t:same?`${what}：${vs[0]}${b.sure?'':'（前後三個時辰都一樣）'}。${extra||''}`:`${what}：三個時辰分別係${vs.join('、')}，出生時辰未定，唔好用嚟做決定。`,good:!same?null:/偏順/.test(vs[0])?true:/多阻/.test(vs[0])?false:null})};
 const B=G.Bazi,BR=G.BaziRules,Z=G.Ziwei,ZR=G.ZiweiRules,NR=G.NatalRules;
 try{const yr=B.yearNow(now),r=ks.map(k=>{const c=B.chart(opt(k)),u=BR.natal(c).u,p=B.period(c,yr);return{w:BR.tone(u,p.yearly).word,gz:p.yearly.gz,l:p.luck&&BR.tone(u,p.luck).word}});
  say('八字',`${yr} ${r[0].gz}流年（立春起計）`,r.map(x=>x.w));if(r.every(x=>x.l))say('八字','而家行嘅大運',r.map(x=>x.l))}catch(e){out.push({b:'八字',t:'計唔到：'+e.message})}
 try{const yr=Z.lunarNow(now.getFullYear(),now.getMonth()+1,now.getDate()).year,r=ks.map(k=>{const c=Z.chart(opt(k)),p=Z.period(c,yr);return ZR.analyse(c,p,T.zw||'整體命格')});
  say('紫微斗數',`${yr} 農曆年流年${r[0].mainName}`,r.map(x=>x.yearly.verdict))}catch(e){out.push({b:'紫微斗數',t:'計唔到：'+e.message})}
 if(isFinite(b.lat)&&b.lat!=='')try{const ms=Date.UTC(y,m-1,d,h,mi)-b.tz*36e5,c=Astro.chart({ms,lat:+b.lat,lon:+b.lon}),a=NR.topic(c,Astro.aspects(c.p),T.na||'整體運勢',!b.sure),pts={};
  for(const k of a.keys)if(c.p[k]&&!(k==='月'&&!b.sure))pts[k]=c.p[k].lon;if(b.sure){if(a.keys.includes('升'))pts.升=c.asc;if(a.keys.includes('頂'))pts.頂=c.mc}
  const n=+now,tr=Astro.transits(pts,n,n+90*864e5).sort((p,q)=>p.min-q.min).slice(0,3);
  if(!tr.length)out.push({b:'占星行運',t:'未來三個月，同呢件事有關嘅位置冇慢行星到位，屬平穩期。',good:null});
  for(const t of tr)out.push({b:`占星：行運${Astro.NAME[t.k]}${t.s}本命${Astro.NAME[t.n]}`,t:NR.trText(t),good:t.c==='g'?true:t.c==='b'?false:null})}catch(e){out.push({b:'占星行運',t:'計唔到：'+e.message})}
 return out;
}
function days(T,now){ // 未來六十日，通勝合用嘅日子
 if(!T.zeri||!G.Zeri)return null;
 const l=G.Zeri.find([now.getFullYear(),now.getMonth()+1,now.getDate()+1],60,T.zeri,[]).sort((a,b)=>(b.j.level==='best')-(a.j.level==='best')||(a.o.key<b.o.key?-1:1)).slice(0,6).sort((a,b)=>a.o.key<b.o.key?-1:1);
 return{purpose:T.zeri,list:l.map(({o,j})=>({key:o.key,week:G.Zeri.WEEK[o.week],best:j.level==='best',chong:o.chong,t:j.good.join('、')}))};
}
function toText(o,r,bg){
 const L=[`問題：${o.q||'（未填）'}`,`事類：${o.topic}`,`起盤時間：${o.date} ${o.time}（UTC${o.tz>=0?'+':''}${o.tz}），${o.place||''} 經度 ${o.lon} 緯度 ${o.lat}`,'',`程式合參：${r.sum.word}。${r.sum.t}`];
 for(const m of r.ms)L.push('',`【${m.name}】${m.err?'計唔到：'+m.err:`程式初步判斷：${m.word}`}`,m.text);
 if(r.tarot)L.push('','【塔羅（過去、現在、未來；只作提示，冇順逆判斷）】',r.tarot.text);
 if(bg?.length)L.push('','【長線背景（唔計入合參）】',...bg.map(x=>`${x.b}：${x.t}`));
 return L.join('\n');
}
G.Zonghe={TOPICS,classify,hints,cast,toss,draw,background,days,toText,summary};
})();
