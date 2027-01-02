// 玄空飛星（沈氏下卦、替卦）排盤引擎：三元九運、二十四山、流年流月紫白
// Depends on lunar-javascript (Solar), only for 節氣. In browser: window.Solar; in node: require.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./lunar.js').Solar);
  else root.Feixing = factory(root.Solar);
})(typeof self !== 'undefined' ? self : this, function (Solar) {
  const mod = (n, m) => ((n % m) + m) % m;
  const w9 = (n) => mod(n - 1, 9) + 1;
  const ZHI = '子丑寅卯辰巳午未申酉戌亥'.split('');
  const GAN = '甲乙丙丁戊己庚辛壬癸'.split('');
  // 二十四山由壬（345°）順時針排，每山 15°；每宮依次地元、天元、人元
  const SHAN = '壬子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥'.split('');
  const YUAN = ['地元', '天元', '人元'];
  const RING = [1, 8, 3, 4, 9, 2, 7, 6]; // 坎艮震巽離坤兌乾，順時針
  const GUA = { 1: '坎', 2: '坤', 3: '震', 4: '巽', 5: '中', 6: '乾', 7: '兌', 8: '艮', 9: '離' };
  const DIR = { 1: '北', 2: '西南', 3: '東', 4: '東南', 5: '中宮', 6: '西北', 7: '西', 8: '東北', 9: '南' };
  const STAR = [, '一白', '二黑', '三碧', '四綠', '五黃', '六白', '七赤', '八白', '九紫'];
  // 替星：子癸甲申貪狼、壬卯乙未坤巨門、戌乾亥辰巽巳武曲、酉辛丑艮丙破軍、寅午庚丁右弼
  const TI = {};
  for (const [s, n] of [['子癸甲申', 1], ['壬卯乙未坤', 2], ['戌乾亥辰巽巳', 6], ['酉辛丑艮丙', 7], ['寅午庚丁', 9]]) for (const c of s) TI[c] = n;

  const mount = (i) => {
    i = mod(i, 24);
    const n = RING[Math.floor(i / 3)], yuan = i % 3;
    // 奇數宮地元陽、天人元陰；偶數宮相反
    return { i, name: SHAN[i], n, yuan, yang: (n % 2 === 1) === (yuan === 0), deg: mod(345 + 15 * i, 360) };
  };
  const yunOf = (year) => mod(Math.floor((year - 1864) / 20), 9) + 1;
  const yunStart = (year) => year - mod(year - 1864, 20);
  const fly = (c, fwd = true) => { const r = {}; for (let n = 1; n <= 9; n++) r[n] = w9(c + (fwd ? n - 5 : 5 - n)); return r; };

  // 由向度數搵坐向、兼向同偏離正中幾多度
  const LIMIT = 4.5, VOID = 1.5;
  function orient(deg) {
    deg = mod(deg, 360);
    const i = Math.floor(mod(deg - 337.5, 360) / 15), x = mount(i), z = mount(i + 12);
    const off = +(mod(deg - x.deg + 180, 360) - 180).toFixed(3), side = off < 0 ? -1 : 1;
    const jx = mount(i + side), jz = mount(i + 12 + side), edge = 7.5 - Math.abs(off);
    const big = jx.n !== x.n;
    return {
      deg, xiang: x, zuo: z, off, edge, big, jian: Math.abs(off) > LIMIT,
      jx, jz, name: `${z.name}山${x.name}向`, jianName: `${z.name}山${x.name}向兼${jz.name}${jx.name}`,
      void: edge <= VOID ? (big ? '大空亡' : '小空亡') : '',
      // 中州派：同卦而且陰陽相同就唔用替
      zzNoTi: !big && jx.yang === x.yang,
    };
  }

  // 一個山或者向嘅飛星：運星入中，按同元龍定順逆；五黃跟坐向本身陰陽，冇替星
  function flight(yunStar, m, ti) {
    const ref = yunStar === 5 ? m : mount(RING.indexOf(yunStar) * 3 + m.yuan);
    const c = ti && yunStar !== 5 ? TI[ref.name] : yunStar;
    return { from: yunStar, center: c, fwd: ref.yang, ref: ref.name, map: fly(c, ref.yang), replaced: c !== yunStar };
  }

  function chart({ deg, yun, method = 'auto' }) {
    const o = orient(deg), ti = method === 'ti' || (method === 'auto' && o.jian);
    const Y = fly(yun), S = flight(Y[o.zuo.n], o.zuo, ti), X = flight(Y[o.xiang.n], o.xiang, ti);
    const P = {};
    for (let n = 1; n <= 9; n++) P[n] = { n, gua: GUA[n], dir: DIR[n], yun: Y[n], shan: S.map[n], xiang: X.map[n] };
    const c = { ...o, yun, ti, method, P, S, X };
    c.ju = formation(c);
    c.pats = patterns(c);
    c.gates = gates(c);
    return c;
  }

  function formation(c) {
    const { yun, P, zuo, xiang } = c, z = P[zuo.n], x = P[xiang.n];
    const sz = z.shan === yun, sx = x.shan === yun, xz = z.xiang === yun, xx = x.xiang === yun;
    if (sz && xx) return '旺山旺向';
    if (sx && xz) return '上山下水';
    if (sx && xx) return '雙星到向';
    if (sz && xz) return '雙星到坐';
    if (xx) return '旺星到向';
    if (sz) return '旺星到山';
    if (sx) return '山星下水';
    if (xz) return '向星上山';
    return '旺星不到山向';
  }

  const tri = (a) => a.every((n) => n % 3 === a[0] % 3) && new Set(a).size === 3;
  const seq = (a) => new Set(a).size === 3 && a.some((s) => a.includes(w9(s + 1)) && a.includes(w9(s + 2)));
  function patterns(c) {
    const A = Object.values(c.P), r = [];
    const T = A.map((p) => [p.yun, p.shan, p.xiang]);
    if (T.every(tri)) r.push({ id: '父母三般卦', good: true });
    else if (T.every(seq)) r.push({ id: '連珠三般卦', good: true });
    for (const [k, t] of [['shan', '山星'], ['xiang', '向星']]) {
      if (A.every((p) => p[k] + p.yun === 10)) r.push({ id: t + '合十', good: true, k });
      if (A.every((p) => p[k] === p.n)) r.push({ id: t + '滿盤伏吟', good: false, k });
      if (A.every((p) => p[k] + p.n === 10)) r.push({ id: t + '滿盤反吟', good: false, k });
    }
    if (c.ju === '雙星到向') {
      const g = [[9, 3, 6], [1, 4, 7]].find((a) => a.includes(c.xiang.n));
      if (g && tri(g.map((n) => c.P[n].xiang))) r.push({ id: g[0] === 9 ? '離宮打劫' : '坎宮打劫', good: null, at: g, blocked: A.every((p) => p.shan === p.n) });
    }
    return r;
  }

  // 城門訣：向首兩旁嘅宮，運星入中飛，當運星飛到該宮就可用
  function gates(c) {
    const k = RING.indexOf(c.xiang.n);
    return [RING[mod(k - 1, 8)], RING[mod(k + 1, 8)]].map((n) => {
      const m = mount(RING.indexOf(n) * 3 + c.xiang.yuan);
      return { n, shan: m.name, main: Math.abs(n - c.xiang.n) === 5, ok: flight(c.P[n].yun, m, false).map[n] === c.yun };
    });
  }

  // 地運：向星入中嘅星當令嗰陣就入囚
  function diYun(c, startYear) {
    const s0 = yunStart(startYear), k = mod(c.X.center - c.yun, 9) || 9;
    return { star: c.X.center, year: s0 + k * 20, years: k * 20 };
  }

  const yearStar = (y) => w9(2027 - y);
  const yearZhi = (y) => ZHI[mod(y - 4, 12)];
  const yearGz = (y) => GAN[mod(y - 4, 10)] + yearZhi(y);
  const zhiMount = (z) => mount(SHAN.indexOf(z));
  const MFIRST = [8, 5, 2]; // 子午卯酉年正月八白，辰戌丑未五黃，寅申巳亥二黑
  const monthStar = (y, k) => w9(MFIRST[mod(y - 4, 3)] - k); // k=0 寅月
  function yearInfo(y) {
    const z = mod(y - 4, 12), c = yearStar(y);
    // 申子辰煞南、亥卯未煞西、寅午戌煞北、巳酉丑煞東
    const grp = { 0: '巳午未', 3: '申酉戌', 2: '亥子丑', 1: '寅卯辰' }[z % 4];
    return { year: y, gz: yearGz(y), yun: yunOf(y), center: c, map: fly(c), taisui: ZHI[z], suipo: ZHI[mod(z + 6, 12)], sansha: grp };
  }
  const JIE = ['立春', '驚蟄', '清明', '立夏', '芒種', '小暑', '立秋', '白露', '寒露', '立冬', '大雪', '小寒'];
  const JIE_S = { 驚蟄: '惊蛰', 芒種: '芒种' };
  // 節氣時刻（lunar-javascript 用 UTC+8），轉做 Date
  const jieCache = {};
  function jieDates(y) {
    if (jieCache[y]) return jieCache[y];
    const at = (yy) => Solar.fromYmd(yy, 6, 1).getLunar().getJieQiTable();
    const conv = (s) => new Date(Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour() - 8, s.getMinute(), s.getSecond()));
    const t = at(y), t2 = at(y + 1);
    const a = JIE.map((n, k) => (k < 11 ? t : t2)[JIE_S[n] || n]).map(conv);
    a.push(conv(t2['立春']));
    return (jieCache[y] = a);
  }
  function months(y) {
    const d = jieDates(y);
    return JIE.map((n, k) => { const c = monthStar(y, k); return { k, zhi: ZHI[(k + 2) % 12], jie: n, from: d[k], to: d[k + 1], center: c, map: fly(c) }; });
  }
  // 某一刻屬邊個立春年、邊個節氣月
  function now(date) {
    let y = date.getUTCFullYear();
    if (date < jieDates(y)[0]) y--;
    const d = jieDates(y);
    let k = 11; while (k > 0 && date < d[k]) k--;
    return { year: y, month: k };
  }
  // 五運冇本宮：前十年寄坤、後十年寄艮係一說，寄巽乾係另一說，所以只標示唔取方位
  function zhengLing(yun) {
    if (yun === 5) return null;
    return { zheng: yun, ling: 10 - yun, zhao: yun > 5 ? yun - 5 : yun + 5 };
  }
  return { SHAN, YUAN, RING, GUA, DIR, STAR, TI, LIMIT, VOID, mod, w9, mount, yunOf, yunStart, fly, orient, flight, chart, diYun, yearStar, yearZhi, yearGz, zhiMount, monthStar, yearInfo, jieDates, months, now, zhengLing };
});
