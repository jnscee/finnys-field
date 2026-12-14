// 2-4 토양: 땅심(연작·윤작·휴경), 비료 종류와 효과, 거대 작물, 희귀 변이, 초보 부담 없음, 기계 연결, 저장.
const assert = require('node:assert/strict');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), body: { classList: { toggle() {} }, append() {}, dataset: {} }, addEventListener() {} };
global.addEventListener = () => {}; global.setInterval = () => 0; global.Image = class {};
for (const f of ['model', 'content', 'life', 'guests', 'fields', 'farm-land', 'harvest', 'storage', 'farm-edit', 'farm-machines', 'farm-flowers', 'farm-orchard', 'variety', 'soil']) require(`../${f}.js`);
let S; window.GardenScene = { state: () => S, toast() {}, busy: () => false, itemIcon: () => '', reset() {} };
const F = window.FarmModel, G = window.GardenContent, V = window.GardenVariety, SO = window.GardenSoil, M = window.GardenMachines, T = F.TILE, I = F.ITEMS;
let R = .99; const realRandom = Math.random; Math.random = () => R;   // 확률을 직접 정한다

S = F.newGame(); F.normalize(S); G.ensure(S); S.day = 10; S.mapId = 'garden'; S.player.rp = 9999;
const i = S.plots.findIndex(p => p.zone !== 'flowers'), p = S.plots[i];
S.player.x = (p.x + .5) * T; S.player.y = (p.y + 1.4) * T;
const grow = () => { p.growth = F.CROPS[p.crop].days; p.watered = true; };
const plant = id => { p.tilled = true; S.inventory[id + '_seed'] = 5; const r = F.farmAction(S, i, 'seed', id + '_seed'); assert(r.ok, r.text); };
const harvest = () => { grow(); const r = F.farmAction(S, i, 'harvest'); assert(r.ok, r.text); if (p.crop) { p.crop = null; p.growth = 0; } return r; };

// 기본은 그대로: 땅심 60, 덤 없음, 손해 없음
assert.equal(SO.soil(p).f, 60);
plant('turnip'); let before = (S.inventory.turnip || 0); harvest();
assert.equal((S.inventory.turnip || 0) - before, F.CROPS.turnip.yield || 1, '보통 땅심에서는 기본 수확만');
assert.equal(SO.soil(p).f, 57);
// 연작: 같은 작물 → 더 줄어든다
plant('turnip'); harvest(); assert.equal(SO.soil(p).f, 57 - 4 - 3);
plant('turnip'); const r3 = harvest(); assert(/땅심이 약해/.test(r3.text)); const low = SO.soil(p).f; assert.equal(low, 50 - 8 - 3);
// 땅심이 낮아도 수확량은 그대로(초보 부담 없음)
assert(SO.soil(p).f < 45);
// 휴경: 비워 둔 밤마다 +6
p.tilled = true; F.sleep(S); S.mapId = 'garden'; S.player.x = (p.x + .5) * T; S.player.y = (p.y + 1.4) * T;   // 아침에는 방에서 일어나므로 밭으로 다시 데려온다
 assert.equal(SO.soil(p).f, low + 6);
// 윤작: 다른 작물 → +10
plant('carrot'); const r4 = harvest(); assert(/윤작/.test(r4.text)); assert.equal(SO.soil(p).f, low + 6 + 10 - 3);

// 비료
S.inventory.rich_compost = 1; p.tilled = true;
let r = F.farmAction(S, i, 'seed', 'rich_compost'); assert(r.ok); assert.equal(SO.soil(p).f, Math.min(100, low + 13 + 30));
S.inventory.quality_fert = 1; S.inventory.yield_fert = 1;
assert(F.farmAction(S, i, 'seed', 'quality_fert').ok);
assert.equal(F.farmAction(S, i, 'seed', 'yield_fert').ok, false, '한 칸에 비료 하나');
assert.equal(SO.soil(p).x, 'quality');
// 품질 향상 비료 + 확률 0 → 특상
plant('turnip'); R = 0; const pr = S.inventory.turnip_prime || 0; harvest(); R = .99;
assert((S.inventory.turnip_prime || 0) > pr, '특상 전환'); assert(!SO.soil(p).x, '거두면 비료는 사라진다');
// 수확량 증가 비료
S.inventory.yield_fert = 1; p.tilled = true; F.farmAction(S, i, 'seed', 'yield_fert');
plant('potato'); R = .1; before = ['potato', 'potato_prime', 'potato_gold'].reduce((n, k) => n + (S.inventory[k] || 0), 0); harvest(); R = .99;
const got = ['potato', 'potato_prime', 'potato_gold'].reduce((n, k) => n + (S.inventory[k] || 0), 0) - before;
assert(got >= (F.CROPS.potato.yield || 1) + 2, '수확량 +2 (' + got + ')');
// 성장 촉진 비료: 밤사이 한 단계 더
S.inventory.grow_fert = 1; p.tilled = true; F.farmAction(S, i, 'seed', 'grow_fert'); plant('carrot');
p.growth = 1; p.watered = true; R = 0; F.sleep(S); S.mapId = 'garden'; S.player.x = (p.x + .5) * T; S.player.y = (p.y + 1.4) * T;   // 아침에는 방에서 일어나므로 밭으로 다시 데려온다
 R = .99;
assert(p.growth >= 3, '물 준 성장 1 + 촉진 1');
p.crop = null; p.growth = 0;
// 기존 퇴비: 땅심 +10
const f1 = SO.soil(p).f; S.inventory.fertilizer = 1; p.tilled = true; assert(F.farmAction(S, i, 'seed', 'fertilizer').ok); assert.equal(SO.soil(p).f, Math.min(100, f1 + 10));
// 상점에서 살 수 있다(가격·해금)
for (const k of ['rich_compost', 'grow_fert', 'quality_fert', 'yield_fert']) assert(I[k].price && F.itemUnlocked(S, k), k);
// 퇴비통에서 만들 수 있다
for (const j of ['rich', 'growf', 'qualf', 'yieldf']) assert(M.KINDS.compost.jobs.includes(j) && M.job(j), j);

// 희귀 변이: 확률 0이면 최상(또는 특상)과 한 단계 높은 씨앗 + 도감 기록
delete SO.soil(p).x; plant('turnip'); p.lv = 3; R = 0;
const seeds = V.dist(S, 'bag', 'turnip_seed')[4] || 0;
const rm = harvest(); R = .99;
assert(/희귀 변이/.test(rm.text)); assert.equal((V.dist(S, 'bag', 'turnip_seed')[4] || 0) - seeds, 1); assert(V.bk(S, 'turnip').rare >= 1);

// 거대 작물: 3×3 콜리플라워가 다 자라면 합쳐질 수 있고, 한꺼번에 거둔다
S = F.newGame(); F.normalize(S); G.ensure(S); S.flags.fieldOpen = true; S.mapId = 'farmland'; S.player.rp = 9999; S.player.x = 9 * T; S.player.y = 14 * T;
for (let y = 10; y < 13; y++) for (let x = 8; x < 11; x++) { const c = window.GardenLand.claim(S, x, y); const q = S.landPlots[c.index]; q.tilled = true; q.crop = 'cauliflower'; q.growth = F.CROPS.cauliflower.days; q.lv = 2; }
R = 0; const notes = []; SO.formGiants(S, notes); R = .99;
assert(notes.some(n => /거대한/.test(n))); assert.equal(S.landPlots.filter(q => q.giant).length, 9);
const k = S.landPlots.findIndex(q => q.giant && q.x === 9 && q.y === 11);
const cb = S.inventory.cauliflower || 0;
r = F.farmAction(S, k, 'harvest'); assert(r.ok && r.giant, r.text);
assert.equal(S.inventory.cauliflower - cb, 12); assert.equal(V.dist(S, 'bag', 'cauliflower')[2], 12, '품종 레벨 유지');
assert(S.landPlots.every(q => !q.crop && !q.giant));

// 안내 문구
assert(/땅심/.test(SO.hint(S, S.landPlots[0])));
// 저장·불러오기: 땅 상태 유지, 온실 밭도
const raw = JSON.parse(JSON.stringify(S)); F.normalize(raw); assert.equal(raw.landPlots[0].soil.last, 'cauliflower');
Math.random = realRandom;
console.log('soil: ok');
