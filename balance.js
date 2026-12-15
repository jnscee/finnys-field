// 균형 조정을 한곳에 모은다. 다른 파일의 값은 그대로 두고, 여기서 덮어쓴다(되돌리려면 이 파일만 고치면 된다).
// fields.js 뒤(특상품이 만들어진 뒤)에 불러야 한다.
(() => {
  const F = window.FarmModel; if (!F) return;
  const I = F.ITEMS, C = F.CROPS, R = F.RECIPES, penny = n => Math.ceil(n);   // 값은 ${window.coin(1)} 단위로 올린다

  /* 1. 작물 출하가
     한 칸에서 한 계절(28일) 동안 버는 돈을 하루로 나눠 견주었다.
     고치기 전: 사철 작물인 딸기(29.6)·백딸기(37.9)가 계절 작물(9~19)을 크게 앞서서, 계절 작물을 심을 이유가 없었다.
     고친 뒤: 사철 기본 작물 10~16, 계절 작물 14~21, 딸기 약 21, 백딸기 약 33. */
  // (예전 파딩 단위 시절의 값. 아래 「경제는 스타듀밸리를 기준으로」에서 최종 값으로 다시 맞춘다.)
  const SELL = { turnip: 40, rose: 120, strawberry: 48, white_strawberry: 112, pea: 64, blueberry: 56, tomato: 72, corn: 100, pumpkin: 280, eggplant: 88, sweet_potato: 128, sprouts: 60, leek: 116, spinach: 60,
    garlic: 60, tulip: 40, cauliflower: 175, rhubarb: 220, wheat: 25, hot_pepper: 40, sunflower: 80, hops: 25, melon: 250, beet: 100, grape: 80, cranberry: 130 };
  for (const [id, sell] of Object.entries(SELL)) if (C[id] && I[id]) { C[id].sell = sell; I[id].sell = sell; }
  for (const id of Object.keys(C)) if (I[id + '_prime']) I[id + '_prime'].sell = Math.round(I[id].sell * 1.6);   // 특상품은 1.6배

  /* 2. 요리와 가공품
     고치기 전: 허브차·채소 수프·도시락·딸기잼 등 열 가지는 만들면 재료 값보다 싸졌다.
     고친 뒤: 요리는 재료 값의 1.12배 + 기력 값, 저장고 가공품은 1.25배보다 싸지 않게 한다.
     상점에서도 파는 음식은 사서 되파는 장사가 되지 않도록 판매가의 1.5배 이상으로 값을 올린다. */
  for (let pass = 0; pass < 3; pass++) for (const r of Object.values(R)) {         // 요리가 다른 요리의 재료일 수 있어 여러 번 돈다
    const out = Object.keys(r.output || {}); if (out.length !== 1 || !I[out[0]] || !r.ingredients) continue;
    const item = I[out[0]], n = r.output[out[0]] || 1;
    const cost = Object.entries(r.ingredients).reduce((a, [k, q]) => a + (I[k]?.sell || 0) * q, 0);
    const floor = penny((cost * (item.type === 'goods' ? 1.25 : 1.12) + (r.priceWeight ?? r.rp ?? 0) * 2) / n);
    if ((item.sell || 0) < floor) item.sell = floor;
    if (item.price && item.price < item.sell * 1.5) item.price = penny(item.sell * 1.5);
  }

  /* 2-1. (예전) 당대 물가에 맞춘 값. 단위가 파딩이던 시절의 기록이며, 맨 아래 스타듀밸리 기준 값이 덮어쓴다.
     1888년 런던의 주급 1기니 가계부(The Nineteenth Century, 1888)를 기준으로 삼았다:
     빵 열 덩이 2s 3½d(한 덩이 약 2¾d), 버터 1파운드 1s, 우유 하루 1½d, 차 반 파운드 1s.
     게임의 물건 하나는 "한 묶음"이다: 빵 한 덩이 3d, 달걀 여섯 알 6d, 우유 한 들통(1갤런) 1s.
     가축은 실제 값대로 하면 본전을 찾을 수 없어, 놀이가 되는 선에서 낮췄다. */
  const G = window.GardenContent;
  const set = (id, sell, price) => { if (!I[id]) return; I[id].sell = sell; if (price) I[id].price = price; };
  set('bread', 4, 12); set('egg', 24); set('large_egg', 36); set('milk', 48); set('large_milk', 72);
  for (const [id, price] of Object.entries({ hen: 168, cow: 1440, sheep: 1200 })) if (G?.ANIMALS?.[id]) G.ANIMALS[id].price = price;
  for (const [id, price] of Object.entries({ coop: 1500, barn: 3000 })) if (G?.BUILDINGS?.[id]) G.BUILDINGS[id].price = price;   // 스타듀밸리 규모
  // 달걀·우유 값이 내렸으니, 그것으로 만드는 것도 재료 값에서 다시 셈한다(그대로 두면 가공만 해도 값이 몇 배가 된다).
  const worth = list => Object.entries(list || {}).reduce((a, [k, q]) => a + (I[k]?.sell || 0) * q, 0);
  for (const id of ['herb_omelet', 'cheese', 'carrot_cake', 'chai']) { const r = R[id], out = r && Object.keys(r.output)[0]; if (out && I[out]) I[out].sell = penny(worth(r.ingredients) * 1.12 + (r.priceWeight ?? r.rp ?? 0) * 2); }
  for (const row of G?.PROCESS || []) { const [id, , days, input, output] = row, out = Object.keys(output || {})[0]; if (['butter', 'aged'].includes(id) && I[out]) I[out].sell = penny(worth(input) * (id === 'aged' ? 2.1 : 1.25) / (output[out] || 1)); }   // 닷새 묵힌 치즈는 값이 두 배쯤

  /* 3. 깊은 숲과 폐허의 정예
     체력 배수를 그대로 곱하면 14번 넘게 때려야 해서, 늘어나는 체력에 상한(+110)을 둔다. after.js가 이 값을 읽는다. */
  /* 오래 가지고 노는 속도: 시설과 도구에 드는 재료와 돈을 두 배로. */
  if (G?.BUILDINGS?.coop) G.BUILDINGS.coop.cost = { timber: 120, stone: 60 };
  if (G?.BUILDINGS?.barn) G.BUILDINGS.barn.cost = { timber: 200, stone: 120, iron: 15 };
  // 가방은 메이린이 꿰매 준다: 돈보다 재료(실이 될 식물 섬유, 버클용 철, 가죽 대신 덧댈 양털실)를 요구한다. 두 번째 확장은 두 배.
  if (F.UPGRADES.satchel) Object.assign(F.UPGRADES.satchel, { cost: 3000, materials: { fiber: 50, iron: 3 },   /* 2026-12-15: 120 → 3,000(둘째 단계 6,000). 닷새 만에 40칸이 되던 것을 한 계절쯤 걸리게. */ description: '메이린이 안주머니를 덧대 가방을 10칸씩, 최대 40칸까지 늘려 줍니다.' });
  for (const u of Object.values(F.UPGRADES || {})) { if (u.id === 'satchel') continue; u.cost = Math.round(u.cost * 5 / 10) * 10; for (const k of Object.keys(u.materials || {})) u.materials[k] *= 2; if (!u.materials.iron) u.materials.iron = 2; }   // 처음 값의 5배(=두 배에서 다시 2.5배), 모두 철이 든다
  /* 스타듀밸리를 기준으로 맞춘 작물: [재배 일수, 다시 열리는 간격, 씨앗값, 판매가] */
  const STARDEW = {
    turnip: [4, 0, 20, 35], carrot: [3, 0, 20, 35], potato: [6, 0, 50, 80], herb: [4, 0, 20, 30],
    strawberry: [8, 4, 100, 120], white_strawberry: [10, 4, 150, 180], rose: [12, 0, 200, 290],
    pea: [10, 3, 60, 40], tomato: [11, 4, 50, 60], blueberry: [13, 4, 80, 50], corn: [14, 4, 150, 50],
    pumpkin: [13, 0, 100, 320], eggplant: [5, 5, 20, 60], sweet_potato: [10, 0, 60, 160],
    spinach: [6, 0, 70, 110], leek: [6, 0, 60, 100], sprouts: [4, 3, 50, 50]
  };
  for (const [id, [days, regrow, price, sell]] of Object.entries(STARDEW)) {
    const crop = C[id], seed = I[id + '_seed']; if (!crop || !I[id]) continue;
    crop.days = days; if (regrow) crop.regrow = regrow; else delete crop.regrow; crop.sell = sell; I[id].sell = sell;
    if (seed) { seed.price = price; crop.price = price; seed.sell = Math.floor(price / 2); seed.description = (seed.description || '').replace(/\d+일 재배합니다/, days + '일 재배합니다').replace(/수확 후 \d+일마다/, '수확 후 ' + regrow + '일마다'); }
    if (I[id + '_prime']) I[id + '_prime'].sell = Math.round(sell * 1.25);   // 스타듀밸리의 은별 품질
  }
  /* 의뢰 난이도를 조금 올린다(튜토리얼인 밭 준비·순무 납품과 이야기에 묶인 백딸기 시험 재배는 그대로). */
  const HARDER = {
    gardenExtension: [{ timber: 40, stone: 25, fiber: 30 }, '목재 40 · 돌 25 · 식물 섬유 30을 모아 남쪽 채소밭을 정비하세요.'],
    receptionFlowers: [{ rose: 6 }, '남쪽 화단에서 장미 6송이를 길러 응접실 꽃꽂이에 납품하세요.'],
    pantryDelivery: [{ carrot: 6, potato: 6 }, '주방에서 쓸 당근 6개와 감자 6개를 세바스찬에게 납품하세요.'],
    orchardStart: [{ timber: 60, stone: 40 }, '목재 60 · 돌 40을 모아 남쪽 과수원의 여섯 자리를 준비하세요.'],
    greenhouse: [{ timber: 150, stone: 100, iron: 10 }, `응접실의 꽃을 납품한 뒤 목재 150 · 돌 100 · 철 10과 수리비 ${window.coin(1000)}을 모아 온실을 복구하세요.`, 1000]
  };
  for (const [id, [costs, description, gold]] of Object.entries(HARDER)) if (F.QUESTS[id]) Object.assign(F.QUESTS[id], { costs, description, goldCost: gold || 0 });
  // 돈이 드는 의뢰(온실 수리비): 진행 표시와 완료 조건에 돈을 넣고, 완료할 때 뺀다.
  { const status = F.getQuestStatus, claim = F.claimQuest;
    F.getQuestStatus = (s, id) => { const st = status(s, id), g = F.QUESTS[id]?.goldCost; if (!g || st.claimed) return st;
      const enough = (+s.gold || 0) >= g, complete = st.complete && enough;
      return { ...st, complete, ready: complete && !st.claimed, status: st.status === 'ready' && !enough ? 'active' : st.status, progress: `${st.progress} · 수리비 ${window.coin(Math.min(g, Math.floor(+s.gold || 0)))}/${window.coin(g)}` }; };
    F.claimQuest = (s, id) => { const g = F.QUESTS[id]?.goldCost; if (g && !s.quests[id] && (+s.gold || 0) < g) return { ok: false, text: `수리비 ${window.coin(g)}이 필요합니다.` };
      const r = claim(s, id); if (r.ok && g) { s.gold -= g; F.save?.(s); } return r; }; }
  /* 스타듀밸리와 같은 철·수확량: 딸기는 봄(백딸기는 이야기에 쓰이므로 봄~가을), 옥수수는 여름·가을, 블루베리는 한 번에 3개, 해바라기 씨앗은 125파딩. */
  if (C.strawberry) C.strawberry.seasons = [0];
  if (C.white_strawberry) C.white_strawberry.seasons = [0, 1, 2];
  if (C.corn) C.corn.seasons = [1, 2];
  if (C.blueberry) C.blueberry.yield = 3;
  if (I.sunflower_seed) { I.sunflower_seed.price = 125; if (C.sunflower) C.sunflower.price = 125; }
  for (const id of ['strawberry', 'white_strawberry', 'corn', 'blueberry']) { const seed = I[id + '_seed'], cr = C[id]; if (!seed || !cr) continue;
    const when = cr.seasons ? cr.seasons.map(i => ['봄', '여름', '가을', '겨울'][i]).join('·') + '에 ' : '';
    seed.description = `${when}바깥 밭에서 물을 주고 ${cr.days}일 재배합니다.${cr.regrow ? ` 수확 후 ${cr.regrow}일마다 다시 자랍니다.` : ''}${cr.yield > 1 ? ` 한 번에 ${cr.yield}개씩 거둡니다.` : ''} 복구한 온실 밭에서는 계절과 상관없이 자랍니다.`; }
  /* 보상: 호감도 장면에서는 돈을 주지 않고(스타듀밸리의 하트 이벤트처럼), 손님 부탁의 돈은 물건 출하가와 같게. */
  for (const g of Object.values(G?.GUESTS || {})) {
    for (const bd of g.bonds || []) if (bd.reward?.gold) { delete bd.reward.gold; if (!bd.reward.items) bd.reward.items = { fertilizer: 2 }; }
    // 손님 부탁의 돈은 가져다준 물건의 출하가와 똑같다(손해도 이득도 없이, 친밀도와 이야기가 덤). 값이 바뀌어도 따라가도록 그때그때 계산한다.
    for (const rq of g.requests || []) if (rq.reward) { const extra = { ...(rq.reward.items || {}) }; Object.defineProperty(rq.reward, 'gold', { get: () => Math.max(0, worth(rq.want) - worth(extra)), enumerable: true, configurable: true }); }   // 덤 물건이 있으면 그 값만큼 돈을 빼서 합계를 출하가와 맞춘다
  }
  /* 적은 조금 단단하게: 체력·공격력 +15%. (숲에서는 큰 바위를 치우고 그루터기를 뽑을 때만 기력이 든다: debris.js, chop.js) */
  for (const m of Object.values(F.MAPS)) for (const e of m.spawns || []) { e.hp = Math.round(e.hp * 1.15); e.attack = Math.round(e.attack * 1.15); }

  /* 가격표와 저장 데이터는 기존 정수 단위를 공유한다.
     씨앗값과 작물 출하가는 위(STARDEW)에서 이미 맞췄다. 아래는 그 밖의 값이다. */
  const sv = (id, sell, price) => { if (!I[id]) return; if (sell != null) I[id].sell = sell; if (price != null) I[id].price = price; };
  // 시작: 500파딩, 순무 씨앗 15개(파스닙 자리)와 빵 3개. 다른 씨앗은 상점에서 산다.
  { const newGame = F.newGame; F.newGame = (...a) => { const st = newGame(...a); st.gold = F.START_BUDGET; st.inventory = { ...F.STARTER_TOOLS, turnip_seed: 15, bread: 3 }; F.cleanHotbar(st); return st; }; }
  // 재료: 섬유 1 · 목재 2 · 돌 2 · 철(철광석) 10
  sv('fiber', 1); sv('timber', 2); sv('stone', 2); sv('iron', 10);
  // 동물과 동물 산물: 닭 800 · 소 1500 · 양 8000 / 달걀 50 · 큰 달걀 95 · 우유 125 · 진한 우유 190 · 양털 340 · 치즈 230 · 숙성 치즈 345
  for (const [id, price] of Object.entries({ hen: 800, cow: 1500, sheep: 8000 })) if (G?.ANIMALS?.[id]) G.ANIMALS[id].price = price;
  sv('egg', 50); sv('large_egg', 95); sv('milk', 125); sv('large_milk', 190); sv('wool', 340); sv('cheese', 230); sv('aged_cheese', 345);
  // 건물: 닭장 4000 + 목재 300 + 돌 100 · 외양간 6000 + 목재 350 + 돌 150
  if (G?.BUILDINGS?.coop) Object.assign(G.BUILDINGS.coop, { price: 4000, cost: { timber: 300, stone: 100 } });
  if (G?.BUILDINGS?.barn) Object.assign(G.BUILDINGS.barn, { price: 6000, cost: { timber: 350, stone: 150 } });
  // 도구 개량(구리 단계): 2000 + 철 5, 두 번째는 두 배. 넓은 괭이·물뿌리개(금 단계) 10000 + 철 15. 가방: 2000(두 번째 4000) + 메이린의 재료.
  for (const u of Object.values(F.UPGRADES || {})) {
    if (u.id === 'satchel') { u.cost = 2000; continue; }
    if (/^wide/.test(u.id)) { u.cost = 10000; u.materials = { iron: 15 }; continue; }
    u.cost = 2000; u.materials = { ...u.materials, iron: 5 };
  }
  // 상점·음식: 빵 120(출하 60) · 채소 수프 220 · 허브차 100 · 도시락 300 · 퇴비 100 · 사과 묘목 4000 · 배 묘목 2000
  sv('bread', 60, 120); sv('soup', null, 220); sv('tea', null, 100); sv('lunch', null, 300); sv('fertilizer', 2, 100);
  sv('apple_sapling', null, 4000); sv('pear_sapling', null, 2000);
  // 1.8 과일나무 묘목: 체리 3400 · 살구 2000 · 복숭아 6000(스타듀밸리) · 자두 2500 · 무화과 4500
  sv('cherry_sapling', null, 3400); sv('apricot_sapling', null, 2000); sv('peach_sapling', null, 6000); sv('plum_sapling', null, 2500); sv('fig_sapling', null, 4500);
  // 물고기: 붕어(도미) 45 · 잉어 30 · 비단잉어(철갑상어) 200 · 미꾸라지(처브) 50 · 송어(무지개송어) 65 · 퍼치 55 · 메기 200 · 뱀장어 85
  for (const [id, v] of Object.entries({ crucian: 45, carp: 30, koi: 200, loach: 50, trout: 65, perch: 55, catfish: 200, eel: 85 })) sv(id, v);
  // 채집물: 산나물(고추냉이) 50 · 제비꽃(스위트피) 50 · 산딸기(블랙베리) 20 · 박하(민들레) 40 · 밤(헤이즐넛) 90 · 표고(버섯) 40 · 호랑가시 80 · 솔방울 20
  for (const [id, v] of Object.entries({ wild_greens: 50, violet: 50, raspberry: 20, mint: 40, chestnut: 90, mushroom: 40, holly: 80, pinecone: 20 })) sv(id, v);
  // 재료 값이 바뀌었으니 요리·가공품 값도 다시 셈한다(재료 값의 1.12배 + 기력 값보다 싸지 않게, 가공품은 1.25배).
  for (let pass = 0; pass < 3; pass++) for (const r of Object.values(R)) {
    const out = Object.keys(r.output || {}); if (out.length !== 1 || !I[out[0]] || !r.ingredients) continue;
    const item = I[out[0]], n = r.output[out[0]] || 1, cost = Object.entries(r.ingredients).reduce((a, [k, q]) => a + (I[k]?.sell || 0) * q, 0);
    const floor = penny((cost * (item.type === 'goods' ? 1.25 : 1.12) + (r.priceWeight ?? r.rp ?? 0) * 2) / n);
    if ((item.sell || 0) < floor) item.sell = floor;
    if (item.price && item.price < item.sell * 1.5) item.price = penny(item.sell * 1.5);
  }
  // 가공하면 오히려 손해이던 것: 재료값의 1.2배 안팎이 되게 올린다(버터 우유2 → 1개, 털실 양털2 → 2개, 염소 치즈 염소젖2 → 1개, 숙성 치즈 진한 우유2 → 1개).
  sv('butter', 300); sv('yarn', 410); sv('goat_cheese', 560); sv('aged_cheese', 460);
  // 값이 오른 버터·털실 등이 들어가는 요리를 다시 셈한다(재료값보다 싸지지 않게).
  for (let pass = 0; pass < 3; pass++) for (const r of Object.values(R)) {
    const out = Object.keys(r.output || {}); if (out.length !== 1 || !I[out[0]] || !r.ingredients) continue;
    const item = I[out[0]], n = r.output[out[0]] || 1, cost = Object.entries(r.ingredients).reduce((a, [k, q]) => a + (I[k]?.sell || 0) * q, 0);
    const floor = penny((cost * (item.type === 'goods' ? 1.25 : 1.12) + (r.priceWeight ?? r.rp ?? 0) * 2) / n);
    if ((item.sell || 0) < floor) item.sell = floor;
    if (item.price && item.price < item.sell * 1.5) item.price = penny(item.sell * 1.5);
  }
  // 해바라기: 씨앗값(125)이 출하가(80)보다 비싸 심으면 손해였다. 씨앗 50으로.
  sv('sunflower_seed', 16, 50);
  F.BALANCE = { eliteHpCap: 110, royalMarkup: 1.5 };
})();
