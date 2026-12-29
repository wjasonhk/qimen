// 八字（子平）排盤引擎：立春換年、節氣換月、真太陽時、23:00 換日
// Depends on lunar-javascript (Solar). In browser: window.Solar; in node: require.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./lunar.js').Solar);
  else root.Bazi = factory(root.Solar);
})(typeof self !== 'undefined' ? self : this, function (Solar) {
  const GAN = '甲乙丙丁戊己庚辛壬癸'.split('');
  const ZHI = '子丑寅卯辰巳午未申酉戌亥'.split('');
  const WX = ['木', '火', '土', '金', '水']; // 相生次序
  const mod = (n, m = 12) => ((n % m) + m) % m;
  const pad = (n) => String(n).padStart(2, '0');
  const g = (c) => GAN.indexOf(c), z = (c) => ZHI.indexOf(c);
  const ganWx = (c) => Math.floor(g(c) / 2);
  const ZHI_WX = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  const zhiWx = (c) => ZHI_WX[z(c)];
  // 藏干同比重（本氣、中氣、餘氣，合共 10）
  const HIDE = {
    子: [['癸', 10]], 丑: [['己', 6], ['癸', 3], ['辛', 1]], 寅: [['甲', 6], ['丙', 3], ['戊', 1]], 卯: [['乙', 10]],
    辰: [['戊', 6], ['乙', 3], ['癸', 1]], 巳: [['丙', 6], ['庚', 3], ['戊', 1]], 午: [['丁', 7], ['己', 3]], 未: [['己', 6], ['丁', 3], ['乙', 1]],
    申: [['庚', 6], ['壬', 3], ['戊', 1]], 酉: [['辛', 10]], 戌: [['戊', 6], ['辛', 3], ['丁', 1]], 亥: [['壬', 7], ['甲', 3]],
  };
  const NAYIN = '海中金 爐中火 大林木 路旁土 劍鋒金 山頭火 澗下水 城頭土 白蠟金 楊柳木 泉中水 屋上土 霹靂火 松柏木 長流水 沙中金 山下火 平地木 壁上土 金箔金 覆燈火 天河水 大驛土 釵釧金 桑柘木 大溪水 沙中土 天上火 石榴木 大海水'.split(' ');
  const STAGE = ['長生', '沐浴', '冠帶', '臨官', '帝旺', '衰', '病', '死', '墓', '絕', '胎', '養'];
  const STAGE_AT = '亥午寅酉寅酉巳子申卯'.split('');
  const JIE = [['立春', '立春'], ['惊蛰', '驚蟄'], ['清明', '清明'], ['立夏', '立夏'], ['芒种', '芒種'], ['小暑', '小暑'], ['立秋', '立秋'], ['白露', '白露'], ['寒露', '寒露'], ['立冬', '立冬'], ['大雪', '大雪'], ['小寒', '小寒']];

  // 六十甲子序
  const idx60 = (gz) => { const a = g(gz[0]), b = z(gz[1]); return mod(6 * a - 5 * b, 60); };
  const gz60 = (i) => GAN[mod(i, 10)] + ZHI[mod(i)];
  const nayin = (gz) => NAYIN[Math.floor(idx60(gz) / 2)];
  const kong = (gz) => { const s = z(gz[1]) - g(gz[0]); return ZHI[mod(s - 2)] + ZHI[mod(s - 1)]; };
  const stage = (gan, zhi) => { const i = g(gan), d = z(zhi) - z(STAGE_AT[i]); return STAGE[mod(i % 2 ? -d : d)]; };
  // 十神：以日干對另一天干
  function god(day, x) {
    const same = g(day) % 2 === g(x) % 2;
    return [['比肩', '劫財'], ['食神', '傷官'], ['偏財', '正財'], ['七殺', '正官'], ['偏印', '正印']][mod(ganWx(x) - ganWx(day), 5)][same ? 0 : 1];
  }

  function equationOfTime(d) {
    const N = (d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 0)) / 86400000;
    const B = 2 * Math.PI * (N - 81) / 365;
    return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  }
  const fields = (ms) => { const d = new Date(ms); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes(), s: d.getUTCSeconds() }; };
  const fmt = (f) => `${f.y}-${pad(f.m)}-${pad(f.d)} ${pad(f.h)}:${pad(f.mi)}`;
  const solarOf = (f) => Solar.fromYmdHms(f.y, f.m, f.d, f.h, f.mi, f.s);
  // 節氣庫用 UTC+8
  const msOf = (s) => Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour(), s.getMinute(), s.getSecond()) - 8 * 3600000;
  const tradJie = (n) => (JIE.find((x) => x[0] === n) || [n, n])[1];

  function pillar(gz, day) {
    return {
      gz, gan: gz[0], zhi: gz[1], ganGod: day ? god(day, gz[0]) : null, nayin: nayin(gz), kong: kong(gz),
      hide: HIDE[gz[1]].map(([c, w]) => ({ gan: c, w, god: god(day || gz[0], c) })), stage: stage(day || gz[0], gz[1]),
    };
  }

  /** opts: { year, month, day, hour, minute, tzOffset=8, longitude=114.17, trueSolar=true, gender:'男'|'女' } */
  function chart(opts) {
    const o = Object.assign({ minute: 0, tzOffset: 8, longitude: 114.17, trueSolar: true, gender: '男' }, opts);
    const utc = Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute) - o.tzOffset * 3600000;
    const localMs = o.trueSolar ? utc + (o.longitude * 4 + equationOfTime(new Date(utc))) * 60000 : utc + o.tzOffset * 3600000;
    const f = fields(localMs);
    const b8 = solarOf(fields(utc + 8 * 3600000)).getLunar(), loc = solarOf(f).getLunar();
    // 年月柱睇節氣交接嘅真實時刻，日時柱睇出生地時間
    const gzs = [b8.getYearInGanZhiExact(), b8.getMonthInGanZhiExact(), loc.getDayInGanZhiExact(), loc.getTimeInGanZhi()];
    const day = gzs[2][0];
    const pillars = gzs.map((x, i) => Object.assign(pillar(x, day), { label: '年月日時'[i] + '柱' }));
    pillars[2].ganGod = '日主';
    const cy = fields(utc + 8 * 3600000).y;
    const baziYear = gz60(cy - 4) === gzs[0] ? cy : cy - 1;

    // 起運：三日折一年，按分鐘計
    const forward = (g(gzs[0][0]) % 2 === 0) === (o.gender === '男');
    const prev = b8.getPrevJie(), next = b8.getNextJie();
    const pm = msOf(prev.getSolar()), nm = msOf(next.getSolar());
    const mins = Math.round((forward ? nm - utc : utc - pm) / 60000);
    const startAge = { years: Math.floor(mins / 4320), months: Math.floor((mins % 4320) / 360), days: Math.floor((mins % 360) / 12) };
    const sf = fields(Date.UTC(o.year + startAge.years, o.month - 1 + startAge.months, o.day + startAge.days, o.hour + (mins % 12) * 2, o.minute));
    const m60 = idx60(gzs[1]);
    const luck = Array.from({ length: 10 }, (_, i) => {
      const y = sf.y + i * 10;
      return Object.assign(pillar(gz60(m60 + (forward ? i + 1 : -i - 1)), day), { startYear: y, endYear: y + 9, startAge: y - baziYear + 1, endAge: y + 9 - baziYear + 1 });
    });
    return {
      input: o, gender: o.gender, yinYang: (g(gzs[0][0]) % 2 ? '陰' : '陽') + o.gender, forward, pillars, day, dayWx: ganWx(day), baziYear,
      clockTime: `${o.year}-${pad(o.month)}-${pad(o.day)} ${pad(o.hour)}:${pad(o.minute)} (UTC${o.tzOffset >= 0 ? '+' : ''}${o.tzOffset})`,
      trueSolarTime: o.trueSolar ? fmt(f) : null, effective: f, hourZhi: gzs[3][1],
      jie: { prev: { name: tradJie(prev.getName()), minutes: Math.round((utc - pm) / 60000) }, next: { name: tradJie(next.getName()), minutes: Math.round((nm - utc) / 60000) } },
      startAge, startDate: `${sf.y}-${pad(sf.m)}`, startYear: sf.y, luck,
    };
  }

  // 某年（立春起計）嘅大運、流年、十二個流月
  function period(c, year) {
    const yearly = Object.assign(pillar(gz60(year - 4), c.day), { label: '流年', year });
    const l = c.luck.find((x) => year >= x.startYear && year <= x.endYear);
    const t = Solar.fromYmd(year, 6, 1).getLunar().getJieQiTable(), t2 = Solar.fromYmd(year + 1, 6, 1).getLunar().getJieQiTable();
    const m0 = mod(g(yearly.gan) * 2 + 2, 10);
    const months = JIE.map(([key, name], i) => {
      const s = (i === 11 ? t2 : t)[key];
      return Object.assign(pillar(GAN[mod(m0 + i, 10)] + ZHI[mod(i + 2)], c.day), { month: i + 1, jie: name, from: `${s.getMonth()}月${s.getDay()}日` });
    });
    return { year, age: year - c.baziYear + 1, luck: l ? Object.assign({ label: '大運' }, l) : null, yearly, months };
  }

  // 今日屬邊一年（以立春為界）
  function yearNow(d) {
    const l = Solar.fromYmdHms(d.getFullYear(), d.getMonth() + 1, d.getDate(), 12, 0, 0).getLunar();
    return gz60(d.getFullYear() - 4) === l.getYearInGanZhiExact() ? d.getFullYear() : d.getFullYear() - 1;
  }
  function lunarToSolar(y, m, d, leap) {
    // 由陽曆年初逐日搵，避免依賴另一個全域
    for (let i = 0, ms = Date.UTC(y, 0, 15); i < 420; i++, ms += 86400000) {
      const f = fields(ms), l = Solar.fromYmd(f.y, f.m, f.d).getLunar();
      if (l.getYear() === y && l.getMonth() === (leap ? -m : m) && l.getDay() === d) return { year: f.y, month: f.m, day: f.d };
    }
    throw new Error('冇呢個農曆日期');
  }

  // 干支關係。items: [{label, gan, zhi}]；回傳 {kind, text, idx, good}
  const HE = { 甲己: '土', 乙庚: '金', 丙辛: '水', 丁壬: '木', 戊癸: '火' };
  const LIU = { 子丑: '土', 寅亥: '木', 卯戌: '火', 辰酉: '金', 巳申: '水', 午未: '土' };
  const SAN = [['申子辰', '水'], ['亥卯未', '木'], ['寅午戌', '火'], ['巳酉丑', '金']];
  const HUI = [['寅卯辰', '木'], ['巳午未', '火'], ['申酉戌', '金'], ['亥子丑', '水']];
  const HAI = ['子未', '丑午', '寅巳', '卯辰', '申亥', '酉戌'], XING = ['子卯', '寅巳', '巳申', '丑戌', '戌未'];
  const pairIn = (list, a, b) => list.find((p) => p === a + b || p === b + a);
  function relations(items) {
    const out = [], add = (kind, idx, text, good) => out.push({ kind, idx, good, text });
    const n = items.length, lb = (...i) => i.map((k) => items[k].label).join('、');
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = items[i], b = items[j], he = pairIn(Object.keys(HE), a.gan, b.gan);
      if (he) add('干合', [i, j], `${lb(i, j)}天干${a.gan}${b.gan}合（${HE[he]}）`, true);
      const gc = g(a.gan) < 4 || g(b.gan) < 4 ? Math.abs(g(a.gan) - g(b.gan)) === 6 : false;
      const zc = mod(z(a.zhi) - z(b.zhi)) === 6;
      if (gc) add('干沖', [i, j], `${lb(i, j)}天干${a.gan}${b.gan}沖`, false);
      if (zc) add('支沖', [i, j], `${lb(i, j)}地支${a.zhi}${b.zhi}沖${gc ? '（天克地沖，變動較大）' : ''}`, false);
      const liu = pairIn(Object.keys(LIU), a.zhi, b.zhi);
      if (liu) add('六合', [i, j], `${lb(i, j)}地支${a.zhi}${b.zhi}合（${LIU[liu]}）`, true);
      if (pairIn(XING, a.zhi, b.zhi)) add('刑', [i, j], `${lb(i, j)}地支${a.zhi}${b.zhi}相刑`, false);
      if (a.zhi === b.zhi && '辰午酉亥'.includes(a.zhi)) add('刑', [i, j], `${lb(i, j)}地支${a.zhi}${b.zhi}自刑`, false);
      if (pairIn(HAI, a.zhi, b.zhi)) add('害', [i, j], `${lb(i, j)}地支${a.zhi}${b.zhi}相害`, false);
      if (a.gan === b.gan && a.zhi === b.zhi) add('伏吟', [i, j], `${lb(i, j)}干支相同（伏吟，同類事情重複）`, null);
    }
    const group = (set, wx, kind, word) => {
      const hit = [...set].map((c) => items.findIndex((x) => x.zhi === c));
      if (hit.every((i) => i >= 0)) { const idx = items.map((x, i) => i).filter((i) => set.includes(items[i].zhi)); add(kind, idx, `${lb(...idx)}地支${set}${word}${wx}局`, true); return true; }
      return false;
    };
    for (const [s, wx] of SAN) if (!group(s, wx, '三合', '三合')) {
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const p = items[i].zhi + items[j].zhi;
        if (items[i].zhi !== items[j].zhi && s.includes(items[i].zhi) && s.includes(items[j].zhi) && p.includes(s[1])) add('半合', [i, j], `${lb(i, j)}地支${p}半合（${wx}）`, true);
      }
    }
    for (const [s, wx] of HUI) group(s, wx, '三會', '三會');
    for (const s of ['寅巳申', '丑戌未']) if ([...s].every((c) => items.some((x) => x.zhi === c))) add('三刑', items.map((x, i) => i).filter((i) => s.includes(items[i].zhi)), `${s}三刑齊`, false);
    return out;
  }

  // 神煞：回傳某地支（連天干）帶嘅神煞
  const TRI = (zh) => z(zh) % 4; // 申子辰0 巳酉丑1 寅午戌2 亥卯未3
  function shensha(c, p, isDay) {
    const [Y, M, D] = c.pillars, i = g(D.gan), out = [], yz = z(Y.zhi), zh = p.zhi;
    const has = (n, ok) => { if (ok && !out.includes(n)) out.push(n); };
    has('天乙貴人', ['丑未', '子申', '亥酉', '亥酉', '丑未', '子申', '丑未', '寅午', '卯巳', '卯巳'][i].includes(zh));
    has('文昌', '巳午申酉申酉亥子寅卯'[i] === zh);
    has('祿神', '寅卯巳午巳午申酉亥子'[i] === zh);
    has('羊刃', '卯　午　午　酉　子　'[i] === zh);
    const td = '巳庚丁申壬辛亥甲癸寅丙乙'[z(M.zhi)], md = '壬庚丙甲'[TRI(M.zhi)];
    has('天德', td === p.gan || td === zh); has('月德', md === p.gan);
    for (const b of [Y, D]) { // 年支、日支都起
      if (b !== p) has('桃花', '酉午卯子'[TRI(b.zhi)] === zh);
      if (b !== p) has('驛馬', '寅亥申巳'[TRI(b.zhi)] === zh);
      if (b !== p) has('華蓋', '辰丑戌未'[TRI(b.zhi)] === zh);
      if (b !== p) has('將星', '子酉午卯'[TRI(b.zhi)] === zh);
    }
    if (p !== Y) {
      has('紅鸞', ZHI[mod(3 - yz)] === zh); has('天喜', ZHI[mod(9 - yz)] === zh);
      const k = Math.floor(mod(yz + 1) / 3); has('孤辰', '寅巳申亥'[k] === zh); has('寡宿', '戌丑辰未'[k] === zh);
    }
    has('魁罡', !!isDay && ['庚辰', '庚戌', '壬辰', '戊戌'].includes(p.gz));
    has('空亡', !isDay && D.kong.includes(zh));
    return out;
  }

  return { chart, period, yearNow, lunarToSolar, relations, shensha, god, stage, nayin, kong, ganWx, zhiWx, idx60, gz60, HIDE, GAN, ZHI, WX, mod };
});
