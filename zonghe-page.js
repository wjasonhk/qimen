// 綜合批算頁面
{
const {$,esc,rd,wr,PLACES}=West,Z=Zonghe,HK='zonghe-history',SK='zonghe-set',BK='zonghe-birth';
const LAST=PLACES.length-1,PAGE={qm:'奇門起盤',ly:'易經占卜',lr:'大六壬',ho:'卜卦占星',fx:'玄空飛星',ze:'擇日通勝'};
const href=k=>[...document.querySelectorAll('nav a')].find(a=>a.textContent===PAGE[k])?.getAttribute('href')||'#',link=(k,t)=>`<a href="${esc(href(k))}"${/^https/.test(href(k))?' target="_top"':''}>${t}</a>`;
let manual=false,cur=null,res=null,bgr=[],force=false; // manual：用家自己改過時間
const P=West.placeUI(()=>keep(),West.home());
$('cat').innerHTML='<option value="">自動判斷</option>'+Object.keys(Z.TOPICS).map(k=>`<option>${k}</option>`).join('');
// 六爻：由初爻擲起
const YN=['初爻','二爻','三爻','四爻','五爻','上爻'];
$('yao').innerHTML=[0,1,2,3,4,5].map(i=>`<label>${YN[i]}<select id="y${i}"><option value="">未擲</option><option value="9">三正　老陽 9</option><option value="8">二正一反　陰 8</option><option value="7">一正二反　陽 7</option><option value="6">三反　老陰 6</option></select></label>`).join('');
const yao=()=>[0,1,2,3,4,5].map(i=>$('y'+i).value),clrYao=()=>[0,1,2,3,4,5].forEach(i=>$('y'+i).value='');
$('yclr').addEventListener('click',clrYao);
const keep=()=>wr(SK,{place:P.name(),lon:$('lon').value,lat:$('lat').value,tz:$('tz').value});
const tsum=()=>{$('tsum').textContent=manual?`用 ${$('date').value} ${$('time').value} 起盤`:`用發問嗰刻起盤，${P.name()}`};
['date','time'].forEach(i=>$(i).addEventListener('input',()=>{manual=true;tsum()}));
['place','lon','lat','tz'].forEach(i=>$(i).addEventListener('change',()=>{keep();if(!manual)P.now();tsum()}));
$('now').addEventListener('click',()=>{manual=false;P.now();tsum()});
const auto=()=>{const c=Z.classify($('q').value);$('cat').options[0].textContent=$('q').value.trim()?`自動判斷：${c.topic}`:'自動判斷'};
$('q').addEventListener('input',()=>{auto();$('again').hidden=true});

/* 出生資料（只存喺呢部機） */
$('bp').innerHTML=PLACES.map((p,i)=>`<option value="${i}"${i===LAST?' disabled':''}>${i===LAST?'自訂（由命盤帶入）':p[0]}</option>`).join('');
let extra=null; // 由命盤帶入嘅自訂經度、時區
const birth=()=>{
 const b={date:$('bd').value,time:$('bt').value,gd:$('bg').value,sure:$('bs').value==='1',place:PLACES[$('bp').value][0]};if(extra?.ts===false)b.ts=false;
 if(!b.date||!b.time)return b.date||b.time?{part:true}:null;
 if(+$('bp').value===LAST)return{...b,lon:extra?.lon??'',lat:extra?.lat??'',tz:extra?.tz??''};
 const p=PLACES[$('bp').value];return{...b,lon:p[1],lat:p[2],tz:West.zoneOffset(p[3],West.wall(b.date,b.time))};
};
const putB=b=>{$('bd').value=b?.date||'';$('bt').value=b?.time||'';$('bg').value=b?.gd==='女'?'女':'男';$('bs').value=b?.sure?'1':'0';const i=PLACES.findIndex(p=>p[0]===b?.place);$('bp').value=i<0?0:i;extra=b?{lon:b.lon,lat:b.lat,tz:b.tz,ts:b.ts}:null};
const keepB=()=>{const b=birth();if(b?.part)return;try{b?wr(BK,b):localStorage.removeItem(BK)}catch(e){}};
['bd','bt','bg','bs','bp'].forEach(i=>$(i).addEventListener('change',()=>{keepB();if(res)back()}));
$('bclr').addEventListener('click',()=>{putB(null);$('sv').value='';keepB();if(res)back()});
const saved=()=>{const l=rd('ziwei-charts',[]);$('svL').hidden=!l.length;$('sv').innerHTML='<option value="">揀命盤</option>'+l.map((x,i)=>`<option value="${i}">${esc(x.nm||'未命名')}　${esc(x.lunar?`農曆 ${x.ly}-${x.lm}-${x.ld}`:x.date)} ${esc(x.time)}</option>`).join('')};
$('sv').addEventListener('change',()=>{
 const x=rd('ziwei-charts',[])[$('sv').value];if(!x)return;let date=x.date;
 if(x.lunar)try{const d=Bazi.lunarToSolar(+x.ly,+x.lm,+x.ld,!!x.lp);date=`${d.year}-${West.pad(d.month)}-${West.pad(d.day)}`}catch(e){return}
 putB({date,time:x.time,gd:x.gd,sure:$('bs').value==='1',place:x.place,lon:x.lon,lat:'',tz:x.tz,ts:x.ts});keepB();if(res)back();
});

/* 顯示 */
const cl=g=>g===true?'ok':g===false?'bad':'',ln=x=>`<p class="ln2"><b class="${cl(x.good)}">${esc(x.b)}</b>　${esc(x.t)}</p>`;
const V=d=>d>0?'v1':d<0?'v3':'v2';
function show(o){
 cur=o;res=Z.cast(o);const s=res.sum;
 $('res').hidden=false;
 $('qq').textContent=o.q||'（未填問題）';
 $('meta').textContent=`事類：${o.topic}　${o.date} ${o.time}　${o.place}${res.pillars?`　${res.pillars.day}日 ${res.pillars.hour}時`:''}　六爻${o.own?'自己擲':'程式代擲'}`;
 $('vd').innerHTML=`<b class="v${s.cls}">${s.word}</b>`;$('vt').textContent=s.t;
 $('tally').innerHTML=[['睇順',s.g,'v1'],['中性',s.n,'v2'],['睇阻',s.b,'v3']].map(([n,l,c])=>`<div class="${l.length?'has':''}"><small>${n} ${l.length}</small>${l.map(m=>`<b class="${c}">${m.name}</b>`).join('')}</div>`).join('');
 const hs=[...Z.hints(o.q)];if(o.topic==='健康')hs.push('唔舒服就要睇醫生，唔好等占卜結果。');if(o.topic==='投資股票')hs.push('呢個唔係投資建議。入市要睇基本面同風險承受力，記住設止蝕。');if(o.topic==='官非爭執')hs.push('法律問題要問律師，期限唔好拖。');
 $('hint').innerHTML=hs.map(t=>`<p class="tip" style="margin-top:12px">${esc(t)}</p>`).join('');
 $('ms').innerHTML=res.ms.map(m=>`<section><h2>${m.name}<span class="${m.err?'':V(m.dir)}">${m.err?'計唔到':esc(m.word)}</span></h2>${m.err?`<p>${esc(m.err)}</p>`:`<p class="hd">${esc(m.head)}</p>${m.why.map(ln).join('')}<details><summary>完整盤面</summary><pre>${esc(m.text)}</pre></details>`}${link(m.page,`去${PAGE[m.page]}頁`)}</section>`).join('');
 $('ta').innerHTML=res.tarot.cards.map(c=>ln({b:`${c.pos}：${c.name}`,t:c.t+'。'})).join('');
 $('ti').innerHTML=(res.both.length?ln({b:'兩邊都提到',t:`六爻同大六壬都指向${res.both.join('、')}日，可以多加留意。`}):'')+res.ms.filter(m=>m.time.length).map(m=>ln({b:m.name,t:m.time.join('；')+'。'})).join('')+'<p class="note" style="margin-top:8px">短事睇日，長事可以用同一個地支睇月份。</p>';
 const d=Z.days(res.T,new Date());$('dyS').hidden=!d;
 if(d){$('dyn').innerHTML=`未來六十日，通勝宜「${d.purpose}」嘅日子。未計你嘅生肖同時辰，詳細可以${link('ze','去擇日通勝')}。${res.T.fx?`想睇屋嘅風水，可以${link('fx','去玄空飛星')}。`:''}`;$('dy').innerHTML=d.list.map(x=>`<div><b>${x.key.slice(5).replace('-','月').replace(/^0/,'').replace('月0','月')}日（${x.week}）</b>${x.best?'<span class="v1">首選</span>':'可用'}　沖${x.chong}</div>`).join('')||'<p class="empty">未來六十日未見合用日子。</p>'}
 bot.reset();bgr=[];$('bgS').hidden=true;setTimeout(back,30);
}
function back(){const b=birth();bgr=[];$('bgS').hidden=!b;if(!b||!res)return;if(b.part||b.tz===''||b.tz==null||b.lon===''){$('bgl').innerHTML='<p class="empty">請填齊出生日期、時間同地點。</p>';return}bgr=Z.background(b,res.T,new Date());$('bgl').innerHTML=bgr.map(ln).join('')}

/* 紀錄：同一條問題會用返當時嘅盤，唔會重新起過 */
const open=x=>{const o={...x,topic:Z.TOPICS[x.topic]?x.topic:'其他'};$('q').value=o.q||'';$('cat').value=o.topic;$('again').hidden=true;$('msg').textContent='';try{show(o);$('res').scrollIntoView()}catch(e){$('msg').textContent='呢個紀錄開唔到：'+e.message}};
const H=West.list(HK,'hist',x=>`${esc(x.q||'（未填問題）')}<small>${esc(x.date)} ${esc(x.time)}　${esc(x.topic||'')}　${esc(x.r||'')}</small>`,open,'㩒「批算」就會記低問題同當時起嘅盤。');
const norm=s=>String(s||'').replace(/[\s？?！!。，,、]/g,'').toLowerCase();
function submit(){
 $('msg').textContent='';const q=$('q').value.trim();
 if(!q){$('msg').textContent='請先寫低你想問嘅問題。';$('q').focus();return}
 const ys=yao(),own=ys.every(Boolean);if(!own&&ys.some(Boolean)){$('msg').textContent='六爻未揀齊。揀齊六爻，或者㩒「清除」由程式代擲。';$('d2').open=true;return}
 const old=rd(HK,[]).find(x=>norm(x.q)===norm(q)&&Date.now()-x.t<30*864e5);
 if(old&&!force){$('again').hidden=false;$('again').innerHTML=`呢條問題你喺 ${esc(old.date)} ${esc(old.time)} 問過，結果係「${esc(old.r)}」。傳統講法係一事不二占，情況冇變就睇返上次嘅盤。<div class="btns"><button type="button" id="aOld">睇返上次</button><button type="button" id="aNew">情況變咗，再問</button></div>`;
  $('aOld').onclick=()=>open(old);$('aNew').onclick=()=>{force=true;submit()};return}
 force=false;$('again').hidden=true;
 if(!manual)P.now();let t;try{t=P.read()}catch(e){$('msg').textContent=e.message;$('d1').open=true;return}
 const topic=$('cat').value||Z.classify(q).topic;
 const o={q,topic,short:/短炒|短線|即日|day ?trade/i.test(q),date:$('date').value,time:$('time').value,place:P.name(),lon:t.lon,lat:t.lat,tz:t.tz,vals:own?ys.map(Number):Z.toss(),own,cards:Z.draw(),t:Date.now()};
 try{show(o)}catch(e){$('msg').textContent='起盤失敗：'+e.message;return}
 if(!H.add({...o,r:res.sum.word},(a,b)=>a.t===b.t))$('msg').textContent='呢個瀏覽器存唔到紀錄';
 clrYao();$('res').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
}
$('f').addEventListener('submit',e=>{e.preventDefault();submit()});
// 改事類：用返同一個盤重新判斷
$('cat').addEventListener('change',()=>{if(!cur||$('q').value.trim()!==cur.q)return;const o={...cur,topic:$('cat').value||Z.classify(cur.q).topic};show(o);H.add({...o,r:res.sum.word},(a,b)=>a.t===b.t)});

const SYS=`你係一位熟悉時家奇門（轉盤、拆補）、六爻納甲、大六壬、卜卦占星同塔羅嘅占卜師，而家要將幾個盤合參。請用香港粵語書面語（繁體中文）回答，術語要簡單解釋。
要求：
1. 先用一兩句直接答問題，講明把握有幾大。
2. 逐個方法講一至兩句：佢睇順定睇阻，最關鍵嘅一個理由。程式嘅初步判斷係簡化規則，你要自己覆核，唔同意就講明原因。
3. 講一致同矛盾：邊啲方法講同一件事，邊啲相反，相反嘅可能係講緊事情唔同階段或者唔同面向。唔好將分數平均，唔好淨係揀好聽嗰個，亦唔好將一致當做證明。如果真係冇結論就直接講。
4. 應期：比較各方法提到嘅日子同月份，有重疊就指出。
5. 實際建議：具體可以點做、要避乜，同埋有咩現實資料要先查清楚。
長線背景只當大環境，唔好用嚟推翻一事一占嘅盤；寫明時辰未定嘅項目唔好用。
感情問題唔好假設伴侶性別。健康只講養生提示，唔好作診斷，要提醒睇醫生。唔好預言壽命、死亡或者絕症。財運同股票唔好當成投資建議，要提風險。
只根據提供嘅盤面推斷，唔好改動或者虛構。最後一句提醒：術數只供參考，重大決定要結合實際情況。`;
const text=()=>res?Z.toText(cur,res,bgr):'';
const bot=West.ai({sys:SYS,act:'合參',text,label:()=>cur?.q||'',prompt:()=>res?`以下係同一條問題喺同一刻起嘅幾個盤。\n\n${text()}`:''});

const boot=d=>{
 const s=rd(SK,null);if(s?.place)P.set(s);else P.apply();
 putB(rd(BK,null));saved();P.now();
 if(d?.q)$('q').value=d.q;if(d?.cat)$('cat').value=d.cat;if(d?.manual){manual=true;$('date').value=d.date;$('time').value=d.time;P.syncTz()}
 d?.ys?.forEach((v,i)=>{$('y'+i).value=v});
 auto();tsum();if(d?.cur)show(d.cur);
};
window.claude?.hot?.snapshot?.(()=>({q:$('q').value,cat:$('cat').value,manual,date:$('date').value,time:$('time').value,ys:yao(),cur}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
window.addEventListener('qimen-restored',saved);
}
