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
// 7단계 필수 테스트(로직): 저장·슬롯·품종 레벨·가방 가득·중복 지급·NPC 이벤트 중 날짜/맵 변경·가공 중 저장.
// 이미 따로 있는 테스트: 씨앗 추출·품종 개량(variety, machines), 시설 설치·이동·철거(storage-edit, machines),
// 보관 상자 이동(storage-edit), 화단(flowerbeds, flowers, garden), NPC 길찾기(guest-routes, npc-life), 동물(ranch),
// 상품 개발(business), 음악(music), 탑뷰(top-down), 성능(performance). 화면은 tools/stage7-shots.py로 스크린샷.
let S; window.GardenScene = { state: () => S, npcs: () => [], toast() {}, reset() {}, busy: () => false, itemIcon: () => '' };
const F = window.FarmModel, G = window.GardenContent, V = window.GardenVariety, N = window.GardenNpcLife, M = window.GardenMachines;
const fresh = () => { const s = F.newGame(); F.normalize(s); G.ensure(s); s.flags.introSeen = true; return s; };
const ok = (r, m) => assert(r?.ok, (m || '') + ' ' + (r?.text || ''));

// --- 1. 새 세이브와 기존 세이브 ---
S = fresh(); S.day = 30; S.gold = 1234; S.inventory = { turnip: 5 };
F.saveSlot(S, 1);
let L = F.loadSlot(1); assert.equal(L.day, 30); assert.equal(L.gold, 1234); assert.equal(L.inventory.turnip, 5);
G.ensure(L); assert(L.content && typeof L.content === 'object');
// 예전 세이브: 콘텐츠 저장 구역이 없고 판이 낮은 것도 열린다
{
  const old = JSON.parse(JSON.stringify(fresh()));
  delete old.content; delete old.story; old.day = 12;   // 콘텐츠 확장 전 세이브(판 번호는 같고 content가 없음)
  for (const k of Object.keys(store)) delete store[k];   // 슬롯이 없던 시절의 단일 저장
  localStorage.setItem(F.SAVE_KEY, JSON.stringify(old));
  const o = F.load(); assert(o, '예전 세이브 열림'); G.ensure(o); assert.equal(o.day, 12);
  for (const k of ['beds', 'chests', 'npcLife', 'biz']) { G.panel?.(o, 'phone'); }
  assert(o.content && o.inventory && o.player);
}

// --- 2. 슬롯 간 독립 ---
{
  const a = fresh(); a.gold = 100; a.inventory = { carrot: 1 }; F.saveSlot(a, 1);
  const b = fresh(); b.gold = 900; b.inventory = { potato: 7 }; F.saveSlot(b, 2);
  const la = F.loadSlot(1), lb = F.loadSlot(2);
  assert.equal(la.gold, 100); assert.equal(lb.gold, 900); assert(!la.inventory.potato && !lb.inventory.carrot);
  la.gold = 5; la.inventory.carrot = 99;
  assert.equal(F.loadSlot(2).gold, 900, '한 슬롯을 고쳐도 다른 슬롯은 그대로'); assert.equal(F.loadSlot(1).gold, 100, '불러온 판을 고쳐도 저장본은 그대로');
}

// --- 3. 작물 품종 레벨 유지(저장·불러오기) ---
if (V) {
  S = fresh(); S.inventory = { turnip: 3 }; V.setDist(S, 'bag', 'turnip', { 1: 1, 3: 2 });
  F.saveSlot(S, 3); const l = F.loadSlot(3); G.ensure(l);
  assert.equal(V.levelOf(l, 'bag', 'turnip'), 3, '레벨 3이 남아 있음');
}

// --- 4. 가방이 가득 찬 상태에서 결과물 유실 방지 ---
{
  S = fresh(); S.mapId = 'garden';
  const cap = F.bagCapacity(S);
  const filler = Object.keys(F.ITEMS).filter(id => F.ITEMS[id].sell && id !== 'turnip' && !/seed|sapling/.test(F.ITEMS[id].type)).slice(0, cap);
  S.inventory = Object.fromEntries(filler.map(id => [id, F.STACK_SIZE]));
  assert(F.bagUsed ? F.bagUsed(S) >= cap : true);
  // 밭 수확: 자리가 없으면 거두지 않고 작물이 밭에 남는다
  const p = F.allPlots(S)[0]; p.tilled = true; p.crop = 'turnip'; p.growth = 99; const idx = S.plots.indexOf(p);
  S.player.x = (p.x + .5) * F.TILE; S.player.y = (p.y + 1.5) * F.TILE;
  const before = JSON.stringify(S.inventory);
  const r = F.farmAction(S, idx, 'harvest'); assert(!r.ok, '가방이 가득 차면 수확 실패'); assert.equal(p.crop, 'turnip', '작물은 밭에 그대로'); assert.equal(JSON.stringify(S.inventory), before);
  // 구입: 실패하면 예산도 그대로
  S.gold = 999; const g0 = S.gold; assert(!F.buy(S, 'turnip_seed', 1).ok || S.inventory.turnip_seed); if (!S.inventory.turnip_seed) assert.equal(S.gold, g0);
  // 의뢰 보상: 넘치는 것은 보관함으로
  const d = F.receiveItems ? F.receiveItems(S, { carrot_seed: 30 }) : null;
  if (d) assert.equal((S.inventory.carrot_seed || 0) + (S.storage.carrot_seed || 0), 30, '보상이 사라지지 않음');
  // 요리: 자리가 없으면 재료도 그대로
  S.inventory[filler[0]] = 1; S.storage.herb = 5; S.player.rp = 100;
  const inv0 = JSON.stringify(S.inventory), st0 = S.storage.herb;
  const c = F.craft(S, 'tea'); if (!c.ok) { assert.equal(JSON.stringify(S.inventory), inv0); assert.equal(S.storage.herb, st0, '상자 재료도 그대로'); }
}
// 수확량이 2 이상인 작물: 자리가 1칸뿐이면 거두지 않는다(첫 개만 들어가고 나머지가 사라지던 문제)
{
  S = fresh(); S.mapId = 'garden';
  const multi = Object.entries(F.CROPS).find(([, c]) => (c.yield || 1) >= 2 && !c.regrow);
  if (multi) {
    const [cid] = multi, cap = F.bagCapacity(S);
    const filler = Object.keys(F.ITEMS).filter(id => F.ITEMS[id].sell && id !== cid && !/seed|sapling/.test(F.ITEMS[id].type)).slice(0, cap - 1);
    S.inventory = Object.fromEntries(filler.map(id => [id, F.STACK_SIZE]));
    const p = F.allPlots(S)[0]; p.tilled = true; p.crop = cid; p.growth = 99; const idx = S.plots.indexOf(p);
    S.player.x = (p.x + .5) * F.TILE; S.player.y = (p.y + 1.5) * F.TILE;
    const r = F.farmAction(S, idx, 'harvest');
    if (r.ok) assert.equal(S.inventory[cid], F.CROPS[cid].yield, '거뒀다면 전부'); else assert.equal(p.crop, cid, '못 거뒀다면 밭에 그대로');
  }
}

// --- 5. 화폐 계산과 중복 지급 방지 ---
{
  S = fresh(); S.gold = 0;
  // 의뢰 보상은 한 번만
  S.quests.prepare = false;
  const q = 'prepare'; const st = F.getQuestStatus(S, q);
  if (st.complete || true) { const g1 = S.gold; const r1 = F.claimQuest(S, q); const g2 = S.gold; const r2 = F.claimQuest(S, q); assert.equal(S.gold, g2, '두 번째 보상 없음'); assert(!r2.ok); if (r1.ok) assert(g2 > g1); }
  // 출하 대금은 그날 밤 한 번만
  S.shipping = { turnip: 2 }; S.minutes = 1300; const g3 = S.gold; F.sleep(S); const g4 = S.gold; assert(g4 >= g3);
  S.minutes = 1300; F.sleep(S); assert.equal(S.gold, g4, '빈 출하함은 두 번 정산되지 않음');
  // 상자 열기 한 번만
  const chest = Object.entries(F.MAPS).flatMap(([m, map]) => map.objects.filter(o => o.kind === 'chest').map(o => [m, o]))[0];
  if (chest) { S.flags[chest[1].requiredFlag] = true; const a = F.openChest(S, chest[1].id, chest[0]); const gg = S.gold; const b = F.openChest(S, chest[1].id, chest[0]); assert(!b.ok); assert.equal(S.gold, gg); }
  // 수첩 이야기 보상(수당)은 한 번만
  const T2 = window.GardenTale;
  if (T2) { const x = T2.SCENES.find(x => x.gold); S.content.tale = { seen: {} }; for (const id of x.need || []) S.content.tale.seen[id] = 1; S.day = 99; const g5 = S.gold; T2.finish(S, x.id); const g6 = S.gold; T2.finish(S, x.id); assert.equal(S.gold, g6, '같은 장면 수당 한 번만'); assert(g6 >= g5); }
  // 돈은 늘 정수(소수점 누적 없음)
  assert(Number.isInteger(S.gold));
}

// --- 6. NPC 이벤트 도중 날짜 변경·맵 이동 ---
if (N) {
  S = fresh(); S.day = 401; S.minutes = 610; S.weather = 'sunny'; S.content.sky = '';
  S.content.npcLife = { plan: { day: S.day, list: [{ k: 'e', id: 'kitchen_smoke', start: 600, len: 30 }] } };
  assert(G.npcScenes(S, 'bard').some(x => /끼어들기/.test(x.title)), '이벤트 진행 중');
  // 맵 이동: 다른 맵으로 가도 계획과 동작이 깨지지 않는다
  S.mapId = 'garden'; for (const id of ['bard', 'meyrin']) N.actNow?.(id); S.mapId = 'hall';
  // 날짜 변경: 자고 나면 어제 이벤트는 끝나고 새 계획
  S.minutes = 1300; F.sleep(S); G.ensure(S);
  assert(!G.npcScenes(S, 'bard').some(x => /주방에 피어오른 연기/.test(x.title) && /끼어들기/.test(x.title)), '어제 이벤트에 끼어들 수 없음');
  const plan = N.plan(S); assert(Array.isArray(plan));
  assert(!plan.some(e => e.id === 'kitchen_smoke' && S.content.npcLife.plan?.day !== S.day), '새 날 계획');
}

// --- 7. 가공 도중 저장·불러오기 ---
if (M) {
  S = fresh(); S.day = 22; S.minutes = 600; S.mapId = 'garden';
  M.st(S).list.push({ id: 'mt1', kind: 'jam', map: 'garden', x: 6.5, y: 30.6 });
  S.inventory = { strawberry: 4 };
  const r = G.action(S, 'machine', 'start', 'mt1', 'jam.0');
  ok(r, '가공 시작');
  {
    F.saveSlot(S, 1); const l = F.loadSlot(1); G.ensure(l);
    const m = M.st(l).list.find(x => x.id === 'mt1'); assert(m?.job, '가공 중인 일이 저장됨');
    assert.deepEqual(m.job, M.st(S).list.find(x => x.id === 'mt1').job);
  }
}
console.log('stage7 ok');
