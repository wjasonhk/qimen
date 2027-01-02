// 擇日通勝引擎：每日宜忌、沖煞、時辰吉凶，同按用事揀日子
// 宜忌、建除、廿八宿、神煞取自 lunar-javascript；揀日分級、吉時、年破同四離四絕嘅規則喺呢度。
// 日柱 23:00 換日；月建同宜忌以節氣當日（東八區）起換，同印刷通勝一樣逐日計。
(function (root) {
  const Solar = root.Solar || require('./lunar.js').Solar;
  const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥', SX = '鼠牛虎兔龍蛇馬羊猴雞狗豬';
  const mod = (a, n) => ((a % n) + n) % n;
  // 曆法庫係簡體；逐字轉繁體，多音多義字（斗、咸、占）特登唔轉，詞語先換
  const WORDS = { 启钻: '啟攢', 造畜稠: '造畜椆棲', 谷雨: '穀雨', 理发: '理髮', 天后: '天后', 馀事勿取: '餘事勿取', 无: '' };
  const PAIRS = '专專东東丧喪临臨乌烏习習乡鄉产產亲親仓倉仪儀会會佣傭养養内內冲沖击擊剑劍动動匮匱医醫单單厌厭厕廁厨廚参參发發后後启啟圣聖坏壞坟墳墙牆处處复復头頭娄婁学學宁寧宝寶对對寿壽将將尝嘗岁歲帐帳带帶并並库庫庙廟废廢开開张張强強归歸惊驚愿願执執扫掃护護挂掛摇搖敌敵斋齋断斷时時机機杨楊栖棲桥橋殓殮毕畢气氣涂塗涧澗渔漁游遊满滿灯燈灾災炉爐猎獵猪豬疮瘡盖蓋祸禍离離种種穷窮竖豎筑築纯純纳納织織经經结結绘繪络絡绝絕续續网網肠腸腊臘艺藝节節药藥虚虛蚁蟻蛰蟄蜡蠟补補见見触觸订訂讼訟词詞诸諸谢謝财財败敗货貨贼賊车車轸軫还還进進远遠酱醬采采针針钏釧钗釵钻鑽锋鋒错錯长長门門闭閉问問阳陽阴陰阵陣陈陳难難雇僱雳靂颠顛风風饰飾馀餘马馬驿驛鸟鳥鸡雞鸣鳴龙龍无無';
  const MAP = {};
  for (let i = 0; i < PAIRS.length; i += 2) MAP[PAIRS[i]] = PAIRS[i + 1];
  const tr = s => (s in WORDS ? WORDS[s] : String(s).replace(/[\u4e00-\u9fff]/g, c => MAP[c] || c));
  const list = a => [...new Set(a.map(tr).filter(Boolean))];

  // 用事：宜要有 terms 其中一項，忌一項都唔可以有。soft = 破日、四離四絕唔當大忌
  const PURPOSES = {
    簽約: { terms: ['立券', '交易'], note: '立券係立契約，交易係買賣。' },
    搬屋入伙: { terms: ['移徙', '入宅'], note: '移徙係搬屋，入宅係搬入新居。兩樣都冇忌先計。' },
    出行: { terms: ['出行'], note: '遠行、旅行、出差。' },
    開業: { terms: ['開市'], note: '開市係開張、新年開工或者開展業務。' },
    求財: { terms: ['納財'], note: '納財係收款、收租、入貨。只講通勝用事，唔係投資建議。' },
    買樓置業: { terms: ['置產', '立券', '交易'], note: '置產係買入物業，兼睇立券同交易。' },
    結婚: { terms: ['嫁娶'], marry: true, note: '嫁娶係行禮、註冊、擺酒。' },
    過大禮: { terms: ['納采', '訂盟'], marry: true, note: '納采、訂盟係提親、訂婚、過大禮。' },
    裝修動土: { terms: ['修造', '動土'], note: '修造係裝修維修，動土係開工掘地。' },
    安床: { terms: ['安床'], note: '擺放新床或者移動床位。' },
    祈福拜神: { terms: ['祭祀', '祈福'], soft: true, note: '拜神、祭祖、許願、還神。' },
    入學: { terms: ['入學'], note: '開學、拜師、開始學習。' },
    求醫: { terms: ['求醫', '治病'], soft: true, note: '只適合可以揀日子嘅療程。有病就即刻睇醫生，唔好等日子。' },
    剪髮: { terms: ['理髮'], soft: true, note: '剪髮、初生剃頭。' },
    安葬: { terms: ['安葬'], note: '落葬、安放骨灰。仍要配合先人同家屬生肖，以師傅擇日為準。' },
  };
  const ZHIXING = { 建: '萬事起頭，宜出行、上任，忌動土', 除: '除舊佈新，宜清潔、治病、解除', 滿: '豐收圓滿，宜祭祀、納財', 平: '平穩，宜修路塗牆，大事一般', 定: '安定，宜訂約、嫁娶，忌訴訟', 執: '守成執持，宜訂約、捕捉', 破: '日月相沖，大事勿用', 危: '諸事小心，忌登高冒險', 成: '成就，宜開業、嫁娶、簽約，忌訴訟', 收: '收成，宜納財、收帳，忌開業出行', 開: '開通，宜開業、求學、嫁娶，忌安葬', 閉: '閉塞，宜安葬、修補，忌開業出行' };
  const DE = ['天德', '月德', '天德合', '月德合', '天赦', '天願'];
  const GUI = { 甲: '丑未', 戊: '丑未', 庚: '丑未', 乙: '子申', 己: '子申', 丙: '亥酉', 丁: '亥酉', 壬: '卯巳', 癸: '卯巳', 辛: '午寅' };
  const LU = { 甲: '寅', 乙: '卯', 丙: '巳', 戊: '巳', 丁: '午', 己: '午', 庚: '申', 辛: '酉', 壬: '亥', 癸: '子' };
  const GODS = ['青龍', '明堂', '天刑', '朱雀', '金匱', '天德', '白虎', '玉堂', '天牢', '玄武', '司命', '勾陳'];
  const YELLOW = new Set(['青龍', '明堂', '金匱', '天德', '玉堂', '司命']);
  const HE = z => mod(13 - z, 12); // 六合：子丑、寅亥、卯戌、辰酉、巳申、午未
  const LI = { 春分: '四離', 夏至: '四離', 秋分: '四離', 冬至: '四離', 立春: '四絕', 立夏: '四絕', 立秋: '四絕', 立冬: '四絕' };

  const cache = new Map();
  function day(y, m, d) {
    const key = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    if (cache.has(key)) return cache.get(key);
    const s = Solar.fromYmd(y, m, d), l = s.getLunar(), next = tr(s.next(1).getLunar().getJieQi() || '');
    const gz = l.getDayInGanZhi(), g = GAN.indexOf(gz[0]), z = ZHI.indexOf(gz[1]), c = mod(z + 6, 12);
    const yearGz = l.getYearInGanZhiByLiChun(), god = tr(l.getDayTianShen());
    const lib = l.getDayChongGan() + l.getDayChong(); // 正沖干支
    const o = {
      key, y, m, d, week: s.getWeek(), yearGz, monthGz: l.getMonthInGanZhi(), gz, gan: gz[0], zhi: gz[1],
      sx: SX[mod(ZHI.indexOf(l.getYearZhi()), 12)], lunarYear: l.getYearInGanZhi(), lunarMonth: (l.getMonth() < 0 ? '閏' : '') + '正二三四五六七八九十冬臘'[Math.abs(l.getMonth()) - 1] + '月', lunarDay: tr(l.getDayInChinese()), lunarD: l.getDay(),
      jie: tr(l.getJieQi() || ''), nextJie: next, liJue: LI[next] || '',
      yi: list(l.getDayYi()), ji: list(l.getDayJi()),
      zhiXing: tr(l.getZhiXing()), xiu: tr(l.getXiu() + l.getAnimal()), xiuGood: l.getXiuLuck() === '吉',
      god, yellow: YELLOW.has(god), nayin: tr(l.getDayNaYin()), kong: l.getDayXunKong(),
      chong: SX[c], chongZhi: ZHI[c], chongGz: lib, sha: tr(l.getDaySha()),
      jiShen: list(l.getDayJiShen()), xiongSha: list(l.getDayXiongSha()),
      xi: tr(l.getDayPositionXiDesc()), cai: tr(l.getDayPositionCaiDesc()), yangGui: tr(l.getDayPositionYangGuiDesc()), yinGui: tr(l.getDayPositionYinGuiDesc()),
      tai: tr(l.getDayPositionTai()), pengZu: [tr(l.getPengZuGan()), tr(l.getPengZuZhi())],
      suiPo: mod(z - ZHI.indexOf(yearGz[1]), 12) === 6,
    };
    o.de = o.jiShen.filter(x => DE.includes(x));
    // 正沖嗰柱對應嘅出生年（年柱相同，相隔 60 年）
    o.chongYears = [];
    for (let yy = y; yy > y - 100; yy--) if (GAN[mod(yy - 4, 10)] + ZHI[mod(yy - 4, 12)] === lib) o.chongYears.unshift(yy);
    cache.set(key, o);
    return o;
  }

  // 由生肖字串得出本日係咪沖
  const clash = (o, who) => who.filter(x => x && x === o.chong);

  // 分級：best 首選、ok 可用、none 通勝冇提、bad 避開
  function judge(o, purpose, who = []) {
    const p = PURPOSES[purpose], good = [], warn = [], bad = [];
    const yi = p.terms.filter(t => o.yi.includes(t)), ji = p.terms.filter(t => o.ji.includes(t));
    if (ji.length) bad.push(`忌${ji.join('、')}`);
    if (o.ji.includes('諸事不宜') || o.yi.includes('諸事不宜')) bad.push('諸事不宜');
    if (!p.soft) {
      if (o.zhiXing === '破') bad.push('月破日，大事勿用');
      if (o.suiPo) bad.push(`歲破日，日支沖${o.yearGz[1]}年`);
      if (o.liJue) bad.push(`${o.liJue}日，聽日${o.nextJie}`);
    }
    const c = [...new Set(clash(o, who))];
    if (c.length) bad.push(`沖屬${c.join('、')}嘅人`);
    if (yi.length) good.push(`宜${yi.join('、')}`);
    if (o.yellow) good.push(`黃道日（${o.god}）`); else warn.push(`黑道日（${o.god}）`);
    if (o.de.length) good.push(`有${o.de.join('、')}`);
    if (o.xiuGood) good.push(`${o.xiu[0]}宿吉`); else warn.push(`${o.xiu[0]}宿凶`);
    if (p.marry && [3, 7, 13, 18, 22, 27].includes(o.lunarD)) warn.push('民俗三娘煞');
    let level = bad.length ? 'bad' : !yi.length ? 'none' : o.yellow && (o.xiuGood || o.de.length) && !warn.includes('民俗三娘煞') ? 'best' : 'ok';
    if (level === 'none' && o.yi.includes('餘事勿取')) warn.unshift('通勝寫明餘事勿取');
    return { level, good, warn, bad, score: (level === 'best' ? 10 : 0) + yi.length + (o.yellow ? 1 : 0) + (o.xiuGood ? 1 : 0) + Math.min(o.de.length, 2) };
  }

  function equationOfTime(date) {
    const n = (Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - Date.UTC(date.getUTCFullYear(), 0, 0)) / 864e5;
    const B = 2 * Math.PI * (n - 81) / 364;
    return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  }
  // 十二時辰；loc={lon,tz,trueSolar}：將真太陽時嘅時辰換返做當地鐘錶時間
  function hours(o, loc = {}, who = []) {
    const shift = loc.trueSolar ? Math.round(loc.tz * 60 - loc.lon * 4 - equationOfTime(new Date(Date.UTC(o.y, o.m - 1, o.d, 12)))) : 0;
    const g = GAN.indexOf(o.gan), z = ZHI.indexOf(o.zhi), start = mod((mod(z, 6) + 4) * 2, 12); // 青龍起時：子午日申、丑未日戌、寅申日子…
    const fmt = t => { const v = mod(t, 1440); return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`; };
    return [...ZHI].map((zhi, i) => {
      const gan = GAN[mod((g % 5) * 2 + i, 10)], god = GODS[mod(i - start, 12)], yellow = YELLOW.has(god);
      const from = i * 120 - 60 + shift, tags = [], bad = [];
      if (mod(i - z, 12) === 6) bad.push('日破');
      if (mod(GAN.indexOf(gan) - g, 10) === 6) bad.push('五不遇');
      const chong = SX[mod(i + 6, 12)];
      if (who.includes(chong)) bad.push(`沖${chong}`);
      if (GUI[o.gan].includes(zhi)) tags.push('貴人');
      if (LU[o.gan] === zhi) tags.push('日祿');
      if (HE(z) === i) tags.push('六合');
      if (o.kong.includes(zhi)) bad.push('空亡');
      const hard = bad.some(x => x !== '空亡');
      return { zhi, gz: gan + zhi, god, yellow, tags, bad, chong, level: hard || !yellow ? 'bad' : bad.length ? 'ok' : 'good', from, to: from + 120, range: `${fmt(from)}–${fmt(from + 120)}`, eve: from < 0, late: from + 120 > 1440 };
    });
  }
  const addDays = (y, m, d, n) => { const t = new Date(Date.UTC(y, m - 1, d + n)); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; };
  function find(start, days, purpose, who, weekend) {
    const out = [];
    for (let i = 0; i < days; i++) {
      const o = day(...addDays(...start, i));
      if (weekend && o.week % 6) continue;
      const j = judge(o, purpose, who);
      if (j.level === 'best' || j.level === 'ok') out.push({ o, j });
    }
    return out;
  }
  const WEEK = '日一二三四五六', LEVEL = { best: '首選', ok: '可用', none: '冇提', bad: '避開' };
  const dayText = (o, hs) => `${o.key}（星期${WEEK[o.week]}）農曆${o.lunarYear}年${o.lunarMonth}${o.lunarDay}，${o.yearGz}年 ${o.monthGz}月 ${o.gz}日${o.jie ? '，今日' + o.jie : ''}
宜：${o.yi.join('、') || '無'}
忌：${o.ji.join('、') || '無'}
沖${o.chong}（${o.chongGz}）煞${o.sha}；${o.zhiXing}日；${o.yellow ? '黃道' : '黑道'}${o.god}；${o.xiu}（${o.xiuGood ? '吉' : '凶'}）；吉神：${o.jiShen.join('、') || '無'}；凶煞：${o.xiongSha.join('、') || '無'}${o.suiPo ? '；歲破' : ''}${o.liJue ? '；' + o.liJue : ''}${hs ? `
吉時：${hs.filter(h => h.level !== 'bad').map(h => `${h.gz}時 ${h.eve ? '前一晚 ' : ''}${h.range}（${[h.god, ...h.tags, ...h.bad].join('、')}）`).join('；') || '無'}` : ''}`;

  const api = { PURPOSES, ZHIXING, SX, ZHI, WEEK, LEVEL, day, judge, hours, find, addDays, dayText, tr };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Zeri = api;
})(typeof window !== 'undefined' ? window : globalThis);
