// 塔羅頁面
{
const {$,esc,rd,wr}=West,T=Tarot,SK='tarot-set',HK='tarot-history';
$('sp').innerHTML=Object.entries(T.SPREADS).map(([k,s])=>`<option value="${k}">${s.n}</option>`).join('');$('sp').value='three';
let deck=[],cards=[],manual=false,sp='three',saved=null; // saved：呢次占卜已記錄嘅時間
const S=()=>T.SPREADS[sp],full=()=>cards.length===S().p.length;
const face=(c,r)=>{const k=T.CARDS[c];return `<div class="fc${r?' rv':''}${k.major?' m':''}"><span>${k.no}</span><b class="${k.major?'':'e'+[0,3,2,1][k.suit]}">${k.name}</b><em>${k.tag}</em></div>`};
function board(){
 $('board').innerHTML=S().p.map((p,i)=>{const c=cards[i];return `<div class="cd"><small>${p[0]}</small>${c?face(...c)+`<strong>${T.CARDS[c[0]].name}${c[1]?'（逆位）':''}</strong>`:'<div class="fc no"></div><strong>&nbsp;</strong>'}</div>`}).join('');
 $('pick').hidden=manual||full();$('all').disabled=full();
 $('pn').textContent=full()?'':`諗住條問題，揀一張牌：${S().p[cards.length][0]}（${cards.length+1}／${S().p.length}）`;
 $('done').hidden=!full();
 if(full()){
  $('mean').innerHTML=cards.map(([id,r],i)=>{const k=T.CARDS[id];return `<p class="ln2"><b>${S().p[i][0]}：${k.name}${r?'（逆位）':''}</b>　${r?k.rv:k.up}。<small class="note" style="display:block">${S().p[i][1]}</small></p>`}).join('');
  const s=T.summary(cards);$('sum').innerHTML=s.length?s.map(x=>`<p class="ln2"><b>${x.b}</b>　${x.t}</p>`).join(''):'<p class="empty">單張牌唔使睇分佈。</p>';
 }
 bot.reset();
}
function backs(){$('deck').innerHTML=deck.map((_,i)=>`<button type="button" data-i="${i}" aria-label="第 ${i+1} 張"></button>`).join('')}
function fresh(){sp=$('sp').value;$('spn').textContent=S().d;cards=[];saved=null;deck=T.shuffle($('rv').checked);backs();man();board();$('msg').textContent=''}
function man(){$('man').innerHTML=S().p.map((p,i)=>`<div><label>${p[0]}<select id="c${i}"><option value="">揀牌</option>${T.CARDS.map(c=>`<option value="${c.id}">${c.major?c.no+' ':''}${c.name}</option>`).join('')}</select></label><select id="r${i}" aria-label="${p[0]}正逆位"><option value="0">正位</option><option value="1">逆位</option></select></div>`).join('')}
const setMode=m=>{manual=m;$('mA').setAttribute('aria-pressed',!m);$('mB').setAttribute('aria-pressed',m);$('bA').hidden=m;$('man').hidden=!m;$('bB').hidden=!m;$('rv').closest('label').hidden=m};
const keep=()=>wr(SK,{sp:$('sp').value,rv:$('rv').checked,m:manual});
const H=West.list(HK,'hist',x=>`${esc(x.q||'（未填問題）')}<small>${esc(x.dt||'')}　${esc(T.SPREADS[x.sp]?.n||'')}　${esc(x.cards.map(c=>(T.CARDS[c[0]]?.name||'')+(c[1]?'逆':'')).join('、'))}</small>`,x=>{if(!T.SPREADS[x.sp])return;setMode(false);$('q').value=x.q||'';$('sp').value=x.sp;fresh();cards=x.cards.map(c=>[...c]);saved=x.t;board();West.go()},'抽完牌就會自動記低問題同結果。');
function log(){const n=Date.now();saved??=n;const old=rd(HK,[]).find(y=>y.t===saved);if(!H.add({q:$('q').value.trim(),sp,cards,dt:old?.dt||`${West.day(n,-new Date().getTimezoneOffset()/60)} ${West.clock(n,-new Date().getTimezoneOffset()/60)}`,t:saved},(a,b)=>a.t===b.t))$('msg').textContent='呢個瀏覽器存唔到紀錄'}
const take=i=>{if(full()||!deck[i])return;cards.push(deck[i]);deck[i]=null;const b=$('deck').querySelector(`[data-i="${i}"]`);if(b)b.hidden=true};
$('deck').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;take(+b.dataset.i);board();if(full()){log();West.go()}});
$('all').addEventListener('click',()=>{for(let i=0;i<78&&!full();i++)take(i);board();log();West.go()});
$('shuf').addEventListener('click',()=>{fresh();$('msg').textContent='已經洗好牌，可以揀牌。';West.go()});
$('mA').addEventListener('click',()=>{setMode(false);keep();fresh()});$('mB').addEventListener('click',()=>{setMode(true);keep();fresh()});
$('sp').addEventListener('change',()=>{keep();fresh()});$('rv').addEventListener('change',()=>{keep();fresh()});
// 抽完先補寫問題，紀錄跟住更新
$('q').addEventListener('change',()=>{if(full()&&saved)log()});
$('f').addEventListener('submit',e=>{e.preventDefault();if(!manual)return;const l=S().p.map((_,i)=>$('c'+i).value);if(l.some(x=>x==='')){$('msg').textContent='請揀齊每個位置嘅牌';return}if(new Set(l).size<l.length){$('msg').textContent='同一張牌唔可以出現兩次';return}$('msg').textContent='';cards=l.map((x,i)=>[+x,+$('r'+i).value]);board();log();West.go()});
const text=()=>full()?[`塔羅（韋特系統），牌陣：${S().n}`,...cards.map(([id,r],i)=>{const k=T.CARDS[id];return `${i+1}. ${S().p[i][0]}（${S().p[i][1]}）：${k.name}${r?' 逆位':' 正位'}，${r?k.rv:k.up}`}),...T.summary(cards).map(x=>x.b+'：'+x.t)].join('\n'):'';
const SYS=`你係一位有經驗嘅塔羅解牌師，用韋特系統。請用香港粵語書面語（繁體中文）回答，語氣溫和直接。
解牌要求：
1. 先用一兩句直接回應問題。
2. 逐張講：牌喺嗰個位置代表乜，正位定逆位，點樣同問題連繫。
3. 講牌同牌之間嘅關係：互相支持定矛盾，大牌、花色分佈反映乜。
4. 實際建議：具體可以點做。
塔羅係幫人整理諗法，唔好講到命中注定。感情問題唔好假設伴侶性別。健康只講養生提示，唔好作診斷。唔好預言壽命、死亡或者絕症。財運唔好當成投資建議。
只根據提供嘅牌解讀，唔好改動或者加牌。最後一句提醒：占卜只供參考，重大決定要結合實際情況。`;
const bot=West.ai({sys:SYS,act:'解牌',text,label:()=>$('q').value.trim()||S().n,prompt:()=>full()?`【問題】${$('q').value.trim()||'（未有具體問題，請作整體指引）'}\n\n【牌面】\n${text()}`:''});
const boot=d=>{const s=d?.sp?d:rd(SK,{});if(T.SPREADS[s.sp])$('sp').value=s.sp;$('rv').checked=s.rv!==false;setMode(!!s.m);fresh();if(d?.q)$('q').value=d.q;if(d?.cards?.length){cards=d.cards;saved=d.saved;const g=new Set(cards.map(c=>c[0]));deck=deck.filter(c=>!g.has(c[0]));backs();board()}};
window.claude?.hot?.snapshot?.(()=>({sp,rv:$('rv').checked,m:manual,q:$('q').value,cards,saved}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
