// 用神、格局標記：通行取法
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.QimenRules = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const PALACE_WX = { 1: '水', 2: '土', 3: '木', 4: '木', 5: '土', 6: '金', 7: '金', 8: '土', 9: '火' };
  const DOOR_WX = { 休門: '水', 生門: '土', 傷門: '木', 杜門: '木', 景門: '火', 死門: '土', 驚門: '金', 開門: '金' };
  const STAR_WX = { 天蓬: '水', 天芮: '土', 天沖: '木', 天輔: '木', 天禽: '土', 天心: '金', 天柱: '金', 天任: '土', 天英: '火' };
  const STEM_WX = { 甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土', 己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水' };
  const KE = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' }; // A 克 B
  const SHENG = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
  const XUN_YI = { 子: '戊', 戌: '己', 申: '庚', 午: '辛', 辰: '壬', 寅: '癸' };
  const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥';
  const ORIG_DOOR = { 1: '休門', 2: '死門', 3: '傷門', 4: '杜門', 6: '開門', 7: '驚門', 8: '生門', 9: '景門' };
  const ORIG_STAR = { 1: '天蓬', 2: '天芮', 3: '天沖', 4: '天輔', 6: '天心', 7: '天柱', 8: '天任', 9: '天英' };
  const OPP = { 1: 9, 9: 1, 2: 8, 8: 2, 3: 7, 7: 3, 4: 6, 6: 4 };
  const JIXING = { 戊: 3, 己: 2, 庚: 8, 辛: 9, 壬: 4, 癸: 4 }; // 六儀擊刑
  const RUMU = { 甲: 2, 乙: 6, 丙: 6, 丁: 8, 戊: 6, 己: 8, 庚: 8, 辛: 4, 壬: 4, 癸: 2 }; // 十干入墓（陽干順、陰干逆）
  // 天盤干 + 地盤干 常見格局
  const PAIRS = {
    戊丙: ['青龍返首', '吉'], 丙戊: ['飛鳥跌穴', '吉'], 乙辛: ['青龍逃走', '凶'], 辛乙: ['白虎猖狂', '凶'],
    丙庚: ['熒入太白', '凶'], 庚丙: ['太白入熒', '凶'], 丁癸: ['朱雀投江', '凶'], 癸丁: ['螣蛇夭矯', '凶'],
    庚癸: ['大格', '凶'], 庚壬: ['小格', '凶'], 庚己: ['刑格', '凶'], 庚庚: ['戰格', '凶'],
    乙乙: ['日奇伏吟', '平'], 丙丙: ['月奇悖師', '凶'], 丁丁: ['星奇伏吟', '平'],
    乙丙: ['奇儀順遂', '吉'], 乙丁: ['奇儀相佐', '吉'], 丙乙: ['日月並行', '吉'], 丙丁: ['星奇朱雀', '吉'], 丁乙: ['人遁吉格', '吉'], 丁丙: ['星隨月轉', '吉'],
    壬戊: ['小蛇化龍', '吉'], 癸戊: ['天乙會合', '吉'], 戊癸: ['青龍華蓋', '吉'], 庚戊: ['天乙伏宮', '凶'], 辛戊: ['困龍被傷', '凶'], 戊壬: ['青龍入天牢', '凶'], 戊辛: ['青龍折足', '凶'], 戊庚: ['值符飛宮', '凶'],
  };
  const SEASON = { 寅: '木', 卯: '木', 辰: '土', 巳: '火', 午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水', 子: '水', 丑: '土' };
  function wangShuai(wx, monthZhi) {
    const m = SEASON[monthZhi];
    if (wx === m) return '旺';
    if (SHENG[m] === wx) return '相';
    if (SHENG[wx] === m) return '休';
    if (KE[wx] === m) return '囚';
    return '死';
  }

  const CATS = {
    '求財：正財': { items: ['日干', '時干', '生門', '戊'], note: '生門為利潤，戊為本錢，日干為求財人，時干為所求之事。' },
    '求財：偏財': { items: ['日干', '時干', '生門', '戊', '六合'], note: '偏財重生門與戊，六合主交易合作、中間人。' },
    '求財：橫財': { items: ['日干', '生門', '戊', '天蓬', '九天'], note: '橫財投機看生門、戊；天蓬主冒險投機，九天主揚升、搏大。' },
    股票投資: { items: ['日干', '時干', '生門', '傷門', '戊', '開門', '馬星'], note: '日干宮為自己，時干宮為所問股票，生門宮為正財回報（中長線），傷門宮為偏財（短炒）；戊為本金，開門為大市或公司，馬星看變動快慢。' },
    事業: { items: ['日干', '時干', '開門', '值符'], note: '開門為工作職位，值符為上司或貴人，時干為所謀之事。' },
    '感情婚姻：日干時干': { items: ['日干', '時干', '六合'], note: '日干為問事人，時干為對方（異性同性皆適用），六合主婚姻與關係。' },
    '感情婚姻：乙庚': { items: ['乙', '庚', '六合', '日干'], note: '傳統取法：乙為女方，庚為男方，六合為媒介與婚姻。' },
    家宅: { items: ['日干', '生門', '六合', '九地'], note: '生門為宅，日干為宅主，六合為家人，九地為地基與穩定。' },
    健康: { items: ['日干', '天芮', '天心', '乙', '死門'], note: '日干為病人，天芮為病，天心為醫生，乙為藥，死門看凶險。' },
    出行: { items: ['日干', '時干', '開門', '馬星'], note: '日干為出行人，時干為目的地或所辦之事，開門主出行，馬星主動。' },
    其他: { items: ['日干', '時干', '值符', '值使'], note: '日干為問事人，時干為所問之事。' },
  };

  function stemOfPillar(gz) {
    if (gz[0] !== '甲') return gz[0];
    const gi = GAN.indexOf(gz[0]), zi = ZHI.indexOf(gz[1]);
    const xunZhi = ZHI[(zi - gi + 12) % 12];
    return XUN_YI[xunZhi];
  }

  function locate(c, item) {
    const P = Object.values(c.palaces).filter((x) => x.palace !== 5);
    const hits = (f) => P.filter(f).map((x) => x.palace);
    if (item === '日干' || item === '時干') {
      const s = stemOfPillar(item === '日干' ? c.pillars.day : c.pillars.hour);
      return { label: `${item}（${s}）`, palaces: hits((x) => x.heaven.includes(s)), stem: s };
    }
    if (item === '值符') return { label: `值符（${c.zhiFu}）`, palaces: [c.zhiFuPalace] };
    if (item === '值使') return { label: `值使（${c.zhiShi}）`, palaces: [c.zhiShiPalace] };
    if (item === '馬星') return { label: `馬星（${c.horse}）`, palaces: hits((x) => x.horse) };
    if (item.endsWith('門')) return { label: item, palaces: hits((x) => x.door === item) };
    if (item.startsWith('天')) return { label: item, palaces: hits((x) => x.star.includes(item)) };
    if (GAN.includes(item)) return { label: item, palaces: hits((x) => x.heaven.includes(item)), stem: item };
    return { label: item, palaces: hits((x) => x.god === item) };
  }

  function palaceMarks(c, p) {
    const x = c.palaces[p], out = [];
    const pw = PALACE_WX[p];
    if (x.door) {
      const dw = DOOR_WX[x.door];
      if (KE[dw] === pw) out.push('門迫');
      else if (KE[pw] === dw) out.push('門受制');
      if (ORIG_DOOR[p] === x.door) out.push('門伏吟');
      if (ORIG_DOOR[OPP[p]] === x.door) out.push('門反吟');
    }
    if (x.star[0] && ORIG_STAR[p] === x.star[0]) out.push('星伏吟');
    if (x.star[0] && ORIG_STAR[OPP[p]] === x.star[0]) out.push('星反吟');
    for (const s of x.heaven) {
      if (JIXING[s] === p) out.push(`${s}擊刑`);
      if (RUMU[s] === p) out.push(`${s}入墓`);
      const pr = PAIRS[s + x.earth];
      if (pr) out.push(`${s}加${x.earth}：${pr[0]}（${pr[1]}）`);
    }
    if (x.kong) out.push('空亡');
    if (x.horse) out.push('馬星');
    return out;
  }

  function analyse(c, cat) {
    const def = CATS[cat] || CATS['其他'];
    const mz = c.pillars.month[1];
    const yong = def.items.map((it) => {
      const r = locate(c, it);
      r.detail = r.palaces.map((p) => {
        const x = c.palaces[p];
        const wx = r.stem ? STEM_WX[r.stem] : it.endsWith('門') ? DOOR_WX[it] : STAR_WX[it];
        return {
          palace: p, name: `${x.name}${p}宮`, palaceWx: PALACE_WX[p],
          season: wx ? wangShuai(wx, mz) : null, marks: palaceMarks(c, p),
          god: x.god, star: x.star.join('/'), door: x.door, heaven: x.heaven.join(''), earth: x.earth,
        };
      });
      return r;
    });
    const allMarks = {};
    for (let p = 1; p <= 9; p++) if (p !== 5) { const m = palaceMarks(c, p); if (m.length) allMarks[p] = m; }
    return { cat, note: def.note, yong, allMarks };
  }

  function toText(a, c) {
    const L = [`事類：${a.cat}`, `取用：${a.note}`];
    for (const y of a.yong) {
      if (!y.detail.length) { L.push(`・${y.label}：盤中未見`); continue; }
      for (const d of y.detail) L.push(`・${y.label} 落${d.name}（宮屬${d.palaceWx}${d.season ? `，於${c.pillars.month[1]}月${d.season}` : ''}）：${d.god}、${d.star}、${d.door}、天盤${d.heaven}／地盤${d.earth}${d.marks.length ? '；' + d.marks.join('、') : ''}`);
    }
    L.push('各宮格局：');
    for (const [p, m] of Object.entries(a.allMarks)) L.push(`　${c.palaces[p].name}${p}宮：${m.join('、')}`);
    return L.join('\n');
  }

  return { analyse, toText, CATS: Object.keys(CATS) };
});
