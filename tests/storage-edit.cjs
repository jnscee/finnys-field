// 1-4 보관 상자(상자마다 따로 담기·예전 저장 옮기기) + 1-2 편집 모드(설치·이동·철거·실행 취소).
const assert = require('node:assert/strict');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), body: { classList: { toggle() {} }, append() {} }, addEventListener() {} };
global.addEventListener = () => {};
global.setInterval = () => 0;
global.Image = class { };
require('../model.js');
require('../content.js');
require('../farm-land.js');
require('../storage.js');
const toasts = [];
let S;
window.GardenScene = { state: () => S, toast: t => toasts.push(t), busy: () => false, itemIcon: () => '' };
require('../farm-edit.js');
const F = window.FarmModel, G = window.GardenContent, C = G.chests, E = window.FarmEdit, T = F.TILE;
const act = (...a) => G.action(S, 'chest', ...a);

// --- 예전 저장 옮기기: {n:3}, 공용 보관함이 36칸을 넘으면 넘친 종류는 다음 상자로 ---
S = F.newGame(); F.normalize(S);
S.content = S.content || {}; S.content.chests = { n: 3 };
const kinds = Object.keys(F.ITEMS).filter(id => F.ITEMS[id].type === 'crop').slice(0, 10);
S.storage = {}; for (const id of kinds) S.storage[id] = F.STACK_SIZE * 4;   // 40묶음
const before = kinds.reduce((n, id) => n + S.storage[id], 0);
const ch = C.st(S);
assert.equal(ch.list.length, 3);
assert.equal(ch.list[0].id, 'c0');
const after = ch.list.reduce((n, b) => n + Object.values(C.itemsOf(S, b)).reduce((a, v) => a + v, 0), 0);
assert.equal(after, before, '옮기면서 물건이 사라지면 안 됩니다');
assert(C.stackCount(S.storage) <= 36, '첫 상자는 36칸 이하');
assert(C.stackCount(ch.list[1].items) > 0, '넘친 물건은 두 번째 상자로');

// --- 상자마다 따로 넣고 빼기 ---
S = F.newGame(); F.normalize(S); S.content = S.content || {};
S.inventory = { timber: 200, stone: 100, fiber: 50, turnip: 7 };
C.st(S);
assert.equal(act('build', 'chest').ok, true);
assert.equal(C.st(S).pending, 1);
// 뒤뜰에서는 편집 진입과 이미 선택해 둔 작업 실행을 모두 막는다.
S.mapId = 'garden';
assert(!E.canEdit(S));assert.match(E.freeSpot(S,'garden',30.5,30.6),/남쪽 개간지/);
const oldBoxes=JSON.stringify(C.st(S).list);
for(const mode of ['place','move','remove']){
  E._state.tool=mode;
  assert(!E.evaluate(S,{x:30.5,y:30.6,wx:30.5,wy:30.6}).ok);
  E.act(S,{ok:true,x:30.5,y:30.6});
  assert.equal(JSON.stringify(C.st(S).list),oldBoxes);
}
S.flags.fieldOpen=true; S.mapId='farmland'; assert(E.canEdit(S));
const spot = (() => { for (let y = 6; y < 22; y += 1) for (let x = 4; x < 60; x += 1) { if (!E.freeSpot(S, 'farmland', x + .5, y + .6)) return [x + .5, y + .6]; } })();
assert(spot, '남쪽 개간지에는 놓을 자리가 있어야 합니다');
E._state.on = true; E._state.tool = 'place'; E._state.type = 'chest';
E.act(S, { ok: true, x: spot[0], y: spot[1] });
const box = C.st(S).list[1];
assert(box && box.map === 'farmland' && C.st(S).pending === 0);
assert(!F.canStand('farmland', box.x * T, (box.y - .45) * T, 8) && F.canStand('farmland', box.x * T, box.y * T, 8), '상자는 지나갈 수 없습니다');
assert(E.freeSpot(S, 'farmland', box.x, box.y), '상자 위에는 또 놓을 수 없습니다');
// 두 번째 상자에 넣기
C.st(S).open = box.id;
assert.equal(act('put', 'turnip', 5).ok, true);
assert.equal(box.items.turnip, 5); assert.equal(S.inventory.turnip, 2);
assert(!S.storage.turnip, '첫 상자에는 들어가지 않습니다');
assert.equal(act('stack').ok, true); assert.equal(box.items.turnip, 7);
assert.equal(act('take', 'turnip', 3).ok, true); assert.equal(S.inventory.turnip, 3);
// 이름·색·종류·넓히기
assert.equal(act('color', 'navy').ok, true); assert.equal(box.color, 'navy');
assert.equal(act('kind', 'crop').ok, true);
assert.equal(act('grow').ok, true); assert.equal(box.cap, 48);
// 종류별 자동 분류
assert.equal(act('sortall').ok, true); assert.equal(box.items.turnip, 7); assert(!S.inventory.turnip);
// 비지 않은 상자는 철거 못 함, 첫 상자도 못 함
E._state.tool = 'remove';
let h = E.evaluate(S, { tx: Math.floor(box.x), ty: Math.floor(box.y), x: box.x, y: box.y, wx: box.x, wy: box.y - .2 });
assert(h.hit && !h.ok, '짐이 든 상자는 거둘 수 없습니다');
const c0 = C.st(S).list[0];
S.mapId='garden';
h = E.evaluate(S, { tx: 0, ty: 0, x: c0.x, y: c0.y, wx: c0.x, wy: c0.y - .2 });
assert(!h.ok);assert.equal(c0.map,'garden');S.mapId='farmland';
// 이동(짐째) + 실행 취소
E._state.tool = 'move';
h = E.evaluate(S, { wx: box.x, wy: box.y - .2, x: box.x, y: box.y });
E.act(S, h); assert(E._state.moving);
const from = [box.x, box.y];
const spot2 = (() => { for (let y = 6; y < 22; y += 1) for (let x = 60; x > 4; x -= 1) { if (!E.freeSpot(S, 'farmland', x + .5, y + .6, box.id)) return [x + .5, y + .6]; } })();
E.act(S, { ok: true, x: spot2[0], y: spot2[1] });
assert.deepEqual([box.x, box.y], spot2); assert.equal(box.items.turnip, 7, '옮겨도 짐은 그대로');
E.undo(); assert.deepEqual([box.x, box.y], from);
// 비우고 철거 → 실행 취소로 되살림
act('take', 'turnip', 7);
E._state.tool = 'remove';
h = E.evaluate(S, { wx: box.x, wy: box.y - .2, x: box.x, y: box.y });
assert(h.ok); E.act(S, h);
assert.equal(C.st(S).list.length, 1); assert.equal(C.st(S).pending, 1, '거둔 상자는 다시 놓을 수 있게 돌려받습니다');
E.undo(); assert.equal(C.st(S).list.length, 2); assert.equal(C.st(S).pending, 0);

// 개간지: 상자 자리는 괭이로 갈 수 없고, 철거 도구로 빈 밭을 잔디로 되돌린다
S.flags.fieldOpen = true; S.mapId = 'farmland'; S.player.x = 6 * T; S.player.y = 20 * T;
const box2 = C.st(S).list[1]; box2.map = 'farmland'; box2.x = 10.5; box2.y = 12.6; C.sync(S);
assert(!window.GardenLand.tillable(S, 10, 12).ok);
const cl = window.GardenLand.claim(S, 14, 12); S.player.rp = 999;
assert.equal(F.farmAction(S, cl.index, 'hoe').ok, true);
h = E.evaluate(S, { tx: 14, ty: 12, x: 14.5, y: 12.6, wx: 14.5, wy: 12.5 });
assert(h.ok && h.plot === cl.index); E.act(S, h);
assert(!S.landPlots[cl.index].tilled);
E.undo(); assert(S.landPlots[cl.index].tilled);

// 저장·불러오기
F.save(S);
const raw = JSON.parse(JSON.stringify(S));
const s2 = raw; C.st(s2);
assert.equal(s2.content.chests.list[1].map, 'farmland');
assert.equal(s2.content.chests.list[1].color, 'navy');
console.log('storage-edit: ok');
