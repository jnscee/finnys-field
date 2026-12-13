// 1-3 가공 기계: 만들기 → 편집 모드로 놓기 → 맡기기 → 시간 경과·잠자기 → 꺼내기, 저장실과 같은 가공 목록.
const assert = require('node:assert/strict');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), body: { classList: { toggle() {} }, append() {} }, addEventListener() {} };
global.addEventListener = () => {}; global.setInterval = () => 0; global.Image = class {};
for (const f of ['model', 'content', 'life', 'farm-land', 'storage']) require(`../${f}.js`);
let S; window.GardenScene = { state: () => S, toast() {}, busy: () => false, itemIcon: () => '' };
require('../farm-edit.js'); require('../farm-machines.js');
const F = window.FarmModel, G = window.GardenContent, M = window.GardenMachines, E = window.FarmEdit, T = F.TILE;
const act = (...a) => G.action(S, 'machine', ...a);

// 저장실과 같은 가공 목록을 나눠 맡는다(모든 기계 작업은 저장실 목록에 있다)
for (const k of Object.values(M.KINDS)) for (const j of k.jobs) assert(G.cellar.PROCESS.some(p => p[0] === j), j);

S = F.newGame(); F.normalize(S); G.ensure(S);
S.inventory = { timber: 100, stone: 60, iron: 20, fiber: 30, strawberry: 9 };
assert.equal(act('build', 'preserves').ok, true);
assert.equal(M.st(S).pending.preserves, 1);
assert.equal(S.inventory.timber, 80);
S.inventory.iron = 3; assert.equal(act('build', 'press').ok, false, '재료가 모자라면 못 만든다'); S.inventory.iron = 20;
// 놓기
S.mapId = 'garden';
const spot = (() => { for (let y = 26; y < 40; y++) for (let x = 4; x < 60; x++) if (!E.freeSpot(S, 'garden', x + .5, y + .6)) return [x + .5, y + .6]; })();
E._state.on = true; E._state.tool = 'place'; E._state.type = 'm_preserves';
E.act(S, { ok: true, x: spot[0], y: spot[1] });
const m = M.st(S).list[0];
assert(m && m.kind === 'preserves' && M.st(S).pending.preserves === 0);
assert(F.MAPS.garden.objects.some(o => o.id === 'machine_' + m.id || o.id === 'machine_m1'), '말 걸 수 있는 물체가 생긴다');
assert(!F.canStand('garden', m.x * T, (m.y - .45) * T, 8), '기계는 지나갈 수 없다');
// 맡기기: 딸기 4 → 잼 2, 2일 작업 = 12시간
S.minutes = 600;
let r = act('start', m.id, 'jam'); assert.equal(r.ok, true, r.text);
assert.equal(S.inventory.strawberry, 5);
assert.equal(m.job.end - m.job.start, 12 * 60);
assert.equal(act('start', m.id, 'jam').ok, false, '한 대에 한 가지씩');
assert.equal(act('start', m.id, 'smoke').ok, false, '맞지 않는 일은 못 맡는다');
// 일하는 동안은 철거 불가
E._state.tool = 'remove';
let h = E.evaluate(S, { wx: m.x, wy: m.y - .2, x: m.x, y: m.y }); assert(h.hit && !h.ok);
assert.equal(act('collect', m.id).ok, false);
// 시간이 흘러도 아직
F.advanceMinutes(S, 300); assert.equal(act('collect', m.id).ok, false);
// 잠자기: 밤사이 완성, 아침 알림
S.minutes = 1300; const notes = [];
F.sleep(S); G.sleep?.(S, notes);
const before = S.inventory.jam || 0;
r = act('collect', m.id); assert.equal(r.ok, true, r.text);
assert.equal((S.inventory.jam || 0) - before, 2);
assert.equal(m.job, null);
// 꺼내고 다시 맡기기
S.mapId = 'garden';
S.inventory.strawberry = 8; act('start', m.id, 'jam'); F.advanceMinutes(S, 12 * 60);
r = act('again', m.id); assert.equal(r.ok, true, r.text); assert(m.job && m.job.p === 'jam');
// 저장실 화면에 기계 상황이 함께 보인다
assert(/정원 가공 기계 1대/.test(G.panel(S, 'cellar', () => '').html));
assert(/건조대/.test(G.chestBench(S, () => '')), '작업대에 기계 만들기');
// 저장·불러오기·깨진 기록 정리
const raw = JSON.parse(JSON.stringify(S)); raw.content.machines.list.push({ id: 'zz', kind: 'nope' }, { id: 'm9', kind: 'dryer', job: { p: 'jam' } });
M.st(raw);
assert.equal(raw.content.machines.list.length, 2);
assert.equal(raw.content.machines.list[1].job, null, '맞지 않는 작업은 지운다');
console.log('machines: ok');
