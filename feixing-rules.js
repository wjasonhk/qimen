// 玄空飛星解盤：九星旺衰、雙星加會、財位、流年疊宮、按事類同房間分析
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./feixing.js'));
  else root.FeixingRules = factory(root.Feixing);
})(typeof self !== 'undefined' ? self : this, function (F) {
  const { STAR, DIR, GUA, RING, w9 } = F;
  const WX = [, '水', '土', '木', '木', '土', '金', '金', '土', '火'];
  const WXI = [, 4, 2, 0, 0, 2, 3, 3, 2, 1]; // 木火土金水，配顏色
  const NICK = [, '貪狼', '巨門', '祿存', '文曲', '廉貞', '武曲', '破軍', '左輔', '右弼'];
  const MEAN = [,
    ['人緣、桃花、考試、遠行', '酒色、漂泊、腎同耳'],
    ['置業、積聚', '病符：疾病、腸胃、孤獨'],
    ['進取、創業、聲勢', '是非、官非、爭執'],
    ['文昌：讀書、寫作、考試', '感情糾纏、精神緊張'],
    ['權力、大事業', '五黃：意外、重病、破財'],
    ['權力、升職、驛馬', '官非、頭痛、孤獨'],
    ['口才、偏財、競爭', '破軍：盜竊、口舌、刀傷'],
    ['正財、置業、升遷', '小朋友損傷、筋骨、財退'],
    ['喜慶、名氣、姻緣', '火險、眼同心臟、性急']];

  // 旺衰：當運為旺，後兩星生氣，再後兩星死氣，再後三星煞氣，前一星退氣
  const ST = ['旺', '生', '生', '死', '死', '煞', '煞', '煞', '退'];
  const state = (s, yun) => ST[F.mod(s - yun, 9)];
  // 單星傾向：吉 1、平 0、凶 -1
  function tone(s, yun) {
    const t = state(s, yun);
    if (t === '旺') return 1;
    if (s === 5) return -1;
    if (s === 2) return t === '生' ? 0 : -1;
    if (t === '生' || s === 1 || s === 6 || s === 8) return 1;
    if (t === '退' || s === 4 || s === 9) return 0;
    return -1;
  }
  const WORD = { 1: '吉', 0: '平', '-1': '凶' };
  const stateText = (s, yun) => {
    const t = state(s, yun), x = tone(s, yun);
    if (t === '旺') return '當運旺星';
    if (s === 5) return `五黃大煞${t === '生' ? '，雖屬生氣仍然要防' : ''}`;
    if (s === 2) return t === '生' ? '生氣，但仍帶病符' : '病符星';
    if (t === '生') return s === w9(yun + 1) ? '下一運旺星，生氣' : '遠生氣';
    if (t === '退') return x > 0 ? '剛退氣，仍屬吉星' : '退氣';
    return x > 0 ? '失運吉星，力量較輕' : `${t}氣`;
  };

  // 雙星加會：[得令時, 失令時, 基調]，基調 1 偏吉、0 兩面、-1 偏凶
  const PAIR = {
    11: ['人緣桃花旺，利文書、遠行', '情緒起伏、酒色，留意腎同泌尿', 0],
    12: ['有置業機會', '土剋水，腸胃、婦科或者泌尿，夫妻易有摩擦', -1],
    13: ['利外出發展、創新', '口舌官非、受牽連破財', 0],
    14: ['一四同宮：讀書、考試、寫作、名聲', '桃花糾纏、心思不定', 1],
    15: ['一般唔取', '腎、泌尿同生殖系統，注意食物衛生', -1],
    16: ['一六合水：官貴、讀書、升職', '頭痛、心煩', 1],
    17: ['口才同人緣帶來收入', '貪花戀酒、口舌破財', 0],
    18: ['有輔助財', '土剋水，耳、腎，合作容易不和', 0],
    19: ['水火相濟，喜事同名氣', '水火相沖，心情急躁、眼或者心臟', 0],
    22: ['置業、積聚', '病符重疊，腸胃同慢性病', -1],
    23: ['一般唔取', '鬥牛煞：爭執、官非、家人不和', -1],
    24: ['置業同文書並進', '長輩同後輩不和，脾胃', -1],
    25: ['一般唔取', '二五交加：重病、損傷，最忌做睡房同大門', -1],
    26: ['土生金，積財、田產', '貪心、孤獨、寒熱病', 0],
    27: ['二七合火，偏財急來', '火險、口舌、腸胃急病', 0],
    28: ['二八合十，田產、積聚', '病痛、筋骨，財來財去', 0],
    29: ['火生土，添丁、置業', '眼疾、思緒遲滯、婦科', 0],
    33: ['聲勢、創業', '是非官非、脾氣火爆', -1],
    34: ['有助力、有人脈', '反覆不定、受人拖累', 0],
    35: ['一般唔取', '破財、肝同手腳損傷、賭敗', -1],
    36: ['有決斷、有權', '金剋木，手腳損傷、官非、長輩同後輩不和', -1],
    37: ['競爭中得財', '穿心煞：盜竊、劫財、官非', -1],
    38: ['文才、置業', '木剋土，唔利小朋友，手腳損傷', 0],
    39: ['木火通明，聰明、名氣', '性急刻薄、火險、官非', 1],
    44: ['文昌旺，利讀書創作', '感情煩惱、漂泊', 0],
    45: ['一般唔取', '破財、皮膚同乳腺健康、投機失利', -1],
    46: ['名利雙收', '金剋木，勞碌、肝膽同大髀，合作不和', 0],
    47: ['口才文采', '感情不和、是非、刀傷', -1],
    48: ['田產、文書', '木剋土，唔利小朋友，筋骨', 0],
    49: ['木火通明，文采、喜事', '感情複雜、火險', 1],
    55: ['當五運先至可以用', '五黃重疊，災病意外，必須安靜', -1],
    56: ['權力重', '頭、肺、骨痛，破財', -1],
    57: ['一般唔取', '口腔、喉嚨、食物中毒，口舌是非', -1],
    58: ['田產', '筋骨、手同背，唔利小朋友', -1],
    59: ['一般唔取', '火生五黃：眼、血、心臟，火險，忌明火', -1],
    66: ['權位、驛馬、升職', '官非、頭痛、孤獨', 1],
    67: ['掌權、競爭得勝', '交劍煞：爭鬥、刀傷、官非', -1],
    68: ['富貴、武職、升遷、置業', '頭痛、精神孤寂', 1],
    69: ['有名有權', '火燒天門：長輩唔妥、頭同肺、血壓', -1],
    77: ['口才、偏財', '盜竊、口舌、刀傷', -1],
    78: ['財源、喜事、年輕人得力', '金錢散失、感情兒戲', 0],
    79: ['社交、名氣', '七九火煞：火險、口舌、酒色', -1],
    88: ['正財、置業、家宅安穩', '筋骨、財運停滯', 1],
    89: ['八九相生：喜事重來、婚慶、置業', '性急、眼疾', 1],
    99: ['喜慶、名氣、財源', '火險、眼同心臟、急躁', 1],
  };
  const key = (a, b) => Math.min(a, b) * 10 + Math.max(a, b);
  function pair(a, b, yun) {
    const [g, bad, v] = PAIR[key(a, b)];
    const sum = tone(a, yun) + tone(b, yun), five = (a === 5 || b === 5) && yun !== 5;
    // 兩星都得力先取吉象；偏凶組合只有當運星同吉星配合先算有吉有凶
    const t = five ? -1 : sum >= 1 && v === 1 ? 1 : sum >= 2 && v === 0 ? 1 : sum >= 2 && v < 0 ? 0 : sum < 0 || (v < 0 && sum < 2) ? -1 : 0;
    return { name: `${a}${b}`, good: g, bad, tone: t, text: t > 0 ? g : t < 0 ? bad : g === '一般唔取' ? bad : `得力時${g}；失令時${bad}` };
  }

  // 傳統五行通關
  function remedy(a, b, yun) {
    const has = (x, y) => key(a, b) === key(x, y), any = (s) => a === s || b === s;
    if (any(5) && yun !== 5) return '保持安靜，少郁動、唔好裝修；傳統用金屬（銅器）洩土，避免紅色、燈火。';
    if (has(7, 9) || has(2, 7)) return '避免明火同紅色，檢查電線爐具；傳統用黃、啡色或者陶瓷化火。';
    if (has(6, 7) || has(3, 6) || has(4, 6) || has(3, 7) || has(4, 7)) return '傳統用水或者藍、黑色通關，少放刀劍利器。';
    if (has(2, 3) || has(3, 8) || has(4, 8) || has(2, 4)) return '傳統用紅、紫色或者暖光通關，減少聲響同搖動物件。';
    if (has(6, 9)) return '傳統用黃、啡色或者陶瓷通關，爐火唔好擺喺呢度。';
    if (has(1, 2) || has(1, 8)) return '傳統用金屬、白色通關。';
    if (any(2) && yun !== 2) return '傳統用金屬洩土，避免紅色、燈火，保持通風乾爽。';
    if (any(3) && yun !== 3) return '傳統用紅色或者暖光洩木氣。';
    return '';
  }

  const JU = {
    旺山旺向: ['好', '當運山星到坐、向星到向，原則上丁財兩旺。屋後要有靠（實牆、高樓、山），屋前要開揚（馬路、空地、水）。'],
    上山下水: ['差', '當運山星去咗屋前，向星去咗屋後，方向顛倒，原則上丁財都弱。除非屋後開揚見水、屋前有高樓或者山，先可以反用。'],
    雙星到向: ['利財', '當運山向兩星都喺屋前，利財，人丁較弱。屋前最好先有開揚或者水，遠處再有高樓或者山。'],
    雙星到坐: ['利人', '當運山向兩星都喺屋後，利人丁健康，財要靠屋後開揚或者見水先旺。'],
    旺星到向: ['利財', '當運向星到屋前，利財；山星冇到坐，人丁方面要靠其他方位補。'],
    旺星到山: ['利人', '當運山星到屋後，利健康人和；向星冇到屋前，財要靠其他方位補。'],
    山星下水: ['差', '當運山星落咗屋前，屋前開揚反而唔利健康人和，財要靠其他方位補。'],
    向星上山: ['差', '當運向星落咗屋後，屋後密實就財氣受阻，屋後開揚或者有窗會好啲。'],
    旺星不到山向: ['一般', '當運山星同向星都唔喺屋前屋後，要搵返佢哋落咗邊個方位嚟用。'],
  };
  const PAT = {
    父母三般卦: '每宮運、山、向都係一四七、二五八或者三六九，氣貫三元，主逢凶化吉，係難得嘅局。',
    連珠三般卦: '每宮運、山、向三個數連續，主人緣好、多貴人，凶位減凶。',
    山星合十: '全盤山星同運星合十，主人和、健康有助力。',
    向星合十: '全盤向星同運星合十，主財源、貴人有助力。',
    山星滿盤伏吟: '山星同地盤原位一樣，氣悶滯，人丁健康容易反覆，屋後宜有靠而寬敞。',
    向星滿盤伏吟: '向星同地盤原位一樣，財同事業容易拖滯，屋前要開揚通爽先化解到。',
    山星滿盤反吟: '山星同地盤原位相對，人事多反覆，要特別留意健康人和。',
    向星滿盤反吟: '向星同地盤原位相對，財來財去，要留意突然變動。',
    離宮打劫: '離、震、乾三宮向星連成一組，相傳可以借未來旺氣，三個方位宜通爽、開門開窗。各家對用法有爭議，只作參考。',
    坎宮打劫: '坎、巽、兌三宮向星連成一組，相傳可以借未來旺氣，三個方位宜通爽、開門開窗。各家對用法有爭議，只作參考。',
  };

  const at = (map, s) => +Object.keys(map).find((n) => map[n] === s);
  const d = (n) => (n === 5 ? '中宮' : `${DIR[n]}（${GUA[n]}宮）`);
  const pick = (c, k, s) => +Object.keys(c.P).find((n) => c.P[n][k] === s);

  // 一宮嘅綜合資料；flow = 流年資料，mon = 流月（可以冇）
  const CLASH = [[2, 5], [2, 3], [5, 9], [6, 7], [7, 9], [3, 7], [6, 9], [5, 7], [3, 5]], HAPPY = [[1, 4], [1, 6], [6, 8], [8, 9], [4, 9]];
  const isin = (L, a, b) => L.some(([x, y]) => key(x, y) === key(a, b));
  function palace(c, n, yr, mon) {
    const p = c.P[n], yun = yr.yun, y = yr.map[n], m = mon ? mon.map[n] : null;
    const pr = pair(p.shan, p.xiang, yun), fl = [];
    if (y === 5) fl.push({ v: -1, t: '流年五黃到，忌動土、裝修、釘牆' });
    if (y === 2) fl.push({ v: -1, t: '流年二黑到，留意健康' });
    for (const [s, k] of [[p.xiang, '向星'], [p.shan, '山星']]) {
      if (s === y && (y === 5 || y === 2)) fl.push({ v: -1, t: `同${k}${STAR[s]}重疊，力量加倍` });
      else if (isin(CLASH, s, y)) fl.push({ v: -1, t: `流年${STAR[y]}撞${k}${STAR[s]}：${PAIR[key(s, y)][1]}` });
      else if (isin(HAPPY, s, y)) fl.push({ v: 1, t: `流年${STAR[y]}配${k}${STAR[s]}：${PAIR[key(s, y)][0]}` });
    }
    if (y === yun) fl.push({ v: 1, t: `流年當運${STAR[y]}到，宜開揚、多用` });
    const tags = [];
    for (const [z, t] of [[yr.taisui, '太歲'], [yr.suipo, '歲破']]) if (F.zhiMount(z).n === n) tags.push(t);
    if (F.zhiMount(yr.sansha[1]).n === n) tags.push('三煞');
    const mt = m === 5 || m === 2 ? `流月${STAR[m]}到${y === 5 || y === 2 ? '，同流年凶星疊埋，呢個月更加要靜' : ''}` : '';
    return { ...p, y, m, pr, xt: tone(p.xiang, yun), st: tone(p.shan, yun), fl, tags, mt, rem: remedy(p.shan, p.xiang, yun), yrem: y === 5 || y === 2 ? '流年凶星只係今年，宜靜，傳統擺銅器。' : '' };
  }

  function wealth(c, yr) {
    const yun = yr.yun, r = [], nx = w9(yun + 1);
    const a = pick(c, 'xiang', yun), b = pick(c, 'xiang', nx);
    const warn = (n) => { const p = c.P[n], x = pair(p.shan, p.xiang, yun); return x.tone < 0 ? `呢宮山向組合 ${p.shan}${p.xiang} 要留意：${x.bad}。` : ''; };
    if (a === 5) r.push({ n: 5, k: '旺財位', t: `當運財星${STAR[yun]}入咗中宮，叫「入囚」，財氣唔易出到嚟。屋中心要光猛通爽，唔好間死。`, bad: true });
    else r.push({ n: a, k: '旺財位', t: `當運向星${STAR[yun]}到，係成間屋最主要嘅財位。宜開門開窗、光猛、有人活動，或者擺水。${warn(a)}` });
    if (b !== 5) r.push({ n: b, k: '未來財位', t: `下一運嘅向星${STAR[nx]}到，財氣慢慢嚟，適合長線儲蓄。${nx === 5 || nx === 2 ? '不過呢粒星本身帶凶性，未當運之前保持安靜。' : warn(b)}` });
    for (const s of [8, 1, 6]) if (s !== yun && s !== nx) { const n = pick(c, 'xiang', s); if (n !== 5) r.push({ n, k: '輔助財位', t: `向星${STAR[s]}到，${stateText(s, yun)}，可以做次選。${warn(n)}` }); }
    return r;
  }
  const yearWealth = (yr) => [yr.yun, w9(yr.yun + 1), 8].filter((s, i, a) => s !== 5 && s !== 2 && a.indexOf(s) === i).map((s) => ({ s, n: at(yr.map, s) }));

  const YUSE = [, '桃花、人緣、遠行', '病符，宜靜', '是非口舌，宜靜', '文昌，利讀書考試', '五黃，最忌動土', '權力、驛馬、升職', '破財、盜竊、口舌', '正財、置業', '喜慶、名氣、姻緣'];
  const YTONE = (s, yun) => (s === yun ? 1 : [5, 2, 3, 7].includes(s) ? -1 : 1);

  const ROOMS = ['', '大門', '主人房', '其他睡房', '客廳', '書房或工作位', '廚房', '廁所', '雜物房或空置'];
  function room(name, x, yun) {
    const X = `向星${STAR[x.xiang]}（${stateText(x.xiang, yun)}）`, S = `山星${STAR[x.shan]}（${stateText(x.shan, yun)}）`;
    const yr = x.fl.find((f) => f.v < 0) ? '今年要留意：' + x.fl.filter((f) => f.v < 0).map((f) => f.t).join('；') + '。' : '';
    const v = { 大門: x.xt, 客廳: x.xt, 主人房: x.st, 其他睡房: x.st, 書房或工作位: 0, 廚房: 0, 廁所: 0 }[name] ?? 0;
    const o = (v2, t) => ({ v: v2, t: t + yr + ((v2 < 0 || x.pr.tone < 0) && x.rem && !/雜物/.test(name) ? x.rem : '') });
    switch (name) {
      case '大門': return o(v, `${X}。大門納氣睇向星，${v > 0 ? '呢度開門合適，門口保持光猛闊落。' : v < 0 ? '氣口唔理想，門口宜簡潔安靜，用其他旺位嘅窗補返。' : '中性，保持整潔就得。'}`);
      case '客廳': return o(v, `${X}。客廳人多走動，${v > 0 ? '有利催旺呢粒星。' : v < 0 ? '會郁動到失運星，電視、音響、水景唔好集中喺呢個角。' : '冇特別問題。'}`);
      case '主人房': case '其他睡房': {
        const bad = x.pr.tone < 0;
        return o(bad && v > 0 ? 0 : v, `${S}。睡房主靜，睇山星，${v > 0 ? '利休息同健康。' : v < 0 ? '唔算理想，可以嘅話換房，唔得就保持安靜、少放紅色。' : '中性。'}${bad ? `組合 ${x.shan}${x.xiang}：${x.pr.bad}。` : ''}`);
      }
      case '書房或工作位': {
        const wen = [x.shan, x.xiang, x.y].filter((s) => [1, 4, 6].includes(s)).length, b = [x.shan, x.xiang].some((s) => s === 5 || s === 2) && x.pr.tone < 0;
        return o(b ? -1 : wen >= 2 || x.pr.tone > 0 ? 1 : wen ? 1 : 0, b ? `有病符或者五黃，${x.pr.bad}，唔適合長時間坐。` : wen ? `見到${[['山星', x.shan], ['向星', x.xiang], ['流年', x.y]].filter(([, s]) => [1, 4, 6].includes(s)).map(([k, s]) => k + STAR[s]).join('、')}，利讀書、文書或者升職。` : `冇一白、四綠、六白，${x.pr.tone > 0 ? '但係組合吉，做得。' : '中性。'}`);
      }
      case '廚房': {
        const rich = x.xiang === yun, six = x.n === 6 || x.shan === 6 || x.xiang === 6, soil = [x.shan, x.xiang].some((s) => s === 5 || s === 2);
        return o(rich || six || soil ? -1 : 0, `${rich ? '廚房佔咗旺財位，保持乾淨通風。' : ''}${soil ? '爐火生旺二黑或者五黃，要留意飲食同健康。' : ''}${six ? '火剋六白金，傳統叫「火燒天門」，留意長輩健康同頭痛。' : ''}${!rich && !six && !soil ? '冇明顯衝突。' : ''}`);
      }
      case '廁所': {
        const rich = x.xiang === yun || x.xiang === w9(yun + 1);
        return o(rich ? -1 : 0, rich ? '廁所佔咗財位，長關門、關廁板、保持乾爽，財位改用其他方位。' : '廁所落喺非財位，冇大問題，保持乾爽。');
      }
      default: return { v: 0, t: x.xt < 0 && x.st < 0 ? '凶位少用，用嚟擺雜物正合適。' : x.xiang === yun ? '旺財位閒置好可惜，盡量清空，開窗開燈多用。' : '冇特別問題，唔好堆到太密。' };
    }
  }

  const TOPICS = {
    財運: '財睇向星：當運向星去到邊，邊度就係旺財位，宜動、宜開揚。',
    事業學業: '睇一白、四綠、六白落喺邊：一四同宮利文名，六白利升職。',
    健康: '睡房睇山星；二黑、五黃落嘅方位要靜。',
    感情人緣: '睇一白、四綠、九紫同山星，仲有引起爭執嘅組合。',
    家宅平安: '睇是非、盜竊、火險組合，同埋太歲、三煞、五黃方位。',
  };
  function topic(name, c, yr, mon) {
    const yun = yr.yun, A = RING.map((n) => palace(c, n, yr, mon)), r = [], add = (v, n, t) => r.push({ v, b: typeof n === 'number' ? d(n) : n, t });
    const yd = (s) => at(yr.map, s);
    if (name === '財運') {
      for (const w of wealth(c, yr)) add(w.bad ? -1 : 1, w.n, `${w.k}。${w.t}`);
      add(1, '今年', yearWealth(yr).map(({ s, n }) => `流年${STAR[s]}喺${d(n)}`).join('，') + '。同上面財位重疊嘅方位最值得用。');
      const loss = yd(7); add(-1, loss, '流年七赤到，留意破財、失竊，貴重嘢唔好擺喺呢度。');
      const z = F.zhengLing(yun); if (z) add(0, '屋外', `${"〇一二三四五六七八九"[yun]}運零神喺${DIR[z.ling]}，照神喺${DIR[z.zhao]}，呢兩個方向見水、馬路或者空曠較利財；正神${DIR[z.zheng]}宜有高樓或者山。`);
    } else if (name === '事業學業') {
      for (const x of A) { const k = key(x.shan, x.xiang); if (k === 14 || k === 16 || k === 68) add(x.pr.tone < 0 ? 0 : 1, x.n, `山向 ${x.shan}${x.xiang}，${x.pr.good}，適合做書房或者工作位。`); }
      for (const x of A) for (const [s, q] of [[x.shan, '山星'], [x.xiang, '向星']]) if (key(s, x.y) === 14 || key(s, x.y) === 16) add(1, x.n, `今年流年${STAR[x.y]}配${q}${STAR[s]}，${PAIR[key(s, x.y)][0]}。`);
      add(1, yd(4), '流年四綠文昌位，讀書、考試、寫計劃書可以坐呢度。'); add(1, yd(6), '流年六白位，利升職、調動、見上司。');
      add(-1, yd(3), '流年三碧是非位，唔好喺呢度開會或者簽約。');
    } else if (name === '健康') {
      for (const s of [yun, w9(yun + 1)]) { const n = pick(c, 'shan', s); if (s === 5 || s === 2) continue; if (n === 5) add(-1, 5, `${s === yun ? '當運' : '生氣'}山星入咗中宮，力量唔易發揮，屋中心要通爽。`); else { const p = palace(c, n, yr, mon); add(p.pr.tone < 0 ? 0 : 1, n, `${s === yun ? '當運' : '生氣'}山星${STAR[s]}到，係睡房首選。${p.pr.tone < 0 ? `不過組合 ${p.shan}${p.xiang} 要留意：${p.pr.bad}。` : ''}`); } }
      for (const x of A) { const k = key(x.shan, x.xiang); if ((k === 25 || k === 55 || k === 59 || k === 22 || x.shan === 5 || x.shan === 2) && x.pr.tone < 0) add(-1, x.n, `山向 ${x.shan}${x.xiang}：${x.pr.bad}，盡量唔好做睡房。`); }
      add(-1, yd(5), '流年五黃位，今年唔好動土裝修，睡房喺呢度要保持安靜。'); add(-1, yd(2), '流年二黑病符位，留意健康，保持通風。');
    } else if (name === '感情人緣') {
      add(1, yd(1), '流年一白桃花位，利識人、改善人緣。'); add(1, yd(9), '流年九紫喜慶位，利姻緣、婚事、添丁。');
      for (const x of A) { const k = key(x.shan, x.xiang); if ([89, 19, 49, 14].includes(k) && x.pr.tone >= 0) add(1, x.n, `山向 ${x.shan}${x.xiang}：${x.pr.good}。`); else if ([23, 67, 47, 12, 37, 36].includes(k)) add(-1, x.n, `山向 ${x.shan}${x.xiang}：${x.pr.bad}。呢度做睡房要用返五行通關。`); }
      add(-1, yd(3), '流年三碧位，容易鬧交，少喺呢度傾重要事。');
    } else {
      for (const x of A) { const k = key(x.shan, x.xiang); if ([23, 33, 37, 67, 77, 79, 27, 59, 36, 69].includes(k) && x.pr.tone <= 0) add(-1, x.n, `山向 ${x.shan}${x.xiang}：${x.pr.bad}。${x.rem}`); }
      add(-1, yd(5), '流年五黃，全年最忌動土、裝修、大力敲打。');
      add(-1, '太歲歲破', `太歲喺${yr.taisui}方（${DIR[F.zhiMount(yr.taisui).n]}），歲破喺${yr.suipo}方（${DIR[F.zhiMount(yr.suipo).n]}），兩邊都唔宜動土。`);
      add(-1, '三煞', `三煞喺${DIR[F.zhiMount(yr.sansha[1]).n]}（${yr.sansha}），忌動土，背住坐都要避免。`);
      add(-1, yd(7), '流年七赤位，鎖好門窗，留意刀具同失竊。');
    }
    return { topic: name, note: TOPICS[name], lines: r };
  }

  function overview(c, yr) {
    const r = [], [lv, t] = JU[c.ju];
    const now = yr.yun;
    r.push({ b: `${c.ju}`, v: lv === '差' ? -1 : lv === '一般' ? 0 : 1, t: (now === c.yun ? '' : `呢個係${"〇一二三四五六七八九"[c.yun]}運起盤時嘅局。`) + t });
    if (now !== c.yun) {
      const w = pick(c, 'xiang', now), m = pick(c, 'shan', now), N = (n) => (n === 5 ? '中宮' : n === c.xiang.n ? '屋前' : n === c.zuo.n ? '屋後' : DIR[n]);
      r.push({ b: `而家行${"〇一二三四五六七八九"[now]}運`, v: w === 5 ? -1 : 0, t: `${STAR[c.yun]}已經唔係當運，改睇${STAR[now]}：向星（財）喺${N(w)}，山星（人）喺${N(m)}。${w === 5 ? '當運向星入中，即係「入囚」，財運偏弱；傳統做法係等大裝修、換天心先改盤。' : ''}` });
    }
    for (const p of c.pats) r.push({ b: p.id, v: p.blocked ? 0 : p.good === null ? 0 : p.good ? 1 : -1, t: PAT[p.id] + (p.blocked ? '不過山星滿盤伏吟，打劫唔用得。' : '') });
    return r;
  }

  function toText(c, house, yr, mon, rooms, an) {
    const L = [];
    L.push(`宅運：${c.yun}運（${house.basis}）`, `座向：${c.jian ? c.jianName : c.name}，向 ${c.deg.toFixed(1)}°，偏離正向 ${Math.abs(c.off).toFixed(1)}°${c.void ? '，接近' + c.void : ''}`);
    L.push(`起法：${c.ti ? '替卦' : '下卦'}；山星${c.S.center}入中${c.S.fwd ? '順' : '逆'}飛，向星${c.X.center}入中${c.X.fwd ? '順' : '逆'}飛`);
    L.push(`格局：${[c.ju, ...c.pats.map((p) => p.id)].join('、')}`, `流年：${yr.year} ${yr.gz}年，${yr.yun}運，${STAR[yr.center]}入中；太歲${yr.taisui}，歲破${yr.suipo}，三煞${yr.sansha}`);
    if (mon) L.push(`流月：${mon.zhi}月（${mon.jie}起），${STAR[mon.center]}入中`);
    L.push('各宮（方位：運星／山星／向星／流年星' + (mon ? '／流月星' : '') + '）');
    for (const n of [...RING, 5]) { const p = c.P[n]; L.push(`${d(n)}：${p.yun}／${p.shan}／${p.xiang}／${yr.map[n]}${mon ? '／' + mon.map[n] : ''}${n === c.xiang.n ? '　向' : n === c.zuo.n ? '　坐' : ''}${rooms && rooms[n] ? `　房間：${rooms[n]}` : ''}`); }
    if (an) L.push(`程式初步分析（${an.topic}）：`, ...an.lines.map((l) => `- ${l.b}：${l.t}`));
    return L.join('\n');
  }
  return { WX, WXI, NICK, MEAN, state, tone, WORD, stateText, pair, remedy, JU, PAT, palace, wealth, yearWealth, YUSE, YTONE, ROOMS, room, TOPICS, topic, overview, toText, d, at };
});
