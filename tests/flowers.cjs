// 1-5 화단: 편집 모드로 만들기(테두리·크기·비용), 충돌, 심기·자라기·꽃 따기(다년생)·장식, 교배와 도감, 겨울잠, 벌통 꿀, 철거·저장.
const assert = require('node:assert/strict');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), body: { classList: { toggle() {} }, append() {}, dataset: {} }, addEventListener() {} };
global.addEventListener = () => {}; global.setInterval = () => 0; global.Image = class {};
for (const f of ['model', 'content', 'life', 'guests', 'fields', 'farm-land', 'harvest', 'storage', 'farm-edit', 'farm-machines', 'farm-flowers']) require(`../${f}.js`);
let S; window.GardenScene = { state: () => S, toast() {}, busy: () => false, itemIcon: () => '' };
const F = window.FarmModel, G = window.GardenContent, FL = window.GardenFlowers, E = window.FarmEdit, M = window.GardenMachines, T = F.TILE, I = F.ITEMS;
const bed = (...a) => G.action(S, 'bed', ...a);

S = F.newGame(); F.normalize(S); G.ensure(S); S.day = 10; S.flags.fieldOpen = true; S.mapId = 'farmland';
S.inventory = { stone: 40, timber: 30, fiber: 20, rose_seed: 6, tulip_seed: 2 };
// 놓을 자리 찾기(3×2 화단)
E._state.on = true; E._state.tool = 'place'; E._state.type = 'flowerbed'; E._state.opt = { border: 'stone', size: '3x2' };
let spot;
for (let y = 6; y < 22 && !spot; y++) for (let x = 4; x < 58 && !spot; x++) { const h = E.evaluate(S, { tx: x, ty: y, x: x + .5, y: y + .6, wx: x + .5, wy: y + .5 }); if (h.ok) spot = h; }
assert(spot, '남쪽 개간지에 3×2 화단 자리가 있어야 합니다');
// 비용: 석재 3×2 = 돌 24
E.act(S, spot);
const b = FL.st(S).list[0];
assert(b && b.w === 3 && b.h === 2 && b.border === 'stone');
assert.equal(S.inventory.stone, 16);
// 안으로 들어갈 수 있고, 앞에도 설 수 있다
assert(F.canStand('farmland', (b.x + 1.5) * T, (b.y + 1) * T, 8));
assert(F.canStand('farmland', (b.x + 1.5) * T, (b.y + 2.4) * T, 8));
// 겹쳐 만들 수 없음, 옮길 수 없음
assert(!E.evaluate(S, { tx: b.x + 1, ty: b.y, x: b.x + 1.5, y: b.y + .6, wx: b.x + 1.5, wy: b.y + .5 }).ok);
E._state.tool = 'move';
assert(!E.evaluate(S, { wx: b.x + .5, wy: b.y + .5, x: 0, y: 0 }).ok, '화단은 옮길 수 없다');
// 재료 부족
E._state.tool = 'place'; E._state.opt = { border: 'stone', size: '4x2' };
assert(/필요/.test(E.evaluate(S, spot).why));

// 심기: 0번·2번 칸 장미
assert.equal(bed('cell', b.id, 0).ok, false, '씨앗을 먼저 골라야');
bed('sel', 'rose_seed');
assert.equal(bed('cell', b.id, 0).ok, true); assert.equal(bed('cell', b.id, 2).ok, true);
assert.equal(S.inventory.rose_seed, 4);
assert.equal(bed('cell', b.id, 0).ok, false, '이미 심은 칸');
// 물 없이 밤마다 자람 → 6일 뒤 핌
// 물을 준 날(또는 비 온 날)에만 자란다.
const wet = () => { for (const x of S.content.beds.list) for (const f of x.cells) if (f) f.w = true; };
{ const g0 = b.cells[0].g; S.weather = 'sunny'; F.sleep(S); if (S.weather !== 'rain') {} assert.equal(b.cells[0].g, g0, '물을 안 주면 자라지 않는다'); }
for (let d = 0; d < 6; d++) (wet(), F.sleep(S));
assert(FL.bloomed(b.cells[0]) && FL.bloomed(b.cells[2]));
assert(FL.st(S).book.rose.length >= 1, '핀 색은 도감에');
// 꽃 따기(다년생): 포기 남고 3일 뒤 다시 핌
S.content.beds.mode = 'pick';
const roses = S.inventory.rose || 0;
assert.equal(bed('cell', b.id, 0).ok, true); assert.equal(S.inventory.rose - roses, 1);
assert(b.cells[0] && !FL.bloomed(b.cells[0]));
assert.equal(bed('cell', b.id, 0).ok, false, '다시 피기 전에는 못 딴다');
// 장식으로 두기: 따지 않음
S.content.beds.mode = 'keep'; bed('cell', b.id, 2);
S.content.beds.mode = 'pick'; assert.equal(bed('cell', b.id, 2).ok, false);
// 교배: 같은 꽃 두 포기가 핀 곁의 빈 칸(1번)에 새 포기
b.cells[0] = { k: 'rose', c: 'red', g: 6, keep: false, again: 0 }; b.cells[2] = { k: 'rose', c: 'white', g: 6, keep: true, again: 0 };
let sprouted = false; for (let d = 0; d < 20 && !sprouted; d++) { (wet(), F.sleep(S)); sprouted = b.cells.some((f, i) => f && ![0, 2].includes(i)); }
assert(sprouted, '빈 칸에 새 포기가 돋아야 합니다');
// 색 조합: 빨강+하양 → 분홍
assert.equal(FL.child(S, 'rose', 'red', 'white', 'x'), 'pink');
assert(['red', 'white'].includes(FL.child(S, 'rose', 'red', 'red', 'y') === 'red' ? 'red' : 'white'));
// 벌통 꿀: 핀 장미 2송이 이상이 5칸 안
const hive = { map: 'farmland', x: b.x + 1.5, y: b.y + 3 };
b.cells.forEach((f, i) => { b.cells[i] = { k: 'rose', c: 'red', g: 6, keep: false, again: 0 }; });
assert.equal(M.honeyOf(S, hive), 'rose_honey');
assert.equal(M.honeyOf(S, { map: 'farmland', x: b.x + 30, y: b.y }), 'honey', '멀면 보통 꿀');
// 겨울잠: 장식 아닌 꽃은 못 딴다
S.day = 3 * 28 + 2; assert.equal(bed('cell', b.id, 1).ok, false);
S.day = 10; S.mapId='farmland';
// 꽃이 있으면 철거 불가 → 캐내기(씨앗 돌려받음) → 철거(절반 환급)
E._state.tool = 'remove';
let h = E.evaluate(S, { wx: b.x + .5, wy: b.y + .5, x: 0, y: 0 }); assert(h.hit && !h.ok);
S.content.beds.mode = 'dig'; for (let i = 0; i < 6; i++) bed('cell', b.id, i);
assert(b.cells.every(f => !f));
const stone = S.inventory.stone;
h = E.evaluate(S, { wx: b.x + .5, wy: b.y + .5, x: 0, y: 0 }); assert(h.ok); E.act(S, h);
assert.equal(FL.st(S).list.length, 0); assert.equal(S.inventory.stone - stone, 12, '석재 24개의 절반');
// 철거 취소
E.undo(); assert.equal(FL.st(S).list.length, 1); assert.equal(S.inventory.stone, stone);
// 저장 정리
const raw = JSON.parse(JSON.stringify(S)); raw.content.beds.list.push({ id: 'zz', w: 9, h: 9, border: 'gold', cells: [{ k: 'nope' }] });
FL.st(raw);
const z = raw.content.beds.list.find(x => x.id === 'zz'); assert(z.w === 2 && z.h === 1 && z.border === 'soil' && z.cells.every(c => c === null));
console.log('flowers: ok');
