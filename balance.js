// 균형 조정을 한곳에 모은다. 다른 파일의 값은 그대로 두고, 여기서 덮어쓴다(되돌리려면 이 파일만 고치면 된다).
// fields.js 뒤(특상품이 만들어진 뒤)에 불러야 한다.
(() => {
  const F = window.FarmModel; if (!F) return;
  const I = F.ITEMS, C = F.CROPS, R = F.RECIPES, penny = n => Math.ceil(n / 4) * 4;   // 값은 1페니(4파딩) 단위로 올린다

  /* 1. 작물 출하가
     한 칸에서 한 계절(28일) 동안 버는 돈을 하루로 나눠 견주었다.
     고치기 전: 사철 작물인 딸기(29.6)·백딸기(37.9)가 계절 작물(9~19)을 크게 앞서서, 계절 작물을 심을 이유가 없었다.
     고친 뒤: 사철 기본 작물 10~16, 계절 작물 14~21, 딸기 약 21, 백딸기 약 33. */
  // 값의 단위는 파딩(¼d)이다. 48 = 1s, 960 = £1. 장바구니 하나(한 묶음)를 기준으로 1889년 무렵 런던 시세에 맞춘다.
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
    const floor = penny((cost * (item.type === 'goods' ? 1.25 : 1.12) + (r.rp || 0) * 2) / n);
    if ((item.sell || 0) < floor) item.sell = floor;
    if (item.price && item.price < item.sell * 1.5) item.price = penny(item.sell * 1.5);
  }

  /* 2-1. 당대 물가에 맞춘 값 (단위: 파딩)
     1888년 런던의 주급 1기니 가계부(The Nineteenth Century, 1888)를 기준으로 삼았다:
     빵 열 덩이 2s 3½d(한 덩이 약 2¾d), 버터 1파운드 1s, 우유 하루 1½d, 차 반 파운드 1s.
     게임의 물건 하나는 "한 묶음"이다: 빵 한 덩이 3d, 달걀 여섯 알 6d, 우유 한 들통(1갤런) 1s.
     가축은 실제 값(젖소 £12 이상)대로 하면 본전을 찾을 수 없어, 놀이가 되는 선에서 낮췄다. */
  const G = window.GardenContent;
  const set = (id, sell, price) => { if (!I[id]) return; I[id].sell = sell; if (price) I[id].price = price; };
  set('bread', 4, 12); set('egg', 24); set('large_egg', 36); set('milk', 48); set('large_milk', 72);
  for (const [id, price] of Object.entries({ hen: 168, cow: 1440, sheep: 1200 })) if (G?.ANIMALS?.[id]) G.ANIMALS[id].price = price;   // 3s 6d, £1 10s, £1 5s
  for (const [id, price] of Object.entries({ coop: 480, barn: 960 })) if (G?.BUILDINGS?.[id]) G.BUILDINGS[id].price = price;           // 10s, £1
  // 달걀·우유 값이 내렸으니, 그것으로 만드는 것도 재료 값에서 다시 셈한다(그대로 두면 가공만 해도 값이 몇 배가 된다).
  const worth = list => Object.entries(list || {}).reduce((a, [k, q]) => a + (I[k]?.sell || 0) * q, 0);
  for (const id of ['herb_omelet', 'cheese', 'carrot_cake', 'chai']) { const r = R[id], out = r && Object.keys(r.output)[0]; if (out && I[out]) I[out].sell = penny(worth(r.ingredients) * 1.12 + (r.rp || 0) * 2); }
  for (const row of G?.PROCESS || []) { const [id, , days, input, output] = row, out = Object.keys(output || {})[0]; if (['butter', 'aged'].includes(id) && I[out]) I[out].sell = penny(worth(input) * (id === 'aged' ? 2.1 : 1.25) / (output[out] || 1)); }   // 닷새 묵힌 치즈는 값이 두 배쯤

  /* 3. 깊은 숲과 폐허의 정예
     체력 배수를 그대로 곱하면 14번 넘게 때려야 해서, 늘어나는 체력에 상한(+110)을 둔다. after.js가 이 값을 읽는다. */
  /* 오래 가지고 노는 속도: 시설과 도구에 드는 재료와 돈을 두 배로. */
  for (const b of Object.values(G?.BUILDINGS || {})) for (const k of Object.keys(b.cost || {})) b.cost[k] *= 2;
  for (const u of Object.values(F.UPGRADES || {})) { u.cost *= 2; for (const k of Object.keys(u.materials || {})) u.materials[k] *= 2; }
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
    gardenExtension: [{ timber: 12, stone: 10, fiber: 10 }, '목재 12 · 돌 10 · 식물 섬유 10을 모아 남쪽 채소밭을 정비하세요.'],
    receptionFlowers: [{ rose: 6 }, '남쪽 화단에서 장미 6송이를 길러 응접실 꽃꽂이에 납품하세요.'],
    pantryDelivery: [{ carrot: 6, potato: 6 }, '주방에서 쓸 당근 6개와 감자 6개를 세바스찬에게 납품하세요.'],
    orchardStart: [{ timber: 15, stone: 10 }, '목재 15 · 돌 10을 모아 남쪽 과수원의 여섯 자리를 준비하세요.'],
    greenhouse: [{ timber: 25, stone: 20, iron: 5 }, '응접실의 꽃을 납품한 뒤 목재 25 · 돌 20 · 철 5를 모아 온실을 복구하세요.']
  };
  for (const [id, [costs, description]] of Object.entries(HARDER)) if (F.QUESTS[id]) Object.assign(F.QUESTS[id], { costs, description });
  /* 스타듀밸리와 같은 철·수확량: 딸기는 봄(백딸기는 이야기에 쓰이므로 봄~가을), 옥수수는 여름·가을, 블루베리는 한 번에 3개, 해바라기 씨앗은 £125. */
  if (C.strawberry) C.strawberry.seasons = [0];
  if (C.white_strawberry) C.white_strawberry.seasons = [0, 1, 2];
  if (C.corn) C.corn.seasons = [1, 2];
  if (C.blueberry) C.blueberry.yield = 3;
  if (I.sunflower_seed) { I.sunflower_seed.price = 125; if (C.sunflower) C.sunflower.price = 125; }
  for (const id of ['strawberry', 'white_strawberry', 'corn', 'blueberry']) { const seed = I[id + '_seed'], cr = C[id]; if (!seed || !cr) continue;
    const when = cr.seasons ? cr.seasons.map(i => ['봄', '여름', '가을', '겨울'][i]).join('·') + '에 ' : '';
    seed.description = `${when}바깥 밭에서 물을 주고 ${cr.days}일 재배합니다.${cr.regrow ? ` 수확 후 ${cr.regrow}일마다 다시 자랍니다.` : ''}${cr.yield > 1 ? ` 한 번에 ${cr.yield}개씩 거둡니다.` : ''} 복구한 온실 밭에서는 계절과 상관없이 자랍니다.`; }
  /* 보상: 호감도 장면에서는 돈을 주지 않고(스타듀밸리의 하트 이벤트처럼), 손님 부탁의 돈은 65%로. */
  for (const g of Object.values(G?.GUESTS || {})) {
    for (const bd of g.bonds || []) if (bd.reward?.gold) { delete bd.reward.gold; if (!bd.reward.items) bd.reward.items = { fertilizer: 2 }; }
    for (const rq of g.requests || []) if (rq.reward?.gold) rq.reward.gold = Math.round(rq.reward.gold * .65 / 5) * 5;   // 부탁이 어려워진 만큼 절반이 아니라 65%
  }
  F.BALANCE = { eliteHpCap: 110, royalMarkup: 1.5 };
})();
