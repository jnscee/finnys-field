/* 5단계 팬텀 사 식품 사업 경영.
 *
 * 흐름(5-1): 재료 확보 → 주방에서 시제품 → 사용인 시식회 → 평가·개선(다시 만들기) → 서재에서 도련님께 보고·승인 → 출시(개발비)
 *            → 생산(재료를 넣어 묶음으로 만든다) → 거래처에 매일 납품·정기 계약 → 판매 실적 → 연구·투자로 농장에 재투자.
 * 기존 시스템과의 연결
 *  - 시작: 의뢰 '희귀 품종 시험 재배'(백딸기)를 마치면 열린다. 첫 후보는 팬텀 백딸기 잼.
 *  - 시식회는 주방에서, 보고·승인은 시엘에게(서재의 업무 장부나 시엘과의 대화)에서 한다.
 *  - 올해의 주력 작물(more.js)을 쓴 상품은 인기와 상품성 평가가 오른다.
 *  - 연간 정원 감사(life.js)에 '팬텀 사 사업' 항목, 연말 결산 편지(more.js)에 사업 실적 한 줄이 붙는다.
 *  - 왕실 납품 거래처는 본편 엔딩 뒤에 열리고, 엔딩 뒤 주간 '왕실 주문'(after.js, 특상 작물)과 따로 간다:
 *    여기는 가공 상품 계약이며, 왕실 문장을 많이 모았을수록 왕실 단가가 오른다.
 * 경제(5-7): 상품은 재료를 넣어야만 생긴다. 한 묶음의 값 = 재료 출하가 합 × 사업 단계 배율 × 등급 배율 × 거래처 배율.
 *   거래처마다 주간 수요가 정해져 있어 많이 만들어도 다 팔리지 않는다. 재고는 상품마다 한도가 있다. 저택 내부 소비는 원가보다 싸다.
 *   시뮬레이션은 tools/economy-sim.cjs → docs/ECONOMY_SIM.md.
 * 저장: content.biz (예전 저장에는 없으므로 처음 열 때 만든다). */
(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F || !G?.extend) return;
  const { rec, ok, fail } = G._, I = F.ITEMS;
  const num = (v, d = 0) => Number.isFinite(+v) && v !== null && v !== '' ? +v : d;   // G._.num은 정수로 내리므로 따로 쓴다
  const VAR = () => window.GardenVariety;
  const coin = window.coin;
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const season = s => F.getSeason(s);

  // ---------- 새 원료(5-2: 게임에 없던 재료는 입수 경로부터) ----------
  // 홍차 찻잎·카카오 콩은 밭에서 나지 않는다. 사업 장부 '연구 및 투자'에서 곤륜 상회(라우)를 통해 사들인다.
  const addRaw = (id, name, icon, color, sell, price, desc) => { if (!I[id]) I[id] = { id, name, icon, color, type: 'goods', sell, price, description: desc }; };
  addRaw('tea_leaf', '홍차 찻잎', '🍂', '#7a4a2a', 30, 60, '곤륜 상회가 들여오는 홍차 찻잎입니다. 팬텀 사 상품의 재료로 씁니다.');
  addRaw('cacao', '카카오 콩', '🫘', '#5b3423', 60, 120, '곤륜 상회가 바다 건너에서 들여오는 카카오 콩입니다. 왕실 납품용 초콜릿의 재료입니다.');
  const IMPORTS = { tea_leaf: 1, cacao: 3 };   // 원료: 들여올 수 있는 사업 단계

  // ---------- 사업 단계(5-6) ----------
  // [이름, 필요(출시 수, 누적 순이익, 평판 거래처, 평판), 투자금, 여는 거래처, 해금 설명]
  const MARGIN = [1, .7, .62, .58, .58, .58];   // 사업 단계별 이윤 비율(시험 판매 단계는 그대로)
  const STAGES = [
    { name: '소규모 시험 판매', mult: 1.4, cap: 1, chans: ['manor', 'shop'] },
    { name: '런던 진출', mult: 1.45, cap: 2, chans: ['grocer'], need: { launched: 2, profit: 1500 }, cost: 2000, unlock: '고급 식료품점 거래 · 하루 생산 2묶음 · 홍차 찻잎 수입 · 새 상품 5종' },
    { name: '정식 식품 브랜드', mult: 1.5, cap: 3, chans: ['hotel'], need: { launched: 5, profit: 8000, rep: ['grocer', 30] }, cost: 6000, unlock: '호텔·레스토랑 거래 · 하루 생산 3묶음 · 한 묶음 +1개 · 특별 종자(Lv.3) · 잼 제조기·건조기 지원 · 새 상품 6종' },
    { name: '귀족 사회 유통', mult: 1.6, cap: 3, chans: ['noble'], need: { launched: 8, profit: 20000, rep: ['hotel', 35] }, cost: 15000, unlock: '귀족 고객 거래 · 카카오 콩 수입 · 새 상품 3종' },
    { name: '왕실 납품', mult: 1.65, cap: 4, chans: ['royal'], need: { launched: 12, profit: 50000, rep: ['noble', 40], ended: true }, cost: 30000, unlock: '왕실 납품 거래 · 하루 생산 4묶음 · 왕실 납품용 초콜릿 · 한 묶음 +1개' },
    { name: '해외 시장 진출', mult: 1.7, cap: 4, chans: ['abroad'], need: { launched: 16, profit: 160000, rep: ['royal', 30] }, cost: 50000, unlock: '곤륜 상회 해외 거래 · 팬텀 커리 파우더' }
  ];
  const STAGE_TALK = [
    null,
    ['ciel|런던 가게 세 곳에 우리 진열대를 얻었어. 이제 시험이 아니라 장사야.', 'sebastian|도련님, 첫 시식은 바르도에게 맡겨 두었습니다.', 'bard|도련님, 세 곳 다 같은 시간에 여는 거죠? 그럼 제가 사람을 나눠 보내겠습니다.', 'sebastian|그럼 저는 마차를 준비하지요.'],
    ['ciel|팬텀 식품을 정식 상표로 등록했어.', 'meyrin|상표 그림은 제가 그렸습니다요! ……시금치 아닙니다요!', 'ciel|……세바스찬, 상표는 다시 그려.', 'sebastian|이미 세 번째입니다.'],
    ['ciel|사교계 다과회에 우리 상자가 올라가기 시작했어.', 'sebastian|엘리자베스 님께서 납품 상자마다 리본을 다셨습니다. 네 겹으로.', 'ciel|……상자보다 리본 값이 더 나오겠군.'],
    ['ciel|다음 달부터 폐하의 다과에 팬텀 사 상품이 오른다.', 'sebastian|도련님, 납품일의 주방은 바르도가 맡겠습니다.', 'bard|도련님, 평소처럼 아침 첫 마차로 보내면 되겠습니까?', 'sebastian|마차는 그 시간에 맞춰 두었습니다.'],
    ['ciel|라우의 상회를 통해 외국에 팔 거야.', 'lau|운송비는 잼으로 받아도 되겠지~? 한 상자면 충분해.', 'ciel|……세바스찬, 계약서에 병 개수까지 적어 둬.']
  ];

  // ---------- 거래처(5-5) ----------
  // [이름, 주간 기본 수요(상품당), 단가 배율, 좋아하는 특성]
  const CHANNELS = {
    manor: { name: '저택 내부 소비', week: 2, price: .6, like: 'hearty', note: '원가보다 싸게 넘기지만 도련님 만족도가 오릅니다.' },
    shop: { name: '런던 일반 상점', week: 6, price: 1, like: 'sw' },
    grocer: { name: '고급 식료품점', week: 4, price: 1.1, like: 'lux' },
    hotel: { name: '호텔·레스토랑', week: 4, price: 1.05, like: 'hearty' },
    noble: { name: '귀족 고객', week: 3, price: 1.2, like: 'cute' },
    royal: { name: '왕실 납품', week: 2, price: 1.35, like: 'trad' },
    abroad: { name: '곤륜 상회 해외 거래', week: 6, price: 1.2, like: 'uniq', fee: .1, note: '운송비 10%를 뗍니다.' }
  };
  const CH_ORDER = Object.keys(CHANNELS);

  // ---------- 상품(5-2) ----------
  // 특성: sw 단맛 · lux 고급 · cute 귀여움 · uniq 독특 · aroma 향 · trad 전통 · hearty 든든함 (0~3)
  // season: 제철(그 계절 수요 ×1.3, 아니면 ×0.8) · stage: 개발할 수 있는 사업 단계
  const P = (id, name, icon, recipe, t, extra = {}) => ({ id, name, icon, recipe, t: { sw: 0, lux: 0, cute: 0, uniq: 0, aroma: 0, trad: 0, hearty: 0, ...t }, stage: 0, season: null, ...extra });
  const PRODUCTS = [
    P('wsjam', '팬텀 백딸기 잼', '🍓', { white_strawberry: 3, honey: 1 }, { sw: 3, lux: 2, cute: 2, uniq: 3, aroma: 1, trad: 1 }, { first: true }),
    P('mintcandy', '팬텀 박하 사탕', '🍬', { mint: 3, honey: 1 }, { sw: 2, aroma: 3, uniq: 1, cute: 1 }),
    P('applepie', '팬텀 애플 파이', '🥧', { apple: 3, bread: 1 }, { sw: 2, trad: 3, hearty: 2 }, { season: [2] }),
    P('grapejuice', '팬텀 포도 주스', '🍇', { grape: 4 }, { sw: 2, hearty: 1, trad: 1, cute: 1 }, { season: [2] }),
    P('bluejam', '팬텀 블루베리 잼', '🫐', { blueberry: 4, honey: 1 }, { sw: 2, cute: 2, aroma: 1 }, { season: [1] }),
    P('rosetea', '팬텀 로즈 티', '🌹', { rose: 2, tea_leaf: 1 }, { lux: 3, cute: 2, uniq: 1, aroma: 3, trad: 2 }, { stage: 1 }),
    P('honeybiscuit', '팬텀 허니 비스킷', '🍪', { honey: 1, flour: 2, butter: 1 }, { sw: 2, lux: 1, cute: 2, trad: 1, hearty: 1 }, { stage: 1 }),
    P('milkcaramel', '팬텀 밀크 캐러멜', '🧈', { milk: 2, honey: 1, butter: 1 }, { sw: 3, cute: 2, trad: 1 }, { stage: 1 }),
    P('rosejelly', '팬텀 장미 젤리', '🌸', { rosewater: 1, honey: 1 }, { sw: 2, lux: 2, cute: 3, aroma: 3 }, { stage: 1 }),
    P('melonjar', '팬텀 멜론 병조림', '🍈', { melon: 2, honey: 1 }, { sw: 3, lux: 2, cute: 1 }, { stage: 1, season: [1] }),
    P('cordial', '팬텀 사과 코디얼', '🍏', { apple_cordial: 2, mint: 1 }, { sw: 1, aroma: 2, trad: 2, cute: 1 }, { stage: 1 }),
    P('buttercookie', '팬텀 버터 쿠키', '🍘', { butter: 2, flour: 2, egg: 1 }, { sw: 2, cute: 2, trad: 2, hearty: 1 }, { stage: 2 }),
    P('peachcompote', '팬텀 복숭아 콩포트', '🍑', { peach: 3, honey: 1 }, { sw: 2, lux: 2, cute: 1, aroma: 1 }, { stage: 2, season: [1] }),
    P('cherrytart', '팬텀 체리 타르트', '🍒', { cherry: 3, flour: 1, butter: 1, egg: 1 }, { sw: 2, lux: 2, cute: 3 }, { stage: 2, season: [0] }),
    P('xmaspudding', '팬텀 크리스마스 푸딩', '🎄', { plum: 2, fig: 2, flour: 1, egg: 1 }, { sw: 2, lux: 2, trad: 3, hearty: 2 }, { stage: 2, season: [3], xmas: true }),
    P('teagift', '고급 홍차 선물 세트', '🎁', { tea_leaf: 3, rose_tea: 1, violet_sugar: 1 }, { lux: 3, trad: 3, aroma: 2, cute: 1 }, { stage: 2 }),
    P('cranscone', '팬텀 크랜베리 스콘 믹스', '🥯', { cranberry_jam: 1, flour: 2, butter: 1 }, { sw: 1, trad: 3, hearty: 2 }, { stage: 2, season: [2] }),
    P('pumpkinpie', '팬텀 호박 파이', '🎃', { pumpkin: 1, flour: 1, egg: 1, butter: 1 }, { sw: 2, hearty: 3, trad: 2, cute: 1 }, { stage: 2, season: [2] }),
    P('seasonbox', '계절 한정 과자 세트', '🍱', { flour: 2, butter: 1, $season: 2 }, { sw: 2, cute: 3, lux: 2, uniq: 2 }, { stage: 3, always: true }),
    P('cheesebasket', '팬텀 치즈 선물 바구니', '🧀', { aged_cheese: 1, goat_cheese: 1, fig: 1 }, { lux: 3, trad: 2, hearty: 2, uniq: 1 }, { stage: 3 }),
    P('houseale', '팬텀 하우스 에일', '🍺', { ale: 3 }, { hearty: 3, trad: 2 }, { stage: 3 }),
    P('royalchoco', '왕실 납품용 초콜릿', '🍫', { cacao: 2, milk: 1, honey: 1 }, { sw: 3, lux: 3, cute: 2, uniq: 2 }, { stage: 4 }),
    P('currypowder', '팬텀 커리 파우더', '🌶️', { hot_pepper: 2, herb: 2, garlic: 1 }, { uniq: 3, aroma: 3, hearty: 2 }, { stage: 5 })
  ];
  const PR = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  const SEASON_FRUIT = ['strawberry', 'melon', 'cranberry', 'chestnut'];   // 계절 한정 과자 세트의 제철 재료
  // 같은 재료로 칠 수 있는 것: 꿀은 꽃꿀도 된다.
  const ALIAS = { honey: ['honey', 'rose_honey', 'tulip_honey', 'sunflower_honey'] };
  const recipeOf = (s, p) => { const r = { ...p.recipe }; if (r.$season) { r[SEASON_FRUIT[season(s).index]] = r.$season; delete r.$season; } return r; };
  const ingVal = (s, p) => Object.entries(recipeOf(s, p)).reduce((a, [id, n]) => a + num(I[id]?.sell) * n, 0);

  // ---------- 투자(5-1 ⑩, 5-6) ----------
  const INVEST = {
    package: ['고급 포장 디자인', 2500, 0, '모든 상품 판매가 +8%'],
    ads: ['런던 신문 광고', 3000, 1, '모든 거래처 수요 +15%'],
    lab: ['조리법 연구실', 4000, 1, '시식회 평가 +5점'],
    line2: ['두 번째 생산 라인', 5000, 1, '하루 생산 묶음 +1'],
    seedlab: ['종자 연구 기금', 6000, 2, '상품 재료 작물의 Lv.3 씨앗 12개를 받아 밭에 재투자'],
    machines: ['가공 기계 지원', 7000, 2, '제분기·잼 제조기·벌통을 1대씩 받아 농장에 재투자'],
    kettle: ['대형 솥과 오븐', 8000, 2, '한 묶음 생산량 +1개'],
    cellar: ['저온 저장고', 10000, 3, '상품마다 재고 한도 +100'],
    carriage: ['런던 배송 마차', 12000, 3, '거래처 평판이 1.5배 빨리 오름']
  };

  // ---------- 시식회 평가자(5-3) ----------
  const JUDGES = {
    ciel: ['시엘', '상품성과 시장 경쟁력'], sebastian: ['세바스찬', '완성도와 품질'], bard: ['바르도', '맛과 조리법'], meyrin: ['메이린', '외형과 소비자 반응'],
    tanaka: ['타나카', '전통과 고급스러움'], snake: ['스네이크', '독특함과 향'], lizzy: ['엘리자베스', '디자인과 귀여움']
  };
  const SAY = {
    ciel: ['이건 안 팔려. 진열대에서 먼지만 쌓일 거야.', '팔리긴 하겠어. 다만 옆 가게 물건이랑 뭐가 다른지 모르겠네.', '이건 된다. ……값을 조금 올려도 사겠어.'],
    sebastian: ['모양이 고르지 않습니다. 재료부터 다시 고르세요, 피니.', '나쁘지 않습니다. 다만 팬텀하이브의 이름을 걸기엔 한 끗이 모자랍니다.', '흠잡을 데가 없군요. 제가 만든 것과 견줄 만합니다.'],
    bard: ['겉은 잘 익었는데 속이 좀 차네. 조금만 더 구워 보자고.', '맛있어! 근데 두 입이면 다 먹겠는데? 한 조각만 더 줘 봐.', '이거 내가 만든 것보다 맛있잖아!'],
    meyrin: ['병이 조금…… 아니, 많이 수수합니다요.', '가게에 놓으면 손님들이 한 번은 돌아볼 것 같습니다요!', '예쁩니다요! 진열대에서 제일 먼저 집을 겁니다요! ……앗, 떨어뜨렸습니다요.'],
    tanaka: ['호호호. 젊은 맛이군요. 오래된 집안 손님들은 고개를 갸웃하겠습니다.', '호호호. 차와 함께라면 무난하겠지요.', '호호호. 선대 백작님 시절의 다과회가 떠오르는군요.'],
    snake: ['……냄새가 평범해, 라고 오스카가 말했어.', '……향이 조금 특이해. 괜찮대, 라고 키츠가 말했어.', '……이 향, 처음 맡아 봐. 다들 고개를 들었어, 라고 괴테가 말했어.'],
    lizzy: ['음…… 하나도 안 귀여워! 리본이라도 달자!', '포장이 조금만 더 귀여우면 완벽해!', '너무 귀여워! 이거 우리 집 다과회에도 보내 줘!']
  };
  const TIP = {
    ciel: '상품성: 제철 상품이나 올해의 주력 작물을 쓰면 오릅니다.',
    sebastian: '완성도: 특상·최상 재료를 쓰면 오릅니다.',
    bard: '맛: 요리 숙련도를 올리거나, 다시 만들어 시식할수록 오릅니다.',
    meyrin: '외형: 품질 좋은 재료와 귀여운 상품이 유리합니다.',
    tanaka: '전통: 품종 레벨이 높은 재료를 쓰면 오릅니다.',
    snake: '향: 허브·장미·박하처럼 향이 강한 재료가 들어간 상품이 유리합니다.',
    lizzy: '귀여움: 딸기·장미·꽃꿀이 들어간 상품이 유리합니다.'
  };
  const GRADE = [['S', 85, 1.2], ['A', 72, 1.1], ['B', 60, 1]];
  const gradeOf = avg => GRADE.find(g => avg >= g[1])?.[0] || '';
  const gradeMult = g => GRADE.find(x => x[0] === g)?.[2] || 1;
  const REPORT = {
    S: ['이 정도면 팬텀 사의 이름을 걸 만해. 승인하겠어.', 'sebastian|네, 도련님. 포장은 제가 맡겠습니다.'],
    A: ['좋아. 승인한다. 포장은 세바스찬한테 맡겨.', 'sebastian|네. 견본과 같은 상자로 준비하겠습니다.'],
    B: ['좋아. 시험 판매부터 해 보지. 손님들 반응은 직접 듣고 싶어.', 'sebastian|피니, 시험 판매에 필요한 양은 바르도에게 확인해 주세요.']
  };

  // ---------- 상태 ----------
  function st(s) {
    const c = s.content || (s.content = {});
    if (!rec(c.biz)) c.biz = {};
    const b = c.biz;
    b.stage = Math.max(0, Math.min(STAGES.length - 1, Math.floor(num(b.stage))));
    for (const k of ['dev', 'prod', 'rep', 'inv', 'years', 'carry', 'ui', 'total']) if (!rec(b[k])) b[k] = {};
    for (const k of ['contracts', 'offers', 'queue', 'log', 'daily']) if (!Array.isArray(b[k])) b[k] = [];
    for (const k of ['rev', 'cost', 'units', 'dev']) b.total[k] = num(b.total[k]);
    for (const id of CH_ORDER) b.rep[id] = Math.max(0, Math.min(100, num(b.rep[id], id === 'manor' ? 20 : 10)));
    for (const [id, d] of Object.entries(b.dev)) if (!PR[id] || !rec(d)) delete b.dev[id];
    for (const [id, p] of Object.entries(b.prod)) {
      if (!PR[id] || !rec(p)) { delete b.prod[id]; continue; }
      p.stock = Math.max(0, Math.floor(num(p.stock))); p.sold = Math.max(0, Math.floor(num(p.sold)));
      p.pop = Math.max(.4, Math.min(1.6, num(p.pop, 1))); if (!GRADE.some(g => g[0] === p.grade)) p.grade = 'B';
      for (const k of ['rev', 'cost', 'devCost', 'day']) p[k] = num(p[k]);
    }
    b.queue = b.queue.filter(q => rec(q) && PR[q.pid] && num(q.units) > 0);
    b.contracts = b.contracts.filter(k => rec(k) && PR[k.pid] && CHANNELS[k.chan] && b.prod[k.pid]);
    b.offers = b.offers.filter(k => rec(k) && PR[k.pid] && CHANNELS[k.chan] && b.prod[k.pid]);
    if (b.log.length > 60) b.log.length = 60;
    if (b.daily.length > 28) b.daily.splice(0, b.daily.length - 28);
    b.ui.tab = b.ui.tab || 'home'; b.ui.mode = b.ui.mode === 'low' ? 'low' : 'best';
    return b;
  }
  const open = s => !!s.quests?.rareTrial;
  const ended = s => !!s.content?.saga?.ended;
  const launched = b => Object.keys(b.prod).length;
  const profit = b => Object.values(b.prod).reduce((a, p) => a + p.rev - p.cost - p.devCost, 0);
  const chanOpen = (b, ch) => STAGES.slice(0, b.stage + 1).some(x => x.chans.includes(ch));
  const capOf = b => STAGES[b.stage].cap + (b.inv.line2 ? 1 : 0);
  const unitsOf = b => 4 + (b.stage >= 2 ? 1 : 0) + (b.stage >= 4 ? 1 : 0) + (b.inv.kettle ? 1 : 0);
  const stockCap = b => 60 + (b.inv.cellar ? 100 : 0);
  const devCostOf = p => 300 + 450 * p.stage;
  const focusCrop = s => { const f = s.content?.focus; return f && f.year === season(s).year ? f.crop : null; };
  const usesFocus = (s, p) => { const c = focusCrop(s); return !!c && Object.keys(recipeOf(s, p)).includes(c); };
  const inSeason = (s, p) => p.always || !p.season || p.season.includes(season(s).index);
  const log = (b, s, text, amt = 0) => { b.log.unshift({ day: s.day, text, amt }); if (b.log.length > 60) b.log.length = 60; };
  const yearRec = (b, y) => (b.years[y] ||= { rev: 0, cost: 0, units: 0, dev: 0, launched: 0 });

  // 단가: 재료 출하가 합 × 단계 배율 × 등급 배율 × 포장 ÷ 한 묶음 개수
  function unitPrice(s, b, id, ch) {
    const p = PR[id], pr = b.prod[id];
    // 이윤(재료값을 넘는 몫)은 단계마다 줄여 받는다: 1년 차에는 농사·목축을 돕는 정도의 수익(경제 조정)
    const markup = STAGES[b.stage].mult * gradeMult(pr?.grade || 'B') * (b.inv.package ? 1.08 : 1);
    let v = ingVal(s, p) * (1 + (markup - 1) * (MARGIN[b.stage] ?? .6)) / unitsOf(b);
    const c = CHANNELS[ch]; if (!c) return Math.round(v);
    v *= c.price;
    if (ch === 'royal') v *= 1 + .05 * Math.min(4, Math.floor(num(s.content?.royal?.seals) / 3));   // 왕실 문장(청동 3·은 6·금 10)마다 +5%
    if (c.fee) v *= 1 - c.fee;
    return Math.max(1, Math.round(v));
  }
  // 거래처 한 곳의 이번 주 수요(상품 하나)
  function weekDemand(s, b, id, ch) {
    const p = PR[id], pr = b.prod[id], c = CHANNELS[ch], d = season(s);
    let m = c.week * pr.pop * (.7 + b.rep[ch] / 200) * (b.inv.ads ? 1.15 : 1);
    m *= inSeason(s, p) ? (p.season && !p.always ? 1.3 : 1) : .8;
    if (p.xmas) m *= d.index === 3 ? 2 : .3;
    if (p.t[c.like] >= 2) m *= 1.2;
    if (usesFocus(s, p)) m *= 1.15;
    const fest = (G.FESTIVALS || []).some(f => f.season === d.index && Math.abs(f.day - d.day) <= 3);
    if (fest && ch !== 'manor') m *= 1.5;
    m *= { S: 1.25, A: 1.1, B: 1 }[pr.grade] || 1;
    return m;
  }

  // ---------- 장소 ----------
  function roomOf(s) {
    const map = F.MAPS[s.mapId], T = F.TILE, x = num(s.player?.x) / T, y = num(s.player?.y) / T;
    return (map?.rooms || []).find(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)?.id || '';
  }
  const inKitchen = s => s.mapId === 'hall' && roomOf(s) === 'kitchen';
  const inStudy = s => s.mapId === 'hall2' && roomOf(s) === 'study';
  // 시엘이 곁에(같은 맵 3칸 안) 있으면 서재 밖에서도 보고할 수 있다.
  const cielNear = s => { const n = window.GardenScene?.npcs?.()?.find(x => x.id === 'ciel'), p = s.player; return !!n && (!n.map || n.map === s.mapId) && Math.hypot(num(n.x) - num(p?.x), num(n.y) - num(p?.y)) < 3 * F.TILE; };
  const canReport = s => inStudy(s) || cielNear(s);
  // 'id|대사' → 대화창이 읽는 {speaker, text}
  const cast = (lines, who) => lines.map(l => { const m = /^([a-z]+)\|(.*)$/s.exec(l); return m ? { speaker: m[1], text: m[2] } : { speaker: who, text: l }; });

  // ---------- 재료 ----------
  const QS = ['_gold', '_prime', ''];
  function candidates(base, mode) {
    const bases = ALIAS[base] || [base];
    const list = [];
    for (const b0 of bases) for (const q of (mode === 'best' ? QS : [...QS].reverse())) if (I[b0 + q]) list.push(b0 + q);
    return list;
  }
  function have(s, p, n = 1) {
    const r = recipeOf(s, p), miss = {};
    for (const [id, k] of Object.entries(r)) { const got = candidates(id, 'best').reduce((a, x) => a + num(s.inventory[x]), 0); if (got < k * n) miss[id] = k * n - got; }
    return miss;
  }
  // 재료를 꺼낸다(좋은 재료부터 또는 보통부터). 평균 품질(0~2)과 평균 품종 레벨을 돌려준다.
  function takeIngredients(s, p, mode) {
    const r = recipeOf(s, p), V = VAR();
    if (Object.keys(have(s, p)).length) return null;
    let qSum = 0, n = 0;
    const doTake = () => {
      for (const [id, k] of Object.entries(r)) {
        let left = k;
        for (const x of candidates(id, mode)) {
          const t = Math.min(left, num(s.inventory[x])); if (t <= 0) continue;
          F.removeItem(s, x, t); left -= t; n += t; qSum += t * (/_gold$/.test(x) ? 2 : /_prime$/.test(x) ? 1 : 0);
          if (!left) break;
        }
      }
    };
    let L = 1;
    if (V?.use) { const res = V.use(s, doTake, { high: () => mode === 'best' }, ['bag']); L = V.avg(res.taken); } else doTake();
    return { q: n ? qSum / n : 0, L };
  }

  // ---------- 시식회 점수 ----------
  function judgesFor(s) { return Object.keys(JUDGES).filter(j => j !== 'snake' || Object.values(F.MAPS).some(m => (m.objects || []).some(o => o.id === 'snake'))); }
  function scoreFor(s, b, id, proto, judge) {
    const p = PR[id], t = p.t, q = num(proto.q), L = num(proto.L, 1), ck = num(proto.ck, 1);
    const rose = Object.keys(recipeOf(s, p)).some(k => /rose|strawberry|honey/.test(k));
    const pref = {
      ciel: t.sw * 3 + t.uniq * 2 + (usesFocus(s, p) ? 6 : 0) + (inSeason(s, p) ? 3 : 0),
      sebastian: q * 7 + (L - 1) * 1.2 - 2,
      bard: t.hearty * 3 + t.sw * 2 + (ck - 1) * 1.5,
      meyrin: t.cute * 3 + q * 4,
      tanaka: t.trad * 3 + t.lux * 2 + (L - 1) * 1.2,
      snake: t.uniq * 3 + t.aroma * 3,
      lizzy: t.cute * 4 + t.sw + (rose ? 5 : 0)
    }[judge];
    const raw = 46 + q * 7 + (L - 1) * 2 + (ck - 1) * 1.2 + Math.min(12, num(proto.tries) * 3) + (b.inv.lab ? 5 : 0) + Math.max(0, Math.min(20, pref)) - 8;
    return Math.max(5, Math.min(100, Math.round(raw)));
  }

  // ---------- 행동 ----------
  function proto(s, id) {
    const b = st(s), p = PR[id];
    if (!open(s)) return fail('아직 팬텀 사 사업이 시작되지 않았습니다.');
    if (!p || p.stage > b.stage) return fail('아직 개발할 수 없는 상품입니다.');
    if (!inKitchen(s)) return fail('시제품은 저택 1층 주방에서 만듭니다.');
    if (s.minutes + 30 >= 1440) return fail('오늘은 너무 늦었습니다.');
    const miss = have(s, p); if (Object.keys(miss).length) return fail('재료가 모자랍니다 · ' + F.inventoryText(miss));
    const got = takeIngredients(s, p, b.ui.mode); if (!got) return fail('재료가 모자랍니다.');
    const d = (b.dev[id] ||= { tries: 0 });
    const ck = G.growth?.lv?.(s, 'cooking') || num(s.skills?.cooking, 1);
    d.proto = { q: got.q, L: got.L, ck, day: s.day, tries: num(d.tries) };
    d.st = 'proto'; d.score = null;
    F.gainSkill?.(s, 'cooking', 6);
    F.advanceMinutes(s, 30); F.save(s);
    return ok(`${p.name} 시제품을 만들었습니다 · 재료 품질 ${['보통', '특상', '최상'][Math.round(got.q)]} · 품종 Lv.${got.L.toFixed(1)}. 주방에서 시식회를 열 수 있습니다.`, { panel: 'biz' });
  }
  function taste(s, id) {
    const b = st(s), p = PR[id], d = b.dev[id];
    if (!d?.proto || d.st !== 'proto') return fail('시식할 시제품이 없습니다.');
    if (!inKitchen(s)) return fail('시식회는 주방에서 엽니다.');
    if (s.minutes + 60 >= 1440) return fail('오늘은 너무 늦었습니다.');
    const scores = {}; for (const j of judgesFor(s)) scores[j] = scoreFor(s, b, id, d.proto, j);
    const vals = Object.values(scores), avg = vals.reduce((a, x) => a + x, 0) / vals.length;
    const grade = gradeOf(avg), low = Object.entries(scores).sort((a, c) => a[1] - c[1])[0][0];
    d.score = { avg: Math.round(avg), grade, judges: scores, low, day: s.day };
    d.tries = num(d.tries) + 1;
    d.best = Math.max(num(d.best), Math.round(avg));
    d.st = grade ? 'tasted' : 'failed';
    F.advanceMinutes(s, 60); F.save(s);
    const lines = Object.entries(scores).map(([j, v]) => `${j}|${SAY[j][v >= 80 ? 2 : v >= 60 ? 1 : 0]} (${v}점)`);
    lines.push(grade ? `sebastian|평균 ${Math.round(avg)}점, ${grade}등급입니다. 도련님께 보고하시죠.` : `sebastian|평균 ${Math.round(avg)}점. 상품으로 내기엔 모자랍니다. 고쳐서 다시 만들어 보세요. ${TIP[low]}`);
    return ok(`시식회 · ${p.name} · 평균 ${Math.round(avg)}점${grade ? ` (${grade}등급)` : ' (보류)'}`, { lines: cast(lines, 'sebastian'), sceneTitle: `시식회 · ${p.name}`, speaker: 'sebastian', panel: 'biz' });
  }
  function report(s, id) {
    const b = st(s), p = PR[id], d = b.dev[id];
    if (!d?.score?.grade || d.st !== 'tasted') return fail('보고할 시식 결과가 없습니다.');
    if (!canReport(s)) return fail('보고는 2층 서재에서 도련님께 합니다.');
    const g = d.score.grade, pr = b.prod[id];
    if (pr) {   // 출시한 상품의 개선판: 등급이 오르면 갱신(리뉴얼)
      if (GRADE.findIndex(x => x[0] === g) >= GRADE.findIndex(x => x[0] === pr.grade)) { d.st = 'done'; F.save(s); return ok('지금 등급보다 나아지지 않아 그대로 두었습니다.', { panel: 'biz' }); }
      d.st = 'renew'; F.save(s);
      return ok(`${p.name} 개선판 승인 · ${pr.grade} → ${g}`, { lines: cast(['전보다 낫네. 다음 생산분부터 바꿔.', 'sebastian|상자의 등급 도장도 새로 파겠습니다.'], 'ciel'), sceneTitle: '도련님께 보고', speaker: 'ciel', panel: 'biz', renew: true });
    }
    d.st = 'approved'; F.save(s);
    return ok(`${p.name} 승인 · ${g}등급`, { lines: cast(REPORT[g], 'ciel'), sceneTitle: '도련님께 보고', speaker: 'ciel', panel: 'biz' });
  }
  function launch(s, id) {
    const b = st(s), p = PR[id], d = b.dev[id];
    if (!d || !['approved', 'renew'].includes(d.st)) return fail('승인받은 상품이 아닙니다.');
    const renew = d.st === 'renew', cost = renew ? Math.round(devCostOf(p) / 2) : devCostOf(p);
    if (s.gold < cost) return fail(`${renew ? '개선' : '출시'} 비용 ${coin(cost)}이 필요합니다.`);
    s.gold -= cost; b.total.dev += cost; yearRec(b, season(s).year).dev += cost;
    if (renew) { b.prod[id].grade = d.score.grade; b.prod[id].devCost += cost; }
    else { b.prod[id] = { day: s.day, grade: d.score.grade, pop: Math.max(.6, Math.min(1.3, d.score.avg / 75)), stock: 0, sold: 0, rev: 0, cost: 0, devCost: cost }; yearRec(b, season(s).year).launched++; }
    d.st = 'done';
    log(b, s, `${renew ? '개선판 출시' : '출시'} · ${p.name} (${b.prod[id].grade}등급)`, -cost);
    F.save(s);
    return ok(`${p.name} ${renew ? '개선판' : '정식'} 출시! · ${coin(cost)}`, { panel: 'biz' });
  }
  function make(s, id) {
    const b = st(s), p = PR[id], pr = b.prod[id];
    if (!pr) return fail('출시한 상품만 생산합니다.');
    const today = b.queue.filter(q => q.day === s.day).length;
    if (today >= capOf(b)) return fail(`오늘 생산할 수 있는 묶음(${capOf(b)})을 다 썼습니다.`);
    const units = unitsOf(b), queued = b.queue.filter(q => q.pid === id).reduce((a, q) => a + q.units, 0);
    if (pr.stock + queued + units > stockCap(b)) return fail(`${p.name} 재고 한도(${stockCap(b)}개)를 넘습니다.`);
    const miss = have(s, p); if (Object.keys(miss).length) return fail('재료가 모자랍니다 · ' + F.inventoryText(miss));
    const pack = Math.round(unitPrice(s, b, id) * .08) * units;
    if (s.gold < pack) return fail(`포장비 ${coin(pack)}이 필요합니다.`);
    const val = ingVal(s, p);
    if (!takeIngredients(s, p, 'low')) return fail('재료가 모자랍니다.');
    s.gold -= pack;
    b.queue.push({ pid: id, units, day: s.day, cost: val + pack });
    F.save(s);
    return ok(`${p.name} 1묶음(${units}개)을 생산에 넣었습니다 · 포장비 ${coin(pack)} · 내일 아침 입고`, { panel: 'biz' });
  }
  function grow(s) {
    const b = st(s), nx = STAGES[b.stage + 1];
    if (!nx) return fail('이미 마지막 단계입니다.');
    const why = needText(s, b, nx); if (why) return fail(why);
    if (s.gold < nx.cost) return fail(`투자금 ${coin(nx.cost)}이 필요합니다.`);
    s.gold -= nx.cost; b.stage++;
    log(b, s, `사업 단계 · ${nx.name}`, -nx.cost);
    if (b.stage === 2) giveSeeds(s, 10);
    if (b.stage === 2) giveMachines(s, ['jam', 'dryer']);
    F.save(s);
    return ok(`팬텀 사가 「${nx.name}」 단계로 성장했습니다 · ${nx.unlock}`, { lines: cast(STAGE_TALK[b.stage], 'ciel'), sceneTitle: `팬텀 사 · ${nx.name}`, speaker: 'ciel', panel: 'biz' });
  }
  function needText(s, b, nx) {
    const n = nx.need || {};
    if (n.launched && launched(b) < n.launched) return `출시 상품 ${n.launched}종이 필요합니다 (지금 ${launched(b)}종).`;
    if (n.profit && profit(b) < n.profit) return `누적 순이익 ${coin(n.profit)}이 필요합니다 (지금 ${coin(profit(b))}).`;
    if (n.rep && b.rep[n.rep[0]] < n.rep[1]) return `${CHANNELS[n.rep[0]].name} 평판 ${n.rep[1]}이 필요합니다 (지금 ${Math.floor(b.rep[n.rep[0]])}).`;
    if (n.ended && !ended(s)) return '본편 엔딩(왕실 납품 인증) 뒤에 열립니다.';
    return '';
  }
  function giveSeeds(s, n) {
    const V = VAR(), crops = [...new Set(Object.keys(s.content.biz.prod).flatMap(id => Object.keys(recipeOf(s, PR[id]))))].filter(k => F.CROPS[k] && I[k + '_seed']);
    const list = (crops.length ? crops : ['white_strawberry']).slice(0, 3);
    let left = n, i = 0, got = {};
    while (left > 0) { const seed = list[i++ % list.length] + '_seed', k = Math.min(left, Math.ceil(n / list.length)); if (V?.giveAt ? V.giveAt(s, seed, k, 3) : F.addItem(s, seed, k)) got[seed] = (got[seed] || 0) + k; left -= k; }
    return got;
  }
  function giveMachines(s, kinds) { const m = s.content?.machines; if (!rec(m?.pending)) return; for (const k of kinds) if (k in m.pending) m.pending[k] = num(m.pending[k]) + 1; }
  function invest(s, key) {
    const b = st(s), x = INVEST[key];
    if (!x || b.inv[key]) return fail('투자할 수 없는 항목입니다.');
    if (b.stage < x[2]) return fail(`「${STAGES[x[2]].name}」 단계부터 투자할 수 있습니다.`);
    if (s.gold < x[1]) return fail(`${coin(x[1])}이 필요합니다.`);
    s.gold -= x[1]; b.inv[key] = s.day;
    let extra = '';
    if (key === 'seedlab') extra = ' · 씨앗 ' + F.inventoryText(giveSeeds(s, 12)) + ' (Lv.3)';
    if (key === 'machines') { giveMachines(s, ['mill', 'jam', 'beehive']); extra = ' · 편집 모드(B)에서 기계를 놓으세요'; }
    log(b, s, `투자 · ${x[0]}`, -x[1]);
    F.save(s);
    return ok(`투자 완료 · ${x[0]}${extra}`, { panel: 'biz' });
  }
  function buy(s, id, n) {
    const b = st(s); n = Math.max(1, Math.min(20, Math.floor(num(n, 1))));
    if (!(id in IMPORTS) || b.stage < IMPORTS[id]) return fail('아직 들여올 수 없는 원료입니다.');
    const cost = I[id].price * n; if (s.gold < cost) return fail(`${coin(cost)}이 필요합니다.`);
    if (!F.addItem(s, id, n)) return fail('가방에 자리가 없습니다.');
    s.gold -= cost; F.save(s);
    return ok(`곤륜 상회에서 ${I[id].name} ${n}개를 들여왔습니다 · ${coin(cost)}`, { panel: 'biz' });
  }
  function accept(s, i) {
    const b = st(s), o = b.offers[i]; if (!o) return fail('없는 제안입니다.');
    if (b.contracts.length >= 4 + b.stage) return fail('동시에 맺을 수 있는 계약 수를 넘었습니다.');
    b.offers.splice(i, 1); b.contracts.push({ ...o, left: o.weeks }); F.save(s);
    return ok(`정기 계약 · ${CHANNELS[o.chan].name}에 ${PR[o.pid].name} 매주 ${o.qty}개`, { panel: 'biz', sound: 'accept' });
  }

  // ---------- 하룻밤 정산 ----------
  function overnight(s, notes, yesterday) {
    if (!open(s)) return;
    const b = st(s), y = season(s).year;
    if (!b.welcome) {   // 사업이 열린 첫 아침: 시엘의 편지로 알린다
      b.welcome = s.day;
      if (G.sendLetter?.(s, { id: 'biz_open', from: '시엘', title: '팬텀 사 식품 사업', body: '백딸기 결과는 봤어. 팬텀 사에서 식품 사업을 시작한다. 시제품은 주방에서 만들고, 사용인들 시식회를 거쳐서 나한테 보고해. 장부는 서재 책상에 있어.' })) notes.push('시엘의 편지가 왔습니다 · 팬텀 사 식품 사업이 시작되었습니다(서재의 업무 장부).');
    }
    // 1. 생산분 입고
    const done = b.queue.filter(q => q.day < s.day); b.queue = b.queue.filter(q => q.day >= s.day);
    let made = 0;
    for (const q of done) { const pr = b.prod[q.pid]; if (!pr) continue; pr.stock = Math.min(stockCap(b), pr.stock + q.units); pr.cost += q.cost; b.total.cost += q.cost; yearRec(b, y).cost += q.cost; made += q.units; }
    if (!launched(b)) { if (made) notes.push(`팬텀 사 상품 ${made}개가 입고되었습니다.`); return; }
    let rev = 0, units = 0;
    const sell = (id, ch, n, price) => { const pr = b.prod[id]; n = Math.min(n, pr.stock); if (n <= 0) return 0; pr.stock -= n; pr.sold += n; pr.rev += n * price; rev += n * price; units += n; return n; };
    // 2. 정기 계약(일주일에 한 번, 계약한 요일)
    const fail2 = [];
    for (const k of [...b.contracts]) {
      if ((s.day - num(k.from)) % 7 !== 0 || s.day === num(k.from)) continue;
      const pr = b.prod[k.pid];
      if (pr.stock >= k.qty) { sell(k.pid, k.chan, k.qty, k.price); b.rep[k.chan] = Math.min(100, b.rep[k.chan] + 3 * (b.inv.carriage ? 1.5 : 1)); }
      else { b.rep[k.chan] = Math.max(0, b.rep[k.chan] - 4); fail2.push(`${CHANNELS[k.chan].name}·${PR[k.pid].name}`); }
      k.left--; if (k.left <= 0) b.contracts.splice(b.contracts.indexOf(k), 1);
    }
    // 3. 거래처 판매(하루 = 주간 수요의 1/7, 남는 몫은 다음 날로)
    for (const id of Object.keys(b.prod)) for (const ch of CH_ORDER) {
      if (!chanOpen(b, ch) || b.prod[id].stock <= 0) continue;
      const key = id + ':' + ch, want = num(b.carry[key]) + weekDemand(s, b, id, ch) / 7, n = Math.floor(want);
      b.carry[key] = Math.min(3, want - n);
      const sold = sell(id, ch, n, unitPrice(s, b, id, ch));
      if (sold && ch !== 'manor') b.rep[ch] = Math.min(100, b.rep[ch] + .5 * sold * (b.inv.carriage ? 1.5 : 1));
      if (sold && ch === 'manor') b.rep.manor = Math.min(100, b.rep.manor + .2);
    }
    // 4. 인기: 잘 팔리면 오르고, 오래된 상품은 조금씩 식는다
    for (const pr of Object.values(b.prod)) { const age = s.day - pr.day; pr.pop = Math.max(.4, Math.min(1.6, pr.pop + (pr.grade !== 'B' ? .003 : .001) - (age > 56 ? .004 : 0))); }
    // 5. 주간 정기 주문 제안
    if (s.day % 7 === 1) {
      b.offers = [];
      const cands = [];
      for (const id of Object.keys(b.prod)) for (const ch of CH_ORDER) if (ch !== 'manor' && chanOpen(b, ch) && b.rep[ch] >= 25 && b.prod[id].pop >= .8 && !b.contracts.some(k => k.pid === id && k.chan === ch)) cands.push([id, ch]);
      for (let i = 0; i < Math.min(3, cands.length); i++) {
        const [id, ch] = cands[(s.day * 7 + i * 13) % cands.length]; if (b.offers.some(o => o.pid === id && o.chan === ch)) continue;
        const qty = Math.max(2, Math.round(weekDemand(s, b, id, ch) * .8));
        b.offers.push({ pid: id, chan: ch, qty, price: Math.round(unitPrice(s, b, id, ch) * 1.05), weeks: 4, from: s.day });
      }
    }
    if (rev) {
      s.gold += rev; b.total.rev += rev; b.total.units += units;
      const yr = yearRec(b, y); yr.rev += rev; yr.units += units;
      log(b, s, `판매 ${units}개`, rev);
    }
    b.daily.push({ day: yesterday, rev, units }); if (b.daily.length > 28) b.daily.splice(0, b.daily.length - 28);
    const parts = [];
    if (made) parts.push(`입고 ${made}개`);
    if (rev) parts.push(`판매 ${units}개 · 매출 ${coin(rev)}`);
    if (fail2.length) parts.push(`계약 납품 실패(재고 부족) · ${fail2.join(', ')}`);
    if (s.day % 7 === 1 && b.offers.length) parts.push(`새 정기 주문 제안 ${b.offers.length}건`);
    if (parts.length) notes.push(`팬텀 사 · ${parts.join(' · ')}`);
  }

  // ---------- 연간 감사·결산 연결 ----------
  G.bizAuditPart = (s, year) => {
    const b = s.content?.biz; if (!rec(b) || !open(s)) return null;
    const y = b.years?.[year] || {}, pr = num(y.rev) - num(y.cost) - num(y.dev);
    return ['팬텀 사 사업', Math.max(0, Math.min(10, Math.floor(Math.max(0, pr) / 2500) + num(y.launched))), 10];
  };
  G.bizYearLine = (s, year) => {
    const b = s.content?.biz, y = b?.years?.[year]; if (!y || !num(y.rev)) return '';
    return ` 팬텀 사 매출 ${coin(y.rev)}, 순이익 ${coin(num(y.rev) - num(y.cost) - num(y.dev))}.`;
  };

  // ---------- 장부 화면(5-4) ----------
  // 동물의숲풍 정리: 열 갈래를 네 갈래로 묶는다(명세 5-4의 열 가지 내용은 모두 그대로 들어 있다).
  const TABS = [['home', '현황'], ['goods', '상품'], ['trade', '거래'], ['record', '기록']];
  const GROUP = { home: 'home', dev: 'goods', proto: 'goods', prod: 'goods', goods: 'goods', chan: 'trade', contract: 'trade', stock: 'trade', trade: 'trade', stats: 'record', invest: 'record', years: 'record', record: 'record' };
  // 6단계: assets/phantom-products.webp(5×5, 상품 순서대로)가 있으면 그림, 없으면 이모지
  const pIcon = p => { const st0 = window.GardenAssets?.css?.('phantom-products', PRODUCTS.indexOf(p)); return st0 ? `<span class="bz-icon art"><i style="${st0}"></i></span>` : `<span class="bz-icon">${p.icon}</span>`; };
  const day2 = d => { const x = F.getSeason({ day: d }); return `${x.year > 1 ? x.year + '년째 ' : ''}${x.name} ${x.day}일`; };
  const recipeText = (s, p) => Object.entries(recipeOf(s, p)).map(([id, n]) => `${I[id]?.name || id} ${n}`).join(' · ');
  const btn = (act, label, on = true, cls = 'small-btn') => `<button class="${cls}" data-content="biz:${act}" ${on ? '' : 'disabled'}>${label}</button>`;

  function tabHome(s, b) {
    const nx = STAGES[b.stage + 1], why = nx ? needText(s, b, nx) : '';
    const week = b.daily.slice(-7).reduce((a, d) => a + num(d.rev), 0);
    return `<div class="bz-cards">
      <article><small>사업 단계</small><b>${b.stage + 1}. ${STAGES[b.stage].name}</b></article>
      <article><small>출시 상품</small><b>${launched(b)}종</b></article>
      <article><small>최근 7일 매출</small><b>${window.priceTag(week)}</b></article>
      <article><small>누적 순이익</small><b>${window.priceTag(profit(b))}</b></article></div>
      ${nx ? `<div class="list-card"><div class="row"><h3>다음 단계 · ${nx.name}</h3><span class="tag">투자금 ${window.priceTag(nx.cost)}</span></div><p>${nx.unlock}</p><p class="progress-copy">${why || '조건을 모두 채웠습니다.'}</p>${btn('grow', '투자하고 성장하기', !why && s.gold >= nx.cost, 'primary')}</div>` : '<div class="notice">해외 시장까지 진출했습니다. 팬텀 사의 이름이 바다 건너에서도 팔립니다.</div>'}
      <div class="notice bz-flow">흐름: 재료 확보 → <b>주방</b>에서 시제품 → 시식회 → 서재에서 도련님께 보고 → 출시 → 생산 → 거래처 납품. 사업 수익은 정원 예산으로 들어오고, 연구 및 투자로 농장에 다시 씁니다.</div>`;
  }
  function tabDev(s, b) {
    const mode = b.ui.mode;
    return `<div class="bz-mode">재료 고르기 ${['best', 'low'].map(m => `<button class="fe-tool${mode === m ? ' on' : ''}" data-content="biz:mode:${m}">${m === 'best' ? '좋은 재료부터' : '보통 재료부터'}</button>`).join('')} ${inKitchen(s) ? '<span class="tag complete">주방</span>' : '<span class="tag">시제품은 주방에서 만듭니다</span>'}</div>
      <div class="bz-list">${PRODUCTS.map(p => {
        const lock = p.stage > b.stage, d = b.dev[p.id], pr = b.prod[p.id], miss = have(s, p);
        const status = pr ? `출시 · ${pr.grade}` : d?.st === 'approved' ? '승인됨' : d?.st === 'tasted' ? '시식 통과' : d?.st === 'proto' ? '시제품' : d?.st === 'failed' ? '보류 · 재도전' : '후보';
        return `<article class="${lock ? 'locked' : ''}"><header>${lock ? '<span class="bz-icon">?</span>' : pIcon(p)}<h3>${lock ? '？？？' : esc(p.name)}</h3><span class="tag">${lock ? STAGES[p.stage].name + '부터' : status}</span></header>
          ${lock ? '' : `<p>${recipeText(s, p)}${p.season ? ` · 제철 ${p.season.map(i => ['봄', '여름', '가을', '겨울'][i]).join('·')}` : ''}${usesFocus(s, p) ? ' · <b>주력 작물</b>' : ''}</p>
          <p class="progress-copy">${Object.keys(miss).length ? '모자람 · ' + F.inventoryText(miss) : '재료 준비됨'}${d?.best ? ` · 최고 ${d.best}점` : ''}</p>
          ${btn('proto:' + p.id, pr ? '개선 시제품 만들기 (30분)' : '시제품 만들기 (30분)', inKitchen(s) && !Object.keys(miss).length && d?.st !== 'proto')}`}</article>`;
      }).join('')}</div>`;
  }
  function tabProto(s, b) {
    const list = Object.entries(b.dev).filter(([, d]) => ['proto', 'tasted', 'failed', 'approved', 'renew'].includes(d.st));
    if (!list.length) return '<div class="empty-state">시제품이 없습니다. 아래 「상품 개발」에서, 주방에 있을 때 만들 수 있습니다.</div>';
    return `<div class="bz-list">${list.map(([id, d]) => {
      const p = PR[id], sc = d.score;
      const judges = sc ? `<div class="bz-judges">${Object.entries(sc.judges).map(([j, v]) => `<span title="${JUDGES[j][1]}"><b>${JUDGES[j][0]}</b><i style="width:${v}%"></i><em>${v}</em></span>`).join('')}</div>` : '';
      const act = d.st === 'proto' ? btn('taste:' + id, '시식회 열기 (1시간)', inKitchen(s)) + (inKitchen(s) ? '' : ' <small>주방에서 엽니다</small>')
        : d.st === 'tasted' ? btn('report:' + id, '도련님께 보고', canReport(s)) + (canReport(s) ? '' : ' <small>서재에서 보고합니다</small>')
        : d.st === 'failed' ? `<small>${TIP[sc.low]}</small>`
        : `${btn('launch:' + id, `${d.st === 'renew' ? '개선판 출시' : '출시하기'} · ${window.priceTag(d.st === 'renew' ? Math.round(devCostOf(p) / 2) : devCostOf(p))}`, s.gold >= devCostOf(p) / (d.st === 'renew' ? 2 : 1), 'primary')}`;
      return `<article><header>${pIcon(p)}<h3>${esc(p.name)}</h3><span class="tag">${sc ? `${sc.avg}점 ${sc.grade || '보류'}` : '시식 전'}</span></header>
        <p>재료 품질 ${['보통', '특상', '최상'][Math.round(num(d.proto?.q))]} · 품종 Lv.${num(d.proto?.L, 1).toFixed(1)} · 요리 Lv.${num(d.proto?.ck, 1)} · 시식 ${num(d.tries)}회</p>${judges}<div class="bz-act">${act}</div></article>`;
    }).join('')}</div>`;
  }
  function tabProd(s, b) {
    const ids = Object.keys(b.prod); if (!ids.length) return '<div class="empty-state">아직 출시한 상품이 없습니다.</div>';
    return `<table class="bz-table"><thead><tr><th>상품</th><th>출시일</th><th>등급</th><th>개발 비용</th><th>생산 원가</th><th>판매 가격</th><th>인기도</th><th>재고</th><th>누적 판매</th><th>누적 순이익</th></tr></thead><tbody>${ids.map(id => {
      const p = PR[id], pr = b.prod[id], unit = pr.sold ? Math.round(pr.cost / Math.max(1, pr.sold + pr.stock)) : Math.round(ingVal(s, p) / unitsOf(b) + unitPrice(s, b, id) * .08);
      return `<tr><td>${pIcon(p)} ${esc(p.name)}</td><td>${day2(pr.day)}</td><td><b class="bz-g ${pr.grade}">${pr.grade}</b></td><td>${window.priceTag(pr.devCost)}</td><td>${window.priceTag(unit)}</td><td>${window.priceTag(unitPrice(s, b, id, 'shop'))}</td><td>${Math.round(pr.pop * 100)}</td><td>${pr.stock}</td><td>${pr.sold}</td><td>${window.priceTag(pr.rev - pr.cost - pr.devCost)}</td></tr>`;
    }).join('')}</tbody></table><p class="notice">판매 가격은 런던 일반 상점 기준입니다. 거래처마다 단가가 다릅니다.</p>`;
  }
  function tabChan(s, b) {
    return `<div class="bz-list">${CH_ORDER.map(ch => {
      const c = CHANNELS[ch], on = chanOpen(b, ch), st0 = STAGES.findIndex(x => x.chans.includes(ch));
      const demand = on ? Object.keys(b.prod).reduce((a, id) => a + weekDemand(s, b, id, ch), 0) : 0;
      return `<article class="${on ? '' : 'locked'}"><header><h3>${c.name}</h3><span class="tag">${on ? `평판 ${Math.floor(b.rep[ch])}` : STAGES[st0].name + '부터'}</span></header>
        <p>단가 ×${c.price}${c.fee ? ` · 운송비 ${c.fee * 100}%` : ''} · 좋아함 ${{ sw: '단맛', lux: '고급', cute: '귀여움', uniq: '독특함', trad: '전통', hearty: '든든함' }[c.like]}${c.note ? ' · ' + c.note : ''}${ch === 'royal' ? ' · 왕실 문장 3개마다 단가 +5% (주간 왕실 주문과 별개)' : ''}</p>
        ${on ? `<div class="journal-meter"><i style="width:${b.rep[ch]}%"></i></div><small>이번 주 예상 수요 ${Math.round(demand)}개</small>` : ''}</article>`;
    }).join('')}</div><p class="notice">수요는 계절·축제(앞뒤 3일)·상품 등급·인기·거래처 평판에 따라 달라집니다.</p>`;
  }
  function tabContract(s, b) {
    const row = (k, i, offer) => `<article><header>${pIcon(PR[k.pid])}<h3>${esc(PR[k.pid].name)}</h3><span class="tag">${CHANNELS[k.chan].name}</span></header><p>매주 ${k.qty}개 · 단가 ${window.priceTag(k.price)} · ${offer ? `${k.weeks}주` : `남은 ${k.left}주`} · 재고 ${b.prod[k.pid].stock}</p>${offer ? `<div class="bz-act">${btn('accept:' + i, '계약하기', true, 'primary')}</div>` : ''}</article>`;
    return `<h4 class="book-heading">맺은 계약</h4>${b.contracts.length ? `<div class="bz-list">${b.contracts.map((k, i) => row(k, i, false)).join('')}</div>` : '<div class="empty-state">맺은 정기 계약이 없습니다.</div>'}
      <h4 class="book-heading">이번 주 제안</h4>${b.offers.length ? `<div class="bz-list">${b.offers.map((k, i) => row(k, i, true)).join('')}</div>` : '<div class="empty-state">평판 25 이상, 인기 80 이상인 상품이 있으면 매주 초에 제안이 옵니다.</div>'}
      <p class="notice">계약한 요일마다 재고에서 자동으로 납품합니다. 재고가 모자라면 그 거래처 평판이 크게 떨어집니다.</p>`;
  }
  function tabStock(s, b) {
    const ids = Object.keys(b.prod), used = b.queue.filter(q => q.day === s.day).length;
    return `<div class="notice">오늘 생산 ${used}/${capOf(b)}묶음 · 한 묶음 ${unitsOf(b)}개 · 상품마다 재고 한도 ${stockCap(b)}개 · 생산에는 가방의 재료(보통 재료부터)와 포장비가 듭니다. 다음 날 아침 입고됩니다.</div>
      ${ids.length ? `<div class="bz-list">${ids.map(id => { const p = PR[id], pr = b.prod[id], miss = have(s, p), q = b.queue.filter(x => x.pid === id).reduce((a, x) => a + x.units, 0);
        return `<article><header>${pIcon(p)}<h3>${esc(p.name)}</h3><span class="tag">재고 ${pr.stock}${q ? ` · 생산 중 ${q}` : ''}</span></header><p>${recipeText(s, p)}${Object.keys(miss).length ? ` · 모자람 ${F.inventoryText(miss)}` : ''}</p><div class="bz-act">${btn('make:' + id, `1묶음 생산 · 포장비 ${window.priceTag(Math.round(unitPrice(s, b, id) * .08) * unitsOf(b))}`, !Object.keys(miss).length && used < capOf(b))}</div></article>`; }).join('')}</div>` : '<div class="empty-state">출시한 상품이 없습니다.</div>'}`;
  }
  function tabStats(s, b) {
    const max = Math.max(1, ...b.daily.map(d => num(d.rev)));
    const ids = Object.keys(b.prod);
    return `<div class="bz-chart">${b.daily.map(d => `<i title="${day2(d.day)} · ${coin(d.rev)} · ${d.units}개" style="height:${Math.round(num(d.rev) / max * 100)}%"></i>`).join('') || '<small>기록 없음</small>'}</div><small>최근 28일 매출</small>
      <table class="bz-table"><thead><tr><th>상품</th><th>판매</th><th>매출</th><th>원가</th><th>순이익</th></tr></thead><tbody>${ids.map(id => { const pr = b.prod[id]; return `<tr><td>${pIcon(PR[id])} ${esc(PR[id].name)}</td><td>${pr.sold}</td><td>${window.priceTag(pr.rev)}</td><td>${window.priceTag(pr.cost + pr.devCost)}</td><td>${window.priceTag(pr.rev - pr.cost - pr.devCost)}</td></tr>`; }).join('')}
      <tr class="sum"><td>합계</td><td>${b.total.units}</td><td>${window.priceTag(b.total.rev)}</td><td>${window.priceTag(b.total.cost + b.total.dev)}</td><td>${window.priceTag(b.total.rev - b.total.cost - b.total.dev)}</td></tr></tbody></table>`;
  }
  function tabInvest(s, b) {
    return `<div class="bz-list">${Object.entries(INVEST).map(([k, x]) => `<article class="${b.stage < x[2] ? 'locked' : ''}"><header><h3>${x[0]}</h3><span class="tag">${b.inv[k] ? '완료' : b.stage < x[2] ? STAGES[x[2]].name + '부터' : window.priceTag(x[1])}</span></header><p>${x[3]}</p>${b.inv[k] || b.stage < x[2] ? '' : `<div class="bz-act">${btn('invest:' + k, '투자하기', s.gold >= x[1])}</div>`}</article>`).join('')}</div>
      <h4 class="book-heading">곤륜 상회 수입 원료</h4><div class="bz-list">${Object.entries(IMPORTS).map(([id, st0]) => `<article class="${b.stage < st0 ? 'locked' : ''}"><header><span class="bz-icon">${I[id].icon}</span><h3>${I[id].name}</h3><span class="tag">${b.stage < st0 ? STAGES[st0].name + '부터' : `${window.priceTag(I[id].price)} · 가진 것 ${num(s.inventory[id])}`}</span></header><p>${I[id].description}</p>${b.stage < st0 ? '' : `<div class="bz-act">${btn(`buy:${id}:1`, '1개', s.gold >= I[id].price)} ${btn(`buy:${id}:5`, '5개', s.gold >= I[id].price * 5)}</div>`}</article>`).join('')}</div>`;
  }
  function tabYears(s, b) {
    const ys = Object.keys(b.years).sort((a, c) => c - a);
    return `${ys.length ? `<table class="bz-table"><thead><tr><th>연도</th><th>출시</th><th>판매</th><th>매출</th><th>생산 원가</th><th>개발·개선</th><th>순이익</th></tr></thead><tbody>${ys.map(y => { const r = b.years[y]; return `<tr><td>${y}년째</td><td>${num(r.launched)}</td><td>${num(r.units)}</td><td>${window.priceTag(r.rev)}</td><td>${window.priceTag(r.cost)}</td><td>${window.priceTag(r.dev)}</td><td>${window.priceTag(num(r.rev) - num(r.cost) - num(r.dev))}</td></tr>`; }).join('')}</tbody></table>` : '<div class="empty-state">아직 기록이 없습니다.</div>'}
      <h4 class="book-heading">장부 기록</h4><ul class="bz-log">${b.log.slice(0, 30).map(l => `<li><small>${day2(l.day)}</small> ${esc(l.text)}${l.amt ? ` <b class="${l.amt > 0 ? 'plus' : 'minus'}">${l.amt > 0 ? '+' : ''}${window.priceTag(l.amt)}</b>` : ''}</li>`).join('') || '<li>없음</li>'}</ul>`;
  }
  function panel(s) {
    if (!open(s)) return '<div class="empty-state">의뢰 「희귀 품종 시험 재배」를 마치면 팬텀 사 식품 사업이 시작됩니다.</div>';
    const b = st(s), g = GROUP[b.ui.tab] || 'home', sec = (t, html) => `<h4 class="book-heading">${t}</h4>${html}`;
    const T = { home: tabHome,
      goods: (s0, b0) => sec('시제품 · 시식회 · 보고', tabProto(s0, b0)) + sec('출시 상품', tabProd(s0, b0)) + `<details class="bz-more"${Object.keys(b0.prod).length ? '' : ' open'}><summary class="book-heading">상품 개발 (후보 ${PRODUCTS.length}종)</summary>${tabDev(s0, b0)}</details>`,
      trade: (s0, b0) => sec('재고 · 생산', tabStock(s0, b0)) + sec('납품 계약', tabContract(s0, b0)) + sec('거래처', tabChan(s0, b0)),
      record: (s0, b0) => sec('판매 통계', tabStats(s0, b0)) + sec('연구 및 투자', tabInvest(s0, b0)) + sec('결산 기록', tabYears(s0, b0)) }[g];
    b.ui.tab = g;
    const badge = { goods: Object.values(b.dev).filter(d => ['proto', 'tasted', 'approved', 'renew'].includes(d.st)).length, trade: b.offers.length };
    return `<div class="bz"><nav class="bz-tabs">${TABS.map(([k, n]) => `<button class="${b.ui.tab === k ? 'on' : ''}" data-content="biz:tab:${k}">${n}${badge[k] ? `<i>${badge[k]}</i>` : ''}</button>`).join('')}</nav><section>${T(s, b)}</section></div>`;
  }

  function act(s, a, x, y) {
    const b = st(s);
    if (a === 'tab') { if (GROUP[x]) b.ui.tab = GROUP[x]; F.save(s); return ok('', { panel: 'biz' }); }
    if (a === 'mode') { b.ui.mode = x === 'low' ? 'low' : 'best'; F.save(s); return ok('', { panel: 'biz' }); }
    if (a === 'proto') return proto(s, x);
    if (a === 'taste') return taste(s, x);
    if (a === 'report') return report(s, x);
    if (a === 'launch') return launch(s, x);
    if (a === 'make') return make(s, x);
    if (a === 'grow') return grow(s);
    if (a === 'invest') return invest(s, x);
    if (a === 'buy') return buy(s, x, y);
    if (a === 'accept') return accept(s, Math.floor(num(x)));
    return fail('알 수 없는 사업 장부 명령입니다.');
  }

  // 변종 장부(variety.js)가 이 명령을 따로 감싸지 않게 한다(재료는 여기서 직접 레벨을 따져 꺼낸다).
  VAR()?.SELF?.add?.('biz');

  const basePanel = G.panel;
  G.panel = (s, id, icon) => {
    if (id === 'biz') return { title: '팬텀 사 사업 장부', html: panel(s) };
    return basePanel?.(s, id, icon);
  };
  G.extend({
    ensure(c, s) { if (rec(c.biz) && s) st(s); },
    sleep(s, notes, yesterday) { overnight(s, notes, yesterday); },
    actions: { biz: (s, a, x, y) => act(s, a, x, y) },
    scenes(s, npc) {
      if (!open(s)) return [];
      if (npc === 'ciel') return [{ title: '팬텀 사 사업 장부', start: () => { const b = st(s); if (Object.values(b.dev).some(d => d.st === 'tasted')) b.ui.tab = 'proto'; F.save(s); return ok('', { panel: 'biz' }); } }];
      if (npc === 'bard') return [{ title: '팬텀 사 시제품·시식회', start: () => { const b = st(s); b.ui.tab = Object.values(b.dev).some(d => d.st === 'proto') ? 'proto' : 'dev'; F.save(s); return ok('', { panel: 'biz' }); } }];
      return [];
    }
  });

  window.GardenBusiness = { PRODUCTS, PR, CHANNELS, STAGES, INVEST, JUDGES, st, open, cast, canReport, unitPrice, weekDemand, ingVal, recipeOf, scoreFor, overnight, act, panel, roomOf, inKitchen, inStudy, unitsOf, capOf, stockCap, devCostOf, profit, needText };
})();
