// 紫微斗數解盤規則：按事類取宮、三方四正計分、格局、大限流年引動
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./ziwei.js'));
  else root.ZiweiRules = factory(root.Ziwei);
})(typeof self !== 'undefined' ? self : this, function (Z) {
  const { ZHI, PALACES, mod } = Z;

  // 十四主星：總論同各事類傾向
  const STARS = {
    紫微: { g: '帝星，自尊心強，有領導力，要左輔右弼等吉星扶持先成大器', 事業: '適合管理、決策或自主性高嘅崗位', 財運: '財來有氣派，但排場開支亦大', 感情: '伴侶有主見、要面子，相處要互相尊重', 健康: '留意脾胃、消化', 家宅: '居所偏高尚或地勢較高' },
    天機: { g: '智慧星，思考快、善策劃，但多變多慮', 事業: '適合策劃、技術、顧問、資訊類', 財運: '靠腦力同流動生財，財來財去', 感情: '重溝通，感情易有變化，忌諗太多', 健康: '留意肝膽、神經緊張同四肢', 家宅: '搬遷或改動較多' },
    太陽: { g: '貴星，主名聲、付出，先貴後富；廟旺則光明，落陷則勞碌', 事業: '適合公職、傳播、教育、對外工作', 財運: '先有名後有利，慷慨易花費', 感情: '主動付出，落陷時易付出多回報少', 健康: '留意眼、心血管、頭痛', 家宅: '居所宜光猛向陽' },
    武曲: { g: '正財星，剛毅果斷、重實際，利財務同執行', 事業: '適合金融、工程、管理、紀律類', 財運: '正財星得位，靠實幹聚財', 感情: '重行動少甜言，太硬會孤，宜遲婚或多溝通', 健康: '留意呼吸、肺、筋骨', 家宅: '利置業，屋內宜簡潔' },
    天同: { g: '福星，溫和隨緣，重享受，欠缺衝勁', 事業: '適合服務、文娛、輔助性質嘅工作', 財運: '白手慢慢積聚，知足', 感情: '感情溫馨，但易依賴或優柔', 健康: '留意泌尿、耳、水腫', 家宅: '居所舒適，近水或休憩地方' },
    廉貞: { g: '次桃花兼囚星，能幹、重原則又重感情，吉凶睇同宮星', 事業: '適合行政、法律、公關、電子類', 財運: '競爭中求財，要小心文書官非', 感情: '感情濃烈，要防糾纏同佔有慾', 健康: '留意血液、發炎、婦科或男科', 家宅: '留意鄰里糾紛同電器安全' },
    天府: { g: '庫星，穩重保守，善理財守成', 事業: '適合財務、行政、大機構管理', 財運: '財庫星，善守同積蓄', 感情: '穩定可靠，重物質保障', 健康: '留意脾胃、濕熱', 家宅: '利置業守業' },
    太陰: { g: '田宅主、財星，細心溫柔，重內在；廟旺則富，落陷則多憂', 事業: '適合財務、文藝、房產、夜間或幕後工作', 財運: '主靜財、儲蓄同物業收入', 感情: '細膩體貼，落陷時易多愁或暗戀', 健康: '留意腎、婦科、眼、睡眠', 家宅: '主田宅，廟旺利置業' },
    貪狼: { g: '第一桃花星，多才多藝、慾望強，善交際', 事業: '適合業務、娛樂、公關、創意類', 財運: '偏財星，遇火星鈴星可能橫發，亦要防橫破', 感情: '魅力大、機會多，要防桃花過旺', 健康: '留意肝腎、飲食作息', 家宅: '裝修變動多，重享樂空間' },
    巨門: { g: '暗星，主口才、分析，亦主是非疑慮', 事業: '適合靠口才、法律、教學、研究、飲食', 財運: '憑口生財，競爭中得', 感情: '易因言語生誤會，要講清楚', 健康: '留意口腔、腸胃、氣管', 家宅: '留意暗位、渠道同鄰里口舌' },
    天相: { g: '印星，公正有禮，善協調，易受同宮及鄰宮影響', 事業: '適合行政、秘書、服務、代理', 財運: '穩定受薪，衣食無憂', 感情: '重和諧，配偶體面，亦易受第三者意見影響', 健康: '留意泌尿、皮膚', 家宅: '居所整齊，重衣食' },
    天梁: { g: '蔭星，老成、有原則，逢凶化吉但先有難', 事業: '適合醫藥、法律、教育、監察、保險', 財運: '宜清貴之財，唔利投機', 感情: '年齡或心態有距離，似長輩照顧', 健康: '有解厄之力，留意脾胃', 家宅: '老屋、祖業，或有長輩庇蔭' },
    七殺: { g: '將星，獨立剛烈，敢衝，人生起伏大', 事業: '適合開創、軍警、工程、業務', 財運: '大起大落，宜見好就收', 感情: '來得快，性格剛硬，聚少離多反而好', 健康: '留意外傷、呼吸、腸道', 家宅: '變動大，附近或較嘈雜' },
    破軍: { g: '耗星，破舊立新，衝勁大而耗損亦大', 事業: '適合開創、改革、運輸、設計', 財運: '先破後成，投資開支大', 感情: '感情變動大，要俾空間', 健康: '留意意外、牙、泌尿生殖', 家宅: '拆卸、裝修、搬遷' },
  };
  const JI = ['左輔', '右弼', '文昌', '文曲', '天魁', '天鉞'];
  const SHA = ['擎羊', '陀羅', '火星', '鈴星', '地空', '地劫'];
  const HUA_MEAN = { 祿: '順暢、得益', 權: '主導、競爭加強', 科: '名聲、貴人、化解', 忌: '執着、阻滯、虧欠' };

  // 事類 → 主宮、輔宮
  const TOPICS = {
    整體命格: { main: '命宮', sub: ['福德', '遷移'], field: 'g', note: '以命宮定性格格局，福德睇內心，遷移睇外在際遇；身宮睇後天發展。' },
    事業: { main: '官祿', sub: ['命宮', '遷移'], field: '事業', note: '以官祿宮為主，命宮睇能力，遷移宮睇外出同外界機會。' },
    財運: { main: '財帛', sub: ['田宅', '福德'], field: '財運', note: '財帛宮睇點樣搵錢，田宅宮係財庫，福德宮睇財源同花錢心態。正財、偏財、橫財分開標示。' },
    感情婚姻: { main: '夫妻', sub: ['福德', '命宮'], field: '感情', note: '夫妻宮睇伴侶同相處，異性同同性伴侶都用同一宮。福德宮睇感情需要。' },
    健康: { main: '疾厄', sub: ['命宮', '福德'], field: '健康', note: '疾厄宮睇體質弱點，命宮睇先天，福德宮睇精神。只作養生提示，唔係醫療診斷。' },
    家宅: { main: '田宅', sub: ['父母', '子女'], field: '家宅', note: '田宅宮睇居所、物業同家運；子女宮係田宅對宮，亦會影響搬遷。' },
    出行遷移: { main: '遷移', sub: ['命宮', '田宅'], field: 'g', note: '遷移宮睇外出、移居同海外發展；田宅宮睇屋企變動。' },
    父母長輩: { main: '父母', sub: ['命宮'], field: 'g', note: '父母宮睇父母、長輩、上司同文書。' },
    子女: { main: '子女', sub: ['田宅'], field: 'g', note: '子女宮睇子女緣份同晚輩下屬，亦可以睇創作成果。' },
    兄弟朋友: { main: '兄弟', sub: ['交友'], field: 'g', note: '兄弟宮睇手足同好友，交友宮睇客戶、同事同下屬。' },
  };

  const find = (c, name) => c.palaces.find((p) => p.name === name).idx;
  const names = (c, p) => [...c.palaces[p].major, ...c.palaces[p].minor].map((s) => s.name);
  const has = (c, p, n) => names(c, p).includes(n);
  const sfsz = (p) => [p, mod(p + 6), mod(p + 4), mod(p + 8)]; // 本宮、對宮、兩個三合宮

  const ROLE = ['本宮', '對宮', '三合', '三合'], WEIGHT = [1, 0.7, 0.4, 0.4];
  const BRIGHT_PT = { 廟: 1, 旺: 0.8, 得: 0.4, 利: 0.2, 平: 0, 不: -0.4, 陷: -0.8 };
  const HUA_PT = { 祿: 1.5, 權: 0.8, 科: 1, 忌: -1.8 };
  const LAYER = { birth: '生年', decade: '大限', year: '流年', month: '流月' };

  /** 計某宮喺本命（可加運限層）嘅得分同理由 */
  function score(c, p, layers = []) {
    const R = [], add = (text, pt) => { if (Math.abs(pt) >= 0.05) R.push({ text, pt: Math.round(pt * 100) / 100 }); };
    const empty = !c.palaces[p].major.length;
    sfsz(p).forEach((q, i) => {
      const w = WEIGHT[i], at = `${ROLE[i]}${c.palaces[q].name}`;
      if (i === 0 || (i === 1 && empty)) for (const s of c.palaces[q].major) add(`${at}${s.name}（${s.bright}）`, BRIGHT_PT[s.bright] * (i ? 0.7 : 1));
      for (const s of c.palaces[q].minor) {
        if (JI.includes(s.name)) add(`${at}見${s.name}`, 0.7 * w);
        else if (s.name === '祿存') add(`${at}見祿存`, 0.9 * w);
        else if (SHA.includes(s.name)) add(`${at}見${s.name}${s.bright ? `（${s.bright}）` : ''}`, -(s.bright === '廟' ? 0.4 : 0.9) * w);
      }
      for (const s of [...c.palaces[q].major, ...c.palaces[q].minor]) if (s.hua) add(`${at}${s.name}生年化${s.hua}`, HUA_PT[s.hua] * w);
      for (const l of layers) {
        for (const x of l.hua) if (x.palace === q) add(`${at}${x.star}${LAYER[l.kind]}化${x.hua}`, HUA_PT[x.hua] * w);
        for (const s of l.stars || []) if (s.palace === q) {
          if (s.name === '流祿') add(`${at}見流祿`, 0.7 * w);
          else if ('流魁流鉞流昌流曲'.includes(s.name)) add(`${at}見${s.name}`, 0.4 * w);
          else if (s.name === '流羊' || s.name === '流陀') add(`${at}見${s.name}`, -0.7 * w);
        }
      }
    });
    if (empty) add('本宮無主星，借對宮，力量較弱', -0.3);
    const total = Math.round(R.reduce((a, r) => a + r.pt, 0) * 10) / 10;
    R.sort((a, b) => Math.abs(b.pt) - Math.abs(a.pt));
    const index = rank(total, layers.length ? layers[layers.length - 1].kind : 'birth');
    return { palace: p, total, index, verdict: verdict(index), reasons: R };
  }
  // 分數分佈（2,500 個不同命盤，每 5% 一格），用嚟將原始分轉做 0 至 100 指數：50 即係一般水平
  const DIST = {
    birth: [-4.7, -1.8, -1.2, -0.7, -0.4, -0.1, 0.2, 0.4, 0.6, 0.8, 0.9, 1.2, 1.3, 1.5, 1.7, 1.9, 2.2, 2.5, 2.8, 3.4, 5.4],
    decade: [-5.1, -1.6, -0.9, -0.5, -0.1, 0.1, 0.4, 0.7, 0.9, 1.2, 1.4, 1.6, 1.8, 2.1, 2.3, 2.7, 3, 3.4, 3.8, 4.5, 8.3],
    year: [-5.2, -1.5, -0.8, -0.3, 0.1, 0.4, 0.8, 1.1, 1.4, 1.6, 1.9, 2.2, 2.5, 2.8, 3.1, 3.4, 3.8, 4.3, 4.9, 5.7, 10.3],
    month: [-5.3, -1.8, -0.9, -0.3, 0.1, 0.5, 0.8, 1.2, 1.4, 1.8, 2, 2.3, 2.6, 2.9, 3.2, 3.6, 4, 4.5, 5.2, 6.1, 11.2],
  };
  function rank(t, kind) {
    const D = DIST[kind];
    if (t <= D[0]) return 1;
    if (t >= D[20]) return 99;
    let i = 0; while (D[i + 1] <= t) i++;
    return Math.min(99, Math.max(1, Math.round((i + (t - D[i]) / (D[i + 1] - D[i])) * 5)));
  }
  const verdict = (x) => (x >= 67 ? '偏順' : x <= 33 ? '多阻' : '平穩');

  // 格局。只收條件清楚嘅通行格
  function patterns(c) {
    const M = c.ming, S = sfsz(M), out = [];
    const add = (name, good, text) => out.push({ name, good, text });
    const inS = (n) => S.some((p) => has(c, p, n));
    const hua = (h) => c.palaces.findIndex((p) => [...p.major, ...p.minor].some((s) => s.hua === h));
    const mj = c.palaces[M].major.map((s) => s.name), zh = ZHI[M];
    const jia = (a, b, p = M) => { const l = mod(p - 1), r = mod(p + 1); return (has(c, l, a) && has(c, r, b)) || (has(c, l, b) && has(c, r, a)); };
    if (!mj.length) add('命無正曜', null, '命宮無主星，借遷移宮星曜睇，性格可塑性高，較受環境影響');
    if (mj.includes('紫微') && mj.includes('天府')) add('紫府同宮', true, '有領導力同守成之力，忌孤高，喜左右昌曲扶持');
    if (!mj.includes('紫微') && !mj.includes('天府') && inS('紫微') && inS('天府')) add('紫府朝垣', true, '三方見紫微天府，多得貴人提攜');
    if (!mj.includes('天相') && inS('天府') && inS('天相') && !mj.includes('天府')) add('府相朝垣', true, '衣祿穩定，利在機構發展');
    if (['七殺', '破軍', '貪狼'].some((n) => mj.includes(n))) add('殺破狼', null, '一生變動大、敢闖，宜主動求變，行運好壞起伏明顯');
    if (['天機', '太陰', '天同', '天梁'].every(inS)) add('機月同梁', true, '適合文職、公職、策劃、專業類，求穩定');
    if (mj.includes('天梁') && mj.includes('太陽') && zh === '卯') add('日照雷門', true, '太陽天梁在卯，名聲早發');
    if (mj.includes('太陰') && zh === '亥') add('月朗天門', true, '太陰在亥入廟，聰慧，利財同文藝');
    if (zh === '未' && !mj.length && has(c, z('卯'), '太陽') && has(c, z('亥'), '太陰')) add('明珠出海', true, '日卯月亥照命，利考試、名聲');
    if (mj.includes('太陽') && mj.includes('巨門') && zh === '寅') add('巨日同宮', true, '寅宮日出，口才同名聲並重，先勞後成');
    if (mj.includes('巨門') && '子午'.includes(zh)) add('石中隱玉', true, '才華內藏，要經磨練先顯，喜見祿權科');
    if (mj.includes('破軍') && '子午'.includes(zh)) add('英星入廟', true, '破軍在子午，魄力大，利開創');
    if (mj.includes('七殺') && '寅申子午'.includes(zh)) add('七殺朝斗', true, '獨當一面，忌煞忌多見');
    const fire = c.palaces.find((p) => has(c, p.idx, '貪狼') && (has(c, p.idx, '火星') || has(c, p.idx, '鈴星')));
    if (fire && S.includes(fire.idx)) add(has(c, fire.idx, '火星') ? '火貪格' : '鈴貪格', true, '主突發、橫財機會，但來得快去得快，要識收手');
    if (['太陽', '天梁', '文昌'].every(inS) && (inS('祿存') || S.includes(hua('祿')))) add('陽梁昌祿', true, '利考試、學術、專業資格');
    const sk = ['祿', '權', '科'].filter((h) => S.includes(hua(h)));
    if (sk.length === 3) add('三奇加會', true, '祿權科齊會命宮三方四正，機遇佳');
    if (inS('祿存') && S.includes(hua('祿'))) add('雙祿朝垣', true, '祿存化祿同會，利財');
    if (inS('天馬') && (inS('祿存') || S.includes(hua('祿')))) add('祿馬交馳', true, '動中生財，利外出、貿易');
    if (has(c, M, '左輔') && has(c, M, '右弼')) add('左右同宮', true, '多助力，人緣好'); else if (jia('左輔', '右弼')) add('左右夾命', true, '左右有助力');
    if (has(c, M, '文昌') && has(c, M, '文曲')) add('昌曲同宮', true, '聰明有才藝'); else if (jia('文昌', '文曲')) add('昌曲夾命', true, '利學業、文藝');
    if (inS('天魁') && inS('天鉞')) add('魁鉞會命', true, '有貴人提攜');
    else if (jia('天魁', '天鉞')) add('魁鉞夾命', true, '有貴人在旁');
    if (has(c, M, '地空') && has(c, M, '地劫')) add('空劫坐命', false, '想法獨特但錢財難聚，忌投機'); else if (jia('地空', '地劫')) add('空劫夾命', false, '周邊易有耗損，理財宜保守');
    if (jia('火星', '鈴星')) add('火鈴夾命', false, '環境多壓力，性急');
    const ji = hua('忌');
    if (ji >= 0 && has(c, ji, '祿存')) add('羊陀夾忌', false, `祿存同化忌同在${c.palaces[ji].name}，羊陀左右夾，該宮事情易受制`);
    if (['鈴星', '文昌', '陀羅', '武曲'].every(inS)) add('鈴昌陀武', false, '四星齊會，重大投資同冒險要特別謹慎');
    if (zh === '午' && has(c, M, '擎羊') && (mj.includes('貪狼') || (mj.includes('天同') && mj.includes('太陰')))) add('馬頭帶箭', null, '擎羊在午，先難後成，利武職、開創，忌衝動');
    return out;
  }
  function z(s) { return ZHI.indexOf(s); }

  // 忌星疊沖：本命、大限、流年忌同宮或對宮
  function clashes(c, per) {
    const jis = [{ k: '生年', star: c.sihua[3], p: Z.posOf(c, c.sihua[3]) }];
    if (per.decade) jis.push({ k: '大限', star: per.decade.hua[3].star, p: per.decade.hua[3].palace });
    jis.push({ k: '流年', star: per.yearly.hua[3].star, p: per.yearly.hua[3].palace });
    const out = [];
    for (let i = 0; i < jis.length; i++) for (let j = i + 1; j < jis.length; j++) {
      const a = jis[i], b = jis[j], pn = (x) => c.palaces[x].name;
      if (a.p === b.p) out.push(`${a.k}忌（${a.star}）同${b.k}忌（${b.star}）疊在本命${pn(a.p)}宮，該宮事情壓力最大`.replace('宮宮', '宮'));
      else if (mod(a.p + 6) === b.p) out.push(`${a.k}忌（${a.star}，${pn(a.p)}）同${b.k}忌（${b.star}，${pn(b.p)}）對沖，兩宮事情互相牽動`);
    }
    return out;
  }

  // 正財、偏財、橫財
  function wealth(c) {
    const S = sfsz(find(c, '財帛')), on = (n) => S.filter((p) => has(c, p, n));
    const say = (list) => list.flatMap((n) => on(n).map((p) => n + c.palaces[p][c.palaces[p].major.some((s) => s.name === n) ? 'major' : 'minor'].find((s) => s.name === n).bright.replace(/(.)/, '（$1）'))).join('、');
    const zheng = say(['武曲', '天府', '太陰', '祿存']), pian = say(['貪狼', '破軍', '七殺', '廉貞']);
    const heng = c.palaces.filter((p) => has(c, p.idx, '貪狼') && (has(c, p.idx, '火星') || has(c, p.idx, '鈴星')));
    return [
      { label: '正財', text: zheng ? `財帛三方見${zheng}，利正職、儲蓄同穩定收入` : '財帛三方未見武曲、天府、太陰、祿存，正財要靠專業慢慢累積' },
      { label: '偏財', text: pian ? `財帛三方見${pian}，有業務、生意、變動之財` : '財帛三方未見貪狼、破軍等偏財星，唔宜靠投機' },
      { label: '橫財', text: heng.length ? `貪狼會${has(c, heng[0].idx, '火星') ? '火星' : '鈴星'}在${heng[0].name}${S.includes(heng[0].idx) ? '，照入財帛三方，有突發機會' : '，唔照財帛，效力有限'}；要防暴起暴落` : '未成火貪、鈴貪格，唔好期望橫財' },
      ...(has(c, find(c, '田宅'), '地空') || has(c, find(c, '田宅'), '地劫') ? [{ label: '財庫', text: '田宅宮見空劫，財庫易漏，宜用定期儲蓄或供樓守財' }] : []),
    ];
  }

  function describe(c, p, field) {
    const X = c.palaces[p], src = X.major.length ? X : c.palaces[mod(p + 6)];
    return { borrowed: !X.major.length, lines: src.major.map((s) => ({ star: Z.starText(s), text: (STARS[s.name][field] || STARS[s.name].g) })) };
  }

  /** 主分析：事類 + 運限 */
  function analyse(c, per, topic) {
    const T = TOPICS[topic] || TOPICS.整體命格, main = find(c, T.main);
    const flowAt = (l) => l.names.indexOf(T.main);
    const natal = { ...score(c, main), ...describe(c, main, T.field) };
    const dec = per.decade ? { ...score(c, flowAt(per.decade), [per.decade]), over: c.palaces[flowAt(per.decade)].name } : null;
    const yl = [per.decade, per.yearly].filter(Boolean);
    const yr = { ...score(c, flowAt(per.yearly), yl), over: c.palaces[flowAt(per.yearly)].name };
    const subs = T.sub.map((n) => ({ name: n, ...score(c, find(c, n)), ...describe(c, find(c, n), 'g') }));
    // 運限四化直接入本命事類宮或對宮
    const hits = [];
    for (const l of yl) for (const x of l.hua) {
      if (x.palace === main) hits.push({ good: x.hua !== '忌', text: `${LAYER[l.kind]}${x.star}化${x.hua}入本命${T.main}：${HUA_MEAN[x.hua]}` });
      else if (x.palace === mod(main + 6) && (x.hua === '忌' || x.hua === '祿')) hits.push({ good: x.hua !== '忌', text: `${LAYER[l.kind]}${x.star}化${x.hua}在${c.palaces[x.palace].name}，${x.hua === '忌' ? '沖' : '照'}本命${T.main}` });
    }
    return {
      topic, mainName: T.main, note: T.note, natal, decade: dec, yearly: yr, subs, hits, patterns: patterns(c), clashes: clashes(c, per),
      wealth: topic === '財運' ? wealth(c) : null,
    };
  }

  // 事類喺連續多年、十二個月嘅走勢
  const yearTrend = (c, topic, from, n) => Array.from({ length: n }, (_, i) => {
    const per = Z.period(c, from + i), a = per.yearly.names.indexOf((TOPICS[topic] || TOPICS.整體命格).main);
    return { year: from + i, age: per.age, ganZhi: per.yearly.ganZhi, ...score(c, a, [per.decade, per.yearly].filter(Boolean)) };
  });
  const monthTrend = (c, topic, per) => per.months.map((l) => ({ month: l.month, ganZhi: l.ganZhi, ...score(c, l.names.indexOf((TOPICS[topic] || TOPICS.整體命格).main), [per.decade, per.yearly, l].filter(Boolean)) }));

  const sg = (v) => (v > 0 ? '+' : '') + v;
  function toText(a, months) {
    const L = ['指數 0 至 100，50 為一般命盤水平；係程式簡化計分，只供參考。', `事類：${a.topic}（主宮：${a.mainName}）`, `取宮：${a.note}`];
    const one = (k, s) => L.push(`${k}：${s.verdict}（指數${s.index}）｜${s.reasons.slice(0, 8).map((r) => `${r.text}${sg(r.pt)}`).join('、')}`);
    one(`本命${a.mainName}`, a.natal);
    for (const s of a.subs) one(`輔宮${s.name}`, s);
    if (a.decade) one(`大限${a.mainName}（落本命${a.decade.over}）`, a.decade);
    one(`流年${a.mainName}（落本命${a.yearly.over}）`, a.yearly);
    if (a.hits.length) L.push(`運限引動：${a.hits.map((h) => h.text).join('；')}`);
    if (a.clashes.length) L.push(`忌星疊沖：${a.clashes.join('；')}`);
    if (a.wealth) for (const w of a.wealth) L.push(`${w.label}：${w.text}`);
    L.push(`命宮格局：${a.patterns.map((p) => `${p.name}（${p.text}）`).join('；') || '無特別格局'}`);
    if (months) L.push(`流月走勢：${months.map((m) => `${m.month}月${m.verdict}${m.index}`).join('、')}`);
    return L.join('\n');
  }

  return { TOPICS, STARS, HUA_MEAN, analyse, score, patterns, wealth, clashes, yearTrend, monthTrend, toText, sfsz };
});
