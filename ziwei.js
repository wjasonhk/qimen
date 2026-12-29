// 紫微斗數排盤引擎：三合派通行安星法、真太陽時、23:00 換日、閏月十五日分界
// Depends on lunar-javascript (Solar, Lunar). In browser: window.Solar / window.Lunar; in node: require.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const L = require('lunar-javascript');
    module.exports = factory(L.Solar, L.Lunar);
  } else {
    root.Ziwei = factory(root.Solar, root.Lunar);
  }
})(typeof self !== 'undefined' ? self : this, function (Solar, Lunar) {
  // 全部宮位用地支序：子0 丑1 寅2 … 亥11
  const GAN = '甲乙丙丁戊己庚辛壬癸'.split('');
  const ZHI = '子丑寅卯辰巳午未申酉戌亥'.split('');
  const PALACES = ['命宮', '兄弟', '夫妻', '子女', '財帛', '疾厄', '遷移', '交友', '官祿', '田宅', '福德', '父母']; // 逆時針排
  const JU = { 2: '水二局', 3: '木三局', 4: '金四局', 5: '土五局', 6: '火六局' };
  const HUA = ['祿', '權', '科', '忌'];
  const mod = (n, m = 12) => ((n % m) + m) % m;
  const z = (c) => ZHI.indexOf(c);
  const pad = (n) => String(n).padStart(2, '0');

  // 十干四化：[祿, 權, 科, 忌]
  const SIHUA = {
    甲: ['廉貞', '破軍', '武曲', '太陽'], 乙: ['天機', '天梁', '紫微', '太陰'], 丙: ['天同', '天機', '文昌', '廉貞'],
    丁: ['太陰', '天同', '天機', '巨門'], 戊: ['貪狼', '太陰', '右弼', '天機'], 己: ['武曲', '貪狼', '天梁', '文曲'],
    庚: ['太陽', '武曲', '太陰', '天同'], 辛: ['巨門', '太陽', '文曲', '文昌'], 壬: ['天梁', '紫微', '左輔', '武曲'],
    癸: ['破軍', '巨門', '太陰', '貪狼'],
  };
  const SCHOOLS = {
    common: { name: '通行（庚：陽武陰同）', diff: {} },
    zhongzhou: { name: '中州派（戊科太陽、庚科天府、壬科天府）', diff: { 戊: ['貪狼', '太陰', '太陽', '天機'], 庚: ['太陽', '武曲', '天府', '天同'], 壬: ['天梁', '紫微', '天府', '武曲'] } },
    tongke: { name: '庚干天同科、太陰忌', diff: { 庚: ['太陽', '武曲', '天同', '太陰'] } },
  };
  const sihuaOf = (gan, school) => ((SCHOOLS[school] || SCHOOLS.common).diff[gan]) || SIHUA[gan];

  // 亮度，由寅宮起順排（通行表，同 iztro 一致）
  const BRIGHT = {
    紫微: '旺旺得旺廟廟旺旺得旺平廟', 天機: '得旺利平廟陷得旺利平廟陷', 太陽: '旺廟旺旺旺得得平不陷陷不', 武曲: '得利廟平旺廟得利廟平旺廟',
    天同: '利平平廟陷不旺平平廟旺不', 廉貞: '廟平利陷平利廟平利陷平利', 天府: '廟得廟得旺廟得旺廟得廟廟', 太陰: '旺陷陷陷不不利旺旺廟廟廟',
    貪狼: '平利廟陷旺廟平利廟陷旺廟', 巨門: '廟廟陷旺旺不廟廟陷旺旺不', 天相: '廟陷得得廟得廟陷得得廟廟', 天梁: '廟廟廟陷廟旺陷得廟陷廟旺',
    七殺: '廟旺廟平旺廟廟旺廟平旺廟', 破軍: '得陷旺平廟旺得陷旺平廟旺', 文昌: '陷利得廟陷利得廟陷利得廟', 文曲: '平旺得廟陷旺得廟陷旺得廟',
    火星: '廟利陷得廟利陷得廟利陷得', 鈴星: '廟利陷得廟利陷得廟利陷得', 擎羊: '　陷廟　陷廟　陷廟　陷廟', 陀羅: '陷　廟陷　廟陷　廟陷　廟',
  };
  const brightness = (star, p) => (BRIGHT[star] ? BRIGHT[star][mod(p - 2)].trim() : '');

  const SOUL = ['貪狼', '巨門', '祿存', '文曲', '廉貞', '武曲', '破軍', '武曲', '廉貞', '文曲', '祿存', '巨門'];
  const BODY = ['火星', '天相', '天梁', '天同', '文昌', '天機', '火星', '天相', '天梁', '天同', '文昌', '天機'];
  const CS = ['長生', '沐浴', '冠帶', '臨官', '帝旺', '衰', '病', '死', '墓', '絕', '胎', '養'];
  const BS = ['博士', '力士', '青龍', '小耗', '將軍', '奏書', '飛廉', '喜神', '病符', '大耗', '伏兵', '官府'];
  const SQ = ['歲建', '晦氣', '喪門', '貫索', '官符', '小耗', '大耗', '龍德', '白虎', '天德', '弔客', '病符'];
  const JQ = ['將星', '攀鞍', '歲驛', '息神', '華蓋', '劫煞', '災煞', '天煞', '指背', '咸池', '月煞', '亡神'];

  // 以年支三合局揀值：[申子辰, 巳酉丑, 寅午戌, 亥卯未]
  const byTrine = (yz, arr) => arr[yz % 4]; // 子辰申%4=0, 丑巳酉=1, 寅午戌=2, 卯未亥=3
  const at = (s, i) => z(s[i]);

  const luOf = (g) => at('寅卯巳午巳午申酉亥子', g);
  const kuiOf = (g) => at('丑子亥亥丑子丑午卯卯', g);
  const yueOf = (g) => at('未申酉酉未申未寅巳巳', g);
  const maOf = (yz) => at('寅亥申巳', yz % 4);
  const luanOf = (yz) => mod(3 - yz);

  function equationOfTime(d) {
    const N = (d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 0)) / 86400000;
    const B = 2 * Math.PI * (N - 81) / 365;
    return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  }
  const fields = (ms) => { const d = new Date(ms); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes(), s: d.getUTCSeconds() }; };
  const fmt = (f) => `${f.y}-${pad(f.m)}-${pad(f.d)} ${pad(f.h)}:${pad(f.mi)}`;
  const lunarOf = (f) => Solar.fromYmdHms(f.y, f.m, f.d, f.h, f.mi, f.s).getLunar();
  const trad = (s) => s.replace(/闰/g, '閏').replace(/腊/g, '臘');

  // 農曆日期轉陽曆 {year, month, day}
  function lunarToSolar(y, m, d, leap) {
    const s = Lunar.fromYmd(y, leap ? -m : m, d).getSolar();
    return { year: s.getYear(), month: s.getMonth(), day: s.getDay() };
  }

  // 五虎遁：某年干之下，某宮位（地支序）嘅天干
  const palaceStem = (yg, p) => GAN[mod((yg % 5) * 2 + 2 + mod(p - 2), 10)];

  /**
   * opts: { year, month, day, hour, minute, tzOffset=8, longitude=114.17, trueSolar=true, gender:'男'|'女', school='common' }
   */
  function chart(opts) {
    const o = Object.assign({ minute: 0, tzOffset: 8, longitude: 114.17, trueSolar: true, gender: '男', school: 'common' }, opts);
    const utc = Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute) - o.tzOffset * 3600000;
    const eot = equationOfTime(new Date(utc));
    const localMs = o.trueSolar ? utc + (o.longitude * 4 + eot) * 60000 : utc + o.tzOffset * 3600000;
    const f = fields(localMs);
    const h = Math.floor((f.h + 1) / 2) % 12; // 時支序
    // 23:00 起當翌日
    const dayF = f.h === 23 ? fields(localMs + 3600000) : f;
    const ld = Solar.fromYmd(dayF.y, dayF.m, dayF.d).getLunar();
    const rawMonth = ld.getMonth(), leap = rawMonth < 0, lunarMonth = Math.abs(rawMonth), lunarDay = ld.getDay(), lunarYear = ld.getYear();
    const m = mod(lunarMonth - 1 + (leap && lunarDay > 15 ? 1 : 0)); // 安星月（正月=0）
    const yg = mod(lunarYear - 4, 10), yz = mod(lunarYear - 4);
    const yang = yg % 2 === 0, forward = yang === (o.gender === '男');

    const ming = mod(2 + m - h), shen = mod(2 + m + h);
    const mingStem = palaceStem(yg, ming);
    // 命宮干支納音定五行局：木1 金2 水3 火4 土5
    let nv = Math.floor(GAN.indexOf(mingStem) / 2) + 1 + Math.floor((ming % 6) / 2) + 1;
    if (nv > 5) nv -= 5;
    const ju = [3, 4, 2, 6, 5][nv - 1];

    // 起紫微
    const q = Math.ceil(lunarDay / ju), off = q * ju - lunarDay;
    const zw = mod(1 + q + (off % 2 ? -off : off));
    const tf = mod(4 - zw);

    const P = ZHI.map((zhi, i) => ({
      idx: i, zhi, gan: palaceStem(yg, i), name: PALACES[mod(ming - i)], isShen: i === shen,
      major: [], minor: [], misc: [],
    }));
    const put = (kind, name, p) => { p = mod(p); P[p][kind].push({ name, bright: brightness(name, p), hua: null }); };

    [['紫微', 0], ['天機', -1], ['太陽', -3], ['武曲', -4], ['天同', -5], ['廉貞', -8]].forEach(([n, k]) => put('major', n, zw + k));
    [['天府', 0], ['太陰', 1], ['貪狼', 2], ['巨門', 3], ['天相', 4], ['天梁', 5], ['七殺', 6], ['破軍', 10]].forEach(([n, k]) => put('major', n, tf + k));

    const lu = luOf(yg);
    put('minor', '左輔', 4 + m); put('minor', '右弼', 10 - m);
    put('minor', '文昌', 10 - h); put('minor', '文曲', 4 + h);
    put('minor', '天魁', kuiOf(yg)); put('minor', '天鉞', yueOf(yg));
    put('minor', '祿存', lu); put('minor', '天馬', maOf(yz));
    put('minor', '擎羊', lu + 1); put('minor', '陀羅', lu - 1);
    put('minor', '火星', byTrine(yz, [2, 3, 1, 9]) + h); put('minor', '鈴星', byTrine(yz, [10, 10, 3, 10]) + h);
    put('minor', '地空', 11 - h); put('minor', '地劫', 11 + h);

    const zuo = 4 + m, you = 10 - m, chang = 10 - h, qu = 4 + h, d = lunarDay - 1;
    const gu = at('寅巳申亥', Math.floor(mod(yz + 1) / 3)), gua = at('戌丑辰未', Math.floor(mod(yz + 1) / 3));
    // 旬空、截空各佔兩宮，標生年陰陽相同嗰宮
    let xk = mod(yz + 10 - yg); if (xk % 2 !== yz % 2) xk = mod(xk + 1);
    const jk = yang ? at('申午辰寅子', yg % 5) : at('酉未巳卯丑', yg % 5);
    [['紅鸞', luanOf(yz)], ['天喜', luanOf(yz) + 6], ['天姚', 1 + m], ['咸池', at('酉午卯子', yz % 4)], ['天刑', 9 + m],
      ['孤辰', gu], ['寡宿', gua], ['龍池', 4 + yz], ['鳳閣', 10 - yz], ['天哭', 6 - yz], ['天虛', 6 + yz],
      ['三台', zuo + d], ['八座', you - d], ['恩光', chang + d - 1], ['天貴', qu + d - 1], ['台輔', 6 + h], ['封誥', 2 + h],
      ['天才', ming + yz], ['天壽', shen + yz], ['天官', at('未辰巳寅卯酉亥酉戌午', yg)], ['天福', at('酉申子亥卯寅午巳午巳', yg)],
      ['天廚', at('巳午子巳午申寅午酉亥', yg)], ['華蓋', at('辰丑戌未', yz % 4)], ['天空', yz + 1], ['蜚廉', at('申酉戌巳午未寅卯辰亥子丑', yz)],
      ['破碎', at('巳丑酉', yz % 3)], ['天德', 9 + yz], ['月德', 5 + yz], ['年解', 10 - yz], ['解神', at('申戌子寅辰午', Math.floor(m / 2))],
      ['天巫', at('巳申寅亥', m % 4)], ['天月', at('戌巳辰寅未卯亥未寅午戌寅', m)], ['陰煞', at('寅子戌申午辰', m % 6)],
      ['旬空', xk], ['截空', jk], ['天傷', ming - 7], ['天使', ming - 5],
    ].forEach(([n, p]) => put('misc', n, p));

    // 生年四化
    const hua = sihuaOf(GAN[yg], o.school);
    for (const p of P) for (const s of [...p.major, ...p.minor]) { const i = hua.indexOf(s.name); if (i >= 0) s.hua = HUA[i]; }

    // 十二神
    const csStart = { 2: 8, 3: 11, 4: 5, 5: 8, 6: 2 }[ju], dir = forward ? 1 : -1;
    for (let i = 0; i < 12; i++) {
      P[mod(csStart + dir * i)].changsheng = CS[i];
      P[mod(lu + dir * i)].boshi = BS[i];
      P[mod(yz + i)].suiqian = SQ[i];
      P[mod(at('子酉午卯', yz % 4) + i)].jiangqian = JQ[i];
      P[mod(ming + dir * i)].decade = [ju + 10 * i, ju + 10 * i + 9];
      P[mod(at('戌未辰丑', yz % 4) + (o.gender === '男' ? i : -i))].xiaoxian = i + 1;
    }

    const lb = lunarOf(fields(utc + 8 * 3600000)), ls = lunarOf(f);
    const lunarDate = `${GAN[yg]}${ZHI[yz]}年${trad(ld.getMonthInChinese())}月${ld.getDayInChinese()}`;
    return {
      input: o, gender: o.gender, yinYang: (yang ? '陽' : '陰') + o.gender, forward,
      clockTime: `${o.year}-${pad(o.month)}-${pad(o.day)} ${pad(o.hour)}:${pad(o.minute)} (UTC${o.tzOffset >= 0 ? '+' : ''}${o.tzOffset})`,
      trueSolarTime: o.trueSolar ? fmt(f) : null, effective: { ...dayF, hourIdx: h, clockHour: f.h, clockMin: f.mi, date: f },
      lunar: { year: lunarYear, month: lunarMonth, day: lunarDay, leap }, lunarDate, hourName: ZHI[h] + '時',
      yearStem: GAN[yg], yearBranch: ZHI[yz], monthIdx: m, hourIdx: h,
      pillars: { year: lb.getYearInGanZhiByLiChun(), month: lb.getMonthInGanZhiExact(), day: ls.getDayInGanZhiExact(), hour: ls.getTimeInGanZhi() },
      ju, juName: JU[ju], ming, shen, soul: SOUL[ming], body: BODY[yz], sihua: hua, school: o.school, palaces: P,
    };
  }

  const posOf = (c, star) => c.palaces.findIndex((p) => [...p.major, ...p.minor].some((s) => s.name === star));

  // 一層運限：命宮位置同天干，推出十二宮名同四化落宮
  function layer(c, kind, label, ming, gan, extra) {
    const hua = sihuaOf(gan, c.school).map((star, i) => ({ star, hua: HUA[i], palace: posOf(c, star) }));
    return Object.assign({ kind, label, ming, gan, hua, names: ZHI.map((_, i) => PALACES[mod(ming - i)]) }, extra);
  }
  // 流曜（按流年干支）
  function flowStars(gi, zi) {
    const lu = luOf(gi);
    return [['流祿', lu], ['流羊', lu + 1], ['流陀', lu - 1], ['流魁', kuiOf(gi)], ['流鉞', yueOf(gi)],
      ['流昌', at('巳午申酉申酉亥子寅卯', gi)], ['流曲', at('酉申午巳午巳卯寅子亥', gi)], ['流馬', maOf(zi)], ['流鸞', luanOf(zi)], ['流喜', luanOf(zi) + 6],
    ].map(([name, p]) => ({ name, palace: mod(p) }));
  }

  /** 某農曆年嘅大限、流年、小限、流月。year = 農曆年（以年初一為界） */
  function period(c, year) {
    const gi = mod(year - 4, 10), zi = mod(year - 4), age = year - c.lunar.year + 1;
    const dp = c.palaces.find((p) => age >= p.decade[0] && age <= p.decade[1]);
    const decade = dp ? layer(c, 'decade', '大限', dp.idx, dp.gan, { range: dp.decade, ganZhi: dp.gan + dp.zhi }) : null;
    const yearly = layer(c, 'year', '流年', zi, GAN[gi], { ganZhi: GAN[gi] + ZHI[zi], stars: flowStars(gi, zi) });
    const xiao = age >= 1 ? c.palaces.find((p) => p.xiaoxian === mod(age - 1) + 1).idx : null;
    const dou = mod(zi - c.monthIdx + c.hourIdx); // 斗君：流年正月
    const months = ZHI.map((_, i) => layer(c, 'month', '流月', mod(dou + i), palaceStem(gi, mod(2 + i)), { month: i + 1, ganZhi: palaceStem(gi, mod(2 + i)) + ZHI[mod(2 + i)] }));
    return { year, age, decade, yearly, xiaoxian: xiao, months };
  }

  // 某陽曆日屬邊個農曆年、月
  function lunarNow(y, m, d) { const l = Solar.fromYmd(y, m, d).getLunar(); return { year: l.getYear(), month: Math.abs(l.getMonth()) }; }

  const starText = (s) => s.name + (s.bright ? `（${s.bright}）` : '') + (s.hua ? `化${s.hua}` : '');
  function toText(c, per) {
    const L = [];
    L.push(`${c.yinYang}　出生時間：${c.clockTime}` + (c.trueSolarTime ? `　真太陽時：${c.trueSolarTime}` : ''));
    L.push(`農曆：${c.lunarDate} ${c.hourName}　四柱：${c.pillars.year} ${c.pillars.month} ${c.pillars.day} ${c.pillars.hour}`);
    L.push(`${c.juName}　命主${c.soul}　身主${c.body}　命宮在${ZHI[c.ming]}　身宮在${ZHI[c.shen]}（${c.palaces[c.shen].name}）`);
    L.push(`生年四化（${c.yearStem}干）：${c.sihua.map((s, i) => s + '化' + HUA[i]).join('、')}`);
    for (let k = 0; k < 12; k++) {
      const p = c.palaces[mod(c.ming - k)];
      L.push(`${p.name}${p.isShen ? '（身宮）' : ''}${p.gan}${p.zhi}：主星 ${p.major.map(starText).join('、') || '無（借對宮）'}｜輔煞 ${p.minor.map(starText).join('、') || '無'}｜雜曜 ${p.misc.map((s) => s.name).join('、') || '無'}｜${p.changsheng}｜大限${p.decade[0]}至${p.decade[1]}歲`);
    }
    if (per) {
      const hl = (l) => l.hua.map((x) => `${x.star}化${x.hua}入本命${c.palaces[x.palace].name}`).join('、');
      L.push('');
      L.push(`【${per.year} ${per.yearly.ganZhi}年，虛齡 ${per.age}】`);
      if (per.decade) L.push(`大限 ${per.decade.range.join('至')}歲：大限命宮在${per.decade.ganZhi}（本命${c.palaces[per.decade.ming].name}）；${hl(per.decade)}`);
      else L.push('未起大限（童限），以本命盤為主');
      L.push(`流年命宮在${ZHI[per.yearly.ming]}（本命${c.palaces[per.yearly.ming].name}）；${hl(per.yearly)}`);
      L.push(`流曜：${per.yearly.stars.map((s) => `${s.name}在${ZHI[s.palace]}（本命${c.palaces[s.palace].name}）`).join('、')}`);
      if (per.xiaoxian != null) L.push(`小限在${ZHI[per.xiaoxian]}（本命${c.palaces[per.xiaoxian].name}）`);
    }
    return L.join('\n');
  }

  return { chart, period, lunarToSolar, lunarNow, toText, starText, posOf, GAN, ZHI, PALACES, HUA, SCHOOLS, mod };
});
