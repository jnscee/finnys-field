// 실제 게임 모듈의 납품 UI·동작·품종 장부·저장 슬롯 회귀 테스트.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), body: { classList: { toggle() {} }, append() {}, dataset: {} }, addEventListener() {} };
global.addEventListener = () => {}; global.setInterval = () => 0; global.Image = class {};
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const required = new Set(['model.js','household.js','content.js','life.js','fields.js','farm-machines.js','growth.js','variety.js','ranch-plus.js']);
// 테스트와 직접 관련된 모듈을 실제 페이지 순서로 로딩한다.
for (const m of html.matchAll(/<script src="([^"?]+)\?/g)) {
  if (required.delete(m[1])) require(path.join(root, m[1]));
}
assert.equal(required.size, 0);
const F = window.FarmModel, G = window.GardenContent, V = window.GardenVariety, I = F.ITEMS;
let S;
window.GardenScene = { state: () => S, toast() {}, busy: () => false, itemIcon: () => '', reset() {} };
function fresh() {
  for (const k of Object.keys(store)) delete store[k];
  S = F.newGame(); F.normalize(S); G.ensure(S);
  S.day = 7; S.inventory = {}; S.storage = {};
  return S;
}
const act = (s, bundle, item) => G.action(s, 'bundle', bundle, item);
const btn = (s, bundle, item) => {
  const node = G.tab(s, 'bundles', () => '').match(new RegExp('<button[^>]*data-content="bundle:' + bundle + ':' + item + '"[^>]*>[^<]*</button>'));
  return node?.[0];
};
const snap = s => JSON.stringify({ inv:s.inventory, storage:s.storage, bundles:s.content.bundles, gold:s.gold, owned:s.content.owned, lv:V.V(s).lv, rel:s.relationships, journal:s.journal, slots:s.content.cellar.slots, rod:s.content.rodLevel });
const restored = () => { const s = F.loadSlot('auto'); assert(s, '실제 자동 저장 슬롯 읽기'); return s; };
const cases = [];
const test = (name, fn) => cases.push([name,fn]);
test('특상/최상 각각 단독 3개: 표시·버튼·차감·복원', () => {
  for (const q of ['_prime','_gold']) {
    const s = fresh(), id = 'egg'+q;
    assert(I[id]); s.inventory[id] = 3;
    assert.match(btn(s,'pantry','egg'), /3\/3/);
    assert.doesNotMatch(btn(s,'pantry','egg'), /disabled/);
    assert(act(s,'pantry','egg').ok);
    assert.equal(F.owned(s,'egg'),0);
    assert.equal(s.content.bundles.given.pantry.egg,7);
    assert.equal(btn(s,'pantry','egg'),undefined);
    assert.equal(restored().content.bundles.given.pantry.egg,7);
    assert.equal(F.owned(restored(),'egg'),0);
  }
});
test('혼합 품질: 일반→특상→최상 순서, 초과분 보존', () => {
  const s = fresh(); Object.assign(s.inventory,{egg:1,egg_prime:1,egg_gold:3});
  assert.match(btn(s,'pantry','egg'), /5\/3/);
  assert(act(s,'pantry','egg').ok);
  assert.equal(s.inventory.egg,undefined); assert.equal(s.inventory.egg_prime,undefined);
  assert.equal(s.inventory.egg_gold,2);
  assert.equal(restored().inventory.egg_gold,2);
});
test('부족 수량·보관함 제외·알 수 없는 품목: 차감·저장·보상 없음', () => {
  const s=fresh(); s.inventory.egg_prime=2; s.storage.egg_gold=3;
  assert.match(btn(s,'pantry','egg'), /disabled/); assert.match(btn(s,'pantry','egg'), /2\/3/);
  const before=snap(s);
  assert(!act(s,'pantry','egg').ok); assert(!act(s,'pantry','egg_gold').ok);
  assert(!act(s,'pantry','constructor').ok); assert(!act(s,'unknown','egg').ok);
  assert.equal(snap(s),before); assert.equal(F.loadSlot('auto'),null);
});
test('품종 설정 낮은/높은 레벨 우선 각각: 저장 전후 정확한 분포', () => {
  for (const low of [true,false]) {
    const s=fresh(); s.inventory.egg=1; s.inventory.egg_prime=4; s.inventory.egg_gold=2;
    V.setDist(s,'bag','egg',{8:1}); V.setDist(s,'bag','egg_prime',{1:1,3:1,7:2}); V.setDist(s,'bag','egg_gold',{9:2});
    s.storage.egg_prime=1; V.setDist(s,'c0','egg_prime',{5:1});
    V.V(s).opt.useLow=low;
    assert(act(s,'pantry','egg').ok);
    const expected=low?{7:2}:{1:1,3:1};
    for (const x of [s,restored()]) {
      assert.deepEqual(V.dist(x,'bag','egg'),{}); assert.deepEqual(V.dist(x,'bag','egg_prime'),expected);
      assert.deepEqual(V.dist(x,'bag','egg_gold'),{9:2});
      assert.deepEqual(V.dist(x,'c0','egg_prime'),{5:1});
    }
  }
});
test('납품한 개별 품목 중복 호출(복원 포함) 차감 없음', () => {
  let s=fresh(); s.inventory.egg=6; assert(act(s,'pantry','egg').ok);
  for (const x of [s,restored()]) {
    const before=snap(x); assert(!act(x,'pantry','egg').ok); assert.equal(snap(x),before);
  }
});
test('7개 목록 요구량·보상 유지, 완료/전체 보상 및 복원 후 중복 방지', () => {
  let s=fresh(); const gold=s.gold; let subtotal=0;
  const expected = {
    spring:[{pea:3,turnip:5,wild_greens:2,violet:1},300],
    summer:[{tomato:3,corn:2,blueberry:5,raspberry:2},300],
    autumn:[{pumpkin:1,eggplant:3,sweet_potato:3,chestnut:3,mushroom:2},400],
    winter:[{spinach:3,leek:2,sprouts:3,holly:2},400],
    pond:[{crucian:1,carp:1,loach:1,trout:1,perch:1},300],
    pantry:[{jam:1,pickles:1,cheese:1,dried_herb:1,egg:3,milk:2},300],
    parlor:[{rose:3,rosewater:1,apple:2,pear:2,white_strawberry:1},500]
  };
  const expectedRewards = {spring:{strawberry_seed:6},summer:{blueberry_seed:4},autumn:{pumpkin_seed:3},winter:{winter_stew:2}};
  for (const [id,, ,need,reward] of G.BUNDLES) {
    assert.deepEqual([need,reward.gold],expected[id]);
    const before=s.gold, rel=s.relationships.sebastian;
    const slots=s.content.cellar.slots;
    for (const [item,n] of Object.entries(need)) {
      const key = I[item+'_prime'] ? item+'_prime' : item;
      s.inventory[key]=n;
      assert.doesNotMatch(btn(s,id,item), /disabled/);
      const r=act(s,id,item); assert(r.ok,r.text);
      assert.equal(F.owned(s,item),0);
      s=restored(); S=s; G.ensure(s);
    }
    subtotal+=reward.gold;
    assert.equal(s.content.bundles.done[id],7);
    assert.equal(s.gold-before,reward.gold+(id==='parlor'?2500:0));
    assert(s.relationships.sebastian>rel);
    for (const [item,n] of Object.entries(expectedRewards[id]||{})) assert.equal((s.inventory[item]||0)+(s.storage[item]||0),n);
    if(id==='pond') assert.equal(s.content.rodLevel,1);
    if(id==='pantry') assert.equal(s.content.cellar.slots,slots+1);
    if(id==='parlor') assert.equal(s.content.owned.silver_vase,7);
    const item=Object.keys(need)[0], snapshot=snap(s);
    assert(!act(s,id,item).ok); assert.equal(snap(s),snapshot);
  }
  assert.equal(Object.keys(s.content.bundles.done).length,7);
  assert.equal(s.gold,gold+subtotal+2500);
  assert.equal(s.content.bundles.all,7);
  assert.equal(s.content.owned.garden_plaque,7);
  assert.match(G.tab(s,'bundles',()=>''),/완료 7 \/ 7/);
  assert.equal(snap(restored()),snap(s));
});
test('보상 씨앗 기존 고품종 유지, 새 보상은 Lv.1', () => {
  let s=fresh(); s.inventory.strawberry_seed=2;
  V.setDist(s,'bag','strawberry_seed',{5:2});
  for (const [item,n] of Object.entries(G.BUNDLES[0][3])) {
    s.inventory[item]=n;
    assert(act(s,'spring',item).ok);
  }
  for (const x of [s,restored()]) assert.deepEqual(V.dist(x,'bag','strawberry_seed'),{1:6,5:2});
});
let failed=0;
for (const [name,fn] of cases) {
  try { fn(); console.log('PASS '+name); } catch(e) { failed++; console.error('FAIL '+name+'\n'+e.stack); }
}
console.log((cases.length-failed)+'/'+cases.length+' passed');
if (failed) process.exitCode=1;
