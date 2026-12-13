// 1-1 남쪽 개간지: 빈 땅 개간, 밭 만들기·되돌리기, 밤사이 성장, 저장, 뒤뜰 밭 번호 보존.
const assert = require('node:assert/strict');
const store = {};
global.window = {};
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
require('../model.js');
// 콘텐츠 모듈 대신 설비(비료·스프링클러) 기록만 흉내 낸다.
const content = { fert: {}, sprinklers: {} };
window.GardenContent = { ensure: () => content, extend() {} };
require('../farm-land.js');
const F = window.FarmModel, L = window.GardenLand, T = F.TILE;

// 출입구: 뒤뜰 ↔ 개간지 양방향, 첫 주가 지나야 열림
const gate = F.MAPS.garden.portals.find(p => p.to === 'farmland');
assert(gate && gate.requiredFlag === 'fieldOpen');
assert(F.MAPS.farmland.portals.some(p => p.to === 'garden'));
assert(F.canStand('garden', gate.spawn ? 20.05 * T : 0, 39.2 * T), '뒤뜰 돌아오는 자리에 설 수 있어야 합니다');
assert(F.canStand('farmland', gate.spawn.x, gate.spawn.y), '개간지 도착 자리에 설 수 있어야 합니다');

const s = F.newGame(); F.normalize(s);
const gardenCount = s.plots.length;
s.mapId = 'farmland'; s.player.x = 10.5 * T; s.player.y = 10.5 * T; s.player.rp = 999;
s.content = { debris: { list: [{ id: 'w', k: 'weed', x: 12.5, y: 10.5, m: 'farmland' }] } };

// 갈 수 있는 곳과 없는 곳
assert(L.tillable(s, 11, 10).ok);
assert(!L.tillable(s, 12, 10).ok, '잔해가 있는 칸은 먼저 치워야 합니다');
assert(!L.tillable(s, 0, 10).ok && !L.tillable(s, 10, 0).ok, '울타리·담장 곁은 갈 수 없습니다');
assert(!L.tillable(s, 16, 2).ok, '문 앞 길은 비워 둡니다');
s.mapId = 'garden'; assert(!L.tillable(s, 11, 10).ok, '뒤뜰에서는 새로 갈 수 없습니다'); s.mapId = 'farmland';

// 괭이질: 빈 땅 → 밭 칸, 기력 부족이면 되돌림
const c1 = L.claim(s, 11, 10);
assert.equal(F.farmAction(s, c1.index, 'hoe').ok, true);
assert(s.landPlots[c1.index].tilled && s.landPlots[c1.index].land);
s.player.rp = 0;
const c2 = L.claim(s, 11, 11);
const failed = F.farmAction(s, c2.index, 'hoe');
if (!failed.ok) { L.unclaim(s, c2); assert.equal(s.landPlots.length, 1, '실패한 칸은 남지 않습니다'); }
s.player.rp = 999;

// 씨·물·밤사이 성장, 뒤뜰 밭 번호는 그대로
s.inventory.turnip_seed = 5;
assert(F.farmAction(s, c1.index, 'seed', 'turnip_seed').ok);
assert(F.farmAction(s, c1.index, 'water').ok);
F.sleep(s);
assert.equal(s.landPlots[c1.index].growth, 1);
assert.equal(s.plots.length, gardenCount);
assert(F.allPlots(s).includes(s.landPlots[c1.index]));

// 저장·불러오기
F.save(s);
const back = F.load();
assert.equal(back.landPlots.length, s.landPlots.length);
assert.equal(back.landPlots[c1.index].crop, 'turnip');

// 되돌리기: 작물이 있으면 거절, 없으면 잔디(번호는 남기고 다음 개간 때 다시 씀)
assert.equal(L.restore(s, c1.index).ok, false);
Object.assign(s.landPlots[c1.index], { crop: null, growth: 0 });
content.fert['ld:' + c1.index] = 3;
assert.equal(L.restore(s, c1.index).ok, true);
assert.equal(s.landPlots[c1.index].tilled, false);
assert(!content.fert['ld:' + c1.index], '되돌린 칸의 퇴비 기록은 지웁니다');
s.mapId = 'farmland';const before = s.landPlots.length, c3 = L.claim(s, 14, 14);
assert.equal(s.landPlots.length, before, '빈 칸을 다시 씁니다');
assert.equal(c3.index, c1.index);
// 스프링클러가 놓인 빈 칸은 다시 쓰지 않는다
s.landPlots[c3.index].x = 14; content.sprinklers['ld:' + c3.index] = 1;
const c4 = L.claim(s, 15, 15);
assert.notEqual(c4.index, c3.index);

// 비워 둔 밭은 사흘 밤 뒤 잔디로, 퇴비 칸·작물 칸은 그대로
{
  const t = F.newGame(); F.normalize(t); t.mapId = 'farmland'; t.player.rp = 999; t.content = { debris: { list: [] } };
  for (const k in content.fert) delete content.fert[k]; for (const k in content.sprinklers) delete content.sprinklers[k];
  const a = L.claim(t, 5, 8); F.farmAction(t, a.index, 'hoe');
  const b = L.claim(t, 6, 8); F.farmAction(t, b.index, 'hoe'); content.fert['ld:' + b.index] = 1;
  const c = L.claim(t, 7, 8); F.farmAction(t, c.index, 'hoe'); t.inventory.turnip_seed = 1; F.farmAction(t, c.index, 'seed', 'turnip_seed');
  const notes = [];
  L.overgrow(t, notes); L.overgrow(t, notes);
  assert.equal(t.landPlots[a.index].tilled, true, '이틀 밤까지는 그대로');
  L.overgrow(t, notes);
  assert.equal(t.landPlots[a.index].tilled, false, '사흘 밤이 지나면 잔디');
  assert.equal(t.landPlots[b.index].tilled, true, '퇴비 준 칸은 그대로');
  assert.equal(t.landPlots[c.index].tilled, true, '작물 칸은 그대로');
  assert(notes.some(n => n.includes('잔디로 돌아갔습니다')));
  delete content.fert['ld:' + b.index];
}

// 예전 저장(landPlots 없음)도 안전하게
const old = F.newGame(); delete old.landPlots; F.normalize(old); L.normalize(old);
assert.deepEqual(old.landPlots, []);
console.log('ok farm-land');
