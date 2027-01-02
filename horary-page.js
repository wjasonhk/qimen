// 卜卦占星頁面
{
const {$,esc,rd,wr}=West,W=Astro,R=HoraryRules,SK='horary-set',HK='horary-history',N=W.NAME;
const P=West.placeUI(()=>{keep();draw()},West.home());
$('cat').innerHTML=Object.keys(R.TOPICS).map(k=>`<option>${k}</option>`).join('');
let cur=null,ana=null,tz=0;
const at=ms=>`${West.day(ms,tz)} ${West.clock(ms,tz)}`;
const get=()=>{const o={place:P.name()};['q','cat','date','time','sys','lon','lat','tz'].forEach(i=>o[i]=$(i).value);return o};
const keep=()=>{const {q,date,time,...o}=get();wr(SK,o)};
const put=o=>{['q','cat','date','time','sys'].forEach(i=>{if(o[i]!=null)$(i).value=o[i]});P.set(o)};
const ln=x=>`<p class="ln2"><b class="${x.good?'ok':x.good===false?'bad':''}">${x.b}</b>　${x.t}</p>`;
function draw(){
 $('msg').textContent='';
 try{const t=P.read();tz=t.tz;cur=R.build({...t,sys:$('sys').value});render();return true}catch(e){$('msg').textContent=e.message;return false}
}
function render(){
 const c=cur;ana=R.analyse(c,$('cat').value);const a=ana,X=R.TOPICS[a.topic];
 $('th').textContent=a.topic;$('tn').textContent=a.note;
 $('vd').innerHTML=`<b class="v${a.cls}">${a.word}</b><span>${a.head}</span>`;
 $('why').innerHTML=(X.find?'<h3>喺邊度搵</h3>'+a.find.map(ln).join('')+'<h3>搵唔搵得返</h3>':'')+a.why.map(ln).join('');
 $('wheel').innerHTML=W.wheel(c,W.aspects(c.p,W.P7));
 const sg=k=>[k===a.q1?'你':'',k===a.qx?'所問之事':'',k==='月'&&k!==a.q1&&k!==a.qx?'副代表':''].filter(Boolean).join('、');
 const row=(n,l,h,d)=>`<tr><td><b class="e${W.sign(l)%4}">${n}</b></td><td>${W.fmt(l)}</td><td>${h}</td><td>${d}</td></tr>`;
 $('tab').innerHTML='<tr><th>星</th><th>位置</th><th>宮</th><th>力量</th></tr>'+row('上升點',c.asc,1,'')+W.P7.map(k=>{const q=c.p[k],s=sg(k);return row(N[k],q.lon,q.house,`${q.lv}${q.retro?' 逆':''}${s?`<br><small>${s}</small>`:''}`)}).join('');
 $('sig').innerHTML=(a.same?[R.sigLine(c,a.q1,'你同所問之事')]:[R.sigLine(c,a.q1,'你'),R.sigLine(c,a.qx,`${R.HNAME[a.h-1]}（第 ${a.h} 宮主）`)]).concat(a.q1!=='月'&&a.qx!=='月'?[R.sigLine(c,'月','副代表')]:[]).map(ln).join('');
 $('moon').innerHTML=(a.prev[0]?ln({b:'剛過',t:`同${N[a.prev[0].b==='月'?a.prev[0].a:a.prev[0].b]}成${a.prev[0].an}（${at(a.prev[0].at)}），講之前發生嘅事。`}):'')+a.next.map((x,i)=>ln({b:i?'之後':'下一步',t:`同${N[x.b==='月'?x.a:x.b]}成${x.an}（${at(x.at)}）`,good:x.c==='g'?true:x.c==='b'?false:undefined})).join('')+ln({b:'轉星座',t:`${at(a.moonExit)}離開${W.SIGNS[c.p.月.sign]}`});
 const t=a.time;
 $('tim').innerHTML=t?ln({b:t.unit?`大約 ${t.n} ${t.unit}`:'時間難定',t:`${N[t.f]}仲差 ${t.deg.toFixed(1)}° 到正相位，落${t.type}、${t.mode}星座${t.unit?'，傳統以一度當一'+t.unit.replace('個',''):'，傳統講法係時間好長或者講唔準'}。`})+ln({b:'天上實際成相',t:at(t.at)}):'<p class="empty">冇直接成相位，所以推唔到應期。</p>';
 $('rad').innerHTML=a.rad.length?a.rad.map(ln).join('')+'<p class="note" style="margin-top:8px">有以上情況，傳統做法係判斷要保守，唔代表一定唔準。</p>':ln({b:'冇特別警告',t:'上升度數、月亮同土星都正常，可以照判。',good:true});
 bot.reset();
}
function text(){
 if(!cur)return'';const c=cur,a=ana,L=[`卜卦占星盤：${$('date').value} ${$('time').value}（UTC${tz>=0?'+':''}${tz}），${P.name()==='自訂'?`經度 ${c.lon} 緯度 ${c.lat}`:P.name()}，${c.day?'日':'夜'}盤`];
 L.push('上升點 '+W.fmt(c.asc),'天頂 '+W.fmt(c.mc),`宮頭（${{R:'Regiomontanus',P:'Placidus',W:'整宮制'}[c.sys]}）：`+c.cusps.map((x,i)=>`${i+1}宮 ${W.fmt(x)} 主星${N[R.house(c,i+1)]}`).join('、'));
 for(const k of W.P7){const q=c.p[k];L.push(`${N[k]} ${W.fmt(q.lon)} 第${q.house}宮 每日${q.speed.toFixed(2)}° ${q.tags.join('、')}（${q.score}）`)}
 L.push('',`事類：${a.topic}。自己＝${N[a.q1]}；所問之事＝第${a.h}宮主${N[a.qx]}`,`程式初步判斷：${a.word}。${a.head}`,...a.why.map(x=>x.b+'：'+x.t));
 L.push('月亮之後：'+(a.next.map(x=>`${N[x.b==='月'?x.a:x.b]}${x.s}（${at(x.at)}）`).join('、')||'月空')+`；${at(a.moonExit)}換座`);
 if(a.time)L.push(`應期：${a.time.unit?`約 ${a.time.n} ${a.time.unit}`:'難定'}；實際成相 ${at(a.time.at)}`);
 if(a.find)L.push(...a.find.map(x=>x.b+'：'+x.t));
 if(a.rad.length)L.push('注意：'+a.rad.map(x=>x.b+'，'+x.t).join(''));
 return L.join('\n');
}
const SYS=`你係一位精通卜卦占星（Horary）嘅占星師，跟 William Lilly《基督教占星學》傳統：七粒傳統行星、五種主要相位、廟旺三分界面。請用香港粵語書面語（繁體中文）回答，術語要簡單解釋。
解盤要求：
1. 先用一兩句直接答問題，同埋最關鍵嘅原因。
2. 講代表星：自己同所問之事各由邊粒星代表，力量點，互相有冇接納。
3. 講完成方式：直接相位、傳光、聚光，有冇阻隔、逆行反悔、月空。
4. 應期：講大約時間同推斷原因。
5. 實際建議：具體可以點做、要避乜。
程式嘅初步判斷只係簡化規則，你要自己覆核，唔同意就講明原因。如果問題同所揀宮位唔夾，要講明應該睇邊個宮。
感情問題唔好假設伴侶性別。健康只講養生提示，唔好作診斷。唔好預言壽命、死亡或者絕症。財運唔好當成投資建議。
只根據提供嘅盤推斷，唔好改動或者虛構行星位置同相位。唔確定嘅地方講明。最後一句提醒：術數只供參考，重大決定要結合實際情況。`;
const bot=West.ai({sys:SYS,act:'解盤',text,label:()=>$('q').value.trim()||ana.topic,prompt:()=>cur?`【問題】${$('q').value.trim()||`（未有具體問題，請就${ana.topic}作整體分析）`}\n\n【星盤】\n${text()}`:''});
const H=West.list(HK,'hist',x=>`${esc(x.q||'（未填問題）')}<small>${esc(x.date)} ${esc(x.time)}　${esc(x.cat)}　${esc(x.r||'')}</small>`,x=>{put(x);if(draw())West.go()},'㩒「起盤」就會記低問題同結果。');
$('f').addEventListener('submit',e=>{e.preventDefault();if(!draw())return;keep();if(!H.add({...get(),r:ana.word,t:Date.now()},(a,b)=>['q','date','time','cat','place'].every(k=>a[k]===b[k])))$('msg').textContent='呢個瀏覽器存唔到紀錄';West.go()});
$('now').addEventListener('click',()=>{P.now();draw()});
$('cat').addEventListener('change',()=>{keep();if(cur)render()});
['date','time','sys','lon','lat','tz'].forEach(i=>$(i).addEventListener('change',()=>{keep();draw()}));
const boot=d=>{const s=rd(SK,null);if(s)put(s);else P.apply();if(d?.date)put(d);else P.now();draw()};
window.claude?.hot?.snapshot?.(get);
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
