// 八字解盤規則：旺衰、格局、扶抑同調候用神、大運流年喜忌、按事類分析
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./bazi.js'));
  else root.BaziRules = factory(root.Bazi);
})(typeof self !== 'undefined' ? self : this, function (B) {
  const { WX, HIDE, ganWx, mod } = B;
  const POS = ['年柱', '月柱', '日柱', '時柱'];
  // 五行組：以日主為 0，相生順數
  const GROUP = ['比劫', '食傷', '財星', '官殺', '印星'];
  const GODS = { 比劫: ['比肩', '劫財'], 食傷: ['食神', '傷官'], 財星: ['偏財', '正財'], 官殺: ['七殺', '正官'], 印星: ['偏印', '正印'] };
  const groupOf = (god) => GROUP.find((k) => GODS[k].includes(god));

  const DAY = {
    甲: '似大樹，正直有主見，重原則，但轉彎慢', 乙: '似花草藤蔓，柔韌、識適應，懂得借力', 丙: '似太陽，熱情開朗、慷慨，較急躁',
    丁: '似燈火，細心體貼、有洞察力，內心敏感', 戊: '似大山，穩重守信、包容，較固執', 己: '似田園泥土，務實細密、肯照顧人，多慮',
    庚: '似刀劍礦石，果斷剛毅、重義氣，較硬', 辛: '似珠玉，精緻、有品味、自尊心強，怕粗疏', 壬: '似江海，聰明、視野闊、好動，易散',
    癸: '似雨露，心思細膩、直覺強、低調，易多疑',
  };
  const GOD = {
    比肩: { g: '自己、同輩、獨立', 喜: '有朋友同同行幫手，獨立可成', 忌: '爭財、意見多，合作要計清楚' },
    劫財: { g: '競爭、行動、分享', 喜: '夠膽搶機會，人脈帶動', 忌: '破財、被分薄，忌擔保同借貸' },
    食神: { g: '才藝、口福、從容', 喜: '才華得到發揮，心情舒暢', 忌: '懶散、想太多而做得少' },
    傷官: { g: '創意、表達、反叛', 喜: '創意同口才出眾，利突破', 忌: '口舌、頂撞上司、守唔到規矩' },
    偏財: { g: '流動之財、生意、人緣', 喜: '業務、投資、額外收入有機會', 忌: '花費大、貪快，財來財去' },
    正財: { g: '薪金、穩定收入、務實', 喜: '正職收入穩，努力有回報', 忌: '為錢勞碌，壓力由錢而來' },
    七殺: { g: '壓力、挑戰、權力', 喜: '有魄力承擔重任，競爭中上位', 忌: '壓力大、是非、身體勞損' },
    正官: { g: '制度、職位、名譽', 喜: '升職、名譽、規矩帶來保障', 忌: '受規條同上司束縛' },
    偏印: { g: '偏門學問、直覺、獨處', 喜: '專門技術、研究、靈感', 忌: '多疑、孤立、計劃中途改變' },
    正印: { g: '學識、長輩、保護', 喜: '貴人、學歷、證書、長輩幫手', 忌: '依賴、保守、行動慢' },
  };
  const PATTERN = {
    正官格: '重規矩同名譽，適合制度清晰嘅環境', 七殺格: '有魄力、抗壓，要有食神制或者印化先成大器', 正財格: '務實勤力，靠穩定經營',
    偏財格: '人緣廣、識把握商機，財來財去要識守', 正印格: '重學識同名聲，有長輩緣', 偏印格: '思路獨特，利專門技術同研究',
    食神格: '溫和有才藝，靠專長生財', 傷官格: '聰明外露、創意強，利自由發揮，忌同權威硬碰', 建祿格: '自力更生，多靠自己打拼，祖業助力較少', 月劫格: '競爭心強、行動快，要防合作同錢財糾紛', 羊刃格: '剛強果敢，要官殺制先得用',
  };
  const ORGAN = ['肝膽、筋、眼', '心、小腸、血液循環', '脾胃、消化、肌肉', '肺、呼吸道、大腸、皮膚', '腎、膀胱、泌尿生殖、耳'];

  // 旺衰計分：月支佔最重；日主本身唔計
  const GW = [8, 12, 0, 12], ZW = [10, 40, 16, 12];
  function strength(c) {
    const el = [0, 0, 0, 0, 0];
    c.pillars.forEach((p, i) => { el[ganWx(p.gan)] += GW[i]; p.hide.forEach((h) => { el[ganWx(h.gan)] += ZW[i] * h.w / 10; }); });
    const total = el.reduce((a, b) => a + b), pct = el.map((x) => x / total * 100);
    const grp = GROUP.map((_, k) => pct[mod(c.dayWx + k, 5)]);
    const self = grp[0] + grp[4], P = c.pillars, main = (p) => groupOf(p.hide[0].god);
    const ling = ['比劫', '印星'].includes(main(P[1]));
    const roots = P.filter((p) => p.hide.some((h) => ganWx(h.gan) === c.dayWx)).map((p) => p.label.replace('柱', '支') + p.zhi);
    const helps = [0, 1, 3].filter((i) => ['比劫', '印星'].includes(groupOf(P[i].ganGod))).map((i) => POS[i].replace('柱', '干') + P[i].gan);
    let level = self >= 85 ? '專旺傾向' : self >= 50 ? '身強' : self >= 44 ? '中和偏強' : self >= 36 ? '中和偏弱' : self <= 12 && !roots.length ? '從弱傾向' : '身弱';
    return { pct, grp, self, ling, roots, helps, level, strong: self >= 44 };
  }

  // 建祿睇月支係咪日干嘅祿位，羊刃只論陽干；戊己土生喺辰戌丑未月屬雜氣月，要取藏干透出嘅十神
  const LU = '寅卯巳午巳午申酉亥子', REN = '卯　午　午　酉　子　';
  function pattern(c) {
    const m = c.pillars[1], i = B.GAN.indexOf(c.day), stems = [0, 1, 3].map((k) => c.pillars[k].gan), main = m.hide[0];
    const fixed = LU[i] === m.zhi ? ['建祿格', `月支${m.zhi}係日主${c.day}嘅祿位`] : REN[i] === m.zhi ? ['羊刃格', `月支${m.zhi}係日主${c.day}嘅羊刃`]
      : groupOf(main.god) === '比劫' && !'辰戌丑未'.includes(m.zhi) ? ['月劫格', `月支${m.zhi}本氣${main.gan}係日主${main.god}`] : null;
    if (fixed) return { name: fixed[0], why: fixed[1], text: PATTERN[fixed[0]] };
    const other = m.hide.filter((h) => groupOf(h.god) !== '比劫'), out = other.find((h) => stems.includes(h.gan));
    const pick = out || other[0], name = pick.god + '格', mixed = groupOf(main.god) === '比劫';
    const why = out ? `月支${m.zhi}藏${pick.gan}，透出天干` : mixed ? `月支${m.zhi}係土日主嘅雜氣月，藏干未透，暫取中氣${pick.gan}，格局唔明顯` : `月支${m.zhi}藏干未透，取本氣${main.gan}`;
    return { name, why, text: PATTERN[name] };
  }

  // 用神：扶抑為主，冬夏月兼睇調候。回傳各五行嘅喜忌
  function useful(c, s) {
    const grp = s.grp, k = (name) => GROUP.indexOf(name), wxOf = (name) => mod(c.dayWx + k(name), 5);
    let yong, xi, ji, why;
    const top = (names) => names.slice().sort((a, b) => grp[k(b)] - grp[k(a)])[0];
    if (s.level === '專旺傾向') { yong = '比劫'; xi = ['印星', '食傷']; ji = ['官殺', '財星']; why = '比劫同印星佔絕大多數，順勢而行，唔宜硬剋'; }
    else if (s.level === '從弱傾向') { yong = top(['官殺', '財星', '食傷']); xi = ['官殺', '財星', '食傷'].filter((x) => x !== yong); ji = ['印星', '比劫']; why = `日主無根無助，順從最旺嘅${yong}`; }
    else if (s.strong) {
      if (grp[4] > grp[0]) { yong = '財星'; xi = ['食傷']; ji = ['印星', '比劫']; why = '日主偏強而印星重，用財星制印'; }
      else if (grp[3] >= 10) { yong = '官殺'; xi = ['財星']; ji = ['比劫', '印星']; why = '日主偏強而比劫重，官殺有力，用官殺制比劫'; }
      else { yong = '食傷'; xi = ['財星']; ji = ['印星', '比劫']; why = '日主偏強而官殺唔夠力，用食傷洩秀生財'; }
    } else {
      const t = top(['官殺', '食傷', '財星']);
      if (t === '財星') { yong = '比劫'; xi = ['印星']; why = '日主偏弱而財星重，用比劫幫身擔財'; }
      else { yong = '印星'; xi = ['比劫']; why = t === '官殺' ? '日主偏弱而官殺重，用印星化殺生身' : '日主偏弱而食傷洩氣重，用印星制食傷兼生身'; }
      ji = ['官殺', '食傷', '財星'];
    }
    const st = ['平', '平', '平', '平', '平'];
    ji.forEach((x) => { st[wxOf(x)] = '忌'; }); xi.forEach((x) => { st[wxOf(x)] = '喜'; }); st[wxOf(yong)] = '喜';
    const mz = c.pillars[1].zhi;
    const tw = '亥子丑'.includes(mz) ? 1 : '巳午未'.includes(mz) ? 4 : -1;
    let tiao = null;
    if (tw >= 0 && !/傾向/.test(s.level)) {
      const season = tw === 1 ? '冬月出生，命局偏寒' : '夏月出生，命局偏熱', low = s.pct[tw] < 12;
      const clash = st[tw] === '忌';
      tiao = { wx: WX[tw], low, clash, text: `${season}，調候用${WX[tw]}；原局${WX[tw]}佔 ${Math.round(s.pct[tw])}%${low ? '，偏少' : '，已經有'}。${clash && low ? `但${WX[tw]}喺扶抑法屬忌，兩種睇法有矛盾，所以標為「平」。` : ''}` };
      if (low) st[tw] = clash ? '平' : '喜';
    }
    const list = (v) => WX.filter((_, i) => st[i] === v).map((w) => `${w}（${GROUP[mod(WX.indexOf(w) - c.dayWx, 5)]}）`);
    return { yong, yongWx: WX[wxOf(yong)], xi, why, stance: st, tiao, like: list('喜'), dislike: list('忌'), neutral: list('平') };
  }

  const zhiGroup = (p) => ganWx(p.hide[0].gan);
  // 一柱（大運、流年、流月）嘅喜忌
  function tone(u, p) {
    const a = u.stance[ganWx(p.gan)], b = u.stance[zhiGroup(p)];
    const v = (x) => (x === '喜' ? 1 : x === '忌' ? -1 : 0), t = v(a) + v(b);
    return { gan: a, zhi: b, word: t > 0 ? '偏順' : t < 0 ? '多阻' : a === b ? '平穩' : '參半', cls: t > 0 ? 1 : t < 0 ? 3 : 2 };
  }

  const TOPICS = {
    整體命格: { groups: [], pos: [], note: '睇日主強弱、格局同用神，再睇大運流年行喜用定忌神。' },
    事業: { groups: ['官殺', '印星', '食傷'], pos: [1], note: '官殺睇職位同壓力，印星睇資歷同上司支持，食傷睇專長同創意；月柱係事業宮。' },
    財運: { groups: ['財星', '食傷', '比劫'], pos: [], note: '財星係財，食傷係財源，比劫會分財。日主有力先擔得起財。' },
    感情婚姻: { groups: ['財星', '官殺'], pos: [2], note: '以日支（夫妻宮）為主，任何伴侶都適用。傳統異性戀睇法，男命以財星、女命以官殺為配偶星；同性伴侶冇統一古法，可以財星同官殺一齊參考。' },
    健康: { groups: [], pos: [], note: '以五行過多或者過少推體質傾向。只作養生提示，唔係醫療診斷。' },
    家宅: { groups: ['印星', '財星'], pos: [1, 3], note: '印星睇居所同庇蔭，財星睇物業錢財；月柱係父母家，時柱係自己後來嘅家。' },
    出行遷移: { groups: ['食傷'], pos: [0, 2], note: '驛馬同地支沖主走動。年支、日支被沖或逢驛馬，較易有搬遷或者遠行。' },
    學業考試: { groups: ['印星', '食傷', '官殺'], pos: [], note: '印星睇吸收同證書，食傷睇表達發揮，官殺睇考試名次；文昌係輔助。' },
    父母長輩: { groups: ['印星', '財星'], pos: [0, 1], note: '傳統以印星為母、偏財為父；年柱同月柱係長輩宮位。' },
    子女: { groups: ['食傷', '官殺'], pos: [3], note: '時柱係子女宮。傳統女命睇食傷、男命睇官殺；晚輩同下屬亦可以參考。' },
    兄弟朋友: { groups: ['比劫'], pos: [1], note: '比劫係兄弟姊妹、朋友同同行。' },
  };

  const find = (c, group) => {
    const r = [];
    c.pillars.forEach((p, i) => {
      if (i !== 2 && groupOf(p.ganGod) === group) r.push(`${POS[i].replace('柱', '干')}${p.gan}（${p.ganGod}）`);
      p.hide.forEach((h) => { if (groupOf(h.god) === group) r.push(`${POS[i].replace('柱', '支')}${p.zhi}藏${h.gan}（${h.god}）`); });
    });
    return r;
  };

  /** 一次過分析成個命盤 */
  function natal(c) {
    const s = strength(c), rel = B.relations(c.pillars);
    return { s, pat: pattern(c), u: useful(c, s), rel, sha: c.pillars.map((p, i) => B.shensha(c, p, i === 2)) };
  }

  function analyse(c, N, per, topic) {
    const T = TOPICS[topic] || TOPICS.整體命格, { s, u } = N, lines = [], flow = [];
    const add = (b, t, v) => lines.push({ b, t, v });
    for (const k of T.groups) {
      const at = find(c, k), wx = mod(c.dayWx + GROUP.indexOf(k), 5), v = u.stance[wx], pct = Math.round(s.pct[wx]);
      const shown = [0, 1, 3].some((i) => groupOf(c.pillars[i].ganGod) === k);
      add(`${k}（${WX[wx]}）`, at.length ? `佔 ${pct}%，${shown ? '有透干，較明顯' : '只藏地支，較內藏'}：${at.join('、')}。${v === '喜' ? '屬喜用，行到呢類運較順。' : v === '忌' ? '屬忌神，行到呢類運要量力而為。' : '作用中性。'}` : `原局冇${k}，呢方面較少天生傾向，主要睇大運流年帶嚟。`, v);
    }
    for (const i of T.pos) {
      const p = c.pillars[i], main = p.hide[0].god, v = u.stance[zhiGroup(p)];
      const rs = N.rel.filter((r) => r.idx.includes(i) && !/^干/.test(r.kind)).map((r) => r.text);
      add(`${POS[i]}${p.gz}`, `地支${p.zhi}本氣係${main}，主${GOD[main].g}。${v === '平' ? '' : GOD[main][v] + '。'}${rs.length ? rs.join('；') + '。' : '同其他柱冇沖合刑害，較平靜。'}`, v);
    }
    if (topic === '整體命格') {
      add('日主' + c.day + WX[c.dayWx], DAY[c.day] + '。');
      add(N.pat.name, `${N.pat.why}。${N.pat.text}。`);
      add('最旺十神', (() => { const k = GROUP[s.grp.indexOf(Math.max(...s.grp))]; return `${k}佔 ${Math.round(Math.max(...s.grp))}%，性格同際遇較多呢類色彩：${GODS[k].map((x) => `${x}主${GOD[x].g}`).join('；')}。`; })());
    }
    if (topic === '財運') {
      const has = (g) => c.pillars.some((p, i) => (i !== 2 && p.ganGod === g) || p.hide.some((h) => h.god === g));
      const cw = mod(c.dayWx + 2, 5), v = u.stance[cw], ku = ['未', '戌', null, '丑', '辰'][cw];
      const cap = s.strong ? '日主有力，擔得起財' : '日主偏弱，財多反而辛苦，宜先儲實力同穩定收入';
      add('正財', has('正財') ? `命中有正財，利正職同穩定收入。${cap}。` : `命中冇正財。${cap}。`, v);
      add('偏財', has('偏財') ? `命中有偏財，有生意、業務或者副業傾向${v === '喜' ? '，屬喜用' : v === '忌' ? '，但屬忌神，注碼要細' : ''}。` : '命中冇偏財，唔宜主力靠投機。', v);
      add('橫財', has('偏財') && s.strong && v === '喜' && has('食神') + has('傷官') > 0 ? '偏財為喜用，又有食傷生財，傳統上叫有意外之財嘅條件；八字推唔到中獎，唔好當投注依據。' : '未見齊偏財、食傷生財同日主有力三個條件，傳統上唔主橫財，切忌靠博。');
      if (ku) add('財庫', c.pillars.some((p) => p.zhi === ku) ? `地支有${ku}，係${WX[cw]}庫，較有積蓄能力。` : `地支冇${ku}（${WX[cw]}庫），要靠自己定期儲蓄。`);
      else add('財庫', '土財以辰戌丑未為庫，' + (c.pillars.some((p) => '辰戌丑未'.includes(p.zhi)) ? '地支有見。' : '地支未見，要靠自己定期儲蓄。'));
    }
    if (topic === '健康') {
      const hi = s.pct.indexOf(Math.max(...s.pct)), lo = s.pct.indexOf(Math.min(...s.pct));
      add(`${WX[hi]}最多`, `佔 ${Math.round(s.pct[hi])}%，傳統上對應${ORGAN[hi]}，宜避免過勞。`);
      add(`${WX[lo]}最少`, `佔 ${Math.round(s.pct[lo])}%，傳統上對應${ORGAN[lo]}，宜多加保養。`);
      if (u.tiao) add('寒熱', u.tiao.text);
    }
    const shaWant = { 感情婚姻: ['桃花', '紅鸞', '天喜', '孤辰', '寡宿'], 出行遷移: ['驛馬'], 學業考試: ['文昌', '華蓋'], 事業: ['將星', '祿神', '天乙貴人'], 整體命格: ['天乙貴人', '魁罡', '羊刃', '天德', '月德'] }[topic];
    if (shaWant) {
      const f = N.sha.flatMap((l, i) => l.filter((x) => shaWant.includes(x)).map((x) => `${POS[i]}${x}`));
      add('神煞', f.length ? `${f.join('、')}。神煞只作輔助。` : `${shaWant.join('、')}都未見，屬平常。`);
    }
    // 運限引動
    for (const p of [per.luck, per.yearly].filter(Boolean)) {
      const t = tone(u, p), zg = p.hide[0].god;
      flow.push({ b: `${p.label}${p.gz}`, v: t.word, cls: t.cls, t: `天干${p.ganGod}（${t.gan}）：${t.gan === '平' ? GOD[p.ganGod].g : GOD[p.ganGod][t.gan]}。地支${zg}（${t.zhi}）：${t.zhi === '平' ? GOD[zg].g : GOD[zg][t.zhi]}。` });
      const hit = T.groups.filter((k) => groupOf(p.ganGod) === k || groupOf(zg) === k);
      if (hit.length) flow.push({ b: '引動', t: `${p.label}帶出${hit.join('、')}，同「${topic}」直接相關，呢方面嘅事情會較多。` });
    }
    for (const r of flowRel(c, per)) if (T.pos.length === 0 || r.idx.some((i) => T.pos.includes(i))) flow.push({ b: r.kind, t: r.text + (T.pos.some((i) => r.idx.includes(i)) ? '，直接觸動相關宮位' : ''), good: r.good });
    if (shaWant) {
      const f = [per.luck, per.yearly].filter(Boolean).flatMap((p) => B.shensha(c, p).filter((x) => shaWant.includes(x)).map((x) => p.label + x));
      if (f.length) flow.push({ b: '流神煞', t: f.join('、') });
    }
    return { topic, note: T.note, lines, flow };
  }

  // 大運、流年同原局（或互相）嘅關係；0至3 係四柱
  function flowRel(c, per) {
    const items = [...c.pillars, ...[per.luck, per.yearly].filter(Boolean)];
    const key = B.relations(c.pillars).filter((r) => /三/.test(r.kind)).map((r) => r.text.slice(-5));
    return B.relations(items).filter((r) => r.idx.some((i) => i > 3) && !(/三/.test(r.kind) && key.includes(r.text.slice(-5))));
  }

  // 流月地支令原局、大運、流年湊齊嘅三合、三會（本身已經齊嘅唔重複計）
  function monthRel(c, u, per, m) {
    const base = [...c.pillars, ...[per.luck, per.yearly].filter(Boolean)], items = [...base, Object.assign({}, m, { label: '流月' })];
    return B.relations(items).filter((r) => (r.kind === '三合' || r.kind === '三會') && r.idx.includes(base.length) && !base.some((x) => x.zhi === m.zhi)).map((r) => {
      const wx = r.text.slice(-2, -1);
      return { kind: r.kind, wx, stance: u.stance[WX.indexOf(wx)], short: `${r.kind}${wx}`, text: r.text };
    });
  }

  // 同相鄰時辰對比：邊啲五行喜忌倒轉、該年大運流年標籤有冇變
  function hourFlip(c, N, c2, year) {
    const a = N.u, b = natal(c2).u, at = (x, y) => WX.filter((_, i) => a.stance[i] === x && b.stance[i] === y);
    const toBad = at('喜', '忌'), toGood = at('忌', '喜');
    if (!toBad.length && !toGood.length) return null;
    const p = B.period(c, year), q = B.period(c2, year), chg = [];
    for (const k of ['luck', 'yearly']) if (p[k] && q[k]) { const x = tone(a, p[k]).word, y = tone(b, q[k]).word; if (x !== y) chg.push(`${k === 'luck' ? '大運' : year + ' 流年'}由「${x}」變「${y}」`); }
    return { hour: c2.hourZhi, text: `如果係${c2.hourZhi}時，${[toBad.length ? toBad.join('、') + '由喜變忌' : '', toGood.length ? toGood.join('、') + '由忌變喜' : ''].filter(Boolean).join('，')}${chg.length ? '；' + chg.join('，') : ''}。` };
  }

  const pct = (s) => WX.map((w, i) => `${w}${Math.round(s.pct[i])}%`).join('、');
  function toText(c, N, per, a) {
    const L = [], { s, u } = N, pt = (p) => `${p.gz}（天干${p.ganGod}；地支藏${p.hide.map((h) => h.gan + h.god).join('、')}；${p.stage}；${p.nayin}）`;
    L.push(`${c.yinYang}　出生時間：${c.clockTime}${c.trueSolarTime ? `　真太陽時：${c.trueSolarTime}` : ''}`);
    c.pillars.forEach((p, i) => L.push(`${p.label}：${pt(p)}${N.sha[i].length ? `　神煞：${N.sha[i].join('、')}` : ''}`));
    L.push(`日柱空亡：${c.pillars[2].kong}　節氣：${c.jie.prev.name}後，${c.jie.next.name}前`);
    L.push(`五行比重（程式加權，月支最重，日主不計）：${pct(s)}`);
    L.push(`旺衰：${s.level}（比劫加印星 ${Math.round(s.self)}%）；${s.ling ? '得令' : '失令'}；${s.roots.length ? `通根${s.roots.join('、')}` : '無根'}；天干幫身：${s.helps.join('、') || '無'}`);
    L.push(`格局：${N.pat.name}（${N.pat.why}）`);
    L.push(`用神：${u.yong}（${u.yongWx}），${u.why}。喜：${u.like.join('、')}；忌：${u.dislike.join('、')}${u.neutral.length ? `；平：${u.neutral.join('、')}` : ''}`);
    if (u.tiao) L.push(`調候：${u.tiao.text}`);
    L.push(`原局干支關係：${N.rel.map((r) => r.text).join('；') || '無明顯沖合'}`);
    L.push(`大運（${c.forward ? '順' : '逆'}行，出生後 ${c.startAge.years} 年 ${c.startAge.months} 個月起運，約 ${c.startDate}）：${c.luck.map((l) => `${l.startYear}至${l.endYear} ${l.gz}（${l.ganGod}/${l.hide[0].god}，${tone(u, l).word}）`).join('、')}`);
    if (per) {
      L.push('', `【${per.year} 年，虛齡 ${per.age}】`);
      L.push(per.luck ? `大運：${pt(per.luck)}` : '未起大運');
      L.push(`流年：${pt(per.yearly)}`);
      L.push(`運限同原局關係：${flowRel(c, per).map((r) => r.text).join('；') || '無明顯沖合'}`);
      L.push(`流月（節氣月，${per.year} 立春起）：${per.months.map((m) => `${m.from}起${m.gz}${tone(u, m).word}`).join('、')}`);
      const mr = per.months.flatMap((m) => monthRel(c, u, per, m).map((x) => `${m.from}起${m.gz}月，${x.text}（${x.wx}屬${x.stance}）`));
      if (mr.length) L.push(`流月合局（只表示地支湊齊，未必真係化成，標籤未計入）：${mr.join('；')}`);
    }
    if (a) { L.push('', `【事類：${a.topic}】`, a.note); for (const x of a.lines) L.push(`${x.b}：${x.t}`); for (const x of a.flow) L.push(`${x.b}：${x.v ? x.v + '。' : ''}${x.t}`); }
    return L.join('\n');
  }

  return { natal, analyse, tone, flowRel, monthRel, hourFlip, toText, strength, pattern, useful, TOPICS, GOD, DAY, GROUP, groupOf };
});
