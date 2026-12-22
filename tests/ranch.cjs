// 3단계 목축: 개체(3-1)·성장(3-2)·번식(3-3)·방목(3-4)·품종(3-5)·돌보기와 자동화(3-6)·성격(3-7)·품질·품평회(3-8), 예전 저장.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), body: { classList: { toggle() {} }, append() {}, dataset: {} }, addEventListener() {} };
global.addEventListener = () => {}; global.setInterval = () => 0; global.Image = class {}; global.performance = global.performance || { now: () => Date.now() };
// index.html 순서대로, 화면 전용 스크립트만 빼고 불러온다
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)\?/g)) { const f = m[1]; if (/^(game|windows|ms-icons|orient|renderer|edge|estate-map|field-pointer|manor|greenhouse)/.test(f)) continue; try { require(path.join(root, f)); } catch (e) { /* 화면이 필요한 모듈 */ } }
let S; window.GardenScene = { state: () => S, toast() {}, busy: () => false, itemIcon: () => '', reset() {} };
const F = window.FarmModel, G = window.GardenContent, RP = window.GardenRanch, I = F.ITEMS;
const rch = (...a) => G.action(S, 'rch', ...a);

// 슬롯을 처음 열 때는 목장 초기화보다 가방·보관함·출하함 정리가 먼저다.
{
  const cold = F.newGame();
  cold.inventory.milk_prime = 2; cold.storage.horse_hair_gold = 1; cold.shipping.large_goat_milk_prime = 3;
  assert(F.saveSlot(cold, 3).ok);
  const loaded = F.loadSlot(3);
  assert.deepEqual([loaded.inventory.milk_prime, loaded.storage.horse_hair_gold, loaded.shipping.large_goat_milk_prime], [2, 1, 3]);
}

// --- 예전 저장: 동물은 그대로, 개체 정보가 채워지고, 아침 자동 수거는 유지 ---
S = F.newGame(); F.normalize(S); G.ensure(S); S.day = 40;
S.content.ranch = { coop: 1, barn: 1, animals: [{ kind: 'hen', name: '단추', love: 70, fedDay: 0, pettedDay: 0, since: 3 }, { kind: 'cow', name: '구름', love: 50, fedDay: 0, since: 5 }] };
G.ensure(S); const r = RP.st(S);
for (const a of r.animals) for (const k of ['id', 'breed', 'coat', 'pers', 'born', 'full', 'hap', 'hp', 'ab', 'par']) assert(a[k] !== undefined, k);
assert.equal(RP.stage(S, r.animals[0]), 2, '예전 동물은 어른');
assert(r.collector, '예전 목장은 자동 수집 유지'); assert(r.doors.coop && r.doors.barn);
assert.equal(r.animals[0].name, '단추');

// --- 품종(3-5)·말·희귀 품종 잠금 ---
for (const k of ['hen', 'cow', 'sheep', 'horse']) assert(RP.BREEDS[k], k);
assert.deepEqual(Object.values(RP.BREEDS.hen).map(b => b[0]), ['흰 닭', '갈색 닭', '검은 닭']);
assert(G.ANIMALS.horse && I.horse_hair);
S.gold = 99999;
assert.equal(rch('buy', 'hen', 'black').ok, false, '검은 닭은 처음엔 잠김');
assert(rch('buy', 'hen', 'brown').ok); assert(rch('buy', 'sheep', 'white').ok); assert(rch('buy', 'sheep', 'white').ok);
const brown = r.animals.find(a => a.breed === 'brown');
assert.equal(brown.coat, 'brown'); assert(RP.PERS[brown.pers]);

// --- 방목(3-4): 시각만으로 위치, 밤·비·문 닫힘이면 안, 저녁에 귀가 ---
S.mapId = 'garden'; S.weather = 'sunny'; S.minutes = 720;
const sheep = r.animals.find(a => a.kind === 'sheep');
const p1 = RP.poseAt(S, sheep, 720, 0), p2 = RP.poseAt(S, sheep, 720, 0);
assert(!p1.hidden && p1.x === p2.x && p1.y === p2.y, '같은 시각이면 같은 자리(화면 밖에서도 그대로)');
assert(F.canStand('garden', p1.x * F.TILE, p1.y * F.TILE, 4), '울타리·건물 안으로 들어가지 않음');
const [x0, y0, x1, y1] = G.RANCH.SITES.barn.pen; assert(p1.x >= x0 && p1.x <= x1 && p1.y >= y0 - .5 && p1.y <= y1);
assert(RP.poseAt(S, sheep, 1300, 0).hidden, '밤에는 축사 안');
S.weather = 'rain'; const stub = sheep.pers === 'stubborn'; assert.equal(!!RP.poseAt(S, sheep, 720, 0).hidden, !stub, '비 오면 들어감(고집쟁이는 잠깐 나감)'); S.weather = 'sunny';
r.doors.barn = false; assert(RP.poseAt(S, sheep, 720, 0).hidden, '문을 닫으면 안'); r.doors.barn = true;
assert(rch('call', sheep.id).ok || sheep.pers === 'stubborn');
if (sheep.recall === S.day) assert(RP.poseAt(S, sheep, 720, 0).hidden, '불러들이면 축사로'); delete sheep.recall;
// 성격마다 나오는 시각이 다르다(3-7)
const lazy = { ...sheep, id: 'x1', pers: 'lazy' }, active = { ...sheep, id: 'x2', pers: 'active' };
assert(RP.plan(S, lazy, r)[0] > RP.plan(S, active, r)[0], '느긋한 동물은 늦게 나온다');
const timid = { ...sheep, id: 'x3', pers: 'timid' }, stubborn = { ...sheep, id: 'x4', pers: 'stubborn' };
assert(RP.plan(S, timid, r)[1] < RP.plan(S, stubborn, r)[1], '겁쟁이는 일찍, 고집쟁이는 늦게 들어간다');

// --- 돌보기(3-6) ---
S.inventory = { fiber: 10, animal_brush: 1, milk_pail: 1, shears: 1, carrot: 3, animal_medicine: 1 };
assert(rch('pet', sheep.id).ok); assert.equal(rch('pet', sheep.id).ok, false, '쓰다듬기는 하루 한 번');
const love0 = sheep.love; assert(rch('brush', sheep.id).ok); assert(sheep.love > love0);
assert(rch('feed', sheep.id).ok); assert(rch('treat', sheep.id).ok);
assert(rch('water', 'barn').ok); r.clean.barn = 40; S.player.rp = 50; assert(rch('clean', 'barn').ok); assert.equal(r.clean.barn, 100);
sheep.hp = 20; sheep.sick = S.day; assert(rch('heal', sheep.id).ok); assert(!sheep.sick && sheep.hp >= 60);

// --- 밤사이: 포만·행복·건강·생산·품질(3-8) ---
r.collector = null;   // 손으로 거두기 시험
for (const a of r.animals) { a.fedDay = S.day; a.love = 95; a.hap = 95; a.hp = 100; a.fedN = 0; }
r.water.coop = S.day; r.water.barn = S.day; r.clean.coop = 100; r.clean.barn = 100;
sheep.fedN = (G.ANIMALS.sheep.every || 1) - 1;
S.minutes = 1200; F.sleep(S);
const hen = r.animals.find(a => a.name === '단추');
assert(r.loot.coop.some(id => /egg/.test(id)), '달걀은 닭장 바닥에(줍기)');
assert(r.loot.coop.some(id => /_(prime|gold)$/.test(id)), '애정·행복·건강이 높으면 특상 이상');
assert(sheep.ready?.length && sheep.ready.every(id => /wool/.test(id)), '양털은 털깎기로');
const eggs = r.loot.coop.length; assert(rch('collect', 'coop').ok); assert.equal(r.loot.coop.length, 0);
assert(rch('take', sheep.id).ok); assert(!sheep.ready);
const q = RP.quality(S, hen, r); assert(q.q >= 1);
// 굶기면 포만·애정이 준다
const sad = r.animals.find(a => a.kind === 'cow'); sad.fedDay = 0; sad.recall = S.day; const f0 = sad.full; F.sleep(S); assert(sad.full < f0);
// 자동 급수기·자동 수집기
S.gold = 99999; S.inventory = { iron: 100, stone: 80, timber: 100, dark_iron: 5 }; assert(rch('build', 'waterer').ok); assert(rch('build', 'collector').ok);
for (const a of r.animals) { a.fedDay = S.day; a.fedN = 0; } F.sleep(S); assert.equal(r.loot.coop.length, 0, '자동 수집기가 거둔다'); assert(r.water.coop === S.day);

// --- 번식(3-3)·성장(3-2) ---
const ewe = sheep, ram = r.animals.filter(a => a.kind === 'sheep').find(a => a !== sheep);
ewe.love = 80; ram.love = 80; delete ewe.preg;
assert(rch('breed', ewe.id, ram.id).ok, '애정 60 이상 어른 둘'); assert(ewe.preg);
S.day = ewe.preg.due - 1; S.minutes = 1200; for (const a of r.animals) a.fedDay = S.day;
const n0 = r.animals.length; F.sleep(S);
assert.equal(r.animals.length, n0 + 1, '출산');
const lamb = r.animals.at(-1);
assert.equal(lamb.kind, 'sheep'); assert.equal(RP.stage(S, lamb), 0); assert.deepEqual(lamb.par, [ewe.id, ram.id]); assert(ewe.kids.includes(lamb.id));
assert.equal(lamb.name, '', '새끼 이름은 직접'); assert(/이름 없는/.test(RP.label(S, lamb)));
assert(lamb.ab >= .7 && lamb.ab <= 1.5);
// 새끼에게도 먹이·쓰다듬기
S.inventory.fiber = 1; // 폭풍이 지나간 뒤 받는 재료와 무관하게 먹이를 준비한다.
assert(rch('feed', lamb.id).ok); assert.equal(S.inventory.fiber || 0, 0);
assert(rch('pet', lamb.id).ok);
// 성장: 7일 뒤 어린 양, 14일 뒤 어른
S.day += 7; assert.equal(RP.stage(S, lamb), 1); S.day += 7; assert.equal(RP.stage(S, lamb), 2);
// 자리가 없으면 짝짓기 불가
const full = r.animals.length; for (let k = 0; k < 20 && RP.st(S).animals.filter(a => G.ANIMALS[a.kind].home === 'barn').length < 8; k++) r.animals.push({ kind: 'cow', name: 'c' + k, born: 1 });
G.ensure(S); ewe.love = 90; ram.love = 90; delete ewe.preg;
assert.equal(rch('breed', ewe.id, ram.id).ok, false, '출산 전 축사 공간 확인');
r.animals.splice(full);
// 희귀 털색 유전: 부모가 희귀 털이면 확률이 오른다, 검은 털이 나오면 검은 품종 해금
let rare = 0; for (let k = 0; k < 200; k++) { S.day++; const { rare: rr } = RP.child(S, r, 'sheep', { ...ewe, coat: 'silver' }, ram); if (rr) rare++; }
assert(rare > 10 && rare < 70, '희귀 털색 ' + rare + '/200');
r.animals.splice(full);
// 닭: 수정란 → 부화기
S.inventory = { timber: 40, iron: 10, fertile_egg: 1 }; S.gold = 9999;
assert(rch('build', 'incubator').ok); assert(rch('incubate', 'fertile_egg').ok); assert(r.incubator);
S.day = r.incubator.due - 1; const c0 = r.animals.length; F.sleep(S);
assert.equal(r.animals.length, c0 + 1); assert.equal(r.animals.at(-1).kind, 'hen'); assert.equal(RP.stage(S, r.animals.at(-1)), 0);
r.animals.splice(c0);

// --- 품평회(3-8) ---
const g = F.getSeason(S); S.day = S.day - g.day + RP.FAIR_DAY; S.minutes = 600;
hen.love = 100; hen.hap = 100; hen.hp = 100; hen.ab = 1.4;
const gold0 = S.gold; const fr = rch('fair', hen.id); assert(fr.ok, fr.text);
assert.equal(rch('fair', hen.id).ok, false, '한 번만');
const rec = Object.values(r.fair).at(-1); assert(rec.rank >= 1 && rec.rank <= 4);
if (rec.rank === 1) { assert(hen.champ && hen.ribbons === 1); assert(S.gold > gold0); }

// --- 특수 의뢰로 희귀 품종 해금 ---
S.inventory = { egg_prime: 10 }; assert(rch('req', 'black_hen').ok); assert(r.unlock['hen:black']); assert(rch('buy', 'hen', 'black').ok || RP.st(S).animals.filter(a => G.ANIMALS[a.kind].home === 'coop').length >= 8);

// --- 화면 ---
for (const t of ['animals', 'house', 'family', 'fair']) { rch('tab', t); assert(G.panel(S, 'ranch', () => '').html.length > 100, t); }
assert(/성격/.test(G.panel(S, 'animal-' + hen.id, () => '').html));
// 저장·불러오기
const raw = JSON.parse(JSON.stringify(S)); F.normalize(raw); G.ensure(raw); const r2 = RP.st(raw);
assert.equal(r2.animals.length, r.animals.length); assert.deepEqual(r2.animals.map(a => a.id), r.animals.map(a => a.id));
console.log('ranch: ok');
// 3-8 우수 품질 재료 → 요리 성능(레벨)
{
  const V = window.GardenVariety;
  const [rid, rc] = Object.entries(F.RECIPES).find(([, r0]) => r0.ingredients && !r0.tasting && Object.keys(r0.output || {}).length === 1 && Object.entries(r0.ingredients).some(([k, n]) => F.CROPS[k] && I[k + '_gold'] && n >= 1) && Object.keys(r0.ingredients).every(k => I[k]));
  S = F.newGame(); F.normalize(S); G.ensure(S); S.player.rp = 999; S.inventory = {}; S.content.recipes[rid] = 1;
  const gk = Object.keys(rc.ingredients).find(k => F.CROPS[k] && I[k + '_gold']);
  for (const [k, n] of Object.entries(rc.ingredients)) { if (k === gk) { if (n > 1) F.addItem(S, k, n - 1); F.addItem(S, k + '_gold', 1); } else F.addItem(S, k, n); }
  const res = F.craft(S, rid); assert(res.ok, res.text);
  const out = Object.keys(rc.output)[0];
  assert(Math.max(...Object.keys(V.dist(S, 'bag', out)).map(Number)) >= 2, '최상 재료로 만든 요리는 레벨이 더 붙는다');
  console.log('ranch(요리 품질): ok');
}

// 뒤뜰과 일지는 같은 축사 기록을 쓰고 가방에 넣지 못한 산물은 돌려놓는다.
{
  S = F.newGame(); F.normalize(S); G.ensure(S);
  const yard = RP.st(S);
  assert.deepEqual(RP.careSpots(S), []);
  yard.coop = 1;
  yard.animals.push({kind:'hen'}, {kind:'duck'});
  G.ensure(S);
  const frames = () => RP.careSpots(S).map(o => o.frame);
  assert.deepEqual(frames(), [0,2,7]);
  S.inventory = {fiber:1};
  assert(!rch('feedHome','coop').ok);
  assert.equal(S.inventory.fiber, 1);
  assert(rch('feed', yard.animals[0].id).ok);
  S.inventory.fiber = 1;
  assert(rch('feedHome','coop').ok);
  assert(!S.inventory.fiber);
  assert(!rch('feedHome','coop').ok);
  yard.waterer = 1;
  assert(!rch('water','coop').ok);
  S.player.rp = 0;
  assert(!rch('clean','coop').ok);
  assert.deepEqual(frames(), [1,3,7]);
  yard.loot.coop.push('egg_gold', 'fertile_duck_egg');
  const pile = [...yard.loot.coop];
  S.inventory = { fiber: F.stackSize('fiber') * (F.bagCapacity(S)-1) };
  assert(!rch('collect','coop').ok);
  assert.deepEqual(yard.loot.coop, pile);
  assert(!S.inventory.egg_gold);
  assert(rch('pickup','coop','egg_gold').ok);
  assert.equal(S.inventory.egg_gold, 1);
  assert(!rch('pickup','coop','egg_gold').ok);
  assert(!rch('pickup','coop','fertile_duck_egg').ok);
  assert.deepEqual(yard.loot.coop, ['fertile_duck_egg']);
  assert.deepEqual(frames(), [1,3,7,5]);
  assert(F.saveSlot(S,2).ok);
  S = F.loadSlot(2);
  assert.deepEqual(frames(), [1,3,7,5]);
  S.mapId = 'hall';
  assert.deepEqual(frames(), []);
  console.log('ranch(뒤뜰 돌봄): ok');
}

// --- 미수거 산물: 등급·크기가 달라도 개체마다 먼저 생산한 3개만 남긴다. ---
{
  function barn(kind, ready) {
    S = F.newGame(); F.normalize(S); G.ensure(S); S.day = 40;
    S.inventory = { milk_pail: 1, shears: 1, animal_brush: 1 };
    const yard = RP.st(S);
    yard.barn = 1; yard.collector = null; yard.waterer = 1; yard.doors.barn = false;
    const a = { kind, name: '구름', born: 1, pers: 'active', ab: 1, love: 49, hap: 89, hp: 100, ready };
    yard.animals.push(a);
    return a;
  }
  function sleepFed(a) {
    a.fedDay = S.day; S.minutes = 1200; RP.st(S).clean.barn = 100;
    return F.sleep(S);
  }
  function reload() {
    assert(F.saveSlot(S, 1).ok); S = F.loadSlot(1); G.ensure(S);
    return RP.st(S).animals[0];
  }
  function fillBag(free) {
    delete S.inventory.fiber; // 앞선 밤에 얻은 섬유는 빈칸을 계산하기 전에 비운다.
    S.inventory.fiber = F.stackSize('fiber') * (F.bagCapacity(S) - F.bagUsed(S) - free);
    assert.equal(F.bagCapacity(S) - F.bagUsed(S), free);
  }

  // 구버전 단일 묶음 → 실제 하루 경과 → 새 슬롯 왕복 → 직접 수거
  barn('cow', { id: 'milk', n: 2 });
  let a = reload();
  const mixed = ['milk', 'milk', 'milk_prime'];
  assert.match(sleepFed(a).text, /목장에 거둘 산물이 3개/);
  a = reload();
  assert.deepEqual(a.ready, mixed);
  assert(G.panel(S, 'animal-' + a.id, () => '').html.includes('우유 2 · 특상 우유 1'));
  a.love = 80; sleepFed(a);
  assert.deepEqual(a.ready, mixed, '가득 차면 새로 나온 진한 우유로 덮어쓰지 않음');
  const love = a.love;
  delete S.inventory.milk_pail;
  assert(!rch('take', a.id).ok); S.inventory.milk_pail = 1;
  fillBag(1);
  const before = { ...S.inventory };
  assert(!rch('take', a.id).ok, '빈칸 하나로 서로 다른 두 묶음을 받을 수 없음');
  assert.deepEqual(S.inventory, before); assert.deepEqual(a.ready, mixed); assert.equal(a.love, love);
  S.inventory.milk = 1; // 빈칸이 없어도 기존 우유 묶음에만 공간이 있다.
  assert(!rch('take', a.id).ok); assert.equal(S.inventory.milk, 1);
  F.removeItem(S, 'fiber', F.stackSize('fiber'));
  assert(rch('take', a.id).ok);
  assert.deepEqual([S.inventory.milk, S.inventory.milk_prime, a.love], [3, 1, love + 1]);
  assert(!a.ready && !rch('take', a.id).ok);
  assert(!reload().ready && S.inventory.milk_prime === 1);
  console.log('ranch(기존 저장·직접 수거·빈칸/묶음·3개 상한): ok');

  // 염소젖에서 진한 염소젖으로 바뀌어도 기존 품질 유지. 수레는 초과분만 보관함으로.
  a = barn('goat', { id: 'goat_milk_gold', n: 1 }); a.love = 58;
  sleepFed(a); assert.deepEqual(a.ready, ['goat_milk_gold']);
  sleepFed(a); assert.deepEqual(a.ready, ['goat_milk_gold', 'large_goat_milk_prime']);
  S.estate = { ...S.estate, cart: true }; fillBag(1);
  assert(rch('take', a.id).ok);
  assert.equal(S.inventory.goat_milk_gold, 1); assert.equal(S.storage.large_goat_milk_prime, 1);
  assert(!a.ready && !S.inventory.large_goat_milk_prime && !S.storage.goat_milk_gold);
  F.takeCartNote();

  // 말은 빗질과 말총 수거를 함께 시도한다. 보관 실패 시 돌봄만 적용하고 다시 거둘 수 있다.
  for (const tight of [false, true]) {
    a = barn('horse', { id: 'horse_hair', n: 2 }); a.fedN = 2; sleepFed(a);
    const affection = a.love;
    if (tight) fillBag(1);
    assert(rch('brush', a.id).ok); assert.equal(a.love, affection + 3);
    assert(!rch('brush', a.id).ok);
    if (tight) {
      assert(!S.inventory.horse_hair && !S.inventory.horse_hair_prime);
      a = reload();
      assert.deepEqual(a.ready, ['horse_hair', 'horse_hair', 'horse_hair_prime']);
      delete S.inventory.fiber; assert(rch('take', a.id).ok);
    }
    assert.deepEqual([S.inventory.horse_hair, S.inventory.horse_hair_prime], [2, 1]);
    assert(!a.ready && !rch('take', a.id).ok);
  }
  console.log('ranch(산물 전환·수레·빗질·재수거): ok');

  // 양털 3등급과 다른 개체·바닥의 산물을 합쳐 가방이 가득 차면 보관함으로 한 번만 보낸다.
  a = barn('sheep', { id: 'wool_gold', n: 1 });
  a.hap = 20; a.fedN = 2; sleepFed(a);
  a.hap = 89; sleepFed(a); sleepFed(a);
  assert.deepEqual(a.ready, ['wool_gold', 'wool']);
  sleepFed(a);
  assert.deepEqual(a.ready, ['wool_gold', 'wool', 'wool_prime']);
  const yard = RP.st(S);
  yard.animals.push({ kind: 'sheep', born: 1, ready: { id: 'wool', n: 2 } });
  yard.loot.coop.push('egg_prime'); yard.collector = 1; fillBag(0);
  F.sleep(S);
  const collected = () => ['wool_gold', 'wool', 'wool_prime', 'egg_prime'].map(id => S.storage[id]);
  assert.deepEqual(collected(), [1, 3, 1, 1]);
  assert(yard.animals.every(animal => !animal.ready) && !yard.loot.coop.length);
  F.sleep(S); assert.deepEqual(collected(), [1, 3, 1, 1]);
  assert(!S.inventory.wool && !S.inventory.wool_gold && !S.inventory.wool_prime && !S.inventory.egg_prime);

  for (const [kind, period] of Object.entries({ cow: 1, goat: 2, sheep: 3, horse: 3 })) {
    const animal = G.ANIMALS[kind];
    assert.equal(animal.every || 1, period);
    for (const id of [animal.product, animal.large]) {
      assert.equal(I[id + '_prime'].sell, Math.round(I[id].sell * 1.25));
      assert.equal(I[id + '_gold'].sell, Math.round(I[id].sell * 1.5));
    }
  }
  console.log('ranch(세 등급·자동 수집기·가득 찬 가방·생산 주기·가격): ok');
}
