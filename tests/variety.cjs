// 2단계 품종: 장부(2-5)·레벨 효과(2-1)·씨앗 추출 개량(2-2)·도감·등록 종자(2-3).
const assert = require('node:assert/strict');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), body: { classList: { toggle() {} }, append() {}, dataset: {} }, addEventListener() {} };
global.addEventListener = () => {}; global.setInterval = () => 0; global.Image = class {};
for (const f of ['model', 'content', 'life', 'guests', 'fields', 'farm-land', 'harvest', 'storage', 'farm-edit', 'farm-machines', 'farm-flowers', 'farm-orchard']) require(`../${f}.js`);
try { require('../growth.js'); } catch (e) {}
require('../variety.js');
let S; window.GardenScene = { state: () => S, toast() {}, busy: () => false, itemIcon: () => '', reset() {} };
const F = window.FarmModel, G = window.GardenContent, V = window.GardenVariety, M = window.GardenMachines, E = window.FarmEdit, T = F.TILE, I = F.ITEMS;
const lv = (id, key = 'bag') => V.dist(S, key, id);

// --- 2-5 예전 저장은 모두 Lv.1, 아이템 ID는 늘지 않는다 ---
S = F.newGame(); F.normalize(S); G.ensure(S);
S.inventory = { turnip: 5, turnip_seed: 4 };
assert.deepEqual(lv('turnip'), { 1: 5 });
assert(!Object.keys(I).some(id => /_lv\d|lv\d+$/.test(id)), '레벨별 아이템 ID를 만들지 않는다');

// 레벨 붙이기·낮은 레벨부터 쓰기
V.giveAt(S, 'turnip', 3, 4);           // Lv.4 ×3
assert.deepEqual(lv('turnip'), { 1: 5, 4: 3 });
F.removeItem(S, 'turnip', 6);           // 다른 코드가 6개 씀 → Lv.1 5개 + Lv.4 1개
assert.deepEqual(lv('turnip'), { 4: 2 });
// 섞이지 않음: Lv.4 2개 + Lv.7 1개
V.giveAt(S, 'turnip', 1, 7);
assert.deepEqual(lv('turnip'), { 4: 2, 7: 1 });

// 상자 이동은 레벨째: 첫 보관 상자(c0)·다른 상자
F.deposit(S, 'turnip', 2);
assert.equal(S.storage.turnip, 2); assert.deepEqual(lv('turnip', 'c0'), { 4: 2 }); assert.deepEqual(lv('turnip'), { 7: 1 });
F.withdraw(S, 'turnip', 2); assert.deepEqual(lv('turnip'), { 4: 2, 7: 1 });
S.inventory.timber = 60; S.inventory.stone = 20;
G.action(S, 'chest', 'build', 'chest'); const C = G.chests; C.addBox(S, 'garden', 30.5, 30.6); const box = C.st(S).list[1]; C.st(S).pending = 0;
C.st(S).open = box.id;
G.action(S, 'chest', 'put', 'turnip', 3);
assert.deepEqual(V.dist(S, box.id, 'turnip'), { 4: 2, 7: 1 }); assert(!S.inventory.turnip);
G.action(S, 'chest', 'take', 'turnip', 3); assert.deepEqual(lv('turnip'), { 4: 2, 7: 1 }, '꺼내도 레벨 그대로');

// 판매: 높은 레벨부터 팔고 보너스
S.gold = 0; let r = F.sell(S, 'turnip', 1);
assert(r.ok && /품종 보너스/.test(r.text)); assert.deepEqual(lv('turnip'), { 4: 2 });
assert.equal(S.gold, I.turnip.sell + Math.round(I.turnip.sell * .3));
// 출하: 보너스는 다음 날 아침
r = F.ship(S, 'turnip', 1); assert(r.ok); assert(V.V(S).shipBonus > 0);

// --- 심기: 높은 레벨 씨앗부터, 밭에 레벨 기록 → 수확물이 그 레벨 ---
S.inventory = { turnip_seed: 3 }; V.giveAt(S, 'turnip_seed', 2, 5);   // Lv.1 3, Lv.5 2
S.mapId = 'garden'; S.player.rp = 999;
const i = S.plots.findIndex(p => p.zone !== 'flowers' && !p.crop);
const p = S.plots[i]; p.tilled = true;
S.player.x = (p.x + .5) * T; S.player.y = (p.y + 1.4) * T;
r = F.farmAction(S, i, 'seed', 'turnip_seed'); assert(r.ok, r.text);
assert.equal(p.lv, 5); assert.deepEqual(lv('turnip_seed'), { 1: 3, 5: 1 });
p.growth = F.CROPS.turnip.days; p.watered = true;
r = F.farmAction(S, i, 'harvest'); assert(r.ok, r.text);
const got = ['turnip', 'turnip_prime', 'turnip_gold'].reduce((n, id) => n + (lv(id)[5] || 0), 0);
assert(got >= 1, '수확물은 Lv.5'); assert(!lv('turnip')[1] && !lv('turnip_prime')[1], 'Lv.1로 섞이지 않음');
assert(/품종 Lv.5/.test(r.text));
assert.equal(V.bk(S, 'turnip').planted, 1); assert(V.bk(S, 'turnip').harvested >= 1); assert.equal(V.bk(S, 'turnip').max, 5);
// 설정: 심을 때 낮은 레벨부터
V.V(S).opt.plantHigh = false; p.tilled = true; F.farmAction(S, i, 'seed', 'turnip_seed'); assert.equal(p.lv, 1); V.V(S).opt.plantHigh = true;

// --- 요리: 재료 레벨 평균을 이어받는다 / 먹으면 더 회복 ---
const [rid, rc] = Object.entries(F.RECIPES).find(([, r0]) => r0.ingredients && !r0.tasting && Object.keys(r0.output || {}).length === 1 && Object.keys(r0.ingredients).every(k => I[k]?.type === 'crop'));
S.inventory = {}; S.player.rp = 999;
for (const [k, n] of Object.entries(rc.ingredients)) V.giveAt(S, k, n, 6);
r = F.craft(S, rid); assert(r.ok, r.text);
const outId = Object.keys(rc.output)[0];
assert.deepEqual(lv(outId), { 6: rc.output[outId] }, '요리는 재료 레벨(평균)을 이어받는다');
// 먹으면 Lv.6 보너스(+25%)
if (I[outId].type === 'food') { S.player.hp = 1; S.player.rp = 1; r = F.consume(S, outId); assert(r.ok); assert(S.player.hp >= Math.min(S.player.maxHp, 1 + Math.round(I[outId].hp * 1.25)) || S.player.hp === S.player.maxHp); }
// --- 2-2 씨앗 추출기 ---
S = F.newGame(); F.normalize(S); G.ensure(S); S.day = 10; S.mapId = 'garden';
S.inventory = { timber: 40, stone: 30, iron: 10 };
assert(G.action(S, 'machine', 'build', 'seedmaker').ok);
const sm = { id: 'm1', kind: 'seedmaker', map: 'garden', x: 30.5, y: 30.6, job: null }; M.st(S).list.push(sm); M.st(S).pending.seedmaker = 0;
// node에서는 growth.js(최상품)가 없을 수 있어 그때는 특상으로 시험한다
const [GS, GQ, GP] = I.turnip_gold ? ['_gold', 2, .5] : ['_prime', 1, .3];
S.inventory = {}; V.giveAt(S, 'turnip' + GS, 1, 3); V.giveAt(S, 'turnip', 2, 9); V.giveAt(S, 'turnip', 1, 10);
const tiles = M.jobsOf(S, sm); assert(tiles.some(t => t.L === 3 && t.counts[GQ] === 1) && tiles.some(t => t.L === 9) && tiles.some(t => t.L === 10));
assert(/개량/.test(G.panel(S, 'machine-m1', () => '').html) && new RegExp(Math.round(GP * 100) + '%').test(G.panel(S, 'machine-m1', () => '').html), '추출 전에 개량 확률 표시');
// 없는 레벨은 못 맡김
assert.equal(G.action(S, 'machine', 'start', 'm1', 'seed_turnip.0.4').ok, false);
// 여러 번 돌려 결과 확인: 레벨은 같거나 +1, 1~3개, Lv.10은 그대로
const results = [];
for (const [q, L] of [[GQ, 3], [0, 9], [0, 9], [0, 10]]) {
  r = G.action(S, 'machine', 'start', 'm1', `seed_turnip.${q}.${L}`); assert(r.ok, r.text);
  sm.job.end = M.now(S);
  const before = { ...lv('turnip_seed') };
  r = G.action(S, 'machine', 'collect', 'm1'); assert(r.ok, r.text);
  const after = lv('turnip_seed'), diff = {}; for (const k of Object.keys(after)) if ((after[k] || 0) > (before[k] || 0)) diff[k] = after[k] - (before[k] || 0);
  const ks = Object.keys(diff).map(Number); assert.equal(ks.length, 1); const got2 = ks[0], n = diff[got2];
  assert(n >= 1 && n <= 3, '씨앗 1~3개'); assert(got2 === L || got2 === L + 1, '레벨은 내려가지 않고 최대 +1'); assert(got2 <= 10);
  if (got2 > L) assert(r.improved && /개량 성공/.test(r.text));
  results.push(got2);
}
assert.equal(results[3], 10, 'Lv.10은 그대로');
assert(V.bk(S, 'turnip').max >= 9);
// 개량 확률이 실제로 동작하는지(최상 50%): 여러 번
let ups = 0;
for (let k = 0; k < 40; k++) { V.giveAt(S, 'turnip' + GS, 1, 2); G.action(S, 'machine', 'start', 'm1', `seed_turnip.${GQ}.2`); sm.job.end = M.now(S); S.minutes += 1; if (G.action(S, 'machine', 'collect', 'm1').improved) ups++; F.removeItem(S, 'turnip_seed', num(S.inventory.turnip_seed)); }
assert(ups > 40 * GP - 12 && ups < 40 * GP + 12, '개량 확률 약 ' + GP + ' (' + ups + '/40)');
function num(v) { return +v || 0; }

// --- 2-3 도감 보상·등록 종자 ---
S = F.newGame(); F.normalize(S); G.ensure(S); S.gold = 2000;
const notes = V.improved(S, 'carrot', 4, 5, '시험'); assert(notes.some(n => /보상 100파딩/.test(n))); assert.equal(S.gold, 2100);
V.improved(S, 'carrot', 9, 10); assert.equal(V.bk(S, 'carrot').rew[10] > 0, true);
const gold = S.gold;
r = G.action(S, 'seedbook', 'buy', 'carrot', 7); assert(r.ok, r.text);
assert.equal(lv('carrot_seed')[7], 1); assert.equal(gold - S.gold, V.regPrice('carrot', 7));
assert.equal(G.action(S, 'seedbook', 'buy', 'turnip', 3).ok, false, '등록 안 된 품종은 못 받음');
assert(/당근/.test(G.panel(S, 'seedbook', () => '').html));

// --- 저장·불러오기 그대로 / 깨진 장부 정리 ---
const raw = JSON.parse(JSON.stringify(S)); F.normalize(raw); G.ensure(raw);
assert.equal(V.dist(raw, 'bag', 'carrot_seed')[7], 1);
raw.inventory.carrot_seed = 2; raw.content.variety.lv.bag.carrot_seed = { 0: 3, 11: 2, abc: 1, 4: -1, 7: 5 };   // 수량보다 많고 이상한 값
assert.deepEqual(V.dist(raw, 'bag', 'carrot_seed'), { 7: 2 }, '이상한 값은 버리고 수량에 맞춘다');
console.log('variety: ok');
