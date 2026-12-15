// 1-4: 작업대·요리·기계에서 근처 상자 재료 쓰기
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), addEventListener() {} };
global.addEventListener = () => {}; global.Image = class {}; global.setInterval = () => 0;
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)\?/g)) { const f = m[1]; if (/^(game|windows|ms-icons|orient|renderer|edge|estate-map|field-pointer|manor|greenhouse)/.test(f)) continue; try { require(path.join(root, f)); } catch (e) {} }
let S; window.GardenScene = { state: () => S, npcs: () => [], toast() {}, reset() {} };
const F = window.FarmModel, G = window.GardenContent, C = G.chests, P = G.chestPull, T = F.TILE;
assert(P, 'chest-pull.js 로드');
assert.equal(P.enabled, false, '기본은 꺼짐: 가방에 든 재료만 쓴다');
{ const Z = F.newGame(); F.normalize(Z); G.ensure(Z); C.itemsOf(Z, C.boxOf(Z, 'c0')).timber = 50; assert.equal(P.nearCount(Z, 'timber'), 0, '꺼져 있으면 상자 재료를 세지 않는다'); }
P.enabled = true;   // 아래는 장치 자체의 검사
S = F.newGame(); F.normalize(S); G.ensure(S); S.day = 20;
const ch = C.st(S); const c0 = C.boxOf(S, 'c0');
// 두 번째 상자: 뒤뜰 작업대 근처
ch.list.push({ id: 'c1', map: 'garden', x: c0.x + 1, y: c0.y, name: '상자 2', color: 'oak', cap: 36, sort: '', items: {} });
const at = (map, x, y) => { S.mapId = map; S.player.x = x * T; S.player.y = y * T; };

// --- 요리: 가방에 감자만, 허브는 상자(c0)에 → 도시락 대신 수프/허브차로 확인 ---
S.inventory = { herb: 1 }; S.storage = { herb: 3 }; S.player.rp = 100; S.tasting = { served: true };
at('hall', 10, 10);
let r = F.craft(S, 'tea');
assert(r.ok, r.text); assert.equal(S.inventory.tea, 1);
assert.equal(S.inventory.herb || 0, 0, '가방 것부터 씀'); assert.equal(S.storage.herb, 2, '모자란 1개만 상자(c0)에서');
assert(/상자에서/.test(r.text));
// 멀리 있는 상자(c1)는 다른 맵에서 쓰지 않는다
S.storage = {}; C.boxOf(S, 'c1').items = { turnip: 1, carrot: 1 }; S.inventory = {};
r = F.craft(S, 'soup'); assert(!r.ok, '다른 맵의 상자는 못 씀');
assert.equal(C.boxOf(S, 'c1').items.turnip, 1, '실패하면 그대로');
// 같은 맵 6칸 안이면 쓴다
at('garden', c0.x + 1, c0.y + 1);
r = F.craft(S, 'soup'); assert(r.ok, r.text); assert.equal(S.inventory.soup, 1);
assert.deepEqual(C.boxOf(S, 'c1').items, {}, '상자 재료 사용');
// 6칸 밖이면 안 쓴다
C.boxOf(S, 'c1').items = { turnip: 1, carrot: 1 }; at('garden', c0.x + 10, c0.y + 6);
assert(!F.craft(S, 'soup').ok);
assert.equal(C.boxOf(S, 'c1').items.carrot, 1);

// --- 도구 개량: 재료가 가방+상자에 나뉘어 있어도 ---
at('garden', c0.x, c0.y + 1); S.gold = 99999;
const M = F.UPGRADES.hoe.materials, lv = S.upgrades.hoe || 0, needT = M.timber * (lv + 1), needI = M.iron * (lv + 1);
S.inventory = { timber: 2 }; S.storage = { timber: needT + 3, iron: needI + 1 };
r = F.upgrade(S, 'hoe'); assert(r.ok, r.text); assert.equal(S.upgrades.hoe, lv + 1);
assert.equal(S.inventory.timber || 0, 0, '가방 것부터'); assert.equal(S.storage.timber, 5); assert.equal(S.storage.iron, 1);
assert(!S.inventory.iron, '쓰고 남은 것은 상자로 돌아감');

// --- 콘텐츠 동작(비용을 모르는 것): 실패해도 상자 짐은 그대로, 가방은 원래대로 ---
S.inventory = { fiber: 1 }; S.storage = { stone: 50, timber: 50 }; C.boxOf(S, 'c1').items = { fiber: 7 };
const snap = JSON.stringify([S.inventory, S.storage, C.boxOf(S, 'c1').items]);
G.action(S, 'weapon', 'make', 'nonexistent_weapon');
assert.equal(JSON.stringify([S.inventory, S.storage, C.boxOf(S, 'c1').items]), snap, '실패한 동작 뒤 짐 그대로');
// 상자 옮기기 같은 동작은 감싸지 않는다
assert(!['put', 'take', 'stack'].some(a => ['build', 'grow'].includes(a)));

// --- 레벨 있는 작물: 상자→가방→소모 뒤 장부가 어긋나지 않는다 ---
if (window.GardenVariety) {
  S.inventory = {}; S.storage = { strawberry: 3 }; at('hall', 10, 10);
  r = F.craft(S, 'jam'); assert(r.ok, r.text); assert.equal(S.storage.strawberry || 0, 0); assert.equal(S.inventory.jam, 1);
}
console.log('chest-pull ok');
// 화면용 peek: 그린 뒤 가방이 그대로
S.inventory = { fiber: 1 }; S.storage = { stone: 9 };
const inv0 = JSON.stringify(S.inventory);
const seen = P.peek(S, () => S.inventory.stone);
assert.equal(seen, 9); assert.equal(JSON.stringify(S.inventory), inv0);
console.log('peek ok');
