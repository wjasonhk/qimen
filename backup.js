// 匯出／匯入記錄：全部工具共用。記錄只喺瀏覽器 localStorage，呢度只係讀出做檔案同合併返入去。
// <script src="backup.js" data-keys="a,b">：只處理列出嘅項目（Claude 版每頁各自儲存）；冇 data-keys 就處理全部工具。
(()=>{
const str=v=>typeof v==='string',num=v=>v!==''&&v!=null&&isFinite(v),clean=v=>!/[<>]/.test(JSON.stringify(v)??'');
const pick=(o,ks)=>JSON.stringify(ks.map(k=>o[k]??''));
const birth=o=>JSON.stringify([o.nm||'',o.lunar?[o.ly,o.lm,o.ld,!!o.lp]:o.date,o.time,o.gd,o.place,o.lon??'',o.tz??'',o.ts!==false]);
const V=['進取','觀望','保守'];
// 記錄清單：ok 檢查格式，id 認出同一項，at 係記錄時間（有先會按時間排）
const LISTS={
 'qimen-stock-log':{n:'股票判斷記錄',u:'次',ok:x=>str(x.time)&&V.includes(x.verdict)&&num(x.score)&&(!x.shortVerdict||V.includes(x.shortVerdict)&&num(x.shortScore)),id:x=>x.saved||pick(x,['time','stock','q']),at:x=>Date.parse(x.saved)||0},
 'yijing-history':{n:'易經占卜紀錄',u:'次',ok:x=>Array.isArray(x.vals)&&x.vals.length===6&&x.vals.every(v=>[6,7,8,9].includes(v))&&x.meta&&str(x.meta.time)&&clean(x.meta)&&(x.q==null||str(x.q))&&(!x.plum||/^\d{4}-\d\d-\d\d \d\d:\d\d/.test(x.dt)),id:x=>x.t?String(x.t):pick(x,['q','vals','meta']),at:x=>+x.t||0},
 'liuren-history':{n:'大六壬紀錄',u:'次',ok:x=>str(x.date)&&str(x.time),id:x=>pick(x,['q','date','time','hz','cat','place']),at:x=>+x.t||0},
 'ziwei-charts':{n:'命盤（紫微、八字）',u:'個',ok:x=>str(x.time)&&(x.lunar?num(x.ly)&&num(x.lm)&&num(x.ld):str(x.date)),id:x=>birth(x)+'|'+(x.sc||''),near:(a,b)=>(blank(a.sc)||blank(b.sc))&&birth(a)===birth(b)}, // 八字頁儲存嘅命盤冇四化設定（sc）
 'natal-charts':{n:'占星命盤',u:'個',ok:x=>str(x.date)&&/^\d{4}-\d\d-\d\d$/.test(x.date)&&clean(x),id:x=>pick(x,['nm','date','time','acc','t1','t2','place','lon','lat','tz','sys'])},
 'horary-history':{n:'卜卦占星紀錄',u:'次',ok:x=>str(x.date)&&str(x.time),id:x=>pick(x,['q','date','time','cat','place']),at:x=>+x.t||0},
 'tarot-history':{n:'塔羅紀錄',u:'次',ok:x=>str(x.sp)&&Array.isArray(x.cards)&&x.cards.length>0&&x.cards.length<=10&&x.cards.every(c=>Array.isArray(c)&&Number.isInteger(c[0])&&c[0]>=0&&c[0]<78&&(c[1]===0||c[1]===1)),id:x=>String(x.t||'')+pick(x,['sp','cards']),at:x=>+x.t||0},
 'zonghe-history':{n:'綜合批算紀錄',u:'次',ok:x=>/^\d{4}-\d\d-\d\d$/.test(x.date)&&/^\d\d:\d\d$/.test(x.time)&&num(x.lon)&&num(x.lat)&&num(x.tz)&&Array.isArray(x.vals)&&x.vals.length===6&&x.vals.every(v=>[6,7,8,9].includes(v))&&Array.isArray(x.cards)&&x.cards.length===3&&x.cards.every(c=>Array.isArray(c)&&Number.isInteger(c[0])&&c[0]>=0&&c[0]<78&&(c[1]===0||c[1]===1)),id:x=>String(x.t||'')+pick(x,['q','date','time']),at:x=>+x.t||0},
 'qian-history':{n:'求籤擲杯紀錄',u:'次',ok:x=>(x.q==null||str(x.q))&&(x.dt==null||str(x.dt))&&Array.isArray(x.cups)&&x.cups.length<=3&&x.cups.every(c=>Array.isArray(c)&&c.length===2&&c.every(v=>v===0||v===1))&&(x.k==='cast'?[1,3].includes(x.cups.length):['draw','find'].includes(x.k)&&Number.isInteger(x.no)&&x.no>=1&&x.no<=100),id:x=>String(x.t||'')+pick(x,['k','no','cups']),at:x=>+x.t||0},
 'feixing-houses':{n:'屋盤',u:'個',ok:x=>num(x.yr)&&num(x.dg),id:x=>pick(x,['nm','yr','by','dg','lc','bs','mt2'])}};
const SETS=['qimen-form','ziwei-form','ziwei-cat','bazi-form','bazi-cat','feixing-form','feixing-top','feixing-cat','liuren-set','zeri-form','natal-form','natal-cat','horary-set','tarot-set','zonghe-set','zonghe-birth','qian-set'];
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const blank=v=>v==null||v===''||isObj(v)&&!Object.keys(v).length;
// 同一項以呢部機為準，只補返空白欄位（例如之後先填嘅升跌結果）
const fill=(a,b)=>{const o={...a};let ch=false;for(const k of Object.keys(b))if(k!=='__proto__'&&blank(o[k])&&!blank(b[k])){o[k]=b[k];ch=true}return[o,ch]};
function mergeList(t,cur,inc){
 const out=cur.slice(),ids=new Map();out.forEach((x,i)=>{if(isObj(x))ids.set(t.id(x),i)});
 let add=0,upd=0,bad=0;
 for(const x of inc){
  let ok=false;try{ok=isObj(x)&&!!t.ok(x)}catch(e){}
  if(!ok){bad++;continue}
  const k=t.id(x);let i=ids.get(k);if(i==null&&t.near){const j=out.findIndex(y=>isObj(y)&&t.near(y,x));if(j>=0)i=j}
  if(i==null){ids.set(k,out.length);out.push(x);add++;continue}
  const [o,ch]=fill(out[i],x);if(ch){out[i]=o;ids.set(t.id(o),i);upd++}
 }
 if(add&&t.at)out.sort((a,b)=>t.at(b)-t.at(a));
 return{out,add,upd,bad};
}
const parse=s=>{try{return JSON.parse(s)}catch(e){return undefined}};
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function collect(st,keys){
 const data={},sum=[];
 for(const k of keys){const v=parse(st.getItem(k));if(v==null)continue;
  if(LISTS[k]){if(!Array.isArray(v)||!v.length)continue;sum.push(`${LISTS[k].n} ${v.length} ${LISTS[k].u}`)}
  data[k]=v}
 return{file:{app:'qimen-backup',v:1,at:new Date().toISOString(),data},sum};
}
function restore(st,keys,texts){
 const next={},rep={},r={sum:[],bad:0,files:0,wrong:0,sets:0,other:0};
 for(const s of texts){
  const f=parse(s);if(!isObj(f)||f.app!=='qimen-backup'||f.v!==1||!isObj(f.data)){r.wrong++;continue}
  r.files++;
  for(const k of Object.keys(LISTS)){
   if(!has(f.data,k)||!Array.isArray(f.data[k]))continue;
   if(!keys.includes(k)){r.other++;continue}
   const c=next[k]??parse(st.getItem(k)),m=mergeList(LISTS[k],Array.isArray(c)?c:[],f.data[k]);
   if(m.add||m.upd)next[k]=m.out;r.bad+=m.bad;const p=rep[k]??={add:0,upd:0};p.add+=m.add;p.upd+=m.upd;
  }
  for(const k of SETS)if(keys.includes(k)&&has(f.data,k)&&st.getItem(k)==null&&next[k]===undefined&&(isObj(f.data[k])||str(f.data[k]))&&clean(f.data[k])){next[k]=f.data[k];r.sets++}
 }
 const old={};
 try{for(const k in next){old[k]=st.getItem(k);st.setItem(k,JSON.stringify(next[k]))}}
 catch(e){for(const k in old)try{old[k]==null?st.removeItem(k):st.setItem(k,old[k])}catch(_){}throw e}
 for(const k in rep){const t=LISTS[k],p=rep[k];if(p.add)r.sum.push(`${t.n}加咗 ${p.add} ${t.u}`);if(p.upd)r.sum.push(`${t.n}補充咗 ${p.upd} ${t.u}`)}
 return r;
}
if(typeof module!=='undefined'){module.exports={LISTS,SETS,collect,restore};return}

const own=document.currentScript.dataset.keys,keys=own?own.split(','):[...Object.keys(LISTS),...SETS];
const box=document.createElement('section');
box.id='backup';box.style.cssText='max-width:1240px;margin:36px auto 0';
box.innerHTML=`<h2>備份記錄</h2><p class="note">${own?'Claude 版每個工具嘅記錄分開儲存，所以呢度只會匯出同匯入呢一頁嘅記錄。':'一個檔案包晒全部工具嘅記錄。'}匯入會合併記錄，唔會刪走或者改寫而家有嘅；已有嘅設定亦唔會改。檔案可能有出生資料，請自己收好。</p>
<div class="btns" style="max-width:420px;margin-top:10px"><button type="button" id="bkOut">匯出</button><button type="button" id="bkIn">匯入</button></div>
<input type="file" id="bkFile" accept=".json,application/json" multiple hidden aria-label="備份檔案"><p class="note" id="bkMsg" role="status" style="margin-top:10px"></p>`;
document.querySelector('main').after(box);
const $=i=>document.getElementById(i),say=t=>{$('bkMsg').textContent=t};
const dlP=window.claude?.use?window.claude.use('downloads').catch(()=>null):null;
let dl=null;dlP?.then(d=>{dl=d});
const ERR={declined:'未有儲存檔案。',rate_limited:'請等一陣再試。',host_unavailable:'呢個 app 存唔到檔案，請用瀏覽器開呢頁再匯出。'};
async function save(name,text){
 if(dlP){
  if(!dl)dl=await Promise.race([dlP,new Promise(r=>setTimeout(r,8000,null))]);
  if(!dl)return'呢度存唔到檔案，請用瀏覽器開呢頁再匯出。';
  try{await dl.save({filename:name,data:text});return''}catch(e){return ERR[e.code]||'匯出唔到檔案，請用瀏覽器開呢頁再試。'}
 }
 const f=new File([text],name,{type:'application/json'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){
  try{await navigator.share({files:[f]});return''}catch(e){if(e.name==='AbortError')return'未有儲存檔案。'}
 }
 const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return'';
}
$('bkOut').addEventListener('click',async()=>{
 let c;try{c=collect(localStorage,keys)}catch(e){say('呢個瀏覽器讀唔到記錄。');return}
 if(!Object.keys(c.file.data).length){say('未有記錄可以匯出。');return}
 const d=new Date(),p=n=>String(n).padStart(2,'0'),tool=own?'-'+keys[0].split('-')[0]:'';
 const name=`qimen-backup${tool}-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`;
 $('bkOut').disabled=true;
 try{const err=await save(name,JSON.stringify(c.file,null,1));say(err||`已匯出：${c.sum.join('、')||'只有設定，未有記錄'}。`)}finally{$('bkOut').disabled=false}
});
$('bkIn').addEventListener('click',()=>$('bkFile').click());
$('bkFile').addEventListener('change',async()=>{
 const fs=[...$('bkFile').files];if(!fs.length)return;
 try{
  const r=restore(localStorage,keys,await Promise.all(fs.map(f=>f.text())));
  $('bkFile').value='';
  if(!r.files){say('呢個唔係由呢度匯出嘅備份檔，冇改到任何記錄。');return}
  say([r.sum.length?r.sum.join('、')+'。':'冇新記錄需要加入。',r.sets?'已還原設定，下次開頁會用到。':'',r.bad?`有 ${r.bad} 項格式唔啱，已略過。`:'',r.wrong?`有 ${r.wrong} 個檔案唔係備份檔，已略過。`:'',r.other?'檔案入面其他工具嘅記錄，要去返嗰個工具嘅頁面匯入。':''].join(''));
  window.dispatchEvent(new Event('qimen-restored'));
 }catch(e){$('bkFile').value='';say('匯入失敗，原有記錄冇改到。可能係瀏覽器空間唔夠。')}
});
})();
