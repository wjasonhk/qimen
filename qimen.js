// 奇門遁甲起盤引擎：時家、轉盤、拆補法、真太陽時
// Depends on lunar-javascript (Solar). In browser: window.Solar; in node: require.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('lunar-javascript').Solar);
  } else {
    root.Qimen = factory(root.Solar);
  }
})(typeof self !== 'undefined' ? self : this, function (Solar) {
  const GAN = '甲乙丙丁戊己庚辛壬癸'.split('');
  const ZHI = '子丑寅卯辰巳午未申酉戌亥'.split('');
  const YI_ORDER = '戊己庚辛壬癸丁丙乙'.split(''); // 三奇六儀
  const XUN_YI = { 子: '戊', 戌: '己', 申: '庚', 午: '辛', 辰: '壬', 寅: '癸' }; // 旬首支 -> 遁儀
  const PALACE_NAME = { 1: '坎', 2: '坤', 3: '震', 4: '巽', 5: '中', 6: '乾', 7: '兌', 8: '艮', 9: '離' };
  const RING = [1, 8, 3, 4, 9, 2, 7, 6]; // 順時針外圈
  const STAR_HOME = { 1: '天蓬', 2: '天芮', 3: '天沖', 4: '天輔', 5: '天禽', 6: '天心', 7: '天柱', 8: '天任', 9: '天英' };
  const DOOR_HOME = { 1: '休門', 2: '死門', 3: '傷門', 4: '杜門', 6: '開門', 7: '驚門', 8: '生門', 9: '景門' };
  const GODS = ['值符', '螣蛇', '太陰', '六合', '白虎', '玄武', '九地', '九天'];
  const ZHI_PALACE = { 子: 1, 丑: 8, 寅: 8, 卯: 3, 辰: 4, 巳: 4, 午: 9, 未: 2, 申: 2, 酉: 7, 戌: 6, 亥: 6 };

  // 拆補法局數表：[上元, 中元, 下元]
  const JU = {
    冬至: [1, 7, 4], 小寒: [2, 8, 5], 大寒: [3, 9, 6], 立春: [8, 5, 2], 雨水: [9, 6, 3], 驚蟄: [1, 7, 4],
    春分: [3, 9, 6], 清明: [4, 1, 7], 穀雨: [5, 2, 8], 立夏: [4, 1, 7], 小滿: [5, 2, 8], 芒種: [6, 3, 9],
    夏至: [9, 3, 6], 小暑: [8, 2, 5], 大暑: [7, 1, 4], 立秋: [2, 5, 8], 處暑: [1, 4, 7], 白露: [9, 3, 6],
    秋分: [7, 1, 4], 寒露: [6, 9, 3], 霜降: [5, 8, 2], 立冬: [6, 9, 3], 小雪: [5, 8, 2], 大雪: [4, 7, 1],
  };
  const YANG_TERMS = ['冬至', '小寒', '大寒', '立春', '雨水', '驚蟄', '春分', '清明', '穀雨', '立夏', '小滿', '芒種'];
  const S2T = { 惊蛰: '驚蟄', 谷雨: '穀雨', 小满: '小滿', 芒种: '芒種', 处暑: '處暑', 白露: '白露', 寒露: '寒露', 霜降: '霜降', 小雪: '小雪', 大雪: '大雪', 立冬: '立冬', 秋分: '秋分', 立秋: '立秋', 大暑: '大暑', 小暑: '小暑', 夏至: '夏至', 立夏: '立夏', 清明: '清明', 春分: '春分', 雨水: '雨水', 立春: '立春', 大寒: '大寒', 小寒: '小寒', 冬至: '冬至', DONG_ZHI: '冬至', XIAO_HAN: '小寒', DA_HAN: '大寒', LI_CHUN: '立春', YU_SHUI: '雨水', JING_ZHE: '驚蟄', DA_XUE: '大雪' };
  const toTrad = (s) => S2T[s] || s;

  const pad = (n) => String(n).padStart(2, '0');
  const ganIdx = (g) => GAN.indexOf(g);
  const zhiIdx = (z) => ZHI.indexOf(z);
  const jiaziIdx = (gz) => { for (let i = 0; i < 60; i++) if (GAN[i % 10] === gz[0] && ZHI[i % 12] === gz[1]) return i; return -1; };
  const gzOf = (i) => GAN[((i % 60) + 60) % 10] + ZHI[((i % 60) + 60) % 12];
  const wrap9 = (n) => ((n - 1) % 9 + 9) % 9 + 1;

  // 均時差（分鐘），誤差約半分鐘內
  function equationOfTime(dateUTC) {
    const start = Date.UTC(dateUTC.getUTCFullYear(), 0, 0);
    const N = (dateUTC.getTime() - start) / 86400000;
    const B = 2 * Math.PI * (N - 81) / 365;
    return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  }
  // 將 UTC 毫秒轉為「以 offsetHours 表示」嘅牆鐘時間各欄
  function fields(ms) { const d = new Date(ms); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes(), s: d.getUTCSeconds() }; }
  const fmt = (f) => `${f.y}-${pad(f.m)}-${pad(f.d)} ${pad(f.h)}:${pad(f.mi)}:${pad(f.s)}`;
  const lunarOf = (f) => Solar.fromYmdHms(f.y, f.m, f.d, f.h, f.mi, f.s).getLunar();

  /**
   * opts: { year, month, day, hour, minute, second=0, tzOffset=8 (hours), longitude=114.17, trueSolar=true }
   */
  function chart(opts) {
    const o = Object.assign({ second: 0, tzOffset: 8, longitude: 114.17, trueSolar: true }, opts);
    const utc = Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute, o.second) - o.tzOffset * 3600000;
    const eot = equationOfTime(new Date(utc));
    const solarOffsetMin = o.longitude * 4 + eot; // 真太陽時 = UTC + 經度*4分 + 均時差
    const solarMs = o.trueSolar ? utc + solarOffsetMin * 60000 : utc + o.tzOffset * 3600000;
    const bjMs = utc + 8 * 3600000; // 節氣用北京時間比較（實際時刻）
    const fSolar = fields(solarMs), fBj = fields(bjMs);

    const lBj = lunarOf(fBj), lSol = lunarOf(fSolar);
    const yearGZ = lBj.getYearInGanZhiByLiChun();
    const monthGZ = lBj.getMonthInGanZhiExact();
    const dayGZ = lSol.getDayInGanZhiExact();
    const hourGZ = lSol.getTimeInGanZhi();

    const jq = lBj.getPrevJieQi(false);
    const term = toTrad(jq.getName());
    const termTime = jq.getSolar().toYmdHms();
    if (!JU[term]) throw new Error('未知節氣 ' + term);

    // 拆補法：以日柱符頭（甲/己日）地支定元
    const di = jiaziIdx(dayGZ);
    const futou = gzOf(di - (di % 5));
    const fz = futou[1];
    const yuan = '子午卯酉'.includes(fz) ? 0 : '寅申巳亥'.includes(fz) ? 1 : 2;
    const yang = YANG_TERMS.includes(term);
    const ju = JU[term][yuan];

    // 地盤
    const earth = {};
    for (let k = 0; k < 9; k++) earth[yang ? wrap9(ju + k) : wrap9(ju - k)] = YI_ORDER[k];
    const palaceOfStem = (s) => +Object.keys(earth).find((p) => earth[p] === s);

    // 旬首
    const hi = jiaziIdx(hourGZ);
    const xunIdx = hi - (hi % 10);
    const xun = gzOf(xunIdx);
    const xunYi = XUN_YI[xun[1]];
    const stepsInXun = hi % 10;
    const kong = [ZHI[(xunIdx + 10) % 12], ZHI[(xunIdx + 11) % 12]];

    // 值符、值使
    const zfHome = palaceOfStem(xunYi); // 1..9
    const zfStar = STAR_HOME[zfHome];
    const zfStarAnchor = zfHome === 5 ? 2 : zfHome; // 禽寄坤
    const zsDoor = DOOR_HOME[zfHome === 5 ? 2 : zfHome];

    // 天盤：值符星落時干所在地盤宮
    const hourStem = hourGZ[0] === '甲' ? xunYi : hourGZ[0];
    let zfTarget = palaceOfStem(hourStem);
    if (zfTarget === 5) zfTarget = 2;
    const shift = RING.indexOf(zfTarget) - RING.indexOf(zfStarAnchor);
    const stars = {}, heaven = {};
    for (const p of RING) {
      const np = RING[(RING.indexOf(p) + shift + 80) % 8];
      stars[np] = [STAR_HOME[p]];
      heaven[np] = [earth[p]];
      if (p === 2) { stars[np].push('天禽'); heaven[np].push(earth[5]); }
    }

    // 八門：值使按時辰數飛宮
    let zsTarget = wrap9((zfHome) + (yang ? stepsInXun : -stepsInXun));
    if (zsTarget === 5) zsTarget = 2;
    const zsHomeRing = zfHome === 5 ? 2 : zfHome;
    const dShift = RING.indexOf(zsTarget) - RING.indexOf(zsHomeRing);
    const doors = {};
    for (const p of RING) doors[RING[(RING.indexOf(p) + dShift + 80) % 8]] = DOOR_HOME[p];

    // 八神：值符隨天盤值符星，陽順陰逆
    const gods = {};
    const gStart = RING.indexOf(zfTarget);
    GODS.forEach((g, k) => { gods[RING[(gStart + (yang ? k : -k) + 80) % 8]] = g; });

    // 馬星
    const hz = hourGZ[1];
    const horse = '申子辰'.includes(hz) ? '寅' : '寅午戌'.includes(hz) ? '申' : '巳酉丑'.includes(hz) ? '亥' : '巳';

    const palaces = {};
    for (let p = 1; p <= 9; p++) {
      palaces[p] = {
        palace: p, name: PALACE_NAME[p], earth: earth[p],
        heaven: heaven[p] || [], star: stars[p] || [], door: doors[p] || null, god: gods[p] || null,
        kong: kong.some((z) => ZHI_PALACE[z] === p), horse: ZHI_PALACE[horse] === p,
      };
    }
    palaces[5].earthNote = '寄坤二';

    return {
      input: o,
      clockTime: `${o.year}-${pad(o.month)}-${pad(o.day)} ${pad(o.hour)}:${pad(o.minute)} (UTC${o.tzOffset >= 0 ? '+' : ''}${o.tzOffset})`,
      trueSolarTime: o.trueSolar ? fmt(fSolar) : null,
      equationOfTimeMin: +eot.toFixed(2),
      pillars: { year: yearGZ, month: monthGZ, day: dayGZ, hour: hourGZ },
      term, termTime, yuan: ['上元', '中元', '下元'][yuan], futou,
      dun: yang ? '陽遁' : '陰遁', ju,
      juName: `${yang ? '陽遁' : '陰遁'}${'一二三四五六七八九'[ju - 1]}局`,
      xun, xunYi, zhiFu: zfStar, zhiShi: zsDoor, zhiFuPalace: zfTarget, zhiShiPalace: zsTarget,
      kong, horse, palaces,
    };
  }

  function toText(c) {
    const L = [];
    L.push(`時間：${c.clockTime}` + (c.trueSolarTime ? `　真太陽時：${c.trueSolarTime}` : ''));
    L.push(`四柱：${c.pillars.year}年 ${c.pillars.month}月 ${c.pillars.day}日 ${c.pillars.hour}時`);
    L.push(`節氣：${c.term}（${c.termTime}）　${c.yuan}（符頭${c.futou}）　${c.juName}`);
    L.push(`旬首：${c.xun}${c.xunYi}　值符：${c.zhiFu}（落${c.zhiFuPalace}宮）　值使：${c.zhiShi}（落${c.zhiShiPalace}宮）`);
    L.push(`空亡：${c.kong.join('')}　馬星：${c.horse}`);
    for (const p of [4, 9, 2, 3, 5, 7, 8, 1, 6]) {
      const x = c.palaces[p];
      if (p === 5) { L.push(`中五宮：地盤${x.earth}（寄坤二）`); continue; }
      L.push(`${x.name}${p}宮：${x.god}　${x.star.join('/')}　${x.door}　天盤${x.heaven.join('')}　地盤${x.earth}${x.kong ? '　空' : ''}${x.horse ? '　馬' : ''}`);
    }
    return L.join('\n');
  }

  return { chart, toText };
});
