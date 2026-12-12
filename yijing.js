// 易經起卦引擎：擲銀（三錢）、梅花易數時間起卦、本卦變卦互卦、朱熹取辭重點
(function(root){
'use strict';
// 八卦：爻由下至上，1 陽 0 陰
const TRI={
 '111':{n:'乾',x:'天',w:'金',s:1},'110':{n:'兌',x:'澤',w:'金',s:2},'101':{n:'離',x:'火',w:'火',s:3},'100':{n:'震',x:'雷',w:'木',s:4},
 '011':{n:'巽',x:'風',w:'木',s:5},'010':{n:'坎',x:'水',w:'水',s:6},'001':{n:'艮',x:'山',w:'土',s:7},'000':{n:'坤',x:'地',w:'土',s:8}};
const BY_SX={};for(const k in TRI)BY_SX[TRI[k].s]=k;
// 文王卦序：卦名，六爻由初至上
const HEX=[['乾','111111'],['坤','000000'],['屯','100010'],['蒙','010001'],['需','111010'],['訟','010111'],['師','010000'],['比','000010'],['小畜','111011'],['履','110111'],['泰','111000'],['否','000111'],['同人','101111'],['大有','111101'],['謙','001000'],['豫','000100'],['隨','100110'],['蠱','011001'],['臨','110000'],['觀','000011'],['噬嗑','100101'],['賁','101001'],['剝','000001'],['復','100000'],['無妄','100111'],['大畜','111001'],['頤','100001'],['大過','011110'],['坎','010010'],['離','101101'],['咸','001110'],['恆','011100'],['遯','001111'],['大壯','111100'],['晉','000101'],['明夷','101000'],['家人','101011'],['睽','110101'],['蹇','001010'],['解','010100'],['損','110001'],['益','100011'],['夬','111110'],['姤','011111'],['萃','000110'],['升','011000'],['困','010110'],['井','011010'],['革','101110'],['鼎','011101'],['震','100100'],['艮','001001'],['漸','001011'],['歸妹','110100'],['豐','101100'],['旅','001101'],['巽','011011'],['兌','110110'],['渙','010011'],['節','110010'],['中孚','110011'],['小過','001100'],['既濟','101010'],['未濟','010101']];
const BY_BITS={};HEX.forEach(([n,b],i)=>BY_BITS[b]={no:i+1,name:n,bits:b});
const POS=['初','二','三','四','五','上'];
// 擲銀：按 Jason 嘅設定，三正=老陽9，三反=老陰6，一正二反=陽7，二正一反=陰8
const COIN={3:9,0:6,1:7,2:8};
const VAL={9:{name:'老陽',yang:1,move:1,mark:'○'},8:{name:'陰',yang:0,move:0,mark:''},7:{name:'陽',yang:1,move:0,mark:''},6:{name:'老陰',yang:0,move:1,mark:'×'}};
const SHENG={木:'火',火:'土',土:'金',金:'水',水:'木'},KE={木:'土',土:'水',水:'火',火:'金',金:'木'};

function hex(bits){
 const h=BY_BITS[bits],lo=TRI[bits.slice(0,3)],up=TRI[bits.slice(3)];
 const full=lo===up?`${up.n}為${up.x}`:`${up.x}${lo.x}${h.name}`;
 return {...h,full,upper:up,lower:lo};
}
function lineName(i,yang){const p=POS[i],n=yang?'九':'六';return i===0?'初'+n:i===5?'上'+n:n+p}
function relation(a,b){ // a 對 b
 if(a===b)return '比和';if(SHENG[a]===b)return '生';if(KE[a]===b)return '克';if(SHENG[b]===a)return '被生';return '被克';
}
// vals：六個數字（6/7/8/9），由初爻至上爻
function reading(vals,extra){
 const ben=vals.map(v=>VAL[v].yang).join('');
 const bian=vals.map(v=>VAL[v].yang^VAL[v].move).join('');
 const moving=vals.map((v,i)=>VAL[v].move?i:-1).filter(i=>i>=0);
 const B=hex(ben),Z=moving.length?hex(bian):null;
 const H=hex(ben.slice(1,4)+ben.slice(2,5));
 const lines=vals.map((v,i)=>({pos:i,value:v,name:VAL[v].name,yang:VAL[v].yang,move:!!VAL[v].move,yao:lineName(i,VAL[v].yang)}));
 const r={vals,ben:B,bian:Z,hu:H,moving,lines,focus:focus(B,Z,moving,lines),...(extra||{})};
 return r;
}
// 朱熹《易學啟蒙・考變占》取辭重點（簡化：三爻動以本卦卦辭為主，參之卦卦辭）
function focus(B,Z,mv,lines){
 const yao=i=>`${B.name}卦${lines[i].yao}爻辭`;
 const zy=i=>`${Z.name}卦${lineName(i,+Z.bits[i])}爻辭`;
 const still=[0,1,2,3,4,5].filter(i=>!mv.includes(i));
 switch(mv.length){
  case 0:return `六爻皆靜：以本卦${B.name}卦卦辭為主。`;
  case 1:return `一爻動：以本卦${yao(mv[0])}為主。`;
  case 2:return `二爻動：以本卦${yao(mv[0])}、${yao(mv[1])}占，以上爻（${lines[mv[1]].yao}）為主。`;
  case 3:return `三爻動：以本卦${B.name}卦卦辭及之卦${Z.name}卦卦辭合參（本卦為貞、之卦為悔）。`;
  case 4:return `四爻動：以之卦兩個不變爻（${zy(still[0])}、${zy(still[1])}）占，以下爻為主。`;
  case 5:return `五爻動：以之卦唯一不變爻（${zy(still[0])}）占。`;
  case 6:return B.name==='乾'?'六爻皆動：乾卦占「用九」。':B.name==='坤'?'六爻皆動：坤卦占「用六」。':`六爻皆動：以之卦${Z.name}卦卦辭為主。`;
 }
}
function randInt(n){const a=new Uint32Array(1);(root.crypto||globalThis.crypto).getRandomValues(a);return a[0]%n}
// 擲三個銀，回傳 {coins:[1正/0反...], heads, value}
function toss(){const coins=[randInt(2),randInt(2),randInt(2)];const heads=coins.reduce((a,b)=>a+b,0);return {coins,heads,value:COIN[heads]}}
// 梅花易數時間起卦：(年支數+農曆月+農曆日)÷8 得上卦，再加時支數÷8 得下卦，總數÷6 得動爻
function plumTime(o){
 const L=root.Lunar||globalThis.Lunar,S=root.Solar||globalThis.Solar;
 let s=S.fromYmdHms(o.year,o.month,o.day,o.hour,o.minute,0);
 if(o.hour>=23)s=s.next(1); // 23:00 換日（早子時）
 const lu=s.getLunar();
 const yz=lu.getYearZhiIndex()+1,mo=Math.abs(lu.getMonth()),dd=lu.getDay();
 const hz=o.hour>=23?1:Math.floor((o.hour+1)/2)%12+1;
 const upN=(yz+mo+dd)%8||8,loN=(yz+mo+dd+hz)%8||8,mvN=(yz+mo+dd+hz)%6||6;
 const bits=BY_SX[loN]+BY_SX[upN];
 const vals=[...bits].map((b,i)=>i===mvN-1?(b==='1'?9:6):(b==='1'?7:8));
 const ti=mvN<=3?bits.slice(3):bits.slice(0,3),yo=mvN<=3?bits.slice(0,3):bits.slice(3);
 const t=TRI[ti],y=TRI[yo];
 const ZHI='子丑寅卯辰巳午未申酉戌亥';
 const calc=`${lu.getYearInGanZhi()}年（${ZHI[yz-1]}=${yz}）農曆${lu.getMonthInChinese()}月（${mo}）${lu.getDayInChinese()}（${dd}）${ZHI[hz-1]}時（${hz}）；上卦 ${yz+mo+dd}÷8 餘${upN}=${TRI[BY_SX[upN]].n}，下卦 ${yz+mo+dd+hz}÷8 餘${loN}=${TRI[BY_SX[loN]].n}，動爻 ${yz+mo+dd+hz}÷6 餘${mvN}`;
 return reading(vals,{plum:{calc,ti:t,yong:y,rel:relation(y.w,t.w)}});
}
function tyText(p){
 const m={比和:'體用比和，吉',生:'用生體，吉',被生:'體生用，有耗洩',克:'用克體，凶',被克:'體克用，吉但費力'};
 return `體卦${p.ti.n}（${p.ti.w}），用卦${p.yong.n}（${p.yong.w}）：${m[p.rel]}`;
}
function draw(bits,vals){ // 文字卦象，上爻在上
 return [5,4,3,2,1,0].map(i=>(bits[i]==='1'?'▅▅▅▅▅▅▅':'▅▅▅　▅▅▅')+(vals&&VAL[vals[i]].move?' '+VAL[vals[i]].mark:'')).join('\n');
}
function toText(r){
 const t=[];
 t.push(`本卦：${r.ben.full}（第${r.ben.no}卦），上${r.ben.upper.n}${r.ben.upper.x}下${r.ben.lower.n}${r.ben.lower.x}`);
 t.push(`六爻（由初至上）：${r.lines.map(l=>`${l.yao}＝${l.value}${l.name}${l.move?'（動）':''}`).join('，')}`);
 t.push(r.moving.length?`動爻：${r.moving.map(i=>r.lines[i].yao).join('、')}`:'動爻：無（六爻皆靜）');
 t.push(r.bian?`變卦（之卦）：${r.bian.full}（第${r.bian.no}卦）`:'變卦：無');
 t.push(`互卦：${r.hu.full}（第${r.hu.no}卦）`);
 t.push(`取辭重點：${r.focus}`);
 if(r.plum)t.push(`梅花時間起卦：${r.plum.calc}`,tyText(r.plum));
 return t.join('\n');
}
root.Yijing={TRI,HEX,COIN,VAL,hex,reading,toss,plumTime,toText,draw,tyText,lineName};
})(typeof window!=='undefined'?window:globalThis);
