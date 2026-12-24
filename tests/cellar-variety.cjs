// node --test tests/cellar-variety.cjs
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..'), store = new Map();
const auto = 'phantomhive-garden-autosave-v2';
let writes = 0, current;
global.window = global;
global.localStorage = {
  getItem: k => store.get(k) ?? null, removeItem: k => store.delete(k),
  setItem(k, v) { store.set(k, String(v)); if (k === auto) writes++; }
};
global.document = {
  getElementById: () => null, querySelector: () => null, addEventListener() {},
  createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }),
  body: { classList: { toggle() {} }, append() {}, dataset: {} }
};
global.addEventListener = () => {}; global.setInterval = () => 0; global.Image = class {};
// 실제 페이지 순서로 추가 가공법과 최상 등급을 등록하는 확장까지 읽는다.
for (const [, file] of fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script src="([^"?]+)\?/g)) {
  if (!/^(game|windows|ms-icons|orient|renderer|edge|estate-map|field-pointer|manor|greenhouse)/.test(file))
    require(path.join(root, file));
}
const F = window.FarmModel, G = window.GardenContent, V = window.GardenVariety;
assert(F.ITEMS.strawberry_gold && F.ITEMS.milk_gold && G.chestPull && V);
global.GardenScene = { state: () => current, toast() {}, reset() {}, busy: () => false, itemIcon: () => '' };
function fresh(inventory = {}) {
  store.clear();
  const s = current = F.newGame();
  F.normalize(s); G.ensure(s);
  s.day = 7; s.inventory = inventory; s.storage = {};
  return s;
}
const snapshot = s => ({ jobs: s.content.cellar.jobs, bag: s.inventory, storage: s.storage, levels: s.content.variety.lv });
// dist()는 수량을 초과한 레벨 기록을 정리하므로 그 전에 저장 원문부터 비교한다.
function act(s, action, id) {
  const count = writes, result = G.action(s, 'cellar', action, id);
  assert(result.ok, result.text);
  assert.equal(writes - count, 1, '자동 저장 1회');
  assert.deepEqual(snapshot(JSON.parse(store.get(auto)).state), snapshot(s));
  const loaded = F.loadSlot('auto');
  assert(loaded);
  assert.deepEqual(snapshot(loaded), snapshot(s));
  return result;
}
function reject(s, action, id) {
  const count = writes, before = structuredClone(snapshot(s));
  assert.equal(G.action(s, 'cellar', action, id).ok, false);
  assert.deepEqual(snapshot(s), before);
  assert.equal(writes, count);
}
function tile(s, id, counts, enabled) {
  const html = G.panel(s, 'cellar', () => '').html;
  const item = html.split('<article').find(part => part.includes('data-content="cellar:start:' + id + '"'));
  assert(item);
  assert.deepEqual([...item.matchAll(/<em>(\d+\/\d+)<\/em>/g)].map(m => m[1]), counts);
  assert.equal(!item.includes('disabled'), enabled);
}

test('보통·특상·최상 단독 및 혼합 수량 표시, 99개 초과, 보관함 제외', () => {
  for (const suffix of ['', '_prime', '_gold']) {
    const s = fresh({ ['strawberry' + suffix]: 4 });
    tile(s, 'jam', ['4/4'], true);
    act(s, 'start', 'jam');
    assert.equal(F.owned(s, 'strawberry'), 0);
  }
  const s = fresh({ strawberry: 1, strawberry_prime: 2, strawberry_gold: 99 });
  tile(s, 'jam', ['102/4'], true);
  act(s, 'start', 'jam');
  assert.deepEqual(s.inventory, { strawberry_gold: 98 });
  s.inventory = { strawberry_prime: 1, strawberry_gold: 2 };
  s.storage.strawberry = 10;
  tile(s, 'jam', ['3/4'], false);
  reject(s, 'start', 'jam');
});

test('Lv.5 특상 딸기 가공 직후, 하루 경과 후 및 수거 직후 저장 복원', () => {
  let s = fresh({ strawberry_prime: 4 });
  V.setDist(s, 'bag', 'strawberry_prime', { 5: 4 });
  act(s, 'start', 'jam');
  s = current = F.loadSlot('auto');
  const job = { p: 'jam', ready: 9, lv: 5 };
  assert.deepEqual(s.content.cellar.jobs, [job]);
  assert.equal(V.V(s).lv.bag.strawberry_prime, undefined);
  assert(F.sleep(s).ok);
  assert(F.saveSlot(s, 1).ok);
  s = current = F.loadSlot(1);
  G.ensure(s);
  assert.equal(s.day, 8);
  assert.deepEqual(s.content.cellar.jobs, [job]);
  reject(s, 'collect');
  assert(F.sleep(s).ok);
  act(s, 'collect');
  s = current = F.loadSlot('auto');
  assert.deepEqual(s.content.cellar.jobs, []);
  assert.deepEqual(V.dist(s, 'bag', 'jam'), { 5: 2 });
  reject(s, 'collect');
});

test('품질은 보통부터 차감하고 각 품질 안에서는 설정에 따라 레벨 선택, 평균 반올림', () => {
  for (const low of [true, false]) {
    const s = fresh({ strawberry: 1, strawberry_prime: 5, strawberry_gold: 2 });
    V.setDist(s, 'bag', 'strawberry', { 3: 1 });
    V.setDist(s, 'bag', 'strawberry_prime', { 1: 1, 3: 2, 9: 2 });
    V.setDist(s, 'bag', 'strawberry_gold', { 10: 2 });
    V.V(s).opt.useLow = low;
    act(s, 'start', 'jam');
    const lv = low ? 3 : 6; // (3+1+3+3)/4 = 2.5 또는 (3+9+9+3)/4 = 6
    assert.equal(s.content.cellar.jobs[0].lv, lv);
    assert.equal(s.inventory.strawberry, undefined);
    assert.deepEqual(V.dist(s, 'bag', 'strawberry_prime'), low ? { 9: 2 } : { 1: 1, 3: 1 });
    assert.deepEqual(V.dist(s, 'bag', 'strawberry_gold'), { 10: 2 });
    s.day += 2;
    act(s, 'collect');
    assert.deepEqual(V.dist(s, 'bag', 'jam'), { [lv]: 2 });
  }
});

test('복수 재료의 수량 가중 평균 및 생선 합산·저가 우선 소비', () => {
  const s = fresh({ turnip_gold: 4, loach: 1, carp: 1, crucian: 1 });
  tile(s, 'pickle', ['4/4', '0/1'], false);
  reject(s, 'start', 'pickle');
  s.inventory.herb = 1;
  V.setDist(s, 'bag', 'turnip_gold', { 6: 4 });
  tile(s, 'pickle', ['4/4', '1/1'], true);
  act(s, 'start', 'pickle');
  assert.equal(s.content.cellar.jobs[0].lv, 5);
  tile(s, 'smoke', ['3/2'], true);
  act(s, 'start', 'smoke');
  assert.deepEqual(s.inventory, { loach: 1 });
});

test('동일·다른 품목 동시 수거, 기존 재고·미완성 작업 보존 및 중복 수거 방지', () => {
  const s = fresh({ strawberry: 8, blueberry: 4, milk: 3, jam: 2 });
  s.content.cellar.slots = 4;
  V.setDist(s, 'bag', 'jam', { 1: 1, 4: 1 });
  V.setDist(s, 'bag', 'strawberry', { 2: 4, 8: 4 });
  V.setDist(s, 'bag', 'blueberry', { 7: 4 });
  V.setDist(s, 'bag', 'milk', { 3: 3 });
  for (const p of ['jam', 'cheese', 'bjam', 'jam']) act(s, 'start', p);
  s.day += 2;
  act(s, 'collect');
  const loaded = current = F.loadSlot('auto');
  assert.deepEqual(V.dist(loaded, 'bag', 'jam'), { 1: 1, 2: 2, 4: 1, 8: 2 });
  assert.deepEqual(V.dist(loaded, 'bag', 'blueberry_jam'), { 7: 2 });
  assert.deepEqual(loaded.content.cellar.jobs, [{ p: 'cheese', ready: 10, lv: 3 }]);
  reject(loaded, 'collect');
  loaded.day++;
  act(loaded, 'collect');
  assert.deepEqual(V.dist(loaded, 'bag', 'cheese'), { 3: 2 });
});

test('가방 여유 0~4개인 경우 선반 순서대로 가방·보관함 분배, 기존 레벨 유지', () => {
  for (let room = 0; room <= 4; room++) {
    const s = fresh(), n = F.stackSize('jam') - room;
    s.inventory = { timber: (F.bagCapacity(s) - 1) * F.stackSize('timber'), jam: n };
    s.storage = { jam: 3 };
    V.setDist(s, 'bag', 'jam', { 4: n });
    V.setDist(s, 'c0', 'jam', { 1: 1, 6: 2 });
    s.content.cellar.jobs = [{ p: 'jam', ready: 6, lv: 9 }, { p: 'jam', ready: 7, lv: 2 }, { p: 'bjam', ready: 7, lv: 3 }];
    assert.equal(F.roomFor(s, 'jam'), room);
    const result = act(s, 'collect');
    assert.match(result.text, /보관함/);
    const loaded = F.loadSlot('auto');
    const bag = { 4: n }, storage = { 1: 1, 6: 2 };
    [9, 9, 2, 2].forEach((lv, i) => {
      const box = i < room ? bag : storage;
      box[lv] = (box[lv] || 0) + 1;
    });
    assert.deepEqual(V.dist(loaded, 'bag', 'jam'), bag);
    assert.deepEqual(V.dist(loaded, 'c0', 'jam'), storage);
    assert.deepEqual(V.dist(loaded, 'c0', 'blueberry_jam'), { 3: 2 });
    assert.equal(F.bagUsed(loaded), F.bagCapacity(loaded));
  }
});

test('레벨 없는 옛 작업은 Lv.1, 알 수 없는 작업·가득 찬 선반은 차감과 저장 없음', () => {
  const s = fresh({ strawberry_prime: 4 });
  V.setDist(s, 'bag', 'strawberry_prime', { 5: 4 });
  reject(s, 'start', 'unknown');
  s.content.cellar.jobs = [{ p: 'jam', ready: 7 }, { p: 'jam', ready: 7, lv: 8 }, { p: 'aged', ready: 9 }];
  tile(s, 'jam', ['4/4'], false);
  reject(s, 'start', 'jam');
  act(s, 'collect');
  assert.deepEqual(V.dist(s, 'bag', 'jam'), { 1: 2, 8: 2 });
  assert.deepEqual(V.dist(s, 'bag', 'strawberry_prime'), { 5: 4 });
});

test('저장실 가공 23종의 재료·소요일·생산량 유지', () => {
  const recipes = {
    dry_herb: [1, { herb: 3 }, { dried_herb: 2 }], dry_mushroom: [2, { mushroom: 3 }, { dried_mushroom: 2 }],
    jam: [2, { strawberry: 4 }, { jam: 2 }], bjam: [2, { blueberry: 4 }, { blueberry_jam: 2 }],
    pickle: [2, { turnip: 4, herb: 1 }, { pickles: 2 }], smoke: [2, { fish: 2 }, { smoked_fish: 2 }],
    cheese: [3, { milk: 3 }, { cheese: 2 }], cordial: [4, { apple: 4 }, { apple_cordial: 2 }],
    aged: [5, { large_milk: 2 }, { aged_cheese: 1 }], yarn: [2, { wool: 2 }, { yarn: 2 }],
    butter: [1, { milk: 2 }, { butter: 1 }], goat_cheese: [2, { goat_milk: 2 }, { goat_cheese: 1 }],
    p_flour: [1, { wheat: 3 }, { flour: 2 }], p_pepper_sauce: [2, { hot_pepper: 4 }, { pepper_sauce: 2 }],
    p_sunflower_oil: [2, { sunflower: 2 }, { sunflower_oil: 2 }], p_beet_pickle: [2, { beet: 2 }, { beet_pickle: 2 }],
    p_cranberry_jam: [2, { cranberry: 2 }, { cranberry_jam: 2 }], p_rhubarb_jam: [3, { rhubarb: 2 }, { rhubarb_jam: 2 }],
    p_melon_preserve: [3, { melon: 2 }, { melon_preserve: 2 }], p_ale: [4, { wheat: 4, hops: 4 }, { ale: 2 }],
    p_wine: [5, { grape: 2 }, { wine: 2 }], p_kunlun_jam: [3, { kunlun_peach: 2 }, { kunlun_jam: 2 }],
    p_kunlun_wine: [7, { kunlun_peach: 2 }, { kunlun_wine: 2 }]
  };
  assert.deepEqual(G.cellar.PROCESS.map(p => p[0]).sort(), Object.keys(recipes).sort());
  for (const [p, , days, cost, output] of G.cellar.PROCESS) {
    assert.deepEqual([days, cost, output], recipes[p]);
    const s = fresh(p === 'smoke' ? { carp: 2 } : { ...cost });
    act(s, 'start', p);
    assert.deepEqual(s.inventory, {});
    assert.equal(s.content.cellar.jobs[0].ready, 7 + days);
    s.day += days - 1;
    reject(s, 'collect');
    s.day++;
    act(s, 'collect');
    assert.deepEqual(s.inventory, output);
  }
});
