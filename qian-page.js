// 求籤、擲聖杯、查籤頁面
{
const {$,esc,rd,wr}=West,Q=Qian,SK='qian-set',HK='qian-history';
const NOTE={draw:'諗清楚一件事，搖出一支籤，再擲杯問係咪呢支。唔係聖杯就要重新搖過。',cast:'問一條可以答「係」或者「唔係」嘅問題。',find:'已經喺廟宇求咗籤，輸入籤號就可以睇返籤文同解釋。'};
const GO={draw:'開始搖籤',cast:'擲杯',find:'睇籤文'},PH={draw:'例如：今年應唔應該轉工？',cast:'例如：呢個星期簽約好唔好？',find:'例如：求籤嗰陣問嘅事'};
$('cat').innerHTML=Object.entries(Q.CATS).map(([k,c])=>`<option value="${k}">${c.n}</option>`).join('');
const OUT='M14 74C10 34 46 10 88 20C98 23 100 32 90 34C58 38 46 52 44 82C43 98 17 96 14 74Z';
const cup=(v,c)=>`<div class="cup ${c}"><svg viewBox="0 0 108 108" aria-hidden="true"><path class="${v?'cp-o':'cp-f'}" stroke-width="3" d="${OUT}"/><path class="${v?'cp-h':'cp-g'}" stroke-width="${v?5:2}" stroke-linecap="round" d="${v?'M25 70C25 44 48 28 76 27':'M21 76C18 42 48 20 84 26M36 80C38 50 52 36 80 29'}"/></svg></div>`;
$('tube').innerHTML=[14,30,46,62,78,94,110].map((x,i)=>`<i style="left:${x}px;transform:rotate(${(i-3)*4}deg)"></i>`).join('')+'<div class="body">靈籤</div>';
const still=matchMedia('(prefers-reduced-motion:reduce)'),wait=ms=>new Promise(r=>setTimeout(r,still.matches?0:ms));
// cur：現時結果。no 籤號，ok 已確認，cups 係呢支籤擲過嘅杯，tries 係之前唔準嘅籤數
let mode='draw',cur=null,busy=false,token=0;
const blank=()=>({k:mode,no:null,ok:false,cups:[],need:+$('need').value,n:+$('tm').value,tries:0,t:null,dt:''});
const keep=()=>wr(SK,{m:mode,cat:$('cat').value,need:$('need').value,tm:$('tm').value});
const full=()=>!!cur&&(cur.k==='cast'?cur.cups.length===cur.n:cur.ok);
const acts=l=>{$('act').innerHTML='';for(const [t,fn,go] of l){const b=document.createElement('button');b.type='button';b.textContent=t;if(go)b.className='go';b.addEventListener('click',()=>{if(!busy)fn()});$('act').append(b)}};
const say=(a,b='')=>{$('say').textContent=a;$('sub').textContent=b};
const pair=c=>{$('cups').innerHTML=cup(c?c[0]:0,'l')+cup(c?c[1]:1,'r')};
const res=c=>Q.cupOf(c[0],c[1]);
function trail(){$('tr').innerHTML=cur&&cur.cups.length>1?cur.cups.map((c,i)=>`<li>第 ${i+1} 次：${Q.CUP[res(c)].n}</li>`).join(''):''}
function slip(){
 const s=Q.STICKS[cur.no-1],c=Q.CATS[$('cat').value],x=Q.xian(s),hit=x.filter(o=>o.k.includes(c.k));
 $('slip').innerHTML=`<div class="poem">${s.poem.map(p=>`<span>${p}</span>`).join('')}</div><div><span class="lvl l${s.lv}">${s.level}籤</span><h2>第${s.no}籤　${s.name}</h2><p>${s.story}</p></div>`;
 $('plain').innerHTML=`<p class="ln2"><b>提示</b>　${s.tip}</p><p class="ln2"><b>${c.n}</b>　${hit.length?`仙機話「${hit.map(o=>o.t).join('；')}」。`:'仙機冇直接講呢方面，以籤詩同上面嘅提示為主。'}${s.lv===4?'下下籤係提醒你小心同收斂，唔代表事情冇得改變。':''}</p>`;
 $('xian').innerHTML=x.map(o=>`<p class="ln2${o.k.includes(c.k)?' hit':''}"><b>${o.n||'總論'}</b>　${o.t}</p>`).join('');
}
function view(){
 const f=full(),cast=mode==='cast';
 $('tube').hidden=cast||f||!!(cur&&cur.no&&cur.need);$('cups').hidden=!(cast||cur&&cur.cups.length||cur&&cur.no&&cur.need&&!f)||mode==='find';
 $('stage').hidden=mode==='find';
 $('done').hidden=cast||!f;$('ai').hidden=!f;$('aiT').textContent=cast?'AI 解讀':'AI 解籤';
 if(!cur){acts([]);$('tr').innerHTML='';if(cast)pair();say(cast?'諗住條問題，再擲杯':'誠心默念問題，再搖籤')}
 trail();if(f&&!cast)slip();bot.reset();
}
function stop(){token++;busy=false;$('tube').classList.remove('shake');$('cups').classList.remove('toss');$('start').disabled=false}
function fresh(){stop();cur=null;$('msg').textContent='';view()}
function setMode(m){mode=m;document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));$('mn').textContent=NOTE[m];$('start').textContent=GO[m];$('q').placeholder=PH[m];$('needL').hidden=m!=='draw';$('noL').hidden=m!=='find';$('tmL').hidden=m!=='cast';$('catL').hidden=m==='cast'}
const H=West.list(HK,'hist',x=>{const s=Q.STICKS[x.no-1];return `${esc(x.q||'（未填問題）')}<small>${esc(x.dt||'')}　${x.k==='cast'?'擲杯：'+x.cups.map(c=>Q.CUP[res(c)].n).join('、'):`第${s.no}籤 ${s.level} ${s.name}`}</small>`},x=>{stop();setMode(x.k);$('q').value=x.q||'';if(Q.CATS[x.cat])$('cat').value=x.cat;if(x.k==='find')$('no').value=x.no;cur={...blank(),k:x.k,no:x.no,ok:x.k!=='cast',cups:(x.cups||[]).map(c=>[...c]),n:(x.cups||[]).length,need:x.need??1,tries:x.tries||0,t:x.t,dt:x.dt};$('msg').textContent='';finish(true);West.go()},'求完籤或者擲完杯就會自動記低。');
function log(){
 const n=Date.now(),o=-new Date().getTimezoneOffset()/60;cur.t??=n;cur.dt||=`${West.day(n,o)} ${West.clock(n,o)}`;
 const x={k:cur.k,q:$('q').value.trim(),cups:cur.cups,dt:cur.dt,t:cur.t};if(cur.k!=='cast')Object.assign(x,{no:cur.no,cat:$('cat').value,need:cur.need,tries:cur.tries});
 if(!H.add(x,(a,b)=>a.t===b.t))$('msg').textContent='呢個瀏覽器存唔到紀錄';
}
function finish(old){
 view();
 if(cur.k==='cast'){pair(cur.cups.at(-1));const v=Q.verdict(cur.cups.map(res));say(`${cur.n===1?Q.CUP[res(cur.cups[0])].n+'：':''}${v[0]}`,(cur.n===1?Q.CUP[res(cur.cups[0])].d:'')+v[1]);acts([])}
 else{if(cur.cups.length)pair(cur.cups.at(-1));say(cur.k==='draw'?`第${cur.no}籤${cur.cups.length?'，已得聖杯':''}`:'',cur.tries?`之前有 ${cur.tries} 支籤擲唔到聖杯。`:'');acts([])}
 if(!old)log();
}
async function shake(){
 if(busy)return;const tries=cur&&!cur.ok?cur.tries:0;
 stop();cur=blank();cur.tries=tries;busy=true;const me=token;$('start').disabled=true;view();
 say('搖緊籤筒…');$('tube').classList.add('shake');West.go();await wait(1400);if(me!==token)return;
 stop();cur.no=Q.draw();
 if(!cur.need){cur.ok=true;finish();return}
 view();pair();say(`搖出第${cur.no}籤`,`擲杯問清楚係咪呢支${cur.need===3?'，要連續三次聖杯':''}。`);acts([['擲杯',toss,true]]);
}
async function toss(){
 if(busy||!cur||full())return;busy=true;const me=token;$('start').disabled=true;$('act').innerHTML='';
 const c=Q.cast();say('擲緊杯…');$('cups').classList.remove('toss');void $('cups').offsetWidth;$('cups').classList.add('toss');
 await wait(400);if(me!==token)return;pair([c.a,c.b]);await wait(350);if(me!==token)return;
 stop();cur.cups.push([c.a,c.b]);trail();
 if(cur.k==='cast'){if(full()){finish();return}say(Q.CUP[c.r].n,Q.CUP[c.r].d);acts([[`擲第 ${cur.cups.length+1} 次`,toss,true]]);return}
 if(c.r==='s'){if(cur.cups.length>=cur.need){cur.ok=true;finish();return}say('聖杯',`仲要 ${cur.need-cur.cups.length} 次聖杯。`);acts([['再擲',toss,true]]);return}
 cur.tries++;say(Q.CUP[c.r].n,`第${cur.no}籤唔係呢支。${cur.tries>=3?'已經試咗幾次，可以停一停，諗清楚問題，或者改日再問。':'靜一靜，再搖過。'}`);acts([['重新搖籤',shake,true]]);
}
$('f').addEventListener('submit',e=>{e.preventDefault();if(busy)return;$('msg').textContent='';
 if(mode==='draw'){if(cur?.ok)cur=null;shake()}
 else if(mode==='cast'){cur=blank();view();West.go();toss()}
 else{const v=$('no').value.trim(),n=+v;if(!v||!Number.isInteger(n)||n<1||n>100){$('msg').textContent='請輸入 1 至 100 嘅籤號';return}stop();cur=blank();cur.no=n;cur.ok=true;finish();West.go()}});
document.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{setMode(b.dataset.m);keep();fresh()}));
['need','tm'].forEach(i=>$(i).addEventListener('change',()=>{keep();fresh()}));
$('cat').addEventListener('change',()=>{keep();if(full()&&mode!=='cast'){slip();bot.reset();log()}});
// 求完先補寫或者改問題，紀錄跟住更新
$('q').addEventListener('change',()=>{if(full()){bot.reset();log()}});
const text=()=>{
 if(!full())return'';
 if(cur.k==='cast')return['擲聖杯',...cur.cups.map((c,i)=>`第${i+1}次：${Q.CUP[res(c)].n}（${Q.CUP[res(c)].d.replace('。','')}）`),'總結：'+Q.verdict(cur.cups.map(res)).join('。')].join('\n');
 const s=Q.STICKS[cur.no-1];
 return[`黃大仙靈籤 第${s.no}籤（${s.level}）${s.name}`,'籤詩：'+s.poem.join('，')+'。','仙機：'+s.xian.join('，')+'。','典故：'+s.story,'提示：'+s.tip,...(cur.cups.length?['擲杯確認：'+cur.cups.map(c=>Q.CUP[res(c)].n).join('、')]:[])].join('\n');
};
const SYS=`你係一位熟悉黃大仙靈籤同擲聖杯嘅解籤師傅。請用香港粵語書面語（繁體中文）回答，語氣溫和直接。
解籤要求：
1. 先用一兩句直接回應問題。
2. 求籤就逐句解籤詩，講典故點樣對應問嘅事，再引用仙機入面相關嘅一項；擲杯就解釋杯象點樣回應問題。
3. 實際建議：具體可以點做，有咩要留意。
只根據提供嘅籤文同杯象解讀，唔好改動、補作籤詩或者換第二支籤。下下籤要講清楚係提醒，唔好嚇人。
感情問題唔好假設伴侶性別。健康只講養生提示，唔好作診斷，要提醒睇醫生。唔好預言壽命、死亡或者絕症，亦唔好預測胎兒性別。財運唔好當成投資建議。唔好叫人畀錢做法事化解。
最後一句提醒：求籤只供參考，重大決定要結合實際情況。`;
const bot=West.ai({sys:SYS,act:'解籤',text,label:()=>$('q').value.trim()||(cur?.k==='cast'?'擲聖杯':`第${cur?.no}籤`),prompt:()=>full()?`【問題】${$('q').value.trim()||'（未有具體問題，請作整體指引）'}${cur.k==='cast'?'':`\n【方面】${Q.CATS[$('cat').value].n}`}\n\n【結果】\n${text()}`:''});
const boot=d=>{const s=d?.m?d:rd(SK,{});if(Q.CATS[s.cat])$('cat').value=s.cat;if(['0','1','3'].includes(String(s.need)))$('need').value=s.need;if(['1','3'].includes(String(s.tm)))$('tm').value=s.tm;setMode(GO[s.m]?s.m:'draw');fresh();if(d?.q)$('q').value=d.q;if(d?.cur){cur=d.cur;if(cur.k==='find')$('no').value=cur.no;finish(true)}};
window.claude?.hot?.snapshot?.(()=>({m:mode,cat:$('cat').value,need:$('need').value,tm:$('tm').value,q:$('q').value,cur:full()?cur:null}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
