// 균형 조정을 한곳에 모은다. 다른 파일의 값은 그대로 두고, 여기서 덮어쓴다(되돌리려면 이 파일만 고치면 된다).
// fields.js 뒤(특상품이 만들어진 뒤)에 불러야 한다.
(() => {
  const F = window.FarmModel; if (!F) return;
  const I = F.ITEMS, C = F.CROPS, R = F.RECIPES, five = n => Math.ceil(n / 5) * 5;

  /* 1. 작물 출하가
     한 칸에서 한 계절(28일) 동안 버는 돈을 하루로 나눠 견주었다.
     고치기 전: 사철 작물인 딸기(29.6)·백딸기(37.9)가 계절 작물(9~19)을 크게 앞서서, 계절 작물을 심을 이유가 없었다.
     고친 뒤: 사철 기본 작물 10~16, 계절 작물 14~21, 딸기 약 21, 백딸기 약 33. */
  const SELL = { strawberry: 50, white_strawberry: 110, pea: 66, blueberry: 58, tomato: 74, corn: 100, pumpkin: 280, eggplant: 90, sweet_potato: 130, sprouts: 62, leek: 116, spinach: 62 };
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
    const floor = five((cost * (item.type === 'goods' ? 1.25 : 1.12) + (r.rp || 0) * 2) / n);
    if ((item.sell || 0) < floor) item.sell = floor;
    if (item.price && item.price < item.sell * 1.5) item.price = five(item.sell * 1.5);
  }

  /* 3. 깊은 숲과 폐허의 정예
     체력 배수를 그대로 곱하면 14번 넘게 때려야 해서, 늘어나는 체력에 상한(+110)을 둔다. after.js가 이 값을 읽는다. */
  F.BALANCE = { eliteHpCap: 110, royalMarkup: 1.5 };
})();
