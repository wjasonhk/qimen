// 占星本命、卜卦占星、塔羅、求籤四頁共用：地點同時區、本機儲存、AI 解盤介面
window.West=(()=>{
const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,'0');
const esc=t=>String(t).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const rd=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
// 名、經度、緯度、時區
const PLACES=[['香港',114.17,22.30,'Asia/Hong_Kong'],['倫敦',-0.13,51.51,'Europe/London'],['曼徹斯特',-2.24,53.48,'Europe/London'],['伯明翰',-1.90,52.48,'Europe/London'],['愛丁堡',-3.19,55.95,'Europe/London'],['澳門',113.54,22.19,'Asia/Macau'],['深圳',114.06,22.54,'Asia/Shanghai'],['廣州',113.26,23.13,'Asia/Shanghai'],['台北',121.56,25.04,'Asia/Taipei'],['上海',121.47,31.23,'Asia/Shanghai'],['北京',116.40,39.90,'Asia/Shanghai'],['新加坡',103.82,1.35,'Asia/Singapore'],['吉隆坡',101.69,3.14,'Asia/Kuala_Lumpur'],['東京',139.69,35.68,'Asia/Tokyo'],['悉尼',151.21,-33.87,'Australia/Sydney'],['溫哥華',-123.12,49.28,'America/Vancouver'],['多倫多',-79.38,43.65,'America/Toronto'],['紐約',-74.01,40.71,'America/New_York'],['自訂',null,null,null]];
const last=PLACES.length-1,dev=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){return ''}})();
// 該時區喺嗰刻嘅 UTC 偏移（小時，含歷史夏令時）
const offAt=(zone,ms)=>{const g={};for(const x of new Intl.DateTimeFormat('en-US',{timeZone:zone,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}).formatToParts(new Date(ms)))g[x.type]=+x.value;return(Date.UTC(g.year,g.month-1,g.day,g.hour,g.minute)-Math.floor(ms/6e4)*6e4)/36e5};
const zoneOffset=(zone,w)=>{try{let o=offAt(zone,w);o=offAt(zone,w-o*36e5);return Math.round(o*60)/60}catch(e){return null}};
// 表格日期時間當作 UTC 嘅毫秒
const wall=(d,t)=>{const a=d.split('-').map(Number),b=t.split(':').map(Number);return Date.UTC(a[0],a[1]-1,a[2],b[0],b[1])};
const day=(ms,off=0)=>{const d=new Date(ms+off*36e5);return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`};
const clock=(ms,off=0)=>{const d=new Date(ms+off*36e5);return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`};
// 地點選單連經緯度、時區欄位（#place #lon #lat #tz #date #time）
function placeUI(onchange,idx=0){
 $('place').innerHTML=PLACES.map((p,i)=>`<option value="${i}">${p[0]}</option>`).join('');$('place').value=idx;
 const syncTz=()=>{const z=PLACES[$('place').value][3];if(!z||!$('date').value||!$('time').value)return;const o=zoneOffset(z,wall($('date').value,$('time').value));if(o!=null)$('tz').value=+o.toFixed(2)};
 const apply=()=>{const p=PLACES[$('place').value];if(p[1]!=null){$('lon').value=p[1];$('lat').value=p[2]}syncTz()};
 $('place').addEventListener('change',()=>{apply();onchange?.()});
 ['lon','lat','tz'].forEach(i=>$(i).addEventListener('input',()=>{$('place').value=last}));
 ['date','time'].forEach(i=>$(i).addEventListener('change',syncTz));
 return{syncTz,apply,name:()=>PLACES[$('place').value][0],
  set:o=>{const i=PLACES.findIndex(p=>p[0]===o.place);$('place').value=i<0?last:i;if(+$('place').value===last)for(const k of ['lon','lat','tz'])$(k).value=o[k]??'';else apply()},
  now:()=>{const z=PLACES[$('place').value][3],n=Date.now(),o=z?offAt(z,n):$('tz').value!==''?+$('tz').value:-new Date().getTimezoneOffset()/60;$('date').value=day(n,o);$('time').value=clock(n,o);if(!z)$('tz').value=o;syncTz()},
  // 驗證後交出 {ms,lon,lat,tz}
  read:()=>{if(!$('date').value||!$('time').value)throw new Error('請填日期同時間');syncTz();const y=+$('date').value.slice(0,4);if(y<1900||y>2100)throw new Error('年份要喺 1900 至 2100 之間');for(const k of ['lon','lat','tz'])if($(k).value===''||!isFinite($(k).value))throw new Error('請填經度、緯度同時區');if(Math.abs($('lat').value)>89)throw new Error('緯度要喺 -89 至 89 之間');return{ms:wall($('date').value,$('time').value)-$('tz').value*36e5,lon:+$('lon').value,lat:+$('lat').value,tz:+$('tz').value}}};
}
const home=()=>{const i=PLACES.findIndex(p=>p[3]===dev);return i<0?0:i};
// AI 解盤：sys 指示，prompt() 交出盤文字（未有盤就交 ''），label() 係顯示嘅問題，text() 係純盤文字
function ai({sys,prompt,label,text,act}){
 const msg=t=>{$('aimsg').textContent=t};
 const cp=async(t,ok)=>{try{await navigator.clipboard.writeText(t);msg(ok)}catch(e){msg('瀏覽器唔畀複製。')}};
 $('askcopy').addEventListener('click',()=>{const p=prompt();if(p)cp(sys+'\n\n'+p,'已複製，可以貼去 AI 對話。')});
 $('copy').addEventListener('click',()=>{const t=text();if(t)cp(t,'已複製。')});
 let chat=[],busy=false,ctrl=null;
 const sampleP=window.claude?.use?window.claude.use('sample').catch(()=>null):Promise.resolve(null);
 sampleP.then(s=>{if(s){$('claudeBox').hidden=false;$('copyNote').textContent='用唔到 Claude 嘅時候（例如喺香港），可以複製指示貼去其他 AI。'}});
 const reset=()=>{ctrl?.abort();ctrl=null;chat=[];$('ans').textContent='';$('ff').hidden=true;msg('');busy=false;$('ask').disabled=false};
 const turn=(c,t)=>{const d=document.createElement('div');d.className='turn '+c;d.textContent=t;$('ans').appendChild(d);return d};
 async function run(t,show){
  const s=await sampleP;if(!s||busy)return;
  busy=true;$('ask').disabled=true;msg('');const qd=turn('q',show);chat.push({role:'user',content:t});
  const box=turn('a',`Claude 正在${act}…`),me=ctrl=new AbortController(),mine=chat;
  try{
   const r=await s(mine,{modelTier:'complex',cache:false,signal:me.signal,onText:({text})=>{if(me===ctrl)box.textContent=text}});
   if(me!==ctrl)return;
   box.textContent=r.text;mine.push({role:'assistant',content:r.text});$('ff').hidden=false;
   if(r.truncated)msg('答案太長被截斷，可以追問「繼續」。');
  }catch(e){
   if(me!==ctrl)return;
   mine.pop();box.remove();qd.remove();msg(e.code==='not_granted'?'未允許使用 Claude。':e.code==='rate_limited'?'用得太密，請等一陣再試。':act+'失敗：'+(e.message||e.code||e));
  }finally{if(me===ctrl){busy=false;$('ask').disabled=false}}
 }
 $('ask').addEventListener('click',()=>{const p=prompt();if(!p)return;reset();run(sys+'\n\n'+p,'問：'+label())});
 $('ff').addEventListener('submit',e=>{e.preventDefault();const q=$('fq').value.trim();if(!q||busy)return;$('fq').value='';run(q,'追問：'+q)});
 return{reset};
}
// 記錄清單（只存喺呢部機）
function list(key,box,row,open,empty){
 const show=()=>{const h=rd(key,[]);$(box).innerHTML=h.length?h.map((x,i)=>`<div class="hr"><button type="button" data-i="${i}">${row(x)}</button><button type="button" data-del="${i}" aria-label="刪除呢個紀錄">刪除</button></div>`).join(''):`<p class="empty">${empty}</p>`};
 $(box).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const h=rd(key,[]);if(b.dataset.del!=null){h.splice(+b.dataset.del,1);wr(key,h);show()}else open(h[+b.dataset.i])});
 window.addEventListener('qimen-restored',show);show();
 return{show,add:(x,same)=>{const ok=wr(key,[x,...rd(key,[]).filter(y=>!same(x,y))].slice(0,500));show();return ok}};
}
const go=()=>{if(innerWidth<900)$('res').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
return{$,pad,esc,rd,wr,PLACES,placeUI,home,offAt,zoneOffset,wall,day,clock,ai,list,go};
})();
if('serviceWorker' in navigator&&location.protocol.startsWith('http')&&!window.claude)navigator.serviceWorker.register('sw.js').catch(()=>{});
