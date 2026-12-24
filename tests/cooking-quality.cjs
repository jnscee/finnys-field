'use strict';
// node --test tests/cooking-quality.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');

// Load the actual content and recipe wrappers in game order, with an isolated save store.
const store = new Map();
global.window = global;
global.localStorage = {
  getItem:k => store.get(k) ?? null, setItem:(k,v) => store.set(k,String(v)), removeItem:k => store.delete(k)
};
global.document = { getElementById:()=>null, querySelector:()=>null, addEventListener(){},
  createElement:()=>({classList:{toggle(){}}, append(){}, addEventListener(){}}) };
global.addEventListener = () => {};
global.Image = class {};
global.setInterval = () => 0;
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [,file] of html.matchAll(/<script src="([^"?]+)\?/g)) {
  if (!/^(game|windows|ms-icons|orient|renderer|edge|estate-map|field-pointer|manor|greenhouse)/.test(file))
    require(path.join(root, file));
}
const F = window.FarmModel, G = window.GardenContent, V = window.GardenVariety;
const jam = F.RECIPES.jam;
assert(F.ITEMS.strawberry_gold && F.ITEMS.milk_gold && G.chestPull && V);
function fresh(inventory) {
  store.clear();
  const s = F.newGame();
  F.normalize(s);
  G.ensure(s);
  s.inventory = {...inventory};
  s.storage = {};
  s.minutes = 600;
  s.player.rp = 100;
  F.cleanHotbar(s);
  return s;
}
function fill(s) {
  s.inventory.timber = (F.bagCapacity(s) - F.bagUsed(s)) * F.stackSize('timber');
  assert.equal(F.bagUsed(s), F.bagCapacity(s));
}
const levels = (s,id='jam') => V.dist(s,'bag',id);
const fits = s => F.canFit(s, jam.output, jam.ingredients);
const snapshot = s => structuredClone([s.inventory, s.storage, s.player.rp, s.minutes, s.stats, s.skillXP,
  s.quickSlots, s.slotOverrides, s.selectedFood, s.content.variety.lv, s.content.collection, [...store]]);

for (const [label, inventory, level] of [
  ['일반', {strawberry:3}, 1],
  ['특상', {strawberry_prime:3}, 2],
  ['최상', {strawberry_gold:3}, 3],
  ['혼합', {strawberry:1, strawberry_prime:1, strawberry_gold:1}, 3]
]) test('딸기잼 · ' + label, () => {
  const s = fresh(inventory), before = structuredClone(s);
  assert.equal(F.owned(s,'strawberry'), 3);
  assert(fits(s));
  assert.equal(F.cookCapacity(s,jam), 1);
  assert.deepEqual(s, before);
  assert(F.cookBatch(s,'jam',1).ok);
  assert.deepEqual(s.inventory, {jam:1});
  assert.deepEqual(levels(s), {[level]:1});
  assert.deepEqual([s.minutes,s.player.rp,s.stats.cooked], [620,99,1]);
  assert.deepEqual(levels(F.loadSlot('auto')), {[level]:1});
});

test('일반 → 특상 → 최상 순서와 실제로 쓴 최고 품질만 반영', () => {
  const s = fresh({strawberry:4,strawberry_prime:3,strawberry_gold:4});
  assert(F.craft(s,'jam').ok);
  assert.deepEqual(s.inventory, {strawberry:1,strawberry_prime:3,strawberry_gold:4,jam:1});
  assert.deepEqual(levels(s), {1:1});
  assert(F.craft(s,'jam').ok);
  assert.deepEqual(s.inventory, {strawberry_prime:1,strawberry_gold:4,jam:2});
  assert.deepEqual(levels(s), {1:1,2:1});
  assert(F.craft(s,'jam').ok);
  assert.deepEqual(s.inventory, {strawberry_gold:2,jam:3});
  assert.deepEqual(levels(F.loadSlot('auto')), {1:1,2:1,3:1});
});

test('같은 품질 안에서 품종 레벨 우선 설정과 단건 자동 저장 유지', () => {
  for (const low of [true,false]) {
    const s = fresh({strawberry:2,strawberry_prime:2,strawberry_gold:1});
    V.V(s).opt.useLow = low;
    V.setDist(s,'bag','strawberry',{2:2});
    V.setDist(s,'bag','strawberry_prime',{2:1,8:1});
    assert(F.craft(s,'jam').ok);
    for (const state of [s,F.loadSlot('auto')]) {
      assert.deepEqual(levels(state), low ? {3:1} : {5:1});
      assert.deepEqual(levels(state,'strawberry_prime'), low ? {8:1} : {2:1});
      assert.equal(state.inventory.strawberry_gold,1);
    }
  }
});

test('여러 재료의 가중 평균 + 최고 품질 보너스, Lv.10 상한', () => {
  // (2×3 + 5 + 8) / 5 + 2 = 5.8 → 기존 장부는 소수점 이하를 버린다.
  for (const [berry,egg,milk,expected] of [[2,5,8,5],[10,10,10,10]]) {
    const s = fresh({});
    s.content.recipes.eton_mess = 1;
    assert(V.giveAt(s,'strawberry_prime',3,berry));
    assert(V.giveAt(s,'egg_gold',1,egg));
    assert(V.giveAt(s,'milk',1,milk));
    assert(F.cookBatch(s,'eton_mess',1).ok);
    assert.deepEqual(s.inventory, {eton_mess:1});
    assert.deepEqual(levels(s,'eton_mess'), {[expected]:1});
  }
});

test('조리할 때 임시 품질 전환·가짜 획득 이벤트 없음', () => {
  const s = fresh({strawberry_gold:3}), old = F.hooks.obtain, log = [];
  try {
    F.hooks.obtain = (_,id) => log.push(id);
    assert(F.craft(s,'jam').ok);
    assert.deepEqual(log, ['jam']);
  } finally { F.hooks.obtain = old; }
});

test('가득 찬 가방에서 재료를 써서 비는 칸과 묶음 경계', () => {
  for (const [qty,ok] of [[3,true],[99,false],[100,true],[102,true],[103,false]]) {
    const s = fresh({strawberry_prime:qty});
    fill(s);
    assert.equal(fits(s),ok);
    const r = F.cookBatch(s,'jam',1);
    assert.equal(r.ok,ok);
    assert.equal(s.inventory.strawberry_prime||0,qty-(ok?3:0));
    assert.equal(s.inventory.jam||0,ok?1:0);
    assert.equal(F.bagUsed(s),F.bagCapacity(s));
  }
});

test('가득 찬 가방에서 실패하면 품질별 재료·장부·퀵슬롯·시간·기력·저장 불변', () => {
  for (const stock of [{strawberry_prime:6},{strawberry_prime:4,strawberry_gold:2},{strawberry_gold:6,jam:99}]) {
    const s = fresh(stock);
    fill(s);
    const id = Object.keys(stock)[0];
    V.setDist(s,'bag',id,{7:3});
    assert(F.setHotbarSlot(s,5,id));
    assert(F.save(s).ok);
    const before = snapshot(s);
    assert(!fits(s));
    assert.equal(F.cookBatch(s,'jam',2).status, 'bag-full');
    assert.deepEqual(snapshot(s),before);
    assert.equal(F.cookCapacity(s,jam),0);
  }
});

test('가득 찬 가방에서 남은 잼 칸만 사용하고 두 번째 조리 전에 중단', () => {
  const s = fresh({strawberry_gold:9,jam:98});
  fill(s);
  assert(fits(s));
  assert.equal(F.cookCapacity(s,jam),1);
  const r = F.cookBatch(s,'jam',3);
  assert.equal(r.done,1);
  assert.match(r.text,/가방/);
  assert.deepEqual([s.inventory.strawberry_gold,s.inventory.jam,s.minutes,s.player.rp,s.stats.cooked],[6,99,620,99,1]);
  assert.deepEqual(levels(s),{1:98,3:1});
});

test('연속 조리는 매번 등급을 다시 정하고 최대 5회까지 처리', () => {
  const s = fresh({strawberry:3,strawberry_prime:6,strawberry_gold:9});
  assert.equal(F.cookCapacity(s,jam),5);
  assert(!F.cookBatch(s,'jam',6).ok);
  assert.equal(F.cookBatch(s,'jam',5).done,5);
  assert.deepEqual(s.inventory,{jam:5,strawberry_gold:3});
  assert.deepEqual(levels(F.loadSlot('auto')),{1:1,2:2,3:2});
  assert.deepEqual([s.minutes,s.player.rp,s.stats.cooked],[700,95,5]);
});

test('재료·기력·자정 제한으로 중단할 때 완성분만 차감', () => {
  for (const [qty,rp,time] of [[5,100,600],[9,1,600],[9,100,1400]]) {
    const s = fresh({strawberry_prime:qty});
    s.player.rp=rp; s.minutes=time;
    assert.equal(F.cookBatch(s,'jam',3).done,1);
    assert.deepEqual(s.inventory,{jam:1,strawberry_prime:qty-3});
    assert.deepEqual([s.player.rp,s.minutes,s.stats.cooked],[rp-1,time+20,1]);
  }
});

test('재료 부족·기력 부족·미습득은 가방 부족과 구분하며 차감 없음', () => {
  for (const [id,stock,rp,why] of [
    ['jam',{strawberry_prime:1,strawberry_gold:1},100,/재료/],
    ['jam',{strawberry_gold:3},0,/기력/],
    ['eton_mess',{strawberry_prime:3,egg_gold:1,milk_prime:1},100,/모르는/]
  ]) {
    const s=fresh(stock);
    s.player.rp=rp;
    for (const item of Object.keys(stock)) levels(s,item);
    const before=snapshot(s), r=F.cookBatch(s,id,1);
    assert(!r.ok); assert.match(r.text,why);
    assert.deepEqual(snapshot(s),before);
  }
});

test('등급 지정·중복 비용·일반 물품·잘못된 수량과 지급 전용 검사', () => {
  const s=fresh({strawberry_gold:3,herb:2});
  assert(!F.canFit(s,{jam:1},{strawberry_prime:1}));
  assert(!F.canFit(s,{jam:1},{strawberry:3,strawberry_gold:1}));
  assert(F.canFit(s,{jam:1},{strawberry:2,strawberry_gold:1}));
  assert(F.canFit(s,{tea:1},{herb:2}));
  assert(!F.canFit(s,{tea:1},{herb:3}));
  for (const n of [-1,1.5,NaN,Infinity,Number.MAX_SAFE_INTEGER+1]) {
    assert(!F.canFit(s,{jam:1},{strawberry:n}));
    assert(!F.canFit(s,{jam:n}));
  }
  assert(!F.canFit(s,{jam:1},{missing:0}));
  assert(F.canFit(s,{jam:1},{herb:0}));
  assert(!F.removeItem(s,'herb',0));
  fill(s);
  assert(!F.canFit(s,{jam:1}));
  assert(F.canFit(s,{herb:1}));
});

test('상자 자동 사용 기본 꺼짐, 켜면 가방과 상자의 지정 재료 합산', () => {
  const s = fresh({strawberry_prime:2});
  s.storage.strawberry=4;
  assert.equal(G.chestPull.enabled,false);
  assert.equal(F.cookCapacity(s,jam),0);
  assert(!F.craft(s,'jam').ok);
  try {
    G.chestPull.enabled=true;
    assert.equal(F.cookCapacity(s,jam),2);
    assert.equal(s.storage.strawberry,4);
    assert.equal(F.cookBatch(s,'jam',2).done,2);
    assert.deepEqual(levels(s),{1:1,2:1});
    assert.deepEqual(s.storage,{});
  } finally { G.chestPull.enabled=false; }
});

test('빠른 손·알뜰 주방·넉넉한 손으로 추가된 음식에도 같은 품질 보너스 유지', () => {
  // 고정된 일자·시각·운세에서 첫 조리의 넉넉한 손이 발동한다.
  const s = fresh({strawberry_prime:3});
  s.day = s.content.luckStar = 1;
  s.content.perks = {quick:1,thrift:1,generous:1};
  assert(F.cookBatch(s,'jam',1).ok);
  assert.deepEqual([s.minutes,s.player.rp,s.stats.cooked],[610,100,1]);
  assert.deepEqual(s.inventory,{jam:2});
  assert.deepEqual(levels(s),{2:2});
});

test('가공 기계는 지정 등급 4개가 필요하며 다른 등급과 합산하지 않음', () => {
  const stock = {strawberry:2,strawberry_prime:2,strawberry_gold:2};
  const s = fresh(stock);
  window.GardenMachines.st(s).list.push({id:'m1',kind:'jam',map:'garden',x:30.5,y:30.6,job:null});
  const start = q => G.action(s,'machine','start','m1','jam.'+q);
  for (const q of [0,1,2]) assert(!start(q).ok);
  assert.deepEqual(s.inventory,stock);
  s.inventory.strawberry_prime=4;
  assert(start(1).ok);
  assert.deepEqual(s.inventory,{strawberry:2,strawberry_gold:2});
});
