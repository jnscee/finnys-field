// 1-6 과수원: 원하는 곳에 심기(간격), 이식(품종·성장 보존, 정해진 자리 보존), 계절 개화·결실, 품질·수확량, 예전 저장.
const assert = require('node:assert/strict');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), body: { classList: { toggle() {} }, append() {}, dataset: {} }, addEventListener() {} };
global.addEventListener = () => {}; global.setInterval = () => 0; global.Image = class {};
for (const f of ['model', 'content', 'life', 'guests', 'fields', 'farm-land', 'harvest', 'storage', 'farm-edit', 'farm-machines', 'farm-flowers', 'farm-orchard']) require(`../${f}.js`);
let S; window.GardenScene = { state: () => S, toast() {}, busy: () => false, itemIcon: () => '', reset() {} };
const F = window.FarmModel, G = window.GardenContent, E = window.FarmEdit, O = window.GardenOrchard, T = F.TILE, I = F.ITEMS;

// 예전 저장: 여섯 자리에 심은 나무는 그대로
S = F.newGame(); S.flags.orchardUnlocked = true; S.quests.orchardStart = true;
S.orchard[0].tree = 'apple'; S.orchard[0].plantedDay = 1;
F.normalize(S); G.ensure(S);
assert.equal(S.orchard.length, 6); assert.equal(S.orchard[0].tree, 'apple');

// 편집 모드로 개간지에 심기
S.flags.fieldOpen = true; S.mapId = 'farmland'; S.day = 30; S.player.x = 4 * T; S.player.y = 22 * T;   // 여름
S.inventory = { pear_sapling: 2, cherry_sapling: 1 };
E._state.on = true; E._state.tool = 'place'; E._state.type = 'tree'; E._state.opt = { tree: 'pear' };
const at = (x, y) => ({ tx: Math.floor(x), ty: Math.floor(y), x, y, wx: x, wy: y });
let h = E.evaluate(S, at(10.5, 10.6)); assert(h.ok, h.why);
E.act(S, h);
const pear = S.orchard.find(p => p.id === 'tree-1');
assert(pear && pear.custom && pear.map === 'farmland' && pear.tree === 'pear' && pear.plantedDay === 30);
assert.equal(S.inventory.pear_sapling, 1);
assert(F.MAPS.farmland.objects.some(o => o.id === 'tree-1' && o.kind === 'orchard'), '말 걸 수 있는 나무가 생긴다');
// 간격: 2칸 안에는 못 심는다
h = E.evaluate(S, at(11.5, 11.6)); assert(!h.ok && /가깝/.test(h.why));
assert(E.evaluate(S, at(13.5, 10.6)).ok);
// 줄기는 막히고, 나무 자리는 괭이로 갈 수 없다
assert(!F.canStand('farmland', pear.x * T, (pear.y - .45) * T, 6));
assert(!window.GardenLand.tillable(S, 10, 10).ok);

// 자라기: 유목 → 성장기 → 성목, 7일 뒤 여름이면 열매
assert.equal(F.treeStatus(S, 'tree-1').stage, 'sapling');
S.day = 34; assert.equal(F.treeStatus(S, 'tree-1').stage, 'young');
S.day = 37; let st = F.treeStatus(S, 'tree-1'); assert.equal(st.stage, 'mature'); assert(st.ready);
let r = F.harvestTree(S, 'tree-1'); assert.equal(r.ok, true, r.text); assert.equal(S.inventory.pear, 2);
assert.equal(pear.h, 1);

// 이식: 다 자란 배나무를 옮겨도 품종·심은 날·수확 기록 그대로
E._state.tool = 'move';
h = E.evaluate(S, at(pear.x, pear.y - .2)); assert(h.ok, h.why); E.act(S, h);
E.act(S, { ok: true, x: 20.5, y: 14.6 });
const moved = S.orchard.find(p => p.tree === 'pear');
assert.equal(moved.x, 20.5); assert.equal(moved.plantedDay, 30); assert.equal(moved.h, 1); assert.equal(moved.lastHarvestDay, 37);
E.undo(); assert.equal(S.orchard.find(p => p.tree === 'pear').x, 10.5);

// 정해진 자리의 나무를 개간지 밖(뒤뜰)으로 이식 → 자리는 남고 새 기록, 다시 빈 자리로 옮기면 그 자리에 들어감
S.mapId = 'garden'; S.player.x = 30 * T; S.player.y = 30 * T;
const spot0 = S.orchard[0], [sx, sy] = [spot0.x, spot0.y];
h = E.evaluate(S, at(sx, sy - .2)); assert(h.ok, h.why); E.act(S, h);
// 뒤뜰 빈 곳 찾기
let dest; for (let y = 26; y < 42 && !dest; y++) for (let x = 4; x < 60 && !dest; x++) { const e = E.evaluate(S, at(x + .5, y + .6)); if (e.ok) dest = e; }
assert(dest, '뒤뜰에 옮겨 심을 자리'); E.act(S, dest);
assert.equal(spot0.tree, null, '정해진 자리는 빈 과수 자리로');
assert.equal(S.orchard.length, 8, '여섯 자리 + 배나무 + 옮긴 사과나무');
const apple = S.orchard.find(p => p.tree === 'apple'); assert(apple.custom && apple.plantedDay === 1);
E._state.tool = 'move'; h = E.evaluate(S, at(apple.x, apple.y - .2)); E.act(S, h);
h = E.evaluate(S, at(sx, sy)); assert(h.ok, h.why); E.act(S, h);
assert.equal(spot0.tree, 'apple'); assert.equal(spot0.plantedDay, 1); assert.equal(S.orchard.length, 7, '빈 자리에 다시 들어가면 기록이 하나로');

// 계절: 체리는 봄·여름, 가을에는 열매 없음 / 봄에는 꽃
S.mapId = 'farmland'; E._state.tool = 'place'; E._state.opt = { tree: 'cherry' };
h = E.evaluate(S, at(25.5, 10.6)); E.act(S, h);
const cherry = S.orchard.find(p => p.tree === 'cherry'); cherry.plantedDay = 1;
S.day = 60; st = F.treeStatus(S, cherry.id); assert(!st.ready && st.offSeason, '가을에는 체리가 열리지 않는다');
assert.equal(F.harvestTree(S, cherry.id).ok, false);
S.day = 113 + 2; st = F.treeStatus(S, cherry.id); assert(st.blossom, '봄에는 꽃');
// 겨울엔 아무 나무도 열매 없음
S.day = 3 * 28 + 5; assert(!F.treeStatus(S, 'tree-1').ready);

// 품질·수확량: 오래된 나무일수록 특상·최상, 여러 번 거두면 열매가 늘어남
const old = S.orchard.find(p => p.tree === 'pear'); old.plantedDay = 1; old.h = 20; old.lastHarvestDay = 0;
S.day = 4 * 112 + 40;   // 5년째 여름
const c = O.chances(S, old); assert(c.prime >= .5 && c.gold >= .25);
S.inventory = {};
r = F.harvestTree(S, old.id); assert.equal(r.ok, true, r.text);
const got = (S.inventory.pear || 0) + (S.inventory.pear_prime || 0) + (S.inventory.pear_gold || 0);
assert.equal(got, 4, '기본 2 + 20번 거둔 나무 2');
assert((S.inventory.pear_prime || 0) + (S.inventory.pear_gold || 0) > 0, '등급 열매가 섞인다');
assert(/특상/.test(F.treeInfo(S, old.id)));

// 저장·불러오기
const raw = JSON.parse(JSON.stringify(S)); F.normalize(raw);
assert.equal(raw.orchard.filter(p => p.custom).length, 2);
assert(raw.orchard.find(p => p.tree === 'cherry').map === 'farmland');
raw.orchard.push({ id: 'tree-99', tree: 'nope', x: 1, y: 1 }, { id: 'tree-98', tree: 'apple', x: 'a' }); F.normalize(raw);
assert(!raw.orchard.some(p => p.id === 'tree-99' || p.id === 'tree-98'));
console.log('orchard: ok');
