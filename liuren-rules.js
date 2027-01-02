// 大六壬解課規則：干支、三傳、類神按事類判斷，同應期參考
// 計分係自訂嘅簡化方法，只用嚟排「偏順、參半、偏阻」，唔係準確度。
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./liuren.js'));
  else root.LiurenRules = factory(root.Liuren);
})(typeof self !== 'undefined' ? self : this, function (L) {
  const { GAN, ZHI, WX, GWX, ZWX, JIANG, mod, ke, sheng } = L;
  // [吉凶, 主事]
  const JT = {
    貴人: [1, '貴人、長輩、上司、官方'], 螣蛇: [-1, '驚恐、怪異、心緒不寧'], 朱雀: [0, '文書、消息、口舌'], 六合: [1, '和合、中介、合作、婚姻'],
    勾陳: [-1, '拖延、糾纏、爭執'], 青龍: [1, '錢財、喜慶、升遷'], 天空: [-1, '虛假、落空、講過唔算數'], 白虎: [-1, '急速、傷病、道路、壓力'],
    太常: [1, '衣食、宴會、穩定收入'], 玄武: [-1, '暗昧、失竊、欺瞞'], 太陰: [0, '暗中幫助、私下、密謀'], 天后: [1, '恩惠、包容、陰柔之助'],
  };
  const QT = { 兄弟: '同輩、競爭、分薄', 子孫: '福神、解憂、財源', 妻財: '錢財、物件', 官鬼: '職位、壓力、病、官非', 父母: '文書、長輩、房屋、證件' };
  // lei：類神。k qin 六親、jiang 天將、sha 神煞；bad = 呢樣嘢出現同有力係唔好
  const TOPICS = {
    綜合: { zhi: '對方或者環境', note: '日干係你，日支係對方或者環境，三傳係事情由頭到尾嘅經過。', lei: [] },
    求財: { zhi: '對方或者財源', note: '以妻財爻同青龍為類神。財爻要有力、唔落空亡，同日干有情。', lei: [['qin', '妻財', '錢財'], ['jiang', '青龍', '財神'], ['qin', '子孫', '財源']] },
    投資買賣: { zhi: '買賣標的', note: '日干係你，日支係標的，妻財係回報，兄弟係損耗。結果只係術數參考，唔係投資建議，記住設止蝕。', lei: [['qin', '妻財', '回報'], ['jiang', '青龍', '財神'], ['qin', '兄弟', '損耗', true]] },
    事業工作: { zhi: '公司或者職位', note: '以官鬼為職位，貴人為上司，青龍為升遷。官鬼要有力，但唔好直接克日干太重。', lei: [['qin', '官鬼', '職位'], ['jiang', '貴人', '上司、提攜'], ['jiang', '青龍', '升遷']] },
    考試文書: { zhi: '考場或者文件', note: '以父母爻同朱雀為文書、成績，官鬼為名次。', lei: [['qin', '父母', '文書、證件'], ['jiang', '朱雀', '消息、試卷'], ['qin', '官鬼', '名次']] },
    感情婚姻: { zhi: '對方', note: '日干係你，日支係對方，唔分性別。以六合為緣份，睇干支上神係咪相生相合。', lei: [['jiang', '六合', '緣份、撮合'], ['jiang', '天后', '情意'], ['sha', '桃花', '桃花']] },
    健康: { zhi: '身體、病位', note: '以官鬼同白虎為病，子孫為醫藥。官鬼白虎宜弱宜空，子孫宜強。只係養生提示，唔係診斷，唔舒服要睇醫生。', lei: [['qin', '官鬼', '病'], ['jiang', '白虎', '急病、傷'], ['qin', '子孫', '醫藥']].map((x, i) => (i < 2 ? [...x, true] : x)) },
    出行搬遷: { zhi: '目的地或者新屋', note: '以驛馬為動身，日支為目的地，白虎為道路阻滯。', lei: [['sha', '驛馬', '動身'], ['sha', '天馬', '遠行'], ['jiang', '白虎', '路上阻滯', true]] },
    家宅: { zhi: '屋企', note: '日干係人，日支係屋。宅上神生人就宜居，克人就要留神。', lei: [['qin', '父母', '房屋、長輩'], ['jiang', '太常', '衣食、安穩'], ['jiang', '螣蛇', '驚擾', true]] },
    失物尋人: { zhi: '失去嘅地方', note: '以妻財為物件，玄武為失竊。類神所落嘅方位係搵嘅方向；財爻空亡就難搵返。', lei: [['qin', '妻財', '物件'], ['jiang', '玄武', '失竊、隱藏', true], ['jiang', '六合', '隱藏、躲避']] },
    官非口舌: { zhi: '對手', note: '日干係你，日支係對手。以官鬼、勾陳、朱雀為官非口舌，子孫為解。', lei: [['qin', '官鬼', '官非', true], ['jiang', '勾陳', '糾纏', true], ['jiang', '朱雀', '口舌', true], ['qin', '子孫', '化解']] },
    合作見人: { zhi: '對方', note: '日干係你，日支係對方，六合為合作，貴人為肯幫手嘅人。', lei: [['jiang', '六合', '合作'], ['jiang', '貴人', '貴人'], ['jiang', '天空', '口講無憑', true]] },
  };
  const DIR = ['正北', '東北偏北', '東北偏東', '正東', '東南偏東', '東南偏南', '正南', '西南偏南', '西南偏西', '正西', '西北偏西', '西北偏北'];
  const he6 = (a, b) => mod(a + b) === 1, chong = (a, b) => mod(a - b) === 6, hai = (a, b) => mod(a + b) === 7;
  const say = (x) => `${x.name}（${x.qin}、${x.jiangName}${x.kong ? '、空亡' : ''}）`;
  const P = (x) => (x.kong ? 0.5 : 1);

  function findLei(c, [k, v, label, bad]) {
    const all = k === 'qin' ? ZHI.map((_, i) => i).filter((i) => L.qin(c.g, i) === v) : k === 'jiang' ? [c.gui.byTian.indexOf(JIANG.indexOf(v))] : [c.sha.find((s) => s.name === v).zhi];
    const ch = c.t.chuan, kk = c.ke.map((x) => x.zhi);
    const inCh = all.filter((z) => ch.includes(z)), inKe = all.filter((z) => kk.includes(z) && !ch.includes(z));
    const z = inCh[0] ?? inKe[0] ?? all.find((x) => !c.kong.includes(x)) ?? all[0], x = c.info(z);
    const place = inCh.length ? '三傳' + ['初', '中', '末'][ch.indexOf(z)] : inKe.length ? '四課' : '';
    const bits = [], on = x.on; let p = 0;
    if (place) { p += inCh.length ? 1 : 0.5; bits.push(`現於${place}`); } else { p -= 0.5; bits.push('唔入四課三傳，力量間接'); }
    if ('旺相'.includes(x.str)) { p += 0.5; bits.push(`月令${x.str}，有力`); } else if ('死囚'.includes(x.str)) { p -= 0.5; bits.push(`月令${x.str}，力弱`); } else bits.push('月令休');
    if (x.kong) { p -= 1; bits.push('落空亡，未能落實'); }
    if (sheng(ZWX[on], x.wx)) { p += 0.25; bits.push(`坐${ZHI[on]}受生`); } else if (ke(ZWX[on], x.wx)) { p -= 0.25; bits.push(`坐${ZHI[on]}受克`); }
    // 出行失物先需要方位
    return { b: `${v}・${label}`, t: `${x.name}，${bits.join('；')}。`, good: p > 0.5 ? !bad : p < -0.2 ? !!bad : null, p: bad ? -p : p, x, dir: DIR[on] };
  }

  const dayOfIdx = (d, n) => { const t = new Date(Date.UTC(d.y, d.m - 1, d.d + (d.late ? 1 : 0) + n)); return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`; };
  function nextDay(c, z, skipXun) {
    let n = mod(z - c.z) || 12;
    const left = 10 - c.g; // 幾多日後出旬
    while (skipXun && n < left) n += 12;
    return dayOfIdx(c.solarDate, n);
  }
  function timing(c) {
    const r = [], f = (x, lab, what) => {
      const h = mod(1 - x.zhi);
      r.push({ b: `${lab}${x.name}`, t: x.kong ? `${what}睇${x.name}，但係落空亡，要出咗呢一旬先落實：下一個${x.name}日係 ${nextDay(c, x.zhi, true)}。` : `${what}睇${x.name}同佢嘅六合${ZHI[h]}：下一個${x.name}日 ${nextDay(c, x.zhi)}，下一個${ZHI[h]}日 ${nextDay(c, h)}。` });
    };
    f(c.chuan[0], '初傳', '起動'); f(c.chuan[2], '末傳', '收結');
    return r;
  }

  function analyse(c, topic) {
    const T = TOPICS[topic] || TOPICS['綜合'], dw = GWX[c.g], gs = c.ke[0], zs = c.ke[2], [a, b, d] = c.chuan;
    let score = 0; const add = (p) => { score += p; return p > 0 ? true : p < 0 ? false : null; };
    const G = GAN[c.g] + WX[dw], Zt = ZHI[c.z] + WX[ZWX[c.z]];
    const rel = (up, me, w) => sheng(up, me) ? [1, `生${w}，得到助力`] : ke(up, me) ? [-1, `克${w}，有壓力`] : up === me ? [0.5, `同${w}比和，平穩`] : ke(me, up) ? [0.25, `受${w}所克，可以掌握，但要花力`] : [-0.5, `洩${w}嘅氣，要付出`];
    const lines = [];
    {
      const [p, t] = rel(gs.wx, dw, '日干'), j = JT[gs.jiangName];
      lines.push({ b: '你', t: `日干${G}上見${say(gs)}，${t}。${gs.jiangName}主${j[1]}。${gs.kong ? '落空亡，吉凶都減半。' : ''}`, good: add((p + j[0] * 0.5) * P(gs)) });
      const [p2, t2] = rel(zs.wx, ZWX[c.z], '日支'), j2 = JT[zs.jiangName];
      lines.push({ b: T.zhi, t: `日支${Zt}上見${say(zs)}，${t2}。${zs.jiangName}主${j2[1]}。`, good: (p2 + j2[0] * 0.5) * P(zs) > 0 ? true : (p2 + j2[0] * 0.5) * P(zs) < 0 ? false : null });
    }
    {
      const x = gs.zhi, y = zs.zhi; let p = 0; const s = [];
      if (he6(x, c.z) && he6(y, JI(c))) { p += 1.5; s.push('干上神合支、支上神合干，交車相合，雙方有情'); }
      if (x === y) { p += 0.5; s.push('兩邊上神相同，立場一致'); } else if (he6(x, y)) { p += 1; s.push(`${ZHI[x]}${ZHI[y]}六合，容易傾得埋`); } else if (chong(x, y)) { p -= 1; s.push(`${ZHI[x]}${ZHI[y]}相沖，意見對立`); } else if (hai(x, y)) { p -= 0.5; s.push(`${ZHI[x]}${ZHI[y]}相害，暗中有嫌隙`); }
      if (sheng(zs.wx, dw)) { p += 0.5; s.push('對方上神生你，對你有利'); } else if (ke(zs.wx, dw)) { p -= 0.5; s.push('對方上神克你，對方較強勢'); } else if (ke(dw, zs.wx)) s.push('你克對方上神，主動權喺你'); else if (sheng(dw, zs.wx)) { p -= 0.25; s.push('你生對方上神，你付出較多'); }
      lines.push({ b: '雙方關係', t: (s.join('；') || '冇明顯合沖，關係平淡') + '。', good: add(p) });
    }
    const chuan = [a, b, d].map((x, i) => {
      const [p, t] = rel(x.wx, dw, '日干'), j = JT[x.jiangName], w = [0.5, 0.5, 1][i], v = (p + j[0] * 0.5) * P(x) * w;
      return { b: `${['初傳・起因', '中傳・經過', '末傳・結果'][i]}　${x.dun}${x.name}`, t: `${x.qin}（${QT[x.qin]}）乘${x.jiangName}（${j[1]}），${t}。${x.kong ? ['起頭有虛，未必真係開始到', '中途有斷層或者落空', '結果落空，好事難成，壞事亦會散'][i] + '。' : ''}`, good: add(v) };
    });
    {
      const s = []; let p = 0;
      if (sheng(a.wx, b.wx) && sheng(b.wx, d.wx) && sheng(d.wx, dw)) { p += 1.5; s.push('初傳生中傳、中傳生末傳、末傳生日干，三傳遞生，一路有人推薦幫手'); }
      if (sheng(d.wx, b.wx) && sheng(b.wx, a.wx) && sheng(a.wx, dw)) { p += 1.5; s.push('末傳生中傳、中傳生初傳、初傳生日干，三傳遞生，助力由遠而近'); }
      if (ke(a.wx, b.wx) && ke(b.wx, d.wx) && ke(d.wx, dw)) { p -= 1.5; s.push('三傳遞克到日干，要防多方夾擊'); }
      if (ke(d.wx, b.wx) && ke(b.wx, a.wx) && ke(a.wx, dw)) { p -= 1.5; s.push('三傳由末遞克到日干，要防多方夾擊'); }
      for (const q of ['妻財', '官鬼', '子孫', '父母', '兄弟']) if ([a, b, d].every((x) => x.qin === q)) s.push(`三傳全部係${q}，事情圍繞${QT[q]}`);
      if ([a, b, d].every((x) => x.kong)) s.push('三傳全空，事情虛多實少');
      if (s.length) chuan.push({ b: '三傳連貫', t: s.join('；') + '。', good: add(p) });
    }
    const lei = T.lei.map((l) => { const r = findLei(c, l); add(r.p * 0.75); if (topic === '失物尋人' || topic === '出行搬遷') r.t += `落${r.dir}。`; return r; });
    let ming = [];
    if (c.ming) ming = [['本命', c.ming.ben, c.ming.benUp], ['行年', c.ming.nian, c.ming.nianUp]].map(([n, z, u], i) => {
      const x = c.info(u), [p, t] = rel(x.wx, ZWX[z], n), j = JT[x.jiangName];
      return { b: `${n}${ZHI[z]}`, t: `上見${say(x)}，${t}。${x.jiangName}主${j[1]}。`, good: add((p + j[0] * 0.5) * 0.4 * P(x)) };
    });
    c.ge.forEach((g) => { if (g.good != null) add(g.good ? 0.5 : -0.5); });
    score = Math.round(score * 10) / 10;
    const cls = score >= 2 ? 1 : score <= -2 ? 3 : 2;
    const word = ['', '偏順', '參半', '偏阻'][cls];
    const hd = d.kong ? '結果暫時落空，急唔得' : ke(d.wx, dw) ? '收尾有壓力，要留後着' : sheng(d.wx, dw) ? '收尾有助力，守得到尾就好' : ke(dw, d.wx) ? '結果掌握喺自己手，要主動爭取' : sheng(dw, d.wx) ? '結果要靠自己付出先有' : '結果平穩，冇大起跌';
    const od = a.kong ? '起頭有虛' : ke(a.wx, dw) ? '起頭有阻力' : sheng(a.wx, dw) ? '起頭有人幫' : ke(dw, a.wx) ? '起頭要自己推動' : sheng(dw, a.wx) ? '起頭要先付出' : '起頭平穩';
    return { topic, note: T.note, zhi: T.zhi, lines, chuan, lei, ming, timing: timing(c), score, cls, word, head: `${od}，${hd}。` };
  }
  const JI = (c) => L.JI[c.g];

  function toText(c, a) {
    const f = (x) => `${x.dun || '（空）'}${x.name}　${x.qin}　${x.jiangName}${x.kong ? '　空亡' : ''}　月令${x.str}　坐地盤${ZHI[x.on]}`;
    const row = (l) => l.map((x) => `- ${x.b}：${x.t}`).join('\n');
    return [
      `起課時間：${c.clock}${c.solar ? `（真太陽時 ${c.solar}）` : ''}${c.live ? '，活時起課' : ''}`,
      `四柱：${c.yearGZ}年 ${c.monthGZ}月 ${c.dayGZ}日 ${c.hourGZ}時　${c.xun}旬，空亡${c.kong.map((k) => ZHI[k]).join('')}`,
      `月將：${ZHI[c.yj]}（${c.yjName}，${c.zhongqi}後）加${ZHI[c.hz]}時，${c.day ? '晝' : '夜'}貴人${ZHI[c.gui.gui]}，${c.gui.forward ? '順' : '逆'}行`,
      `天地盤（地盤→天盤、天將）：${ZHI.map((n, i) => `${n}→${ZHI[c.up(i)]}${JIANG[c.gui.byTian[c.up(i)]]}`).join('，')}`,
      `四課：${c.ke.map((k, i) => `第${'一二三四'[i]}課 ${k.name}加${k.gan != null ? GAN[k.gan] : ZHI[k.low]}（${k.jiangName}${k.rel ? (k.rel === '賊' ? '，下賊上' : '，上克下') : ''}）`).join('；')}`,
      `初傳：${f(c.chuan[0])}`, `中傳：${f(c.chuan[1])}`, `末傳：${f(c.chuan[2])}`,
      `取傳：${c.t.method}。${c.t.why.join('；')}`,
      `課體：${c.ge.map((g) => `${g.n}（${g.t}）`).join('；')}`,
      `神煞：${c.sha.map((s) => s.name + ZHI[s.zhi]).join('、')}`,
      c.ming ? `問事人：虛齡 ${c.ming.age}，${c.ming.gender}，本命${ZHI[c.ming.ben]}，行年${ZHI[c.ming.nian]}` : '',
      `\n事類：${a.topic}（${a.note}）\n程式初步判斷：${a.word}。${a.head}`,
      row([...a.lines, ...a.chuan, ...a.lei, ...a.ming]), `應期參考：\n${row(a.timing)}`,
    ].filter(Boolean).join('\n');
  }
  return { TOPICS, analyse, toText, JT, QT };
});
