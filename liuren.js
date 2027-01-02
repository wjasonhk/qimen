// 大六壬起課引擎：月將加時、四課、九宗門三傳、十二天將、遁干、神煞、行年
// 倚賴 lunar-javascript (Solar)。瀏覽器用 window.Solar，node 用 require。
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('lunar-javascript').Solar);
  else root.Liuren = factory(root.Solar);
})(typeof self !== 'undefined' ? self : this, function (Solar) {
  const GAN = [...'甲乙丙丁戊己庚辛壬癸'], ZHI = [...'子丑寅卯辰巳午未申酉戌亥'];
  const WX = [...'木火土金水'];
  const mod = (n, m = 12) => ((n % m) + m) % m;
  const GWX = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4], ZWX = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  const JI = [2, 4, 5, 7, 5, 7, 8, 10, 11, 1]; // 十干寄宮：甲寅乙辰丙戊巳丁己未庚申辛戌壬亥癸丑
  const jiIn = (b) => JI.flatMap((z, g) => (z === b ? [g] : [])); // 寄喺某支嘅天干
  const XING = [3, 10, 5, 0, 4, 8, 6, 1, 2, 9, 7, 11]; // 刑
  const ke = (a, b) => mod(b - a, 5) === 2; // 五行 a 克 b
  const sheng = (a, b) => mod(b - a, 5) === 1; // 五行 a 生 b
  const JIANG = ['貴人', '螣蛇', '朱雀', '六合', '勾陳', '青龍', '天空', '白虎', '太常', '玄武', '太陰', '天后'];
  const JIANG_WX = [2, 1, 1, 0, 2, 0, 2, 3, 2, 4, 3, 4];
  const YUEJIANG = ['神后', '大吉', '功曹', '太衝', '天罡', '太乙', '勝光', '小吉', '傳送', '從魁', '河魁', '登明'];
  // 中氣 → 月將地支
  const ZHONGQI = { 雨水: 11, 春分: 10, 穀雨: 9, 小滿: 8, 夏至: 7, 大暑: 6, 處暑: 5, 秋分: 4, 霜降: 3, 小雪: 2, 冬至: 1, 大寒: 0 };
  // 貴人 [晝, 夜]，次序跟天干
  const GUI = {
    common: [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [5, 3], [5, 3]], // 甲戊庚牛羊
    alt: [[7, 1], [8, 0], [9, 11], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [3, 5], [5, 3]], // 甲羊戊庚牛
  };
  const QIN = ['兄弟', '子孫', '妻財', '官鬼', '父母'];
  const qin = (g, z) => QIN[mod(ZWX[z] - GWX[g], 5)];

  /**
   * 求四課三傳。g 日干、z 日支、off = 月將 − 占時（天盤相對地盤嘅位移）
   * shehai：'depth' 先數克深淺，一樣先睇孟仲；'meng' 直接睇孟仲
   */
  function transmit(g, z, off, shehai = 'depth') {
    const up = (b) => mod(b + off); // 地盤某支上面嘅天盤神
    const down = (t) => mod(t - off); // 天盤某神坐嘅地盤支
    const yang = g % 2 === 0, gs = up(JI[g]), zs = up(z);
    const K = [
      { up: gs, low: JI[g], gan: g }, { up: up(gs), low: gs },
      { up: zs, low: z }, { up: up(zs), low: zs },
    ].map((k) => {
      const lw = k.gan != null ? GWX[k.gan] : ZWX[k.low], uw = ZWX[k.up];
      return { ...k, rel: ke(lw, uw) ? '賊' : ke(uw, lw) ? '克' : '' };
    });
    const uniq = (a) => [...new Set(a)];
    const distinct = uniq(K.map((k) => k.low + '/' + k.up)).length;
    const names = [], why = [];
    const Z = (i) => ZHI[i];
    const norm = (c) => [c, up(c), up(up(c))];

    // 涉害：由所坐地盤順行返本家，沿途數克（連寄宮天干）
    const depth = (t, zei) => {
      let n = 0;
      for (let p = down(t); p !== t; p = mod(p + 1)) {
        for (const w of [ZWX[p], ...jiIn(p).map((x) => GWX[x])]) if (zei ? ke(w, ZWX[t]) : ke(ZWX[t], w)) n++;
      }
      return n;
    };
    // 幾個候選揀一個：先比用，再涉害
    function pick(list, zei, yao) {
      let c = uniq(list);
      if (c.length === 1) return c[0];
      const same = c.filter((t) => (t % 2 === 0) === yang);
      if (same.length === 1) {
        names.push('知一'); why.push(`${c.map(Z).join('、')}之中，只有${Z(same[0])}同日干陰陽相同，取${Z(same[0])}（比用）`);
        return same[0];
      }
      if (same.length) c = same;
      names.push('涉害');
      if (shehai === 'depth' && !yao) {
        const d = c.map((t) => depth(t, zei)), mx = Math.max(...d);
        why.push(`比用分唔到，數涉害深淺：${c.map((t, i) => `${Z(t)}${d[i]}重`).join('、')}`);
        c = c.filter((_, i) => d[i] === mx);
      } else why.push('比用分唔到，睇所坐地盤孟仲季');
      if (c.length > 1) {
        for (const [r, n, l] of [[2, '見機', '四孟'], [0, '察微', '四仲']]) {
          const m = c.filter((t) => down(t) % 3 === r);
          if (m.length) {
            if (m.length < c.length) { names.push(n); why.push(`${m.map(Z).join('、')}坐${l}，優先取用`); }
            c = m; break;
          }
        }
      }
      if (c.length > 1) {
        names.push('綴瑕'); const first = yang ? [gs, K[1].up] : [zs, K[3].up];
        const p = first.find((t) => c.includes(t)) ?? c[0];
        why.push(`仍然相同，${yang ? '陽日取日干' : '陰日取日支'}兩課先見嘅${Z(p)}`);
        c = [p];
      }
      return c[0];
    }
    const zei = K.filter((k) => k.rel === '賊').map((k) => k.up), kes = K.filter((k) => k.rel === '克').map((k) => k.up);
    const hasKe = zei.length + kes.length > 0;
    const byKe = () => {
      const l = zei.length ? zei : kes, u = uniq(l);
      if (u.length === 1) { names.push(zei.length ? '重審' : '元首'); why.push(zei.length ? `下賊上，取${Z(u[0])}` : `上克下，取${Z(u[0])}`); }
      else why.push(`${zei.length ? '下賊上' : '上克下'}有${u.length}個`);
      return pick(l, !!zei.length);
    };
    const done = (ch, method) => ({ ke: K, chuan: ch, method, names: uniq(names), why, distinct, off });

    if (off === 0) { // 伏吟
      let a;
      if (hasKe) { a = (zei.length ? zei : kes)[0]; why.push(`伏吟有克，取${Z(a)}`); } else {
        a = yang ? gs : zs; why.push(`伏吟無克，${yang ? '陽日取干上' : '陰日取支上'}${Z(a)}`);
      }
      names.push('伏吟', hasKe ? '不虞' : yang ? '自任' : '自信');
      let b = XING[a], c;
      if (b === a) { b = hasKe || yang ? zs : gs; why.push(`${Z(a)}自刑，中傳取${hasKe || yang ? '支上' : '干上'}${Z(b)}`); } else why.push(`中傳取${Z(a)}所刑嘅${Z(b)}`);
      c = XING[b];
      if (c === b || c === a) { c = mod(b + 6); why.push(`末傳取${Z(b)}所沖嘅${Z(c)}`); } else why.push(`末傳取${Z(b)}所刑嘅${Z(c)}`);
      return done([a, b, c], '伏吟');
    }
    if (off === 6) { // 返吟
      names.push('返吟');
      if (hasKe) { names.push('無依'); return done(norm(byKe()), '返吟'); }
      const ma = { 1: 11, 7: 5 }[z];
      names.push('無親'); why.push(`返吟無克，初傳取驛馬${Z(ma)}，中傳支上${Z(zs)}，末傳干上${Z(gs)}`);
      return done([ma, zs, gs], '返吟');
    }
    if (hasKe) { const c = byKe(); return done(norm(c), names.includes('涉害') ? '涉害' : names.includes('知一') ? '比用' : '賊克'); }
    if (JI[g] === z) { // 八專（干支同位，唔論遙克）
      const a = yang ? mod(gs + 2) : mod(K[3].up - 2);
      names.push('八專'); if (a === gs) names.push('獨足');
      why.push(yang ? `八專無克，陽日由干上${Z(gs)}順數三位取${Z(a)}` : `八專無克，陰日由第四課上神${Z(K[3].up)}逆數三位取${Z(a)}`, `中末傳都取干上${Z(gs)}`);
      return done([a, gs, gs], '八專');
    }
    const far = K.slice(1).map((k) => k.up);
    const hao = far.filter((t) => ke(ZWX[t], GWX[g])), tan = far.filter((t) => ke(GWX[g], ZWX[t]));
    if (hao.length || tan.length) {
      const l = hao.length ? hao : tan;
      names.push(hao.length ? '蒿矢' : '彈射'); why.push(hao.length ? `四課無克，${uniq(l).map(Z).join('、')}遙克日干` : `四課無克，日干遙克${uniq(l).map(Z).join('、')}`);
      return done(norm(pick(l, false, true)), '遙克');
    }
    if (distinct === 3) { // 別責
      names.push('別責');
      const h = mod(g + 5, 10), a = yang ? up(JI[h]) : mod(z + 4);
      why.push(yang ? `四課只有三課，陽日取干合${GAN[h]}寄宮${Z(JI[h])}上嘅${Z(a)}` : `四課只有三課，陰日取日支三合前一位${Z(a)}`, `中末傳都取干上${Z(gs)}`);
      return done([a, gs, gs], '別責');
    }
    names.push('昴星', yang ? '虎視' : '冬蛇掩目');
    const a = yang ? up(9) : down(9);
    why.push(yang ? `無克無遙克，陽日取地盤酉上嘅${Z(a)}，中傳支上、末傳干上` : `無克無遙克，陰日取天盤酉下嘅${Z(a)}，中傳干上、末傳支上`);
    return done(yang ? [a, zs, gs] : [a, gs, zs], '昴星');
  }

  // 十二天將：t 為貴人所乘天盤支，按其地盤位置定順逆；回傳天盤支 → 天將
  function generals(g, day, off, gui = 'common') {
    const t = GUI[gui][g][day ? 0 : 1], at = mod(t - off), fwd = at >= 11 || at <= 4, r = [];
    for (let i = 0; i < 12; i++) r[mod(fwd ? t + i : t - i)] = i;
    return { byTian: r, gui: t, at, forward: fwd };
  }

  // ---- 時間 ----
  const pad = (n) => String(n).padStart(2, '0');
  function equationOfTime(d) {
    const N = (d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 0)) / 86400000, B = 2 * Math.PI * (N - 81) / 365;
    return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  }
  const fields = (ms) => { const d = new Date(ms); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes(), s: d.getUTCSeconds() }; };
  const fmt = (f) => `${f.y}-${pad(f.m)}-${pad(f.d)} ${pad(f.h)}:${pad(f.mi)}`;
  const lunarOf = (f) => Solar.fromYmdHms(f.y, f.m, f.d, f.h, f.mi, f.s).getLunar();
  const S2T = { 谷雨: '穀雨', 小满: '小滿', 处暑: '處暑' };
  const gzIdx = (s) => { for (let i = 0; i < 60; i++) if (GAN[i % 10] + ZHI[i % 12] === s) return i; return -1; };

  // 月令旺相休囚死
  function seasonOf(mz) { return [2, 3].includes(mz) ? 0 : [5, 6].includes(mz) ? 1 : [8, 9].includes(mz) ? 3 : [11, 0].includes(mz) ? 4 : 2; }
  const strength = (wx, mz) => ['旺', '相', '死', '囚', '休'][mod(wx - seasonOf(mz), 5)];

  function shensha(g, z, mz, yz) {
    const de = [2, 8, 5, 11, 5, 2, 8, 5, 11, 5][g], lu = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0][g], m = mod(mz - 2);
    return [
      ['日德', de], ['日祿', lu], ['驛馬', [2, 11, 8, 5][z % 4]], ['桃花', [9, 6, 3, 0][z % 4]],
      ['天馬', mod(6 + 2 * m)], ['天喜', [10, 1, 4, 7][Math.floor(m / 3)]],
      ['生氣', m], ['死氣', mod(6 + m)], ['月破', mod(mz + 6)], ['歲破', mod(yz + 6)],
    ].map(([name, zhi]) => ({ name, zhi }));
  }

  /**
   * opts: year, month, day, hour, minute, tzOffset, longitude, trueSolar,
   *   hourZhi（活時，0–11，null 為正時）, dayNight（'auto' | 'day' | 'night'）,
   *   gui（'common' | 'alt'）, shehai（'depth' | 'meng'）, birthYear, gender（'男' | '女'）
   */
  function chart(opts) {
    const o = { tzOffset: 8, longitude: 114.17, trueSolar: true, hourZhi: null, dayNight: 'auto', gui: 'common', shehai: 'depth', birthYear: null, gender: '男', ...opts };
    const utc = Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute) - o.tzOffset * 36e5;
    const solarMs = o.trueSolar ? utc + (o.longitude * 4 + equationOfTime(new Date(utc))) * 6e4 : utc + o.tzOffset * 36e5;
    const fs = fields(solarMs), lB = lunarOf(fields(utc + 8 * 36e5)), lS = lunarOf(fs);
    const yearGZ = lB.getYearInGanZhiByLiChun(), monthGZ = lB.getMonthInGanZhiExact(), dayGZ = lS.getDayInGanZhiExact();
    const di = gzIdx(dayGZ), g = di % 10, z = di % 12;
    const clockZ = mod(Math.floor((fs.h + 1) / 2)), hz = o.hourZhi ?? clockZ;
    const hourGZ = GAN[mod((g % 5) * 2 + hz, 10)] + ZHI[hz];
    const qi = lB.getPrevQi(), nq = lB.getNextQi(), qn = S2T[qi.getName()] || qi.getName();
    const yj = ZHONGQI[qn];
    if (yj == null) throw new Error('未知中氣 ' + qn);
    const c = cast(g, z, yj, hz, o.dayNight === 'auto' ? hz >= 3 && hz <= 8 : o.dayNight === 'day', o, ZHI.indexOf(monthGZ[1]), ZHI.indexOf(yearGZ[1]));
    const ms = (q) => { const s = q.getSolar(); return Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour(), s.getMinute(), s.getSecond()) - 8 * 36e5; };
    const into = mod(fs.h * 60 + fs.mi + 60, 120);
    Object.assign(c, {
      clock: fmt({ y: o.year, m: o.month, d: o.day, h: o.hour, mi: o.minute }), solar: o.trueSolar ? fmt(fs) : null, solarDate: { y: fs.y, m: fs.m, d: fs.d, late: fs.h >= 23 },
      yearGZ, monthGZ, dayGZ, hourGZ, live: o.hourZhi != null, zhongqi: qn,
      minToHour: o.hourZhi != null ? 99 : Math.min(into, 120 - into), nextHour: into >= 60,
      hoursToQi: Math.min(utc - ms(qi), ms(nq) - utc) / 36e5,
    });
    if (o.birthYear) { // 行年：男一歲丙寅順行，女一歲壬申逆行
      const age = lB.getYear() - o.birthYear + 1, bz = mod(o.birthYear - 4);
      if (age >= 1 && age <= 130) {
        const xn = o.gender === '女' ? mod(8 - (age - 1)) : mod(2 + (age - 1));
        c.ming = { age, gender: o.gender, ben: bz, benUp: c.up(bz), nian: xn, nianUp: c.up(xn) };
      }
    }
    return c;
  }

  // 由干支直接起課（測試同對課例用）
  function cast(g, z, yj, hz, day, o = {}, mz = null, yz = null) {
    const off = mod(yj - hz), t = transmit(g, z, off, o.shehai), jg = generals(g, day, off, o.gui);
    const xz = mod(z - g), kong = [mod(xz + 10), mod(xz + 11)];
    const dun = (b) => { const k = mod(b - xz); return k < 10 ? GAN[k] : ''; };
    const up = (b) => mod(b + off), down = (x) => mod(x - off);
    const info = (x) => ({ zhi: x, name: ZHI[x], wx: ZWX[x], jiang: jg.byTian[x], jiangName: JIANG[jg.byTian[x]], qin: qin(g, x), dun: dun(x), kong: kong.includes(x), on: down(x), str: mz == null ? '' : strength(ZWX[x], mz) });
    const c = { g, z, yj, yjName: YUEJIANG[yj], hz, day, off, xun: '甲' + ZHI[xz], kong, mz, yz, up, down, info, gui: jg, t, ke: t.ke.map((k) => ({ ...k, ...info(k.up) })), chuan: t.chuan.map(info), sha: mz == null ? [] : shensha(g, z, mz, yz) };
    c.ge = patterns(c);
    return c;
  }

  // 課體、傳格（只收定義清楚嘅）
  const GE = {
    元首: ['一上克下，順理成章，宜主動、由上而下', true], 重審: ['一下賊上，下犯上，凡事要再三審度，先難後易', null],
    知一: ['有兩條路可揀，揀近嘅、熟嘅、同類嘅', null], 涉害: ['要行過重重阻隔先成事，欲速不達', false],
    見機: ['要睇準時機，拖就會變', null], 察微: ['細節同人心要留神', false], 綴瑕: ['事情拖拉、牽連多人，結果來得遲', null],
    蒿矢: ['外來嘅影響，力度弱，虛驚多過實害', null], 彈射: ['自己去求人，力度弱，遠事難成', null],
    虎視: ['驚恐、進退兩難，宜守唔宜動', false], 冬蛇掩目: ['睇唔清楚形勢，宜靜觀', false],
    別責: ['條件唔齊備，要借助其他人或者第二條路', null], 八專: ['人我混雜，界線唔清，合力就好，爭就亂', null], 獨足: ['單腳走路，遠行同大事難成', false],
    伏吟: ['不動之象，事情停滯或者舊事重來，宜守', null], 返吟: ['反覆不定，來來去去，得而復失、失而復得', null],
  };
  function patterns(c) {
    const r = [], [a, b, d] = c.t.chuan, s = new Set([a, b, d]), add = (n, t, good = null) => r.push({ n, t, good });
    for (const n of c.t.names) if (GE[n]) add(n, ...GE[n]);
    if (c.t.distinct === 3) add('不備', '四課缺一，事情有欠缺，未夠周全', false);
    if (s.size === 3) {
      const SAN = { '3,7,11': ['曲直', '三傳木局，宜伸展、人緣、文化'], '2,6,10': ['炎上', '三傳火局，快、張揚，防急躁口舌'], '1,5,9': ['從革', '三傳金局，變革、去舊立新'], '0,4,8': ['潤下', '三傳水局，流動、連綿不斷'] }[[...s].sort((x, y) => x - y).join()];
      if (SAN) add(...SAN);
      const st = mod(b - a) === mod(d - b) ? mod(b - a) : 0;
      if (st === 1) add('進連茹', '三傳順序相連，宜進，事情一件牽一件');
      if (st === 11) add('退連茹', '三傳倒序相連，宜退守或者回頭');
      if (st === 2) add('順間傳', '跳格向前，有間阻但會推進');
      if (st === 10) add('逆間傳', '跳格向後，有間阻兼後退');
      if ([a, b, d].every((x) => x % 3 === 2)) add('玄胎', '三傳都係四孟，新事物萌芽，要時間孕育');
    }
    if (s.size > 1 && [a, b, d].every((x) => x % 3 === 1)) add('稼穡', '三傳都係土，厚重緩慢，宜田土、耐性');
    return r;
  }

  return { GAN, ZHI, WX, JI, GWX, ZWX, JIANG, JIANG_WX, YUEJIANG, XING, mod, ke, sheng, qin, strength, transmit, generals, chart, cast, gzIdx, fields };
});
