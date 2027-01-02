// 占星本命盤頁面
{
const {$,esc,rd,wr,pad}=West,W=Astro,R=NatalRules,FK='natal-form',HK='natal-charts';
const P=West.placeUI();
const ALL=[...W.P10,'北'];
const IDS=['nm','date','time','acc','t1','t2','sys','lon','lat','tz'];
let cur=null,asp=[],cer=null,ana=null,trs=[],acc=1,win=[0,0];
$('cat').innerHTML=Object.keys(R.TOPICS).map(k=>`<option>${k}</option>`).join('');
const mode=()=>{acc=+$('acc').value;$('L1').hidden=acc!==1;$('L2').hidden=acc!==2};
const get=()=>{const o={place:P.name()};IDS.forEach(i=>o[i]=$(i).value);return o};
const put=o=>{IDS.forEach(i=>{$(i).value=o[i]??(i==='acc'?'1':i==='sys'?'P':'')});P.set(o);mode()};
const now=new Date();$('from').value=`${now.getFullYear()}-${pad(now.getMonth()+1)}`;
const ln=x=>`<p class="ln2"><b class="${x.c==='g'?'ok':x.c==='b'?'bad':''}">${x.b}</b>　${x.t}</p>`;
function draw(scroll){
 $('msg').textContent='';
 try{
  mode();
  if(!$('date').value)throw new Error('請填出生日期');
  let a,b;
  if(acc===1){if(!$('time').value)throw new Error('請填出生時間，或者揀「只知大約時段」')}
  else{
   if(acc===2&&(!$('t1').value||!$('t2').value))throw new Error('請填最早同最遲時間');
   const w=West.wall;a=acc===3?w($('date').value,'00:00'):w($('date').value,$('t1').value);b=acc===3?a+W.DAY-6e4:w($('date').value,$('t2').value);
   if(b<=a)throw new Error('最遲時間要遲過最早時間。跨過午夜就要分兩日排。');
   $('time').value=West.clock((a+b)/2);
  }
  const t=P.read(),mk=ms=>W.chart({ms,lat:t.lat,lon:t.lon,sys:$('sys').value,bodies:ALL});
  cur=mk(t.ms);cur.tz=t.tz;cer=acc===1?null:R.certainty(mk,a-t.tz*36e5,b-t.tz*36e5);
  asp=W.aspects(cur.p).filter(x=>!cer||cer.moonSpan<1||(x.a!=='月'&&x.b!=='月'));
  wr(FK,get());$('res').hidden=false;$('empty').hidden=true;render();
  if(scroll)West.go();return true;
 }catch(e){$('msg').textContent=e.message;return false}
}
const hm=ms=>West.clock(ms,cur.tz),runs=r=>r.length===1?`成段時間都係${W.SIGNS[r[0].v]}`:r.map(x=>`${W.SIGNS[x.v]}（${hm(x.a)} 至 ${hm(x.b)}）`).join('、');
function render(){
 $('warn').hidden=!cer;
 if(cer){
  const ok=ALL.filter(k=>cer.sign[k].length===1&&k!=='月'),hs=ALL.filter(k=>cer.house[k].length===1);
  $('warn').innerHTML=`<p><b>出生時間未準，以下用中間時間 ${hm(cur.ms)} 排，宮位同上升點先收埋。</b></p><p>可靠：${ok.map(k=>W.NAME[k]).join('、')}嘅星座。</p>${acc===2?`<p>上升星座：${runs(cer.asc)}</p><p>天頂：${runs(cer.mc)}</p>`:''}<p>月亮：${runs(cer.moon)}，範圍 ${W.fmt(cer.moonLo)} 至 ${W.fmt(cer.moonHi)}</p>${acc===2?`<p>${hs.length?'成段時間宮位都唔變：'+hs.map(k=>`${W.NAME[k]}第 ${cer.house[k][0]} 宮`).join('、'):'冇行星嘅宮位可以確定'}。</p>`:''}`;
 }
 $('wheel').innerHTML=W.wheel(cur,asp,{noHouse:!!cer});
 const row=(n,l,x,d)=>`<tr><td><b class="e${W.sign(l)%4}">${n}</b></td><td>${W.fmt(l)}</td><td>${x}</td><td>${d}</td></tr>`;
 $('tab').innerHTML=`<tr><th>星</th><th>位置</th><th>${cer?'':'宮'}</th><th>狀態</th></tr>`+(cer?'':row('上升點',cur.asc,'1','')+row('天頂',cur.mc,cur.sys==='P'||cur.sys==='R'?'10':W.houseOf(cur.mc,cur.cusps),''))+ALL.map(k=>{const q=cur.p[k];return row(W.NAME[k],q.lon,cer?'':q.house,[R.digOf(k,q.sign),q.retro?'逆行':''].filter(Boolean).join(' '))}).join('');
 const sg=(n,s,t)=>ln({b:`${n}${W.SIGNS[s]}`,t:`${t}：${R.SG[s][0]}。長處係${R.SG[s][1]}，要留意${R.SG[s][2]}。`});
 $('core').innerHTML=sg('太陽',cur.p.日.sign,'核心')+(cer&&cer.moon.length>1?ln({b:'月亮未定',t:'要有較準時間先分到係邊個星座。'}):sg('月亮',cur.p.月.sign,'內心'))+(cer?'':sg('上升',W.sign(cur.asc),'畀人印象'));
 const b=R.balance(cur);
 $('bal').innerHTML=`<p class="ln2">${W.EL.map((n,i)=>`<b class="e${i}">${n} ${b.e[i]}</b>`).join('　')}　｜　${W.MODE.map((n,i)=>`${n} ${b.m[i]}`).join('　')}</p>`+b.e.map((n,i)=>n>=5?ln({b:W.EL[i]+'多',t:`偏重${R.ET[i]}。`}):n===0?ln({b:'缺'+W.EL[i],t:`${R.ET[i]}要刻意培養。`}):'').join('');
 $('pat').innerHTML=R.patterns(cur,asp).map(ln).join('');
 $('asp').innerHTML=asp.map(x=>ln(R.aspLine(x))).join('');
 topic();
}
function topic(){
 ana=R.topic(cur,asp,$('cat').value,!!cer);$('tn').textContent=ana.note;$('an').innerHTML=ana.lines.map(ln).join('');flow();bot.reset();
}
function pts(){const o={};for(const k of W.P10)if(!(k==='月'&&cer&&cer.moonSpan>4))o[k]=cur.p[k].lon;if(!cer){o.升=cur.asc;o.頂=cur.mc}return o}
const D=ms=>West.day(ms,-new Date(ms).getTimezoneOffset()/60);
function flow(){
 const m=/^(\d{4})-(\d\d)$/.exec($('from').value);if(!m){$('tl').innerHTML='<p class="empty">請揀開始月份。</p>';trs=[];return}
 const y=+m[1],mo=+m[2]-1,a=+new Date(y,mo,1),b=+new Date(y,mo+12,1);win=[a,b];
 const all=W.transits(pts(),a,b),w=$('flt').value;
 trs=all.filter(t=>w==='a'||ana.keys.includes(t.n));
 const pc=x=>((x-a)/(b-a)*100).toFixed(2);
 $('tl').innerHTML=trs.length?`<div class="mo">${Array.from({length:12},(_,i)=>`<span>${(mo+i)%12+1}月</span>`).join('')}</div><div class="tl">${trs.map(t=>`<div class="tr"><p><b class="${t.c==='g'?'ok':t.c==='b'?'bad':''}">行運${W.NAME[t.k]}${t.s}本命${W.NAME[t.n]}</b>　${R.trText(t)}</p><div class="bar">${t.spans.map(([x,z])=>`<i class="${t.c}" style="left:${pc(x)}%;width:${(pc(z)-pc(x)).toFixed(2)}%"></i>`).join('')}${t.exact.map(x=>`<u style="left:${pc(x)}%"></u>`).join('')}</div><small>${when(t)}</small></div>`).join('')}</div>`:`<p class="empty">呢十二個月，同「${esc(ana.name)}」有關嘅位置冇慢行星到位，屬於平穩期。可以揀「全部」睇其他。</p>`;
}
const when=t=>`${t.spans.map(([x,z],i)=>`${i===0&&t.openL?'之前已開始':D(x)} 至 ${i===t.spans.length-1&&t.openR?'之後仍然持續':D(z)}`).join('；')}。${t.exact.length?'最準：'+t.exact.map(D).join('、'):`未到最準，最近差 ${t.min.toFixed(1)}°`}${t.n==='月'&&cer&&cer.moonSpan>.5?'（出生時間未準，日期係約數）':''}`;
function text(){
 if(!cur)return'';
 const L=[`西洋占星本命盤（回歸黃道${cer?'':'，'+{P:'Placidus',W:'整宮制',E:'等宮制',R:'Regiomontanus'}[cur.sys]+' 宮位'}）`,`出生：${$('date').value} ${acc===1?$('time').value:acc===2?`${$('t1').value} 至 ${$('t2').value} 之間`:'時間不詳'}（UTC${cur.tz>=0?'+':''}${cur.tz}），${P.name()==='自訂'?`經度 ${cur.lon} 緯度 ${cur.lat}`:P.name()}`];
 if(cer)L.push('出生時間未準：唔好用宮位、上升點、天頂作判斷。',acc===2?'上升星座可能：'+runs(cer.asc):'','月亮：'+runs(cer.moon));
 else L.push('上升點 '+W.fmt(cur.asc),'天頂 '+W.fmt(cur.mc),'宮頭：'+cur.cusps.map((c,i)=>`${i+1}宮 ${W.fmt(c)}`).join('、'));
 for(const k of ALL){const q=cur.p[k];L.push(`${W.NAME[k]} ${W.fmt(q.lon)}${cer?'':` 第${q.house}宮`}${q.retro?' 逆行':''} ${R.digOf(k,q.sign)}`.trim())}
 L.push('','本命相位：'+asp.map(x=>`${W.NAME[x.a]}${x.s}${W.NAME[x.b]}（差${x.orb.toFixed(1)}°）`).join('、'),'',`事類：${ana.name}`,...ana.lines.map(x=>x.b+'：'+x.t));
 if(trs.length)L.push('',`行運（${D(win[0])} 起十二個月，差 1° 內）：`,...trs.map(t=>`行運${W.NAME[t.k]}${t.s}本命${W.NAME[t.n]}：${when(t)}`));
 return L.filter(x=>x!=null).join('\n');
}
const SYS=`你係一位精通西洋占星嘅解盤師，用現代心理占星配合傳統宮主星方法。請用香港粵語書面語（繁體中文）回答，術語要簡單解釋。
解盤要求：
1. 先用一兩句講結論同最關鍵嘅原因。
2. 本命：按事類睇相關宮位、宮主星、行星星座同相位，講長處同要留意嘅地方。
3. 行運：講未來十二個月邊段時間較順、邊段較緊，用返提供嘅日期。
4. 實際建議：具體可以點做、要避乜。
如果資料寫明出生時間未準，就唔好用宮位、上升點、天頂推斷，並且提醒月亮位置可能有偏差。
感情問題唔好假設伴侶性別。健康只講養生提示，唔好作診斷。唔好預言壽命、死亡或者絕症。財運唔好當成投資建議。
只根據提供嘅星盤推斷，唔好改動或者虛構行星位置、相位同日期。唔確定嘅地方講明。最後一句提醒：術數只供參考，重大決定要結合實際情況。`;
const bot=West.ai({sys:SYS,act:'解盤',text,label:()=>$('q').value.trim()||ana.name,prompt:()=>cur?`【問題】${$('q').value.trim()||`（未有具體問題，請就${ana.name}同未來十二個月行運作整體分析）`}\n\n【星盤】\n${text()}`:''});
$('acc').addEventListener('change',()=>{if($('acc').value==='2'&&$('time').value&&!$('t1').value){const m=West.wall('2000-01-01',$('time').value),c=x=>West.clock(Math.min(Math.max(x,Date.UTC(2000,0,1)),Date.UTC(2000,0,1,23,59)));$('t1').value=c(m-36e5);$('t2').value=c(m+36e5)}mode()});
$('cat').addEventListener('change',()=>{wr('natal-cat',$('cat').value);if(cur)topic()});
['from','flt'].forEach(i=>$(i).addEventListener('change',()=>{if(cur){flow();bot.reset()}}));
$('f').addEventListener('submit',e=>{e.preventDefault();draw(true)});
const H=West.list(HK,'hist',x=>`${esc(x.nm||'未命名')}<small>${esc(x.date)} ${x.acc==='3'?'時間不詳':x.acc==='2'?`${esc(x.t1)} 至 ${esc(x.t2)}`:esc(x.time)} ${esc(x.place)}</small>`,x=>{put(x);draw(true)},'未有儲存。命盤只會存喺呢部機。');
$('save').addEventListener('click',()=>{if(draw(false))$('msg').textContent=H.add(get(),(a,b)=>JSON.stringify(a)===JSON.stringify(b))?'已儲存':'呢個瀏覽器存唔到'});
// 手機版同紫微、八字共用瀏覽器儲存，可以直接帶入
const solar=x=>{if(!x.lunar)return x.date;if(!window.Lunar)return null;try{const s=Lunar.fromYmd(+x.ly,x.lp?-x.lm:+x.lm,+x.ld).getSolar();return `${s.getYear()}-${pad(s.getMonth())}-${pad(s.getDay())}`}catch(e){return null}};
function imp(){const l=rd('ziwei-charts',[]).filter(x=>x&&x.time&&solar(x));$('impBox').hidden=!l.length;$('imp').innerHTML=l.map((x,i)=>`<div class="hr"><button type="button" data-i="${i}">${esc(x.nm||'未命名')}<small>${esc(solar(x))} ${esc(x.time)} ${esc(x.place||'')}</small></button></div>`).join('');$('imp').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=l[+b.dataset.i];put({nm:x.nm,date:solar(x),time:x.time,place:x.place,lon:x.lon,tz:x.tz});if(!draw(true)&&$('lat').value==='')$('more').open=true}}
imp();window.addEventListener('qimen-restored',imp);
const boot=d=>{const c=rd('natal-cat','');if(R.TOPICS[c])$('cat').value=c;const o=d?.date?d:rd(FK,null);if(o){put(o);draw(false)}else P.apply();if(d?.q)$('q').value=d.q};
window.claude?.hot?.snapshot?.(()=>({...get(),q:$('q').value}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
