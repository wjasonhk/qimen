// 股票投資事類：日干宮（自己）、時干宮（股票）、生門宮（回報）三宮對比
// 口訣組合（星＋門＋神）＋ 戊本金、三宮生克、空亡入墓擊刑門迫、旺衰、開門大市、馬星，綜合計分
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.QimenStock = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const PALACE_WX = { 1: '水', 2: '土', 3: '木', 4: '木', 6: '金', 7: '金', 8: '土', 9: '火' };
  const DOOR_WX = { 休門: '水', 生門: '土', 傷門: '木', 杜門: '木', 景門: '火', 死門: '土', 驚門: '金', 開門: '金' };
  const STEM_WX = { 甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土', 己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水' };
  const KE = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };
  const SHENG = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
  const SEASON = { 寅: '木', 卯: '木', 辰: '土', 巳: '火', 午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水', 子: '水', 丑: '土' };
  const XUN_YI = { 子: '戊', 戌: '己', 申: '庚', 午: '辛', 辰: '壬', 寅: '癸' };
  const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥';
  const JIXING = { 戊: 3, 己: 2, 庚: 8, 辛: 9, 壬: 4, 癸: 4 };
  const RUMU = { 甲: 2, 乙: 6, 丙: 6, 丁: 8, 戊: 6, 己: 8, 庚: 8, 辛: 4, 壬: 4, 癸: 2 };
  const ORIG_STAR = { 1: '天蓬', 2: '天芮', 3: '天沖', 4: '天輔', 6: '天心', 7: '天柱', 8: '天任', 9: '天英' };
  const OPP = { 1: 9, 9: 1, 2: 8, 8: 2, 3: 7, 7: 3, 4: 6, 6: 4 };
  const CHONG_MU = { 2: '丑', 4: '戌', 6: '辰', 8: '未' }; // 墓宮（未辰戌丑）之沖

  // 核心符號
  const SYMBOL = {
    傷門: '大投資、競爭力', 生門: '獲利、利潤', 死門: '損失', 驚門: '波動、突然',
    天蓬: '賭博、冒險', 天芮: '問題', 白虎: '壞消息', 螣蛇: '糾纏、反覆', 玄武: '虛假、暗損', 杜門: '閉塞、不明朗',
  };
  const DOOR_PT = { 生門: 1, 傷門: 1, 開門: 0.5, 休門: 0, 景門: 0, 杜門: -0.5, 死門: -1, 驚門: -1 };
  const GOD_PT = { 值符: 0.5, 太陰: 0.5, 六合: 0.5, 九天: 0.5, 九地: 0, 白虎: -1, 螣蛇: -1, 玄武: -1 };
  const STAR_PT = { 天心: 0.5, 天任: 0.5, 天輔: 0.5, 天沖: 0.5, 天禽: 0, 天英: 0, 天蓬: 0, 天柱: -0.5, 天芮: -1 };

  // 口訣組合：星（任一）＋門（任一）＋神（任一）同宮
  const COMBOS = [
    { name: '穩陣累積', good: true, star: ['天心', '天任'], door: ['傷門', '生門'], god: ['值符', '太陰'] },
    { name: '冒險', good: true, star: ['天蓬'], door: ['傷門', '生門'], god: ['六合'] },
    { name: '智識及技術', good: true, star: ['天輔'], door: ['傷門', '生門'], god: ['太陰'] },
    { name: '時機精準', good: true, star: ['天沖'], door: ['傷門', '生門'], god: ['九天'] },
    { name: '蝕錢格局', good: false, star: ['天芮'], door: ['死門', '驚門'], god: ['玄武'] },
    { name: '壞消息', good: false, star: ['天柱'], door: ['驚門'], god: ['白虎', '螣蛇'] },
    { name: '表面風光內裏空', good: false, star: ['天英'], door: ['杜門'], god: ['六合', '太陰'] },
    { name: '本金綁死', good: false, star: ['天任', '天芮'], door: ['生門'], god: ['螣蛇'] },
  ];
  // 奇儀組合（天盤干＋地盤干）
  const PAIRS = {
    戊丙: ['青龍返首', 1], 丙戊: ['飛鳥跌穴', 1], 乙辛: ['青龍逃走', -1], 辛乙: ['白虎猖狂', -1],
    丙庚: ['熒入太白', -1], 庚丙: ['太白入熒', -1], 丁癸: ['朱雀投江', -1], 癸丁: ['螣蛇夭矯', -1],
    庚癸: ['大格', -1], 庚壬: ['小格', -1], 庚己: ['刑格', -1], 庚庚: ['戰格', -1], 丙丙: ['月奇悖師', -1],
    乙丙: ['奇儀順遂', 1], 乙丁: ['奇儀相佐', 1], 丙乙: ['日月並行', 1], 丙丁: ['星奇朱雀', 1], 丁乙: ['人遁吉格', 1], 丁丙: ['星隨月轉', 1],
    壬戊: ['小蛇化龍', 1], 癸戊: ['天乙會合', 1], 戊癸: ['青龍華蓋', 1], 庚戊: ['天乙伏宮', -1], 辛戊: ['困龍被傷', -1], 戊壬: ['青龍入天牢', -1], 戊辛: ['青龍折足', -1], 戊庚: ['值符飛宮', -1],
  };
  const pairsIn = (x) => x.heaven.map((h) => PAIRS[h + x.earth] && { text: `${h}加${x.earth}：${PAIRS[h + x.earth][0]}`, pt: PAIRS[h + x.earth][1] }).filter(Boolean);
  const comboText = (k) => `${k.star.join('/')}＋${k.door.join('/')}＋${k.god.join('/')}`;

  function stemOfPillar(gz) {
    if (gz[0] !== '甲') return gz[0];
    const xunZhi = ZHI[(ZHI.indexOf(gz[1]) - GAN.indexOf('甲') + 12) % 12];
    return XUN_YI[xunZhi];
  }
  function wangShuai(wx, monthZhi) {
    const m = SEASON[monthZhi];
    if (wx === m) return '旺';
    if (SHENG[m] === wx) return '相';
    if (SHENG[wx] === m) return '休';
    if (KE[wx] === m) return '囚';
    return '死';
  }
  const outer = (c) => Object.values(c.palaces).filter((x) => x.palace !== 5);
  const findStem = (c, s) => outer(c).find((x) => x.heaven.includes(s));
  const pname = (x) => `${x.name}${x.palace}宮`;

  function combosIn(x) {
    const full = [], part = [];
    for (const k of COMBOS) {
      const hit = [k.star.some((s) => x.star.includes(s)), k.door.includes(x.door), k.god.includes(x.god)];
      const n = hit.filter(Boolean).length;
      if (n === 3) full.push(k);
      else if (n === 2) part.push({ k, miss: ['星', '門', '神'][hit.indexOf(false)] });
    }
    return { full, part };
  }

  // 一個宮嘅狀態扣分（stem 為該宮用神天干，可無）
  function defects(c, x, stem) {
    const out = [];
    if (x.kong) out.push('空亡');
    if (stem && RUMU[stem] === x.palace) out.push(`${stem}入墓`);
    if (stem && JIXING[stem] === x.palace) out.push(`${stem}擊刑`);
    if (x.door && KE[DOOR_WX[x.door]] === PALACE_WX[x.palace]) out.push('門迫');
    return out;
  }

  // 宮 A 對 日干宮 嘅生克（以宮五行）
  function relation(a, self) {
    const wa = PALACE_WX[a.palace], ws = PALACE_WX[self.palace];
    if (a.palace === self.palace) return '同宮';
    if (wa === ws) return '比和';
    if (SHENG[wa] === ws) return '生我';
    if (KE[wa] === ws) return '克我';
    if (KE[ws] === wa) return '我克';
    return '我生';
  }
  const REL_RETURN = { 同宮: [1, '生門與日干同宮，財在身邊'], 生我: [1.5, '生門宮生日干宮，財來就我'], 我克: [1, '日干宮克生門宮，我能取財'], 比和: [0.5, '生門宮與日干宮比和'], 我生: [-0.5, '日干宮生生門宮，付出多、耗力求財'], 克我: [-1.5, '生門宮克日干宮，為財所困'] };
  const REL_STOCK = { 同宮: [0.5, '股票與自己同宮，關係密切'], 生我: [1, '時干宮生日干宮，股票利我'], 我克: [0.5, '日干宮克時干宮，我能駕馭'], 比和: [0.5, '時干宮與日干宮比和'], 我生: [-0.5, '日干宮生時干宮，要不斷付出'], 克我: [-1, '時干宮克日干宮，股票傷我'] };

  function analyse(c) {
    const mz = c.pillars.month[1];
    const dayStem = stemOfPillar(c.pillars.day), hourStem = stemOfPillar(c.pillars.hour);
    const self = findStem(c, dayStem), stock = findStem(c, hourStem);
    const ret = outer(c).find((x) => x.door === '生門');
    const shang = outer(c).find((x) => x.door === '傷門');
    const ben = findStem(c, '戊');
    const kai = outer(c).find((x) => x.door === '開門');
    const reasons = []; // {pt, text, scope: both|long|short}
    let scope = 'both';
    const add = (pt, text) => { if (pt) reasons.push({ pt, text, scope }); };
    const roles = [
      { key: 'self', role: '自己', label: `日干（${dayStem}）`, x: self, stem: dayStem },
      { key: 'stock', role: '股票', label: `時干（${hourStem}）`, x: stock, stem: hourStem },
      { key: 'ret', role: '回報', label: '生門（正財）', x: ret, stem: null },
      { key: 'pian', role: '偏財', label: '傷門（偏財）', x: shang, stem: null },
    ];
    const palaces = roles.map((r) => {
      const x = r.x;
      scope = r.key === 'ret' ? 'long' : r.key === 'pian' ? 'short' : 'both';
      const sym = [];
      const p1 = STAR_PT[x.star[0]] || 0, p2 = DOOR_PT[x.door] || 0, p3 = GOD_PT[x.god] || 0;
      for (const t of [x.star[0], x.door, x.god]) if (SYMBOL[t]) sym.push(`${t}（${SYMBOL[t]}）`);
      const symPt = p1 + p2 + p3;
      add(symPt, `${r.role}宮 ${x.star[0]}・${x.door}・${x.god}`);
      const cb = combosIn(x);
      for (const k of cb.full) add(k.good ? 2 : -2, `${r.role}宮成「${k.name}」（${comboText(k)}）`);
      const df = defects(c, x, r.stem);
      for (const d of df) add(-1, `${r.role}宮${d}`);
      let season = null;
      if (r.key === 'self') { season = wangShuai(STEM_WX[r.stem], mz); add(/[旺相]/.test(season) ? 0.5 : /[囚死]/.test(season) ? -0.5 : 0, `日干${r.stem}於${mz}月${season}`); }
      if (r.key === 'ret') { season = wangShuai('土', mz); add(/[旺相]/.test(season) ? 0.5 : /[囚死]/.test(season) ? -0.5 : 0, `生門（土）於${mz}月${season}`); }
      if (r.key === 'pian') {
        season = wangShuai('木', mz); add(/[旺相]/.test(season) ? 0.5 : /[囚死]/.test(season) ? -0.5 : 0, `傷門（木）於${mz}月${season}`);
        if (SHENG[PALACE_WX[x.palace]] === '木') add(0.5, `傷門得宮生（${x.name}${PALACE_WX[x.palace]}生木）`);
      }
      const prs = (r.key === 'ret' || r.key === 'pian') ? pairsIn(x) : [];
      for (const q of prs) add(q.pt, `${r.role}宮${q.text}（${q.pt > 0 ? '吉' : '凶'}）`);
      return { pairs: prs, ...r, palace: x.palace, name: pname(x), star: x.star.join('/'), door: x.door, god: x.god, heaven: x.heaven.join(''), earth: x.earth,
        kong: x.kong, horse: x.horse, symbols: sym, combos: cb.full.map((k) => ({ name: k.name, good: k.good, text: comboText(k) })),
        partial: cb.part.map(({ k, miss }) => ({ name: k.name, good: k.good, miss })), defects: df, season };
    });

    // 三宮生克
    const rRet = relation(ret, self), rStock = relation(stock, self), rPian = relation(shang, self);
    scope = 'long'; add(REL_RETURN[rRet][0], REL_RETURN[rRet][1]);
    scope = 'short'; add(REL_RETURN[rPian][0], REL_RETURN[rPian][1].replace(/生門宮/g, '傷門宮').replace('財來就我', '偏財生我').replace('為財所困', '偏財克我').replace('生門與', '傷門與').replace('財在身邊', '偏財在身邊'));
    scope = 'both'; add(REL_STOCK[rStock][0], REL_STOCK[rStock][1]);

    // 戊：本金
    let benPt = 0; const benNotes = [];
    if (ben) {
      for (const d of defects(c, ben, '戊')) { benPt -= 0.5; benNotes.push(d); }
      if (['死門', '驚門'].includes(ben.door)) { benPt -= 0.5; benNotes.push(ben.door); }
      if (['白虎', '玄武', '螣蛇'].includes(ben.god)) { benPt -= 0.5; benNotes.push(ben.god); }
      if (['生門', '傷門', '開門'].includes(ben.door)) { benPt += 0.5; benNotes.push(ben.door); }
      if (['值符', '太陰', '六合', '九天'].includes(ben.god)) { benPt += 0.5; benNotes.push(ben.god); }
      if (ben.palace === ret.palace) { benPt += 0.5; benNotes.push('與生門同宮'); }
      benPt = Math.max(-1.5, Math.min(1.5, benPt));
      add(benPt, `戊（本金）落${pname(ben)}：${benNotes.join('、') || '平穩'}`);
    }

    // 開門：大市／公司
    let kaiPt = 0; const kaiNotes = [];
    if (kai) {
      if (GOD_PT[kai.god] > 0) { kaiPt += 0.5; kaiNotes.push(kai.god); }
      if (GOD_PT[kai.god] < 0) { kaiPt -= 0.5; kaiNotes.push(kai.god); }
      const kd = defects(c, kai, null);
      if (kd.length) { kaiPt -= 0.5; kaiNotes.push(...kd); }
      kaiPt = Math.max(-0.5, Math.min(0.5, kaiPt));
      add(kaiPt, `開門（大市／公司）落${pname(kai)}：${kaiNotes.join('、') || '平'}`);
    }

    // 伏吟反吟
    const fu = outer(c).every((x) => ORIG_STAR[x.palace] === x.star[0]);
    const fan = outer(c).every((x) => ORIG_STAR[OPP[x.palace]] === x.star[0]);
    if (fu) add(-0.5, '全盤伏吟：主靜，宜守候、升勢慢');
    if (fan) add(-0.5, '全盤反吟：主反覆、急上急落');

    // 馬星、應期
    const notes = [];
    const horseRoles = palaces.filter((p) => p.horse).map((p) => p.role);
    if (horseRoles.length) notes.push(`馬星臨${horseRoles.join('、')}宮：變動快，宜短線、留意急升急跌`);
    const yingqi = [];
    for (const p of palaces) {
      if (p.kong) yingqi.push(`${p.role}宮空亡：事未落實，逢${c.kong.join('或')}日／時填實再應`);
      for (const d of p.defects) if (d.endsWith('入墓')) yingqi.push(`${p.role}宮${d}：受困，逢${CHONG_MU[p.palace]}日／時沖開墓庫方動`);
    }
    if (ben && ben.kong) yingqi.push(`戊（本金）空亡：資金未到位或虛`);
    if (self.palace === stock.palace) notes.push('日干時干同宮：自己同股票關係密切，結果主要睇呢一宮');

    const sum = (f) => Math.round(reasons.filter(f).reduce((s, r) => s + r.pt, 0) * 2) / 2;
    const judge = (v) => (v >= 2 ? '進取' : v <= -2 ? '保守' : '觀望');
    const score = sum((r) => r.scope !== 'short'), shortScore = sum((r) => r.scope !== 'long');
    const verdict = judge(score), shortVerdict = judge(shortScore);
    const goodCombo = palaces.some((p) => p.combos.some((k) => k.good));
    const badCombo = palaces.some((p) => p.combos.some((k) => !k.good));
    return {
      dayStem, hourStem, palaces, relation: { ret: rRet, stock: rStock, pian: rPian },
      ben: ben ? { name: pname(ben), notes: benNotes, pt: benPt } : null,
      kai: kai ? { name: pname(kai), notes: kaiNotes, pt: kaiPt } : null,
      fu, fan, notes, yingqi, reasons, score, verdict, shortScore, shortVerdict, goodCombo, badCombo,
    };
  }

  function toText(a) {
    const sg = (v) => `${v >= 0 ? '+' : ''}${v}`;
    const L = [`【股票投資判斷】中長線（生門正財為主）：${a.verdict}（${sg(a.score)} 分）；短炒（傷門偏財為主）：${a.shortVerdict}（${sg(a.shortScore)} 分）。≥+2 進取、≤−2 保守，其餘觀望。`,
      '（傷門偏財係補充派別睇法；傷門亦主傷損，短炒必須設止蝕。）'];
    for (const p of a.palaces) {
      L.push(`・${p.role}宮＝${p.label}落${p.name}：${p.star}、${p.door}、${p.god}，天盤${p.heaven}／地盤${p.earth}` +
        (p.defects.length ? `；${p.defects.join('、')}` : '') + (p.horse ? '；馬星' : '') + (p.season ? `；${p.season}` : '') +
        (p.combos.length ? `；成「${p.combos.map((k) => k.name).join('」「')}」` : '') +
        (p.partial.length ? `；近似${p.partial.map((k) => `「${k.name}」(缺${k.miss})`).join('')}` : '') +
        (p.pairs && p.pairs.length ? `；${p.pairs.map((q) => q.text).join('、')}` : ''));
    }
    L.push(`・生克：生門宮對日干宮＝${a.relation.ret}；傷門宮對日干宮＝${a.relation.pian}；時干宮對日干宮＝${a.relation.stock}`);
    if (a.ben) L.push(`・戊（本金）落${a.ben.name}：${a.ben.notes.join('、') || '平穩'}`);
    if (a.kai) L.push(`・開門（大市／公司）落${a.kai.name}：${a.kai.notes.join('、') || '平'}`);
    for (const n of a.notes) L.push(`・${n}`);
    for (const y of a.yingqi) L.push(`・應期：${y}`);
    const SC = { both: '兩者', long: '中長線', short: '短炒' };
    L.push('計分明細：' + a.reasons.map((r) => `[${SC[r.scope]}] ${r.text}（${sg(r.pt)}）`).join('；'));
    return L.join('\n');
  }

  const METHOD = `股票投資取用：日干宮代表自己，時干宮代表所問股票（項目），生門宮代表回報；戊為本金，開門為大市或公司狀況，馬星看變動快慢。
核心符號：傷門＝大投資、競爭力；生門＝獲利；死門＝損失；驚門＝波動、突然；天蓬＝賭博、冒險；天芮＝問題；白虎＝壞消息；螣蛇＝糾纏、反覆。
可以進取嘅組合（同一宮內星＋門＋神）：穩陣累積＝天心/天任＋傷門/生門＋值符/太陰；冒險＝天蓬＋傷門/生門＋六合；智識及技術＝天輔＋傷門/生門＋太陰；時機精準＝天沖＋九天＋傷門/生門。
保守為上嘅組合：蝕錢格局＝天芮＋死門/驚門＋玄武；壞消息＝天柱＋驚門＋白虎/螣蛇；表面風光內裏空＝天英＋杜門＋六合/太陰；本金綁死＝天任/天芮＋生門＋螣蛇。
再加：三宮之間生克（生門宮生或被日干宮克為得財，生門宮克日干宮為財難得）；用神逢空亡、入墓、擊刑、門迫要扣分，空亡待填實為應期；戊（本金）受傷主蝕本；日干同生門旺衰。
傷門偏財（補充派別）：傷門宮當偏財（投機、短炒嘅錢），睇傷門宮對日干宮生克（生我加分、克我扣分）、門得宮生或門迫、空亡、星門神組合、奇儀吉凶格（例如壬加戊小蛇化龍）。中長線以生門正財為主，短炒以傷門偏財為主，分開結論；傷門亦主傷損，短炒要設止蝕。`;

  return { analyse, toText, COMBOS, METHOD, DOOR_PT, GOD_PT, STAR_PT };
});
