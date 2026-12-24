'use strict';
// node --test tests/storage-variety.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const AUTO = 'phantomhive-garden-autosave-v2', db = new Map(), writes = [];
global.window = global;
global.document = { body: { dataset: {} } };
global.Image = class {};
global.localStorage = {
  getItem: k => db.get(k) ?? null,
  setItem(k, v) { writes.push(k); db.set(k, String(v)); },
  removeItem: k => db.delete(k)
};
for (const f of ['model', 'content', 'life', 'fields', 'depth', 'storage', 'growth', 'variety', 'chest-pull']) {
  require('../' + f + '.js');
}
const F = window.FarmModel, G = window.GardenContent, C = G.chests, V = window.GardenVariety;
const act = (s, ...args) => G.action(s, 'chest', ...args);
const levels = (s, key, id = 'carrot') => V.dist(s, key, id);
function fresh(key = 'c0') {
  db.clear();
  const s = F.newGame();
  s.inventory = {};
  F.normalize(s);
  G.ensure(s);
  if (key === 'c1') C.addBox(s, 'garden', 30.5, 30.6);
  C.st(s).open = key;
  return s;
}
function seed(s, key, dist, id = 'carrot') {
  assert.ok(F.ITEMS[id], id);
  const items = key === 'bag' ? s.inventory : C.itemsOf(s, C.boxOf(s, key));
  items[id] = Object.values(dist).reduce((a, b) => a + b, 0);
  V.setDist(s, key, id, dist);
}
function stock(s) {
  return [s.inventory, s.storage, s.content.chests.list.map(b => b.items), s.content.variety.lv];
}
// 이동 뒤 다시 저장하거나 dist()로 보정하기 전에 실제 슬롯의 원본과 복원본을 검사한다.
function move(s, fn) {
  assert.ok(F.save(s).ok);
  const before = db.get(AUTO);
  writes.length = 0;
  const r = fn();
  assert.ok(r.ok, r.text);
  const restored = F.loadSlot('auto');
  assert.ok(restored);
  assert.deepEqual(stock(JSON.parse(db.get(AUTO)).state), stock(s), '저장된 수량과 품종 장부');
  assert.deepEqual(stock(restored), stock(s), '즉시 복원한 수량과 품종 장부');
  assert.equal(writes.filter(k => k === AUTO).length, 1, '성공한 동작당 자동 저장 한 번');
  assert.equal(db.get(AUTO + '.previous'), before, '직전의 정상 저장을 보존');
  return restored;
}
function rejected(s, fn) {
  assert.ok(F.save(s).ok);
  const before = JSON.stringify(stock(s));
  writes.length = 0;
  assert.equal(fn().ok, false);
  assert.equal(JSON.stringify(stock(s)), before);
  assert.deepEqual(writes, []);
}

test('가방 → 첫 보관함 · Lv.1과 Lv.5 당근을 모두 맡긴 직후 복원', () => {
  const s = fresh();
  assert.ok(V.giveAt(s, 'carrot', 1, 1));
  assert.ok(V.giveAt(s, 'carrot', 1, 5));
  const loaded = move(s, () => F.deposit(s, 'carrot', 2));
  assert.deepEqual(levels(loaded, 'bag'), {});
  assert.deepEqual(levels(loaded, 'c0'), { 1: 1, 5: 1 });
  assert.deepEqual(loaded.content.variety.lv.c0.carrot, { 5: 1 });
});

test('첫 보관함 → 가방 · 기본 수량 1개를 기존 레벨에 합치기', () => {
  const s = fresh();
  seed(s, 'c0', { 3: 1, 9: 2 });
  seed(s, 'bag', { 1: 1, 3: 1 });
  const loaded = move(s, () => F.withdraw(s, 'carrot'));
  assert.deepEqual(levels(loaded, 'c0'), { 9: 2 });
  assert.deepEqual(levels(loaded, 'bag'), { 1: 1, 3: 2 });
});

for (const key of ['c0', 'c1']) {
  test(key + ' · 일부 맡기고 꺼낼 때 양쪽 모두 낮은 레벨부터 이동', () => {
    let s = fresh(key);
    V.V(s).opt.useLow = false;
    seed(s, 'bag', { 1: 1, 4: 3, 10: 1 });
    seed(s, key, { 2: 1, 4: 1 });
    s = move(s, () => act(s, 'put', 'carrot', 3));
    assert.deepEqual(levels(s, 'bag'), { 4: 1, 10: 1 });
    assert.deepEqual(levels(s, key), { 1: 1, 2: 1, 4: 3 });
    s = move(s, () => act(s, 'take', 'carrot', 3));
    assert.deepEqual(levels(s, 'bag'), { 1: 1, 2: 1, 4: 2, 10: 1 });
    assert.deepEqual(levels(s, key), { 4: 2 });
  });

  test(key + ' · 같은 물건 채우기와 특상만 꺼내기, 품질별 장부 분리', () => {
    let s = fresh(key);
    const ids = ['carrot', 'carrot_prime', 'carrot_gold'];
    for (const [i, id] of ids.entries()) {
      seed(s, 'bag', { 1: 1, [i + 3]: 2 }, id);
      seed(s, key, { 8: 1 }, id);
    }
    s = move(s, () => act(s, 'stack'));
    assert.deepEqual(s.inventory, {});
    s = move(s, () => act(s, 'take', 'carrot_prime', 4));
    assert.deepEqual(s.inventory, { carrot_prime: 4 });
    assert.deepEqual(levels(s, 'bag', 'carrot_prime'), { 1: 1, 4: 2, 8: 1 });
    assert.deepEqual(levels(s, key, 'carrot_prime'), {});
    assert.deepEqual(levels(s, key), { 1: 1, 3: 2, 8: 1 });
    assert.deepEqual(levels(s, key, 'carrot_gold'), { 1: 1, 5: 2, 8: 1 });
  });

  test(key + ' · 가방 여유 2개만 이동, 꽉 차면 장부와 저장 불변', () => {
    let s = fresh(key);
    seed(s, key, { 1: 1, 5: 2, 7: 1 });
    s.inventory.timber = (F.bagCapacity(s) - 1) * F.stackSize('timber');
    const n = F.stackSize('carrot') - 2;
    seed(s, 'bag', { 8: n });
    assert.equal(F.roomFor(s, 'carrot'), 2);
    if (key === 'c0') rejected(s, () => F.withdraw(s, 'carrot', 4));
    s = move(s, () => act(s, 'take', 'carrot', 4));
    assert.deepEqual(levels(s, 'bag'), { 1: 1, 5: 1, 8: n });
    assert.deepEqual(levels(s, key), { 5: 1, 7: 1 });
    assert.equal(F.roomFor(s, 'carrot'), 0);
    rejected(s, () => act(s, 'take', 'carrot', 1));
    if (key === 'c0') rejected(s, () => F.withdraw(s, 'carrot'));
  });
}

test('종류별 자동 분류 · 첫 상자의 남은 칸만 채우고 나머지는 추가 상자로', () => {
  const s = fresh('c1');
  const first = C.boxOf(s, 'c0');
  first.sort = C.boxOf(s, 'c1').sort = 'crop';
  s.storage.timber = (first.cap - 1) * F.stackSize('timber');
  const n = F.stackSize('carrot') - 2;
  seed(s, 'c0', { 6: n });
  seed(s, 'bag', { 1: 1, 3: 2, 9: 1 });
  const loaded = move(s, () => act(s, 'sortall'));
  assert.deepEqual(levels(loaded, 'bag'), {});
  assert.deepEqual(levels(loaded, 'c0'), { 1: 1, 3: 1, 6: n });
  assert.deepEqual(levels(loaded, 'c1'), { 3: 1, 9: 1 });
});

test('이동 실패 · 잘못된 수량, 가득 찬 상자, 옮길 품목이 없는 일괄 작업', () => {
  const s = fresh();
  seed(s, 'bag', { 5: 1 });
  for (const n of [0, -1, 1.5, 2]) rejected(s, () => F.deposit(s, 'carrot', n));
  const b = C.boxOf(s, 'c0');
  s.storage.timber = b.cap * F.stackSize('timber');
  b.sort = 'crop';
  rejected(s, () => act(s, 'put', 'carrot', 1));
  rejected(s, () => act(s, 'stack'));
  rejected(s, () => act(s, 'sortall'));
});

test('장부 없는 구버전 · Lv.1 기본값, 수동 슬롯과 자동 저장 백업 보존', () => {
  const s = fresh();
  delete s.content.variety;
  s.content.chests = { n: 2 };
  s.storage.carrot = 2;
  assert.ok(F.saveSlot(s, 1).ok);
  const legacy = F.loadSlot(1);
  assert.equal(legacy.content.variety, undefined);
  G.ensure(legacy);
  assert.equal(C.st(legacy).list.length, 2);
  assert.ok(V.giveAt(legacy, 'carrot', 1, 5));
  const loaded = move(legacy, () => F.withdraw(legacy, 'carrot', 2));
  assert.deepEqual(levels(loaded, 'bag'), { 1: 2, 5: 1 });
  assert.equal(F.loadSlot(1).content.variety, undefined);
  db.set(AUTO, '{');
  const backup = F.loadSlot('auto');
  assert.deepEqual(levels(backup, 'bag'), { 5: 1 });
  assert.deepEqual(levels(backup, 'c0'), { 1: 2 });
});
