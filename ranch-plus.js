/* 3단계 목축 시스템 전면 확장.
 * 기존 목장(content.js: 닭장·외양간·애정·먹이·쓰다듬기, fields.js: 양·자동 먹이통, growth.js: 오리·토끼·염소·돼지·간식)을 바탕으로,
 * 같은 동물 기록(content.ranch.animals)에 개체 정보를 덧붙인다. 번호로 동물을 찾는 기존 동작(쓰다듬기·간식)은 그대로 쓴다.
 *
 * 3-1 개체: id·이름·종류·품종·털색·성격·생일·나이·성장 단계·부모·애정·건강·포만·행복·생산 능력·품질·위치·임신/부화
 * 3-2 성장: 새끼 → 어린 → 성체(크기가 달라지고, 병아리·새끼 오리는 노란 털). 새끼에게도 먹이·쓰다듬기·빗질
 * 3-3 번식: 닭·오리는 수정란 → 부화기, 큰 동물은 짝짓기 → 임신 → 출산(축사 자리 확인). 품종·털색·생산 능력 유전, 희귀 털색, 이름 짓기, 가계도
 * 3-4 방목: 축사 문을 열면 낮에 울타리 안 목초지로 나와 걷고·풀 뜯고·쉬고·잔다. 비·폭풍이면 들어가고 저녁엔 귀가. 개별 불러들이기.
 *     위치는 게임 시각만으로 정해져 화면 밖·다른 맵에 있어도 같은 결과가 나온다.
 * 3-5 품종: 흰·갈색·검은 닭, 젖소·갈색 소, 흰·검은 양 + 말(새로). 희귀 품종은 번식(희귀 털색)이나 특수 의뢰로 해금
 * 3-6 돌보기: 쓰다듬기·빗질·먹이·간식·축사 청소·물통 채우기·우유 짜기·털 깎기·달걀 줍기·아픈 동물 돌보기, 자동 급수기·자동 수집기·부화기
 * 3-7 성격: 활발함·겁쟁이·느긋함·먹보·응석꾸러기·호기심·고집·영리함 — 나오고 들어가는 시각, 걷는 속도, 하는 일, 돌봄 반응이 다르다
 * 3-8 품질: 애정·행복·건강·품종·사육 환경(청소·물)·생산 능력으로 보통/특상/최상. 가공·요리에 그대로 쓰인다. 품평회(계절마다 18일)와 우승 기록 */
(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F || !G?.extend || !G.ANIMALS || !G.RANCH) return;
  const { num, rec, ok, fail, josa, ensure, hash } = G._, I = F.ITEMS, A = G.ANIMALS, T = F.TILE;
  const { SITES, BUILDINGS } = G.RANCH;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const R01 = (...k) => (hash(...k) % 10000) / 10000;
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, Math.round(v)));
  const coin = window.coin;

  // ---------- 새 아이템 ----------
  const add = (type, id, name, icon, color, sell, extra, description) => { if (!I[id]) I[id] = { id, name, icon, color, type, sell, ...extra, description }; };
  add('animal', 'horse_hair', '말총', '🐴', '#7a5232', 180, {}, '말을 빗질하다 모은 길고 질긴 털입니다.');
  add('animal', 'fertile_egg', '수정란', '🥚', '#f3e6c8', 40, {}, '병아리가 될 수 있는 달걀입니다. 닭장의 부화기에 넣으세요.');
  add('animal', 'fertile_duck_egg', '오리 수정란', '🥚', '#d8e8e0', 60, {}, '새끼 오리가 될 수 있는 알입니다. 닭장의 부화기에 넣으세요.');
  add('material', 'milk_pail', '우유통', '🪣', '#b8bcc4', 0, { price: 1000 }, '소와 염소의 젖을 짤 때 씁니다. 닳지 않습니다.');
  add('material', 'shears', '털깎이', '✂️', '#a8acb4', 0, { price: 1000 }, '양의 털을 깎을 때 씁니다. 닳지 않습니다.');
  add('material', 'animal_brush', '동물 빗', '🪮', '#b57a42', 0, { price: 500 }, '동물을 빗질해 애정과 행복을 돋웁니다. 말총·토끼털도 모읍니다. 닳지 않습니다.');
  add('material', 'animal_medicine', '동물 약', '💊', '#e07a7a', 30, { price: 150 }, '아픈 동물에게 먹이면 건강이 크게 회복됩니다.');
  // 말(새 동물): 외양간에서 기르고, 빗질하면 말총을 모은다
  if (!A.horse) A.horse = { name: '말', home: 'barn', price: 6000, max: 2, product: 'horse_hair', large: 'horse_hair', every: 3, h: 82, names: ['밤톨', '바람'] };
  // 축산물 등급(특상·최상) 아이템
  const QS = ['', '_prime', '_gold'], QN = ['보통', '특상', '최상'];
  const ensureQ = id => {
    const b = I[id]; if (!b) return;
    if (!I[id + '_prime']) I[id + '_prime'] = { ...b, id: id + '_prime', name: '특상 ' + b.name, prime: id, sell: Math.round(b.sell * 1.25), description: `${b.name} 가운데 좋은 것입니다. 보통보다 25% 비싸게 팔립니다.` };
    if (!I[id + '_gold']) I[id + '_gold'] = { ...b, id: id + '_gold', name: '최상 ' + b.name, prime: id, gold: true, sell: Math.round(b.sell * 1.5), description: `${b.name} 가운데 가장 좋은 것입니다. 보통보다 50% 비싸게 팔립니다.` };
  };
  // 첫 슬롯을 읽을 때도 가방·보관함의 등급 아이템을 알아보도록 미리 등록한다.
  for (const a of Object.values(A)) { ensureQ(a.product); ensureQ(a.large); }

  // ---------- 품종·털색·성격 ----------
  const BREEDS = {
    hen: { white: ['흰 닭', 'white', 1, 0], brown: ['갈색 닭', 'brown', 1.2, 4], black: ['검은 닭', 'black', 2, 8, true] },
    cow: { holstein: ['젖소', 'base', 1, 0], brown: ['갈색 소', 'brown', 1.15, 4] },
    sheep: { white: ['흰 양', 'base', 1, 0], black: ['검은 양', 'black', 2, 8, true] },
    duck: { mallard: ['청둥오리', 'base', 1, 0] }, rabbit: { white: ['흰 토끼', 'base', 1, 0] }, goat: { white: ['흰 염소', 'base', 1, 0] },
    pig: { pink: ['분홍 돼지', 'base', 1, 0] }, horse: { bay: ['갈색 말', 'bay', 1, 0], white: ['백마', 'whiteh', 2.5, 6, true] }
  };
  const breedOf = a => BREEDS[a.kind]?.[a.breed] || Object.values(BREEDS[a.kind] || { x: ['', 'base', 1, 0] })[0];
  const RARE_COAT = { hen: 'golden', cow: 'cream', sheep: 'silver', duck: 'white', rabbit: 'brown', goat: 'black', pig: 'spotted', horse: 'dapple' };
  const COATS = {
    base: ['기본', null], white: ['흰색', null], brown: ['갈색', '#b9773f'], black: ['검은색', '#4a4346'], golden: ['금빛', '#ecc65a'], cream: ['크림색', '#f2dfb0'],
    silver: ['은빛', '#c4ccd6'], spotted: ['얼룩', '#c99a8a'], bay: ['밤색', '#8a5532'], whiteh: ['흰색', '#f2efe8'], dapple: ['얼룩 회색', '#9aa0a6']
  };
  const PERS = {
    active: ['활발함', '일찍 나오고 빨리 걸으며, 방목하면 더 행복해합니다.', { out: -30, back: 0, speed: 1.5, walk: 5, graze: 2, rest: 1, sleep: 0 }],
    timid: ['겁쟁이', '늦게 나오고 일찍 들어가며, 비가 오면 바로 숨습니다. 처음 쓰다듬으면 놀랍니다.', { out: 30, back: -90, speed: 1.1, walk: 2, graze: 2, rest: 3, sleep: 1 }],
    lazy: ['느긋함', '늦잠을 자고 천천히 걸으며 자주 쉬고 잡니다. 배가 덜 고픕니다.', { out: 90, back: 0, speed: .65, walk: 1, graze: 2, rest: 3, sleep: 3 }],
    glutton: ['먹보', '풀을 자주 뜯고 배가 빨리 고픕니다. 간식을 주면 두 배로 좋아합니다.', { out: 0, back: 0, speed: 1, walk: 2, graze: 6, rest: 1, sleep: 1 }],
    spoiled: ['응석꾸러기', '쓰다듬기를 좋아해 더 기뻐하고, 하루라도 빼먹으면 시무룩해집니다.', { out: 0, back: -30, speed: .9, walk: 2, graze: 2, rest: 3, sleep: 1 }],
    curious: ['호기심 많음', '목초지를 여기저기 돌아다니고 피니에게 다가오며, 가끔 무언가를 주워 옵니다.', { out: -15, back: 0, speed: 1.2, walk: 5, graze: 1, rest: 1, sleep: 0, curious: true }],
    stubborn: ['고집스러움', '불러도 잘 안 오고, 비가 와도 잠깐 나가며, 늦게까지 밖에 있습니다.', { out: 0, back: 60, speed: .9, walk: 2, graze: 3, rest: 2, sleep: 1 }],
    smart: ['영리함', '비가 오기 전에 알아서 들어가고, 빗질에 잘 반응하며 생산이 조금 빠릅니다.', { out: 0, back: -30, speed: 1, walk: 3, graze: 2, rest: 2, sleep: 1 }]
  };
  const PKEYS = Object.keys(PERS);
  const SMALL = new Set(['hen', 'duck', 'rabbit']);
  const STAGE = k => SMALL.has(k) ? [4, 8] : [7, 14];
  const STAGE_NAME = { hen: ['병아리', '어린 닭', '닭'], duck: ['새끼 오리', '어린 오리', '오리'], rabbit: ['새끼 토끼', '어린 토끼', '토끼'], cow: ['송아지', '어린 소', '소'], sheep: ['새끼 양', '어린 양', '양'],
    goat: ['새끼 염소', '어린 염소', '염소'], pig: ['새끼 돼지', '어린 돼지', '돼지'], horse: ['망아지', '어린 말', '말'] };
  const GEST = { cow: 12, sheep: 10, goat: 9, pig: 9, horse: 14, rabbit: 6 };
  const HATCH = { fertile_egg: ['hen', 5], fertile_duck_egg: ['duck', 6] };
  const CAP = { coop: 8, barn: 8 };
  const TOOL = { cow: 'milk_pail', goat: 'milk_pail', sheep: 'shears', horse: 'animal_brush' };
  const TOOL_VERB = { milk_pail: '우유 짜기', shears: '털 깎기', animal_brush: '말총 모으기' };
  const LOOT_KINDS = new Set(['hen', 'duck', 'rabbit', 'pig']);   // 축사 바닥에 떨어지는 산물(줍기)
  const READY_LIMIT = 3;   // 품질·크기를 합친 개체당 미수거 수량
  const validProduct = id => typeof id === 'string' && Object.hasOwn(I, id);

  // 바닥 산물처럼 한 개당 ID 하나를 기록하고, 수거·표시할 때만 같은 ID를 합친다.
  function countProducts(ids, items = {}) {
    for (const id of ids) items[id] = num(items[id]) + 1;
    return items;
  }

  // ---------- 저장 정리 ----------
  function st(s) {
    const r = rec(s.content?.ranch) && Array.isArray(s.content.ranch.animals) ? s.content.ranch : ensure(s).ranch;   // ensure 안에서 다시 ensure를 부르지 않게
    if (!rec(r.doors)) r.doors = { coop: true, barn: true };
    if (!rec(r.clean)) r.clean = { coop: 80, barn: 80 };
    if (!rec(r.water)) r.water = {};
    if (!rec(r.loot)) r.loot = {};
    for (const h of ['coop', 'barn']) { if (!Array.isArray(r.loot[h])) r.loot[h] = []; r.clean[h] = clamp(r.clean[h] ?? 80); if (r.doors[h] === undefined) r.doors[h] = true; }
    if (!Array.isArray(r.log)) r.log = []; if (!rec(r.unlock)) r.unlock = {}; if (!rec(r.fair)) r.fair = {}; if (!rec(r.req)) r.req = {};
    // 기존 저장: 동물이 있던 목장은 예전처럼 아침에 산물을 자동으로 받도록 자동 수집기를 둔다(돌보기 부담이 갑자기 늘지 않게).
    if (!r.v3) { r.v3 = s.day || 1; if (r.animals.length) r.collector = r.collector || 'legacy'; }
    r.nextId = Math.max(1, Math.floor(num(r.nextId)) || 1);
    for (const a of r.animals) normAnimal(s, r, a);
    return r;
  }
  function normAnimal(s, r, a) {
    if (!a.id) a.id = 'a' + r.nextId++;
    if (!BREEDS[a.kind]?.[a.breed]) a.breed = Object.keys(BREEDS[a.kind] || { x: 1 })[0];
    if (!COATS[a.coat]) a.coat = breedOf(a)[1];
    if (!PERS[a.pers]) a.pers = PKEYS[hash(a.name || a.id, a.kind, 'pers') % PKEYS.length];
    if (!Number.isFinite(a.born)) a.born = Math.floor(num(a.since, s.day)) - 30;   // 예전 동물은 다 자란 어른
    a.love = clamp(a.love ?? 10); a.full = clamp(a.full ?? 80); a.hap = clamp(a.hap ?? 70); a.hp = clamp(a.hp ?? 90);
    a.ab = Math.max(.7, Math.min(1.5, Number.isFinite(+a.ab) ? +a.ab : .9 + R01(a.id, 'ab') * .25));
    if (!Array.isArray(a.par)) a.par = []; if (!Array.isArray(a.kids)) a.kids = [];
    a.ribbons = Math.max(0, Math.floor(num(a.ribbons)));
    if (a.preg && !(rec(a.preg) && num(a.preg.due) > 0)) delete a.preg;
    if (a.ready) {
      // 예전 저장의 {id, n}은 최초 한 번만 변환한다.
      if (rec(a.ready)) a.ready = Array(Math.min(READY_LIMIT, num(a.ready.n))).fill(a.ready.id);
      if (Array.isArray(a.ready) && !a.ready.every(validProduct)) a.ready = a.ready.filter(validProduct);
      if (!Array.isArray(a.ready) || !a.ready.length) delete a.ready;
      else if (a.ready.length > READY_LIMIT) a.ready.length = READY_LIMIT;
    }
    if (typeof a.name !== 'string') a.name = '';
  }
  const age = (s, a) => Math.max(0, num(s.day) - num(a.born));
  const stage = (s, a) => { const [y, ad] = STAGE(a.kind); const d = age(s, a); return d < y ? 0 : d < ad ? 1 : 2; };
  const label = (s, a) => a.name || `이름 없는 ${STAGE_NAME[a.kind]?.[stage(s, a)] || A[a.kind]?.name}`;
  const byId = (s, id) => st(s).animals.find(a => a.id === id);
  const home = a => A[a.kind]?.home || 'coop';
  const inHome = (s, h) => st(s).animals.filter(a => home(a) === h);
  const pendingBirths = (s, h) => inHome(s, h).filter(a => a.preg).length + (h === 'coop' && st(s).incubator ? 1 : 0);
  const room = (s, h) => CAP[h] - inHome(s, h).length - pendingBirths(s, h);
  const sky = s => s.content?.sky || '';
  const badWeather = s => s.weather === 'rain' || ['storm', 'snow'].includes(sky(s));
  const winter = s => F.getSeason(s).index === 3;
  const quality = (s, a, r) => {
    const env = (num(r.clean[home(a)]) >= 50 ? 5 : 0) + (watered(s, r, home(a)) ? 5 : 0);
    const score = a.love * .3 + a.hap * .25 + a.hp * .2 + env + breedOf(a)[3] + a.ab * 15 - 10 + (a.champ ? 10 : 0);
    return { score: Math.round(score), q: score >= 88 ? 2 : score >= 65 ? 1 : 0 };
  };
  const watered = (s, r, h) => !!r.waterer || num(r.water[h]) === num(s.day);

  // 뒤뜰은 일지와 같은 기록을 읽는다. 저장하거나 맵을 옮길 때 별도의 바닥 아이템을 만들지 않는다.
  const lootFrames = { egg: 4, large_egg: 4, fertile_egg: 4, duck_egg: 5, fertile_duck_egg: 5, duck_feather: 6 };
  function careSpots(s) {
    const r = s.content?.ranch, out = [];
    if (s.mapId !== 'garden' || !r) return out;
    for (const house of ['coop', 'barn']) {
      if (!r[house]) continue;
      const { pen, troughs, straw } = SITES[house];
      const addSpot = (care, frame, x, dy, size, label, item) => out.push({
        kind: 'inspect', id: 'ranch-' + house + '-' + (item ? frame : care), care, house, item,
        x: x * T, y: (pen[1] + dy) * T, size, frame, label
      });
      const herd = r.animals.filter(a => home(a) === house);
      const need = herd.filter(a => a.fedDay !== s.day).length, wet = watered(s, r, house);
      const fed = herd.length > 0 && !need;
      addSpot('feedHome', fed ? 1 : 0, troughs[0], .95, 68,
        fed ? '오늘 먹이 완료' : need ? '먹이 주기 · 식물 섬유 ' + need + '개' : '빈 먹이통');
      addSpot('water', wet ? 3 : 2, troughs[1], .95, 68,
        r.waterer ? '자동 급수 중' : wet ? '물통 가득' : '물통 채우기');
      if (r.clean[house] < 100) addSpot('clean', 7, straw, 2.7, 36, BUILDINGS[house].name + ' 청소');
      // 같은 그림끼리 한곳에 쌓되, 주울 때는 원래 아이템의 등급과 수정란 여부를 유지한다.
      const piles = new Map();
      for (const item of r.loot[house]) {
        if (typeof item !== 'string') continue;
        const frame = lootFrames[item.replace(/_(prime|gold)$/, '')];
        if (!frame || !I[item]) continue;
        if (!piles.has(frame)) piles.set(frame, { item, count: 0 });
        piles.get(frame).count++;
      }
      for (const [frame, { item, count }] of piles) {
        addSpot('pickup', frame, (pen[0] + pen[2]) / 2 + (frame - 5) * 1.06, 2.6, 32,
          I[item].name + ' 줍기' + (count > 1 ? ' · ' + count + '개 남음' : ''), item);
      }
    }
    return out;
  }
  function careLayers(s, map) {
    if (map.id !== 'garden') return [];
    const spots = careSpots(s);
    if (!spots.length) return [];
    const sheet = G.RANCH.img('ranch-care.webp');
    if (!sheet) return [];
    return spots.map(o => ({ x: o.x, y: o.y, draw(g) {
      g.save();
      g.imageSmoothingEnabled = false;
      G.RANCH.cell(g, sheet, 4, 2, o.frame, o.x, o.y, o.size, .94);
      g.restore();
    } }));
  }

  // ---------- 방목: 시각만으로 정해지는 위치(3-4, 3-7) ----------
  const pens = {}, grass = {};
  function penPoints(h) {
    if (pens[h]) return pens[h];
    const [x0, y0, x1, y1] = SITES[h].pen, out = [];
    for (let y = y0 + .4; y <= y1 - .3; y += .5) for (let x = x0 + .4; x <= x1 - .4; x += .5) {
      if (y < y0 + 1.55 && SITES[h].troughs.some(cx => Math.abs(x - cx) < 1)) continue;
      if (F.canStand('garden', x * T, y * T, 14)) out.push([+x.toFixed(2), +y.toFixed(2)]);
    }
    const g = (F.GARDEN_PLANTINGS || []).filter(p => p[4] === 'pasture' && p[0] >= x0 - 1 && p[0] <= x1);
    grass[h] = out.filter(([x, y]) => g.some(([gx, gy, gw, gh]) => x >= gx && x <= gx + gw && y >= gy && y <= gy + gh));
    if (!grass[h].length) grass[h] = out;
    return (pens[h] = out.length ? out : [[(x0 + x1) / 2, (y0 + y1) / 2]]);
  }
  const gate = h => [SITES[h].door[0], SITES[h].pen[1] + .2];
  // 오늘 이 동물이 밖에 있는 시간 [나올 때, 들어갈 때](분) 또는 null
  function plan(s, a, r) {
    const P = PERS[a.pers][2], h = home(a);
    if (!r[h] || !r.doors[h] || a.sick || a.recall === s.day) return null;
    const bad = badWeather(s);
    if (bad && a.pers !== 'stubborn') return null;
    let start = 360 + P.out + Math.floor(R01(a.id, s.day, 'o') * 20), end = 1080 + P.back - Math.floor(R01(a.id, s.day, 'b') * 20);
    if (bad) end = start + 120;
    return end > start + 20 ? [start, end] : null;
  }
  let lastMin = -1, minAt = 0;
  const clock = (s, now) => { if (s.minutes !== lastMin) { lastMin = s.minutes; minAt = now; } return s.minutes + Math.min(.999, (now - minAt) / 1000); };
  const SEG = 8;
  function spot(a, day, k, h) {
    const pts = penPoints(h); return pts[hash(a.id, day, k, 'p') % pts.length];
  }
  function activity(a, day, k) {
    const P = PERS[a.pers][2], w = [['walk', P.walk], ['graze', P.graze], ['rest', P.rest], ['sleep', P.sleep]], sum = w.reduce((n, [, v]) => n + v, 0);
    let v = R01(a.id, day, k, 'a') * sum; for (const [n, x] of w) { if ((v -= x) < 0) return n; } return 'rest';
  }
  // k번째 구간이 끝났을 때 서 있는 곳(구간마다 독립적으로 정해 계산이 가볍다)
  function endPoint(a, day, k, h) {
    if (k < 0) return gate(h);
    const act = activity(a, day, k);
    if (act === 'rest' || act === 'sleep') return endPoint(a, day, k - 1, h);
    if (act === 'graze') { if (!grass[h]) penPoints(h); const g = grass[h]; return g[hash(a.id, day, k, 'g') % g.length]; }
    return spot(a, day, k, h);
  }
  const dirOf = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
  const DIRI = { down: 0, up: 1, left: 2, right: 3 };
  function poseAt(s, a, tm, now, depth = 0) {
    const r = s.content.ranch, h = home(a), pl = plan(s, a, r);
    if (!pl || tm < pl[0] || tm > pl[1]) return { hidden: true, x: -99, y: -99, frame: 0, face: 'down', inside: true };
    // 새끼는 어미 곁을 따라다닌다
    const mom = stage(s, a) === 0 && a.par[0] ? r.animals.find(m => m.id === a.par[0]) : null;
    if (mom && depth < 2) {
      const m = poseAt(s, mom, tm - 1.2, now, depth + 1);
      if (!m.hidden) { const side = hash(a.id, 'side') % 2 ? 1 : -1, q = poseAt(s, mom, tm - 1.6, now, depth + 1); const moving = Math.hypot(m.x - q.x, m.y - q.y) > .02;
        const face = moving ? dirOf(m.x - q.x, m.y - q.y) : m.face; return { x: m.x + side * .55, y: m.y + .3, face, frame: moving ? DIRI[face] * 2 + (Math.floor(now / 200) % 2) : 8 + DIRI[face], act: 'follow' }; }
    }
    const P = PERS[a.pers][2], day = s.day, t = tm - pl[0];
    // 나올 때·들어갈 때(4분)
    const exitAt = pl[1] - 4;
    if (tm > exitAt) {
      const kk = Math.floor((exitAt - pl[0]) / SEG), from = endPoint(a, day, kk, h), to = gate(h), u = Math.min(1, (tm - exitAt) / 4);
      const face = dirOf(to[0] - from[0], to[1] - from[1]);
      return { x: from[0] + (to[0] - from[0]) * u, y: from[1] + (to[1] - from[1]) * u, face, frame: DIRI[face] * 2 + (Math.floor(now / 220) % 2), act: 'home' };
    }
    const k = Math.floor(t / SEG), local = t - k * SEG, act = activity(a, day, k);
    // 호기심 많은 동물은 피니가 우리 안에 있으면 다가온다
    if (P.curious && act === 'walk' && s.mapId === 'garden') {
      const [x0, y0, x1, y1] = SITES[h].pen, px = s.player.x / T, py = s.player.y / T;
      if (px > x0 && px < x1 && py > y0 && py < y1) { const from = endPoint(a, day, k - 1, h), u = Math.min(1, local / 3), tx = px + .7, ty = py + .2;
        const face = dirOf(tx - from[0], ty - from[1]); return { x: from[0] + (tx - from[0]) * u, y: from[1] + (ty - from[1]) * u, face, frame: u < 1 ? DIRI[face] * 2 + (Math.floor(now / 200) % 2) : 8 + DIRI[face], act: 'curious' }; }
    }
    const from = endPoint(a, day, k - 1, h), to = endPoint(a, day, k, h), dur = Math.min(SEG - 1, 5 / P.speed), u = Math.min(1, local / dur);
    const moving = u < 1 && (from[0] !== to[0] || from[1] !== to[1]);
    const face = moving ? dirOf(to[0] - from[0], to[1] - from[1]) : (['left', 'right'][hash(a.id, day, k, 'f') % 2]);
    const x = from[0] + (to[0] - from[0]) * u, y = from[1] + (to[1] - from[1]) * u;
    const idle = 8 + DIRI[face];
    return { x, y, face, act: moving ? 'walk' : act, frame: moving ? DIRI[face] * 2 + (Math.floor(now / (240 / P.speed)) % 2) : act === 'graze' ? (Math.floor(now / 520) % 2 ? idle : DIRI[face] * 2) : idle };
  }
  function pose(a, i, now) {
    const s = window.GardenScene?.state?.(); if (!s?.content?.ranch) return null;
    return poseAt(s, a, clock(s, now), now);
  }

  // ---------- 그리기(3-2 크기, 3-5 털색) ----------
  const tinted = new WeakMap();
  function sheet(kind, coat, baby) {
    // 6단계: assets/<동물>-baby.webp(아기 전용 그림)·assets/horse.webp가 있으면 그것을 쓴다
    const A = window.GardenAssets, babyArt = baby && A?.img(kind + '-baby'), im = babyArt || (kind === 'horse' ? A?.img('horse') : G.RANCH.img(kind + '.webp')); if (!im) return null;
    const col = baby && !babyArt && (kind === 'hen' || kind === 'duck') ? '#f3d64e' : COATS[coat]?.[1];
    if (!col) return im;
    let colors = tinted.get(im);
    if (!colors) {
      colors = new Map();
      tinted.set(im, colors);
    }
    if (colors.has(col)) return colors.get(col);
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d');
    g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0);
    if (['#f3d64e', '#ecc65a', '#f2dfb0', '#c4ccd6', '#f2efe8'].includes(col)) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .35; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); }
    colors.set(col, c);
    return c;
  }
  function cellOf(g, im, frame, x, y, height) {
    const W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, cw = W / 4, ch = H / 3, sc = height / ch;
    g.drawImage(im, (frame % 4) * cw, Math.floor(frame / 4) * ch, cw, ch, x - cw * sc / 2, y - ch * sc * 241 / 256, cw * sc, ch * sc);
  }
  function drawHorse(g, a, p, x, y, h, now) {
    const col = COATS[a.coat]?.[1] || '#8a5532', dark = '#3b2a1c', u = Math.max(2, Math.round(h / 26)), flip = p.face === 'left' ? -1 : 1;
    const o = (dx, dy, w, hh, c) => { g.fillStyle = c; g.fillRect(Math.round(x + (flip > 0 ? dx : -dx - w) * u), Math.round(y + dy * u), w * u, hh * u); };
    const step = p.frame < 8 ? (Math.floor(now / 180) % 2) : 0;
    o(-8, -16, 15, 7, col); o(-8, -16, 15, 1, '#ffffff22');
    o(5, -21, 3, 7, col); o(6, -24, 5, 4, col); o(10, -23, 1, 1, dark); o(4, -22, 2, 6, dark);
    o(-9, -16, 1, 6, dark); o(-10, -14, 2, 5, dark);
    for (const [lx, ph] of [[-7, 0], [-4, 1], [3, 0], [6, 1]]) o(lx, -9, 2, 8 + ((ph ^ step) ? 0 : -1), col), o(lx, -1, 2, 1, dark);
  }
  const ev = [];   // 하트·놀람 효과
  function draw(g, a, i, p, now) {
    const s = window.GardenScene?.state?.(); if (!s) return;
    const sg = stage(s, a), scale = [.52, .76, 1][sg], h = (A[a.kind]?.h || 40) * scale, x = p.x * T, y = p.y * T;
    g.save(); g.globalAlpha = .22; g.fillStyle = '#2d3b22'; g.beginPath(); g.ellipse(x, y, h * .38, h * .12, 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.imageSmoothingEnabled = false;
    const im0 = a.kind === 'horse' ? sheet('horse', a.coat, sg === 0) : null;
    if (a.kind === 'horse' && !im0) drawHorse(g, a, p, x, y, h, now);
    else { const im = im0 || sheet(a.kind, a.coat, sg === 0); if (im) cellOf(g, im, p.frame, x, y, h * 256 / (a.kind === 'cow' ? 190 : 213)); }
    const mark = (t, col, dy = 0) => { g.save(); g.fillStyle = col; g.font = 'bold 16px sans-serif'; g.textAlign = 'center'; g.strokeStyle = '#fff9e8'; g.lineWidth = 3; g.strokeText(t, x, y - h - 4 + dy); g.fillText(t, x, y - h - 4 + dy); g.restore(); };
    if (p.act === 'sleep') mark('z', '#5b6a8a', -Math.abs(Math.sin(now / 600)) * 6);
    else if (a.sick) mark('✚', '#c0504d');
    else if (!a.name) mark('?', '#c2742c');
    else if (a.ready) mark('●', '#4f7a2e');
    for (const e of ev) if (e.id === a.id && now - e.t < 1400) { const k = (now - e.t) / 1400; g.save(); g.globalAlpha = 1 - k; g.fillStyle = e.c; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.fillText(e.m, x, y - h - 10 - k * 16); g.restore(); }
  }
  const pop = (a, m = '♥', c = '#e2596e') => { ev.push({ id: a.id, m, c, t: performance.now() }); if (ev.length > 30) ev.shift(); };

  // ---------- 밤사이(3-1 상태, 3-3 번식, 3-6 자동화, 3-8 품질) ----------
  function beforeSleep(s) {
    const r = st(s), now = Math.min(1440, num(s.minutes));
    for (const a of r.animals) { const pl = plan(s, a, r); a.outY = pl ? Math.max(0, Math.min(now, pl[1]) - pl[0]) : 0; a.rainY = !!pl && badWeather(s); }
    r.waterY = { coop: watered(s, r, 'coop'), barn: watered(s, r, 'barn') }; r.cleanY = { ...r.clean };
  }
  function child(s, r, kind, m, f) {
    const pa = m && f ? (R01(m.id, f.id, s.day, 'b') < .5 ? m : f) : m || f;
    const breed = m && f && m.breed === f.breed ? m.breed : pa?.breed || Object.keys(BREEDS[kind])[0];
    const rare = R01(s.day, kind, r.nextId, 'rc') < (.05 + ((m && m.coat === RARE_COAT[kind]) || (f && f.coat === RARE_COAT[kind]) ? .1 : 0));
    const coat = rare ? RARE_COAT[kind] : (pa?.coat && BREEDS[kind][breed]?.[1] !== pa.coat && R01(s.day, r.nextId, 'cc') < .7 ? pa.coat : BREEDS[kind][breed]?.[1] || 'base');
    const ab = Math.max(.7, Math.min(1.5, ((m?.ab || 1) + (f?.ab || m?.ab || 1)) / 2 + (R01(s.day, r.nextId, 'ab') - .4) * .15));
    const pers = R01(s.day, r.nextId, 'pp') < .4 && pa?.pers ? pa.pers : PKEYS[hash(s.day, r.nextId, 'pk') % PKEYS.length];
    const a = { id: 'a' + r.nextId++, kind, breed, coat, pers, name: '', born: s.day, since: s.day, love: 30, full: 80, hap: 80, hp: 100, ab: +ab.toFixed(2), par: [m?.id, f?.id].filter(Boolean), kids: [], fedDay: 0, pettedDay: 0 };
    for (const p of [m, f]) if (p) p.kids.push(a.id);
    // 희귀 털색이 품종이 되는 경우(검은 닭·검은 양 등)는 구입도 해금
    const rb = Object.entries(BREEDS[kind]).find(([, b]) => b[4] && b[1] === coat); if (rb) r.unlock[`${kind}:${rb[0]}`] = s.day;
    r.animals.push(a); r.log.unshift({ d: s.day, t: `${A[kind].name} ${STAGE_NAME[kind][0]} 탄생${rare ? ` · 희귀 털색(${COATS[coat][0]})` : ''}`, id: a.id }); r.log.length = Math.min(r.log.length, 40);
    return { a, rare };
  }
  function overnight(s, yesterday, notes) {
    const r = st(s), got = {}, hungry = [], sick = [];
    const wy = s.content.wasWinter ?? winter(s);
    for (const a of [...r.animals]) {
      const P = PERS[a.pers][2], h = home(a), sg = stage(s, a), base = A[a.kind];
      const grazed = num(a.outY) >= 180 && !wy, fed = a.fedDay === yesterday || grazed;
      const drain = a.pers === 'glutton' ? 1.4 : a.pers === 'lazy' ? .7 : 1;
      a.full = fed ? 100 : clamp(a.full - 40 * drain);
      // 행복: 어제 받은 돌봄
      let hp = -5;
      if (a.pettedDay === yesterday) hp += a.pers === 'spoiled' ? 15 : 10; else if (a.pers === 'spoiled') hp -= 10;
      if (a.brushDay === yesterday) hp += 8;
      if (a.treatDay === yesterday) hp += 5;
      if (num(a.outY) >= 180) hp += a.pers === 'active' ? 10 : 6;
      if (a.rainY && a.pers !== 'stubborn') hp -= 6;
      if (!r.waterY?.[h]) hp -= 10; if (num(r.cleanY?.[h]) < 50) hp -= 10;
      a.hap = clamp(a.hap + hp);
      // 건강
      let dh = 5; if (a.full === 0) dh -= 20; if (!r.waterY?.[h]) dh -= 8; if (num(r.cleanY?.[h]) < 30) dh -= 6; if (a.sick) dh = -5;
      a.hp = clamp(a.hp + dh);
      if (!a.sick && a.hp < 35 && R01(a.id, s.day, 'sick') < .35) { a.sick = s.day; sick.push(label(s, a)); }
      // 애정(기존 규칙: 먹으면 +1, 굶으면 -3)
      if (fed) a.love = clamp(a.love + 1); else { a.love = clamp(a.love - 3); hungry.push(label(s, a)); }
      delete a.recall;
      // 생산(어른·건강·배부름)
      if (sg === 2 && !a.sick && fed) {
        a.fedN = num(a.fedN) + 1;
        const every = base.every || 1, extra = a.pers === 'smart' && R01(a.id, s.day, 'sm') < .1;
        if (a.fedN % every === 0 || extra) {
          const { q } = quality(s, a, r), id0 = a.love >= 60 ? base.large : base.product;
          let qq = q; if (a.champ && qq < 2 && R01(a.id, s.day, 'ch') < .3) qq++;
          const id = I[id0 + QS[qq]] ? id0 + QS[qq] : id0, n = 1 + (a.love >= 90 && R01(a.id, s.day, 'x') < .15 ? 1 : 0) + (a.ab >= 1.3 && R01(a.id, s.day, 'ab2') < (a.ab - 1.2) ? 1 : 0);
          if (LOOT_KINDS.has(a.kind)) for (let k = 0; k < n; k++) r.loot[h].push(id);
          else {
            const ready = a.ready ||= [];
            for (let k = 0; k < n && ready.length < READY_LIMIT; k++) ready.push(id);
          }
        }
        // 수정란(닭·오리)
        if ((a.kind === 'hen' || a.kind === 'duck') && a.love >= 50 && a.hap >= 50 && R01(a.id, s.day, 'fe') < .12) r.loot[h].push(a.kind === 'hen' ? 'fertile_egg' : 'fertile_duck_egg');
        // 호기심 많은 동물이 주워 온 것
        if (a.pers === 'curious' && num(a.outY) > 120 && R01(a.id, s.day, 'cu') < .2) r.loot[h].push(['fiber', 'acorn', 'wild_greens', 'pinecone'].filter(k => I[k])[hash(a.id, s.day) % 3] || 'fiber');
      }
      // 출산
      if (a.preg && num(a.preg.due) <= s.day) {
        if (inHome(s, h).length >= CAP[h]) { a.preg.due = s.day + 1; notes.push(`${label(s, a)}의 출산이 미뤄졌습니다. ${BUILDINGS[h].name}에 자리를 만들어 주세요.`); }
        else { const f = r.animals.find(x => x.id === a.preg.with), { a: baby, rare } = child(s, r, a.kind, a, f); delete a.preg; notes.push(`${label(s, a)}${josa(label(s, a), '이', '가')} ${STAGE_NAME[a.kind][0]}${josa(STAGE_NAME[a.kind][0], '을', '를')} 낳았습니다!${rare ? ' 희귀한 털색입니다!' : ''} 목장 관리에서 이름을 지어 주세요.`); }
      }
      if (stage(s, a) !== sg && sg < 2) notes.push(`${label(s, a)}${josa(label(s, a), '이', '가')} ${STAGE_NAME[a.kind][stage(s, a)]}${josa(STAGE_NAME[a.kind][stage(s, a)], '으로', '로')} 자랐습니다.`);
    }
    // 부화기
    const inc = r.incubator;
    if (rec(inc) && num(inc.due) <= s.day) {
      if (inHome(s, 'coop').length >= CAP.coop) { inc.due = s.day + 1; notes.push('부화할 알이 있지만 닭장이 가득 찼습니다.'); }
      else {
        const adults = inHome(s, 'coop').filter(a => a.kind === inc.kind && stage(s, a) === 2).sort((x, y) => y.love - x.love);
        const { a: baby, rare } = child(s, r, inc.kind, adults[0], adults[1]); delete r.incubator;
        notes.push(`부화기에서 ${STAGE_NAME[inc.kind][0]}${josa(STAGE_NAME[inc.kind][0], '이', '가')} 태어났습니다!${rare ? ' 희귀한 털색입니다!' : ''} 이름을 지어 주세요.`);
      }
    }
    // 축사: 더러워지고, 자동 급수기는 물을 채운다
    for (const h of ['coop', 'barn']) if (inHome(s, h).length) r.clean[h] = clamp(r.clean[h] - 12 - inHome(s, h).length * 2);
    if (r.waterer) for (const h of ['coop', 'barn']) r.water[h] = s.day;
    // 자동 수집기
    if (r.collector) {
      for (const h of ['coop', 'barn']) countProducts(r.loot[h], got);
      for (const a of r.animals) if (a.ready) countProducts(a.ready, got);
      if (Object.keys(got).length) {
        const d = F.receiveItems(s, got);
        r.loot.coop = []; r.loot.barn = [];
        for (const a of r.animals) delete a.ready;
        notes.push(`자동 수집기가 목장 산물을 거뒀습니다 · ${F.inventoryText(got)}.${d.text ? ' ' + d.text : ''}`);
      }
    } else {
      const n = r.loot.coop.length + r.loot.barn.length + r.animals.reduce((sum, a) => sum + (a.ready?.length || 0), 0);
      if (n) notes.push(`목장에 거둘 산물이 ${n}개 있습니다(달걀 줍기·우유 짜기·털 깎기·말총 모으기).`);
    }
    if (hungry.length) notes.push(`먹이를 받지 못한 ${hungry.join(', ')}의 애정이 줄었습니다.`);
    if (sick.length) notes.push(`${sick.join(', ')}${josa(sick.at(-1), '이', '가')} 아픕니다. 동물 약을 먹여 주세요.`);
    s.content.wasWinter = winter(s);
  }

  // ---------- 돌보기 동작(3-6) ----------
  const tool = (s, id) => num(s.inventory[id]) > 0;
  function packProducts(s, items, bagOnly = false) {
    // 빈칸 하나를 여러 품질이 중복으로 쓰지 않도록 넣기 전에 전체를 검사한다.
    const entries = Object.entries(items);
    if (bagOnly || !s.estate?.cart) {
      if (!F.canFit(s, items)) return false;
    } else if (entries.some(([id, n]) => !F.canStow(s, id, n))) return false;
    for (const [id, n] of entries) {
      if (bagOnly) F.addItem(s, id, n);
      else F.stow(s, id, n);
    }
    return true;
  }
  const TREATS = ['carrot', 'turnip', 'potato', 'pumpkin', 'kale', 'beet', 'corn', 'apple'];
  function serveFeed(s, hungry) {
    F.removeItem(s, 'fiber', hungry.length);
    for (const a of hungry) { a.fedDay = s.day; a.full = clamp(a.full + 50); }
    F.save(s);
  }
  function act(s, a0, x, y) {
    const r = st(s), at = s.mapId === 'garden' || !!F.MAPS[s.mapId]?.interior;
    if (!at && !['tab', 'name'].includes(a0)) return fail('저택이나 뒤뜰로 돌아오세요.');
    const back = id => ({ panel: id || r.openPanel || 'ranch' });
    if (a0 === 'tab') { r.tab = x; return ok('', back()); }
    if (['door', 'clean', 'water', 'collect', 'feedHome', 'pickup'].includes(a0)) {
      const h = x; if (!r[h]) return fail('아직 짓지 않았습니다.');
      if (a0 === 'feedHome') {
        const herd = r.animals.filter(a => home(a) === h);
        if (!herd.length) return fail('아직 기르는 동물이 없습니다.');
        const hungry = herd.filter(a => a.fedDay !== s.day);
        if (!hungry.length) return fail('오늘은 모두 먹이를 먹었습니다.');
        if (num(s.inventory.fiber) < hungry.length) return fail('먹이로 쓸 식물 섬유가 ' + hungry.length + '개 필요합니다.');
        serveFeed(s, hungry);
        return ok(`${BUILDINGS[h].name} · ${hungry.length}마리에게 먹이를 주었습니다. 식물 섬유 −${hungry.length}`, back());
      }
      if (a0 === 'pickup') {
        const i = r.loot[h].indexOf(y);
        if (i < 0) return fail('주울 것이 없습니다.');
        if (!F.stow(s, y, 1)) return fail('가방에 자리가 없습니다.');
        r.loot[h].splice(i, 1);
        F.save(s);
        return ok(I[y].name + ' +1', back());
      }
      if (a0 === 'door') { r.doors[h] = !r.doors[h]; F.save(s); return ok(r.doors[h] ? `${BUILDINGS[h].name} 문을 열었습니다. 낮에는 동물들이 목초지로 나옵니다.` : `${BUILDINGS[h].name} 문을 닫았습니다. 동물들이 안에서 지냅니다.`, back()); }
      if (a0 === 'clean') { if (r.clean[h] >= 100) return fail('이미 깨끗합니다.'); if (!F.payRP(s)) return fail('기력이 부족합니다.'); r.clean[h] = 100; F.save(s); return ok(`${BUILDINGS[h].name}${josa(BUILDINGS[h].name, '을', '를')} 청소했습니다. 동물들이 더 건강하고 행복해집니다.`, back()); }
      if (a0 === 'water') { if (watered(s, r, h)) return fail('오늘은 물통이 가득합니다.'); r.water[h] = s.day; F.save(s); return ok(`${BUILDINGS[h].name} 물통을 채웠습니다.`, back()); }
      const items = countProducts(r.loot[h]);
      if (!Object.keys(items).length) return fail('주울 것이 없습니다.');
      if (!packProducts(s, items)) return fail('가방에 자리가 없습니다.');
      r.loot[h] = []; F.save(s);
      return ok(`${h === 'coop' ? '달걀과 산물을' : '산물을'} 주웠습니다 · ${F.inventoryText(items)}`, back());
    }
    if (a0 === 'build') {
      const B = RANCH_BUILD[x];
      if (!B) return fail('알 수 없는 시설입니다.'); if (r[x]) return fail('이미 있습니다.'); if (!r[B[3]]) return fail(`${BUILDINGS[B[3]].name}부터 지어 주세요.`);
      if (s.gold < B[1] || !Object.entries(B[2]).every(([k, n]) => num(s.inventory[k]) >= n)) return fail(`${coin(B[1])}과 ${Object.entries(B[2]).map(([k, n]) => `${I[k].name} ${n}개`).join(' · ')}가 필요합니다.`);
      s.gold -= B[1]; for (const [k, n] of Object.entries(B[2])) F.removeItem(s, k, n);
      if (x === 'incubator') r.hasIncubator = s.day; else r[x] = s.day; F.save(s);
      return ok(`${B[0]}${josa(B[0], '을', '를')} 설치했습니다.`, back());
    }
    if (a0 === 'buy') {
      const kind = x, br = BREEDS[kind]?.[y], base = A[kind]; if (!br || !base) return fail('알 수 없는 동물입니다.');
      const h = base.home; if (!r[h]) return fail(`${BUILDINGS[h].name}부터 지어 주세요.`);
      if (br[4] && !r.unlock[`${kind}:${y}`]) return fail(`${br[0]}${josa(br[0], '은', '는')} 아직 구할 수 없습니다. 번식이나 특수 의뢰로 해금됩니다.`);
      if (room(s, h) <= 0) return fail(`${BUILDINGS[h].name}에 자리가 없습니다.`);
      if (r.animals.filter(a => a.kind === kind).length >= (base.max || 2) * 2) return fail(`${base.name}${josa(base.name, '은', '는')} 더 들일 수 없습니다.`);
      const price = Math.round(base.price * br[2]); if (s.gold < price) return fail(`${coin(price)}이 필요합니다.`);
      s.gold -= price;
      const name = base.names?.find(n => !r.animals.some(a => a.name === n)) || base.name + (r.animals.length + 1);
      const a = { kind, breed: y, coat: br[1], name, love: 10, fedDay: 0, pettedDay: 0, since: s.day, born: s.day - (STAGE(kind)[1] + 2) };
      normAnimal(s, r, a); r.animals.push(a); G.RANCH.syncRanchMap(r); F.save(s);
      return ok(`${br[0]} ‘${name}’${josa(name, '이', '가')} 들어왔습니다. 성격: ${PERS[a.pers][0]}`, back());
    }
    if (a0 === 'incubate') {
      const egg = x, H = HATCH[egg]; if (!H) return fail('부화기에 넣을 수 없는 알입니다.');
      if (!r.hasIncubator) return fail('부화기부터 설치해 주세요.'); if (r.incubator) return fail('부화기가 이미 쓰이고 있습니다.');
      if (!num(s.inventory[egg])) return fail(`${I[egg].name}${josa(I[egg].name, '이', '가')} 없습니다.`);
      if (room(s, 'coop') <= 0) return fail('닭장에 새끼가 지낼 자리가 없습니다.');
      F.removeItem(s, egg, 1); r.incubator = { kind: H[0], due: s.day + H[1], egg }; F.save(s);
      return ok(`${I[egg].name}${josa(I[egg].name, '을', '를')} 부화기에 넣었습니다. ${H[1]}일 뒤에 깨어납니다.`, back());
    }
    if (a0 === 'req') return request(s, r, x, back);
    if (a0 === 'fair') return fairEnter(s, r, x, back);
    // 동물 하나
    const a = byId(s, x); if (!a) return fail('동물을 찾을 수 없습니다.');
    const me = 'animal-' + a.id, nm = label(s, a), idx = r.animals.indexOf(a);
    if (a0 === 'pet') {
      if (a.pettedDay === s.day) return fail(`오늘은 이미 ${nm}${josa(nm, '을', '를')} 쓰다듬었습니다.`);
      const res = G.RANCH && G._ && window.GardenContent.ranchAct(s, 'pet', String(idx));
      if (!res.ok) return res;
      let t = res.text;
      if (a.pers === 'timid' && a.love < 40) { a.love = clamp(a.love - 3); t = `${nm}${josa(nm, '이', '가')} 깜짝 놀랐지만 곧 가만히 있습니다. 애정 +2`; pop(a, '!', '#c2742c'); }
      else if (a.pers === 'spoiled') { a.love = clamp(a.love + 3); t += ' 응석을 부립니다. 애정 +3 더'; pop(a); } else pop(a);
      F.save(s); return ok(t, back(me));
    }
    if (a0 === 'brush') {
      if (!tool(s, 'animal_brush')) return fail('동물 빗이 필요합니다. 씨앗 창고(농사 도구)에서 살 수 있습니다.');
      if (a.brushDay === s.day) return fail('오늘은 이미 빗질했습니다.');
      a.brushDay = s.day; a.love = clamp(a.love + (a.pers === 'smart' ? 5 : 3)); a.hap = clamp(a.hap + 8); pop(a, '✦', '#d9a441');
      let t = `${nm}${josa(nm, '을', '를')} 빗질했습니다. 애정 +${a.pers === 'smart' ? 5 : 3} · 행복 +8`;
      if (a.ready && TOOL[a.kind] === 'animal_brush') {
        const got = countProducts(a.ready);
        if (packProducts(s, got, true)) { delete a.ready; t += ` · ${F.inventoryText(got)}`; }
        else t += ' · 가방에 자리가 부족해 말총은 남겨 두었습니다.';
      }
      F.save(s); return ok(t, back(me));
    }
    if (a0 === 'feed') {
      if (a.fedDay === s.day) return fail('오늘은 이미 먹이를 먹었습니다.');
      if (!num(s.inventory.fiber)) return fail('먹이로 쓸 식물 섬유가 없습니다.');
      serveFeed(s, [a]);
      return ok(`${nm}에게 먹이를 주었습니다.`, back(me));
    }
    if (a0 === 'treat') {
      if (a.treatDay === s.day) return fail('오늘은 이미 간식을 주었습니다.');
      const food = TREATS.find(k => num(s.inventory[k]) > 0); if (!food) return fail('간식으로 줄 채소(당근·순무·감자·사과 등)가 없습니다.');
      F.removeItem(s, food, 1); a.treatDay = s.day; const g = a.pers === 'glutton' ? 8 : 4; a.love = clamp(a.love + g); a.full = clamp(a.full + 15); pop(a); F.save(s);
      return ok(`${nm}에게 ${I[food].name}${josa(I[food].name, '을', '를')} 주었습니다. 애정 +${g}${a.pers === 'glutton' ? ' (먹보라 아주 좋아합니다)' : ''}`, back(me));
    }
    if (a0 === 'take') {
      if (!a.ready) return fail('아직 거둘 것이 없습니다.');
      const need = TOOL[a.kind]; if (need && !tool(s, need)) return fail(`${I[need].name}${josa(I[need].name, '이', '가')} 필요합니다.`);
      const got = countProducts(a.ready);
      if (!packProducts(s, got)) return fail('가방에 자리가 없습니다.');
      delete a.ready; a.love = clamp(a.love + 1); F.save(s);
      return ok(`${TOOL_VERB[need] || '거두기'} · ${F.inventoryText(got)}`, back(me));
    }
    if (a0 === 'heal') {
      if (!a.sick && a.hp >= 80) return fail('아프지 않습니다.');
      if (!num(s.inventory.animal_medicine)) return fail('동물 약이 필요합니다. 씨앗 창고(농사 도구)에서 살 수 있습니다.');
      F.removeItem(s, 'animal_medicine', 1); delete a.sick; a.hp = clamp(a.hp + 40); a.love = clamp(a.love + 2); F.save(s);
      return ok(`${nm}에게 약을 먹였습니다. 건강이 회복됩니다.`, back(me));
    }
    if (a0 === 'call') {
      if (a.recall === s.day) { delete a.recall; F.save(s); return ok(`${nm}${josa(nm, '을', '를')} 다시 내보냅니다.`, back(me)); }
      if (a.pers === 'stubborn' && R01(a.id, s.day, s.minutes, 'call') < .5) return fail(`${nm}${josa(nm, '은', '는')} 고집을 부리며 오지 않습니다. 잠시 뒤에 다시 불러 보세요.`);
      a.recall = s.day; pop(a, '♪', '#5b7fae'); F.save(s); return ok(`${nm}${josa(nm, '을', '를')} 축사로 불러들였습니다.`, back(me));
    }
    if (a0 === 'breed') {
      const b = byId(s, y); if (!b || b === a || b.kind !== a.kind) return fail('같은 종류의 짝을 골라 주세요.');
      if (!GEST[a.kind]) return fail('이 동물은 수정란으로 늘립니다. 닭장의 부화기를 쓰세요.');
      if (stage(s, a) < 2 || stage(s, b) < 2) return fail('다 자란 동물끼리만 짝을 지을 수 있습니다.');
      if (a.preg || b.preg) return fail('이미 새끼를 가졌습니다.');
      if (a.love < 60 || b.love < 60) return fail('두 동물 모두 애정이 60(하트 3칸) 이상이어야 합니다.');
      if (a.sick || b.sick) return fail('아픈 동물은 쉬게 해 주세요.');
      if (room(s, home(a)) <= 0) return fail(`${BUILDINGS[home(a)].name}에 새끼가 지낼 자리가 없습니다.`);
      a.preg = { due: s.day + GEST[a.kind], with: b.id }; pop(a); pop(b); F.save(s);
      r.log.unshift({ d: s.day, t: `${label(s, a)} × ${label(s, b)} · ${GEST[a.kind]}일 뒤 출산 예정`, id: a.id }); r.log.length = Math.min(r.log.length, 40);
      return ok(`${label(s, a)}${josa(label(s, a), '이', '가')} 새끼를 가졌습니다. ${GEST[a.kind]}일 뒤에 태어납니다.`, back(me));
    }
    return fail('알 수 없는 동작입니다.');
  }

  // 특수 의뢰(희귀 품종 해금)
  const REQS = [
    { id: 'black_hen', unlock: 'hen:black', title: '검은 닭을 구해 주세요', who: '타나카', cost: { egg_prime: 10 }, text: '특상 달걀 10개를 보내면 검은 닭을 들일 수 있습니다.' },
    { id: 'black_sheep', unlock: 'sheep:black', title: '검은 양털이 필요해', who: '니나', cost: { wool_prime: 6 }, text: '특상 양털 6개를 보내면 검은 양을 들일 수 있습니다.' },
    { id: 'white_horse', unlock: 'horse:white', title: '백작가의 백마', who: '시엘', cost: { horse_hair: 8 }, gold: 2000, text: `말총 8개와 ${window.coin(2000)}을 내면 백마를 들일 수 있습니다.` }
  ];
  function request(s, r, id, back) {
    const q = REQS.find(x => x.id === id); if (!q) return fail('알 수 없는 의뢰입니다.');
    if (r.unlock[q.unlock]) return fail('이미 해금했습니다.');
    if (!Object.entries(q.cost).every(([k, n]) => F.owned(s, k) >= n) || s.gold < num(q.gold)) return fail(q.text);
    for (const [k, n] of Object.entries(q.cost)) F.removeItem(s, k, n); s.gold -= num(q.gold);
    r.unlock[q.unlock] = s.day; r.req[q.id] = s.day; F.save(s);
    const [kind, br] = q.unlock.split(':');
    return ok(`의뢰 완료! 이제 ${BREEDS[kind][br][0]}${josa(BREEDS[kind][br][0], '을', '를')} 들일 수 있습니다.`, back());
  }

  // 품평회(계절마다 18일)
  const FAIR_DAY = 18;
  const fairKey = s => { const g = F.getSeason(s); return `${g.year}-${g.index}`; };
  const isFair = s => F.getSeason(s).day === FAIR_DAY;
  const fairScore = (s, a) => Math.round(a.love * .25 + a.hap * .2 + a.hp * .15 + a.ab * 20 + breedOf(a)[3] + (a.coat === RARE_COAT[a.kind] ? 5 : 0) + Math.min(10, a.ribbons * 2));
  const RIVALS = ['로즈 부인의', '마을 농부의', '이웃 저택의', '목사관의'];
  function fairEnter(s, r, id, back) {
    if (!isFair(s)) return fail(`품평회는 계절마다 ${FAIR_DAY}일에 열립니다.`);
    if (s.minutes < 540 || s.minutes > 1020) return fail('품평회는 오전 9시부터 오후 5시까지 열립니다.');
    const key = fairKey(s); if (r.fair[key]) return fail('이번 품평회에는 이미 나갔습니다.');
    const a = byId(s, id); if (!a || stage(s, a) < 2) return fail('다 자란 동물만 나갈 수 있습니다.'); if (a.sick) return fail('아픈 동물은 나갈 수 없습니다.');
    const me = fairScore(s, a), rivals = RIVALS.slice(0, 3).map((n, i) => ({ n, sc: 55 + hash(key, i, 'rv') % 35 + Math.floor(F.getSeason(s).year * 3) }));
    const rank = 1 + rivals.filter(x => x.sc > me).length, prize = [0, 800, 300, 120, 0][rank];
    s.gold += prize; r.fair[key] = { id: a.id, name: label(s, a), kind: a.kind, rank, score: me, d: s.day };
    if (rank === 1) { a.ribbons++; a.champ = s.day; a.love = clamp(a.love + 10); }
    F.save(s); pop(a, rank === 1 ? '🏆' : '★', '#d9a441');
    return ok(rank === 1 ? `🏆 품평회 우승! ${label(s, a)} (점수 ${me}) · 상금 ${coin(prize)}. 우승 동물은 앞으로 더 좋은 산물을 냅니다.` : `품평회 ${rank}등 · ${label(s, a)} (점수 ${me})${prize ? ` · 상금 ${coin(prize)}` : ''}`, { ...back(), improved: rank === 1 });
  }

  // ---------- 화면 ----------
  // 목장 설비 값(2026-12-19: 돈이 쉽게 모여 크게 올림. 전: 부화기 300 · 급수기 900 · 수집기 2,400)
  const RANCH_BUILD = { incubator: ['부화기', 1800, { timber: 40, iron: 10 }, 'coop'], waterer: ['자동 급수기', 6000, { iron: 30, stone: 60 }, 'coop'], collector: ['자동 수집기', 15000, { iron: 50, timber: 80, dark_iron: 5 }, 'barn'] };
  const buildTag = x => { const B = RANCH_BUILD[x]; return `${B[0]} · ${window.priceTag(B[1])} · ${Object.entries(B[2]).map(([k, n]) => `${I[k].name} ${n}`).join(' · ')}`; };
  // 막대: 왼쪽에 이름, 오른쪽에 수치. 35 아래로 떨어지면 붉게 바뀐다.
  const bar = (v, col, t) => { v = Math.max(0, Math.min(100, Math.round(num(v)))); return `<span class="rk-bar${v < 35 ? ' low' : ''}" title="${t} ${v}"><i style="width:${v}%;background:${v < 35 ? '#d9614f' : col}"></i><em>${t}</em><b>${v}</b></span>`; };
  // 오늘 돌봄 표시: 한 일은 초록 ✓, 남은 일은 붉은 테두리.
  const todo = (done, t) => `<b class="rk-todo ${done ? 'done' : 'need'}">${done ? '✓' : '!'} ${t}</b>`;
  const pips = (n, cap) => `<span class="rk-pips" aria-label="${n}/${cap}마리">${Array.from({ length: cap }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const hearts = v => `<span class="animal-hearts">${'♥'.repeat(Math.floor(v / 20))}<i>${'♥'.repeat(5 - Math.floor(v / 20))}</i></span>`;
  function animalCard(s, r, a, icon) {
    const sg = stage(s, a), pl = plan(s, a, r), out = pl && s.minutes >= pl[0] && s.minutes <= pl[1];
    const chips = [a.sick ? '<b class="rk-chip bad">아픔</b>' : '', a.preg ? `<b class="rk-chip">출산 D-${Math.max(0, a.preg.due - s.day)}</b>` : '', a.ready ? '<b class="rk-chip ok">거둘 것 있음</b>' : '', !a.name ? '<b class="rk-chip warn">이름 짓기</b>' : '', a.champ ? '<b class="rk-chip gold">🏆 우승</b>' : '', `<b class="rk-chip ${out ? 'ok' : ''}">${out ? '방목 중' : '축사 안'}</b>`].join('');
    const care = `<div class="rk-care">${todo(a.fedDay === s.day, '먹이')}${todo(watered(s, r, home(a)), '물')}${todo(a.pettedDay === s.day, '쓰다듬기')}</div>`;
    return `<article class="rk-card${a.sick ? ' sick' : ''}"><div class="rk-top"><span class="rk-ico">${icon(A[a.kind].product)}</span><div><b>${esc(label(s, a))}</b><small>${breedOf(a)[0]} · ${COATS[a.coat][0]} 털 · ${PERS[a.pers][0]} · ${STAGE_NAME[a.kind][sg]} ${age(s, a)}일째</small></div>${hearts(a.love)}</div>
      ${care}
      <div class="rk-bars">${bar(a.full, '#c99a5e', '포만')}${bar(a.hap, '#e2b04a', '행복')}${bar(a.hp, '#6fae5a', '건강')}</div>
      <div class="rk-chips">${chips}</div><button class="small-btn" data-content="rch:open:${a.id}">돌보기</button></article>`;
  }
  function housePanel(s, r, h, icon) {
    if (!r[h]) return `<p class="rk-note">${BUILDINGS[h].name}${josa(BUILDINGS[h].name, '을', '를')} 아직 짓지 않았습니다. 일지의 목장 탭에서 지을 수 있습니다.</p>`;
    const loot = r.loot[h].length, list = inHome(s, h);
    const buy = Object.entries(A).filter(([, b]) => b.home === h).map(([kind, b]) => Object.entries(BREEDS[kind] || {}).map(([br, d]) => {
      const lock = d[4] && !r.unlock[`${kind}:${br}`];
      return `<button class="small-btn" data-content="rch:buy:${kind}:${br}" ${lock || room(s, h) <= 0 || s.gold < Math.round(b.price * d[2]) ? 'disabled' : ''} title="${lock ? '번식이나 특수 의뢰로 해금' : ''}">${lock ? '🔒 ' : ''}${d[0]} · ${window.priceTag(b.price * d[2])}</button>`; }).join('')).join('');
    const inc = h === 'coop' ? (r.hasIncubator ? (r.incubator ? `<p>부화기: ${I[r.incubator.egg]?.name || '알'} · ${Math.max(0, r.incubator.due - s.day)}일 뒤 부화</p>` : `<p>부화기: 비어 있음 ${Object.keys(HATCH).map(e => `<button class="small-btn" data-content="rch:incubate:${e}" ${num(s.inventory[e]) ? '' : 'disabled'}>${I[e].name} 넣기 (${num(s.inventory[e])})</button>`).join('')}</p>`) : `<button class="small-btn" data-content="rch:build:incubator">${buildTag('incubator').replace('부화기', '부화기 설치')}</button>`) : '';
    const fedN = list.filter(a => a.fedDay === s.day).length, wet = watered(s, r, h);
    const tile = (t, v, cls = '') => `<div class="rk-tile ${cls}"><small>${t}</small><b>${v}</b></div>`;
    return `<div class="rk-house"><div class="rk-row"><b>${BUILDINGS[h].name}</b><small>${list.length}/${CAP[h]}마리${pendingBirths(s, h) ? ` · 곧 태어날 새끼 ${pendingBirths(s, h)}` : ''}</small>${pips(list.length, CAP[h])}
      <button class="small-btn" data-content="rch:door:${h}">${r.doors[h] ? '문 닫기' : '문 열기'}</button></div>
      <div class="rk-tiles">${tile('먹이', list.length ? `${fedN} / ${list.length}` : '—', list.length && fedN < list.length ? 'need' : 'done')}${tile('물통', wet ? (r.waterer ? '자동' : '가득') : '비었음', wet ? 'done' : 'need')}${tile('거둘 것', loot ? loot + '개' : '없음', loot ? 'ready' : '')}${tile('문', r.doors[h] ? '열림 · 방목' : '닫힘', '')}</div>
      <p class="rk-note">뒤뜰 울타리 안에서 먹이통·물통·묵은 짚은 우클릭(X), 알과 깃털은 좌클릭(C)으로 돌보세요. 터치 화면에서는 대상을 누르세요.</p>
      <p class="rk-note">문이 열려 있으면 낮에 울타리 안 목초지로 나와 풀을 뜯습니다(3시간 넘게 방목하면 먹이를 먹은 것으로 칩니다). 비·폭풍이 오면 들어가고 저녁에는 스스로 돌아옵니다.</p>
      <div class="rk-bars">${bar(r.clean[h], '#8fb0c8', '청결')}</div>
      <div class="rk-acts"><button class="small-btn" data-content="rch:clean:${h}" ${r.clean[h] >= 100 ? 'disabled' : ''}>축사 청소 (기력 ${F.ACTION_RP})</button>
        <button class="small-btn" data-content="rch:water:${h}" ${watered(s, r, h) ? 'disabled' : ''}>${watered(s, r, h) ? (r.waterer ? '자동 급수 중' : '물통 가득') : '물통 채우기'}</button>
        <button class="small-btn" data-content="rch:collect:${h}" ${loot ? '' : 'disabled'}>${h === 'coop' ? '달걀 줍기' : '산물 줍기'} (${loot})</button></div>
      ${inc}<div class="rk-buy"><small>동물 들이기</small>${buy}</div></div>`;
  }
  function ranchPanel(s, icon, only) {
    const r = st(s); r.openPanel = only ? 'ranch-' + only : 'ranch';
    const tab = r.tab || 'animals', T0 = (id, t) => `<button class="fe-tool${tab === id ? ' on' : ''}" data-content="rch:tab:${id}">${t}</button>`;
    let body = '';
    if (tab === 'animals') {
      const list = r.animals.filter(a => !only || home(a) === only);
      body = list.length ? `<div class="rk-grid">${list.map(a => animalCard(s, r, a, icon)).join('')}</div>` : '<p class="rk-note">아직 동물이 없습니다. 축사 탭에서 들일 수 있습니다.</p>';
    } else if (tab === 'house') {
      body = (only ? [only] : ['coop', 'barn']).map(h => housePanel(s, r, h, icon)).join('') +
        `<div class="rk-house"><b>자동화</b><p class="rk-note">반복 일을 줄여 줍니다.</p><div class="rk-acts">
          ${r.feeder ? '<span class="rk-chip ok">자동 먹이통 있음</span>' : '<span class="rk-chip">자동 먹이통 · 일지 목장 탭에서 설치</span>'}
          ${r.waterer ? '<span class="rk-chip ok">자동 급수기 있음</span>' : `<button class="small-btn" data-content="rch:build:waterer">${buildTag('waterer')}</button>`}
          ${r.collector ? '<span class="rk-chip ok">자동 수집기 있음</span>' : `<button class="small-btn" data-content="rch:build:collector">${buildTag('collector')}</button>`}</div></div>`;
    } else if (tab === 'family') {
      const preg = r.animals.filter(a => a.preg);
      body = `<p class="rk-note">큰 동물(소·양·염소·돼지·말·토끼)은 애정 60 이상인 어른 둘을 짝지어 줍니다(돌보기 창). 닭·오리는 수정란을 부화기에 넣습니다. 새끼는 부모의 품종·털색·생산 능력 일부를 물려받고, 드물게 희귀한 털색이 나옵니다.</p>
        ${preg.length ? `<div class="rk-chips">${preg.map(a => `<b class="rk-chip">${esc(label(s, a))} 출산 D-${Math.max(0, a.preg.due - s.day)}</b>`).join('')}</div>` : ''}
        <h3 class="book-heading">가계도</h3><div class="rk-tree">${r.animals.filter(a => !a.par.length || !a.par.some(p => byId(s, p))).map(a => tree(s, a, 0)).join('')}</div>
        <h3 class="book-heading">번식 기록</h3><ul class="rk-log">${r.log.slice(0, 15).map(l => `<li>${l.d}일 · ${esc(l.t)}</li>`).join('') || '<li>아직 기록이 없습니다.</li>'}</ul>`;
    } else {
      const g = F.getSeason(s), key = fairKey(s), done = r.fair[key], adults = r.animals.filter(a => stage(s, a) === 2 && !a.sick);
      body = `<div class="rk-house"><b>동물 품평회</b><p class="rk-note">계절마다 ${FAIR_DAY}일 오전 9시~오후 5시. 애정·행복·건강·생산 능력·품종·털색으로 점수를 매깁니다. 우승하면 상금과 리본을 받고, 우승 동물은 앞으로 더 좋은 산물을 냅니다.</p>
        ${isFair(s) ? (done ? `<p>이번 품평회: ${esc(done.name)} · ${done.rank}등 (점수 ${done.score})</p>` : `<div class="rk-acts">${adults.map(a => `<button class="small-btn" data-content="rch:fair:${a.id}">${esc(label(s, a))} 내보내기 · 예상 ${fairScore(s, a)}점</button>`).join('') || '<span>나갈 수 있는 어른 동물이 없습니다.</span>'}</div>`) : `<p>다음 품평회: ${g.day < FAIR_DAY ? `${g.name} ${FAIR_DAY}일` : `다음 계절 ${FAIR_DAY}일`}</p>`}
        <ul class="rk-log">${Object.values(r.fair).sort((a, b) => b.d - a.d).slice(0, 8).map(f => `<li>${f.d}일 · ${esc(f.name)} · ${f.rank}등${f.rank === 1 ? ' 🏆' : ''}</li>`).join('')}</ul></div>
        <div class="rk-house"><b>특수 의뢰 · 희귀 품종</b>${REQS.map(q => `<div class="rk-row"><div><b>${q.title}</b><small>${q.who} · ${q.text}</small></div>${r.unlock[q.unlock] ? '<span class="rk-chip ok">해금</span>' : `<button class="small-btn" data-content="rch:req:${q.id}">납품</button>`}</div>`).join('')}</div>`;
    }
    return `<div class="rk-wrap"><div class="fe-tools">${T0('animals', '동물')}${T0('house', '축사')}${T0('family', '번식·가계도')}${T0('fair', '품평회·의뢰')}</div>${body}</div>`;
  }
  function tree(s, a, d) {
    const kids = a.kids.map(id => byId(s, id)).filter(Boolean);
    return `<div class="rk-node" style="--d:${d}"><span>${esc(label(s, a))}<small>${breedOf(a)[0]} · ${COATS[a.coat][0]}</small></span>${kids.length && d < 4 ? `<div class="rk-kids">${kids.map(k => tree(s, k, d + 1)).join('')}</div>` : ''}</div>`;
  }
  function animalPanel(s, icon, a) {
    const r = st(s), sg = stage(s, a), q = quality(s, a, r), need = TOOL[a.kind], par = a.par.map(id => byId(s, id)), kids = a.kids.map(id => byId(s, id)).filter(Boolean);
    const mates = GEST[a.kind] && sg === 2 && !a.preg ? r.animals.filter(b => b !== a && b.kind === a.kind && stage(s, b) === 2 && !b.preg) : [];
    const pl = plan(s, a, r);
    return `<div class="rk-wrap"><div class="rk-top big"><span class="rk-ico">${icon(A[a.kind].product)}</span><div>
        <b>${esc(label(s, a))}</b><small>${A[a.kind].name} · ${breedOf(a)[0]} · ${COATS[a.coat][0]} 털 · ${STAGE_NAME[a.kind][sg]} · ${age(s, a)}일째(생일 ${F.getSeason({ day: a.born }).name} ${F.getSeason({ day: a.born }).day}일)</small>
        <small>성격 <b>${PERS[a.pers][0]}</b> — ${PERS[a.pers][1]}</small></div>${hearts(a.love)}</div>
      ${!a.name ? `<div class="rk-name"><input data-rk-name="${a.id}" maxlength="10" placeholder="이름을 지어 주세요"><button class="small-btn" data-rk-go="${a.id}">이름 짓기</button></div>` : ''}
      <div class="rk-bars">${bar(a.full, '#c99a5e', '포만')}${bar(a.hap, '#e2b04a', '행복')}${bar(a.hp, '#6fae5a', '건강')}${bar(a.love, '#e2596e', '애정')}</div>
      <p class="rk-note">생산 능력 ${Math.round(a.ab * 100)}% · 지금 돌봄이면 산물 품질 <b>${QN[q.q]}</b>(${q.score}점)${sg < 2 ? ' · 다 자라면 산물을 냅니다' : ''} · ${pl ? `오늘 ${Math.floor(pl[0] / 60)}시쯤 나와 ${Math.floor(pl[1] / 60)}시쯤 들어감` : '오늘은 축사 안'}${a.ribbons ? ` · 리본 ${a.ribbons}개` : ''}</p>
      <div class="rk-acts">
        <button class="small-btn" data-content="rch:pet:${a.id}" ${a.pettedDay === s.day ? 'disabled' : ''}>쓰다듬기</button>
        <button class="small-btn" data-content="rch:brush:${a.id}" ${a.brushDay === s.day ? 'disabled' : ''}>빗질하기${num(s.inventory.animal_brush) ? '' : ' (빗 필요)'}</button>
        <button class="small-btn" data-content="rch:feed:${a.id}" ${a.fedDay === s.day ? 'disabled' : ''}>먹이 주기 (식물 섬유)</button>
        <button class="small-btn" data-content="rch:treat:${a.id}" ${a.treatDay === s.day ? 'disabled' : ''}>간식 주기</button>
        ${a.ready && !LOOT_KINDS.has(a.kind) ? `<button class="primary" data-content="rch:take:${a.id}">${TOOL_VERB[need] || '거두기'} · ${F.inventoryText(countProducts(a.ready))}</button>` : ''}
        ${a.sick || a.hp < 80 ? `<button class="small-btn" data-content="rch:heal:${a.id}">약 먹이기 (${num(s.inventory.animal_medicine)})</button>` : ''}
        <button class="small-btn" data-content="rch:call:${a.id}">${a.recall === s.day ? '다시 내보내기' : '축사로 불러들이기'}</button></div>
      ${mates.length ? `<div class="rk-acts"><small>짝짓기(애정 60 이상)</small>${mates.map(b => `<button class="small-btn" data-content="rch:breed:${a.id}:${b.id}" ${a.love >= 60 && b.love >= 60 ? '' : 'disabled'}>${esc(label(s, b))}와</button>`).join('')}</div>` : ''}
      ${a.preg ? `<p class="rk-note">새끼를 가졌습니다 · ${Math.max(0, a.preg.due - s.day)}일 뒤 출산</p>` : ''}
      <p class="rk-note">부모: ${par.length ? par.map(p => p ? esc(label(s, p)) : '(떠남)').join(' · ') : '목장에 온 동물'} · 자식: ${kids.length ? kids.map(k => esc(label(s, k))).join(' · ') : '없음'}</p></div>`;
  }

  const basePanel = G.panel;
  G.panel = (s, id, icon) => {
    if (id === 'ranch' || id === 'ranch-coop' || id === 'ranch-barn') { const only = id.slice(6) || null; return { title: only ? `${BUILDINGS[only].name} · 목장 관리` : '목장 관리', html: ranchPanel(s, icon, only) }; }
    if (/^animal-/.test(id)) { const a = byId(s, id.slice(7)); if (!a) return null; st(s).openPanel = id; return { title: `${label(s, a)} 돌보기`, html: animalPanel(s, icon, a) }; }
    return basePanel?.(s, id, icon);
  };
  const baseMounted = G.panelMounted;
  G.panelMounted = (box, s, id, refresh) => {
    baseMounted?.(box, s, id, refresh);
    const input = box.querySelector('[data-rk-name]'); if (!input) return;
    input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go(); });
    const go = () => { const a = byId(s, input.dataset.rkName), n = input.value.trim().slice(0, 10); if (!a || !n) return; if (st(s).animals.some(x => x !== a && x.name === n)) { window.GardenScene?.toast?.('같은 이름의 동물이 있습니다.', 'error'); return; } a.name = n; F.save(s); window.GardenScene?.toast?.(`‘${n}’라고 이름을 지었습니다.`, 'good'); refresh?.(); };
    box.querySelector('[data-rk-go]')?.addEventListener('click', go);
  };
  // 쓰다듬기(기존 ranchAct) 위에 하트 효과
  const baseRanchAct = G.ranchAct;
  G.ranchAct = (s, key, arg) => { const r = baseRanchAct(s, key, arg); if (r.ok && key === 'pet') { const a = st(s).animals[num(arg)]; if (a) pop(a); } return r; };
  G.extend({
    ensure(c, s) { if (s) st(s); },
    layers: careLayers,
    actions: { rch: (s, a, b, c) => a === 'open' ? (byId(s, b) ? ok('', { panel: 'animal-' + b }) : fail('동물을 찾을 수 없습니다.')) : act(s, a, b, c) }
  });

  window.GardenRanch = { careSpots, pose, draw, overnight, beforeSleep, st, stage, plan, poseAt, quality, child, BREEDS, PERS, COATS, CAP, label, fairScore, REQS, isFair, FAIR_DAY, act };
})();

// 닭장과 외양간은 스네이크가 지어 준다: 돈과 재료를 스네이크에게 건네면 그 자리에서 짓는다(일지의 목장 화면에는 필요한 것만 보인다).
(() => {
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G?.extend || !G.BUILDINGS) return;
  const I = F.ITEMS, num = v => +v || 0;
  const START = {
    coop: ['받았어. 지금 지을게. 피니는 저기 서 있어, 라고 오스카가 말했어.', '피니안|저도 도울게요! 기둥 들까요?', '피니가 들면 기둥이 부러지니까 보기만 하래, 라고 에밀리가 말했어.'],
    barn: ['받았어. 외양간도 지금 지을게, 라고 단이 말했어.', '피니안|이번에는 지붕이라도 들게요!', '지붕은 들지 말고 그냥 서 있으래, 라고 에밀리가 말했어.']
  };
  const DONE = {
    coop: ['다 됐어. 못은 키츠가 물어다 줬어, 라고 워즈워스가 말했어.', '피니안|우와, 진짜 닭장이다! 스네이크 씨, 저보다 빨라요!', '……이제 닭을 들이면 돼, 라고 오스카가 말했어.'],
    barn: ['다 됐어. 기둥은 웹스터가 재 줬어, 라고 단이 말했어.', '피니안|우와, 소가 들어가도 되겠어요!', '소보다 피니가 먼저 들어가지는 말래, 라고 괴테가 말했어.']
  };
  const SITE = { coop: [26.5, 32.6], barn: [34.1, 32.6] };   // content.js SITES의 문 앞
  const need = (s, b) => [`${window.coin(b.price)} (지금 ${window.coin(Math.floor(s.gold))})`, ...Object.entries(b.cost || {}).map(([k, n]) => `${I[k]?.name || k} ${Math.min(n, num(s.inventory[k]))}/${n}`)].join(', ');
  G.extend({
    scenes(s, npc) {
      if (npc !== 'snake') return [];
      const r = s.content?.ranch || {};
      return Object.entries(G.BUILDINGS).filter(([id, b]) => !r[id] && b.unlock(s)).map(([id, b]) => {
        const can = s.gold >= b.price && Object.entries(b.cost || {}).every(([k, n]) => num(s.inventory[k]) >= n);
        return { title: `${b.name} 짓기 · 재료 건네기`, mark: can ? '!' : '', start: () => {
          if (!can) return { ok: true, text: '', sceneTitle: `${b.name} 짓기`, lines: [`아직 모자라. ${need(s, b)}. 다 모이면 가져와, 라고 에밀리가 말했어.`] };
          // 짓는 장면은 game.js의 playBuild가 맡는다(어두워짐 → 망치 소리 → 목장 터에서 완성).
          return { ok: true, text: '', sceneTitle: `${b.name} 짓기`, lines: START[id] || [], build: { id, title: `${b.name} 짓기`, door: SITE[id] || [26.5, 32.6], lines: DONE[id] || [] } };
        } };
      });
    }
  });
})();
