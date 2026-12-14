// 1-3 가공 기계: 14종(+훈제통) 만들기·해금 → 편집 모드로 놓기 → 맡기기(등급) → 시간·잠자기 → 꺼내기, 숙성·씨앗·퇴비·벌통, 저장실 연결.
const assert = require('node:assert/strict');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), body: { classList: { toggle() {} }, append() {}, dataset: {} }, addEventListener() {} };
global.addEventListener = () => {}; global.setInterval = () => 0; global.Image = class {};
for (const f of ['model', 'content', 'life', 'guests', 'fields', 'farm-land', 'harvest', 'storage']) require(`../${f}.js`);
let S;
require('../farm-edit.js'); require('../farm-machines.js'); try { require('../growth.js'); } catch (e) { console.log('growth.js 없이:', e.message); }
window.GardenScene = { state: () => S, toast() {}, busy: () => false, itemIcon: () => '' };
const F = window.FarmModel, G = window.GardenContent, M = window.GardenMachines, E = window.FarmEdit, T = F.TILE, I = F.ITEMS;
const act = (...a) => G.action(S, 'machine', ...a);
// 절대 시각으로 시간 보내기(advanceMinutes는 하루 끝에서 멈춘다)
const pass = m => { const t = M.now(S) + m; S.day = Math.floor(t / 1440); S.minutes = t % 1440; };

// 명세의 14종 + 훈제통
assert.deepEqual(Object.keys(M.KINDS).sort(), ['beehive', 'cask', 'cheese', 'churn', 'compost', 'dryer', 'jam', 'keg', 'loom', 'mayo', 'mill', 'oilpress', 'pickler', 'seedmaker', 'smoker'].sort());
S = F.newGame(); F.normalize(S); G.ensure(S);
// 저장실 가공 목록은 모두 어느 기계가 맡는다
const covered = new Set(Object.values(M.KINDS).flatMap(k => Array.isArray(k.jobs) ? k.jobs : []));
for (const p of G.cellar.PROCESS) assert(covered.has(p[0]), '저장실 일 ' + p[0] + '을 맡는 기계가 없음');
for (const k of Object.values(M.KINDS)) if (Array.isArray(k.jobs)) for (const j of k.jobs) assert(M.job(j), k.name + ' 작업 ' + j);
// 등급 완성품 아이템
assert(I.jam_prime && I.jam_gold && I.wine_prime && I.wine_gold && I.mayonnaise_prime && I.cloth);

S.inventory = { timber: 400, stone: 200, iron: 80, fiber: 120, strawberry: 8, strawberry_prime: 4, strawberry_gold: 1 };
// 해금 조건
S.day = 3;
assert.equal(act('build', 'keg').ok, false, '양조통은 2주 차부터');
assert.equal(act('build', 'cheese').ok, false, '치즈 제조기는 소·염소가 있어야');
assert.equal(act('build', 'cask').ok, false);
S.day = 15; assert.equal(act('build', 'keg').ok, true);
S.day = 22; assert.equal(act('build', 'cask').ok, true, '양조통을 만든 뒤 4주 차부터 숙성통');
S.content.ranch.animals.push({ kind: 'cow' }); assert.equal(act('build', 'cheese').ok, true);
for (const k of ['jam', 'seedmaker', 'compost', 'beehive']) assert.equal(act('build', k).ok, true, k);
// 재료 부족
const iron = S.inventory.iron; S.inventory.iron = 0; assert.equal(act('build', 'smoker').ok, false); S.inventory.iron = iron;

// 놓기 (가방을 비워 둔다)
for (const k of ['timber', 'stone', 'iron', 'fiber']) delete S.inventory[k];
S.flags.fieldOpen = true; S.mapId = 'farmland'; S.day = 22; S.minutes = 600;
const spots = []; for (let y = 6; y < 22 && spots.length < 8; y += 2) for (let x = 4; x < 60 && spots.length < 8; x += 2) if (!E.freeSpot(S, 'farmland', x + .5, y + .6)) spots.push([x + .5, y + .6]);
const place = kind => { S.mapId='farmland'; E._state.on = true; E._state.tool = 'place'; E._state.type = 'm_' + kind; const [x, y] = spots.shift(); E.act(S, { ok: true, x, y }); return M.st(S).list.at(-1); };
const jam = place('jam');
assert(jam.kind === 'jam' && !F.canStand('farmland', jam.x * T, (jam.y - .45) * T, 8));

// 보통 맡기기 → 12시간
let r = act('start', jam.id, 'jam.0'); assert.equal(r.ok, true, r.text);
assert.equal(S.inventory.strawberry, 4); assert.equal(jam.job.end - jam.job.start, 12 * 60);
assert.equal(act('start', jam.id, 'jam.0').ok, false, '한 대에 한 가지씩');
assert.equal(act('start', jam.id, 'smoke.0').ok, false, '맞지 않는 일');
E._state.tool = 'remove';
let h = E.evaluate(S, { wx: jam.x, wy: jam.y - .2, x: jam.x, y: jam.y }); assert(h.hit && !h.ok, '작업 중 철거 불가');
// 이동해도 작업 유지
E._state.tool = 'move'; E.act(S, E.evaluate(S, { wx: jam.x, wy: jam.y - .2, x: jam.x, y: jam.y }));
const [mx, my] = spots.shift(); E.act(S, { ok: true, x: mx, y: my });
assert(jam.x === mx && jam.job && jam.job.p === 'jam', '옮겨도 작업 그대로');
// 잠자기 뒤 완성
S.minutes = 1300; const notes = F.sleep(S).notes || [];
assert(notes.some(n => /가공 기계/.test(n)));
r = act('collect', jam.id); assert.equal(r.ok, true, r.text); assert.equal(S.inventory.jam, 2);
assert.equal(act('collect', jam.id).ok, false, '두 번 꺼낼 수 없음(복제 방지)');
// 특상 재료 → 특상 완성품
r = act('start', jam.id, 'jam.1'); assert.equal(r.ok, true, r.text); assert.equal(S.inventory.strawberry_prime || 0, 0);
pass( 12 * 60); act('collect', jam.id); assert.equal(S.inventory.jam_prime, 2);
assert.equal(act('start', jam.id, 'jam.2').ok, false, '최상 딸기 1개로는 부족');

// 숙성통: 보통 → 특상 → 최상
const cask = place('cask'); S.inventory.wine = 1;
r = act('start', cask.id, 'age_wine.0'); assert.equal(r.ok, true, r.text); pass( 24 * 60); r = act('collect', cask.id); assert.equal(r.ok, true, r.text);
assert.equal(S.inventory.wine_prime, 1);
assert.equal(act('start', cask.id, 'age2_wine.0').ok, true); pass( 48 * 60); act('collect', cask.id);
assert.equal(S.inventory.wine_gold, 1);
// 씨앗 추출기(2-2): 수확물 1개 → 씨앗 1~3개 (자세한 개량 시험은 tests/variety.cjs)
const sm = place('seedmaker'); S.inventory.carrot_prime = 1;
const sj = M.jobsOf(S, sm).map(j => j.id); assert(sj.includes('seed_carrot'));
const seeds = S.inventory.carrot_seed || 0;
assert.equal(act('start', sm.id, 'seed_carrot.1').ok, true); pass( 120); act('collect', sm.id);
const ns = S.inventory.carrot_seed - seeds; assert(ns >= 1 && ns <= 3, '씨앗 1~3개(2-2)');
// 퇴비통: 아무 작물 6개
const cp = place('compost'); S.inventory.turnip = 3; S.inventory.potato = 3; S.inventory.beet_prime = 2;
const fert = S.inventory.fertilizer || 0;
const scrap = () => Object.entries(S.inventory).filter(([id]) => ['crop', 'forage'].includes(I[id]?.type) && !/_(prime|gold)$/.test(id) && !['honey', 'truffle'].includes(id)).reduce((n, [, v]) => n + v, 0);
const sc = scrap(); assert.equal(act('start', cp.id, 'compost_s.0').ok, true); assert.equal(sc - scrap(), 6, '아무 작물 6개를 쓴다'); assert.equal(S.inventory.beet_prime, 2, '특상 작물은 퇴비로 쓰지 않는다');
pass( 720); act('collect', cp.id); assert.equal(S.inventory.fertilizer - fert, 3);
// 벌통: 놓자마자 모으기 시작, 꺼내면 다시 시작, 겨울엔 쉼
const hive = place('beehive'); assert(hive.job && hive.job.p === 'honey');
pass( 2 * 1440); const honey = S.inventory.honey || 0;
r = act('collect', hive.id); assert.equal(r.ok, true); assert.equal(S.inventory.honey - honey, 1); assert(hive.job, '꺼내면 다시 모은다');
// 저장실·작업대 연결
assert(/정원 가공 기계/.test(G.panel(S, 'cellar', () => '').html));
assert(/숙성통/.test(G.chestBench(S, () => '')) && /🔒/.test(G.chestBench(S, () => '')), '작업대: 기계 목록과 잠긴 기계 조건');
// 저장·불러오기, 예전 dev 이름 옮기기, 깨진 기록 정리
const raw = JSON.parse(JSON.stringify(S));
raw.content.machines.list.push({ id: 'zz', kind: 'nope' }, { id: 'm90', kind: 'preserves', job: { p: 'jam', end: 1 } }, { id: 'm91', kind: 'dryer', job: { p: 'jam' } });
const pc = raw.content.machines.pending.cheese; raw.content.machines.pending.press = 2;
M.st(raw);
assert.equal(raw.content.machines.list.find(x => x.id === 'm90').kind, 'jam');
assert.equal(raw.content.machines.list.find(x => x.id === 'm91').job, null);
assert(!raw.content.machines.list.some(x => x.id === 'zz'));
assert.equal(raw.content.machines.pending.cheese, pc + 2);
console.log('machines: ok');

S=F.newGame();F.normalize(S);G.ensure(S);S.mapId='garden';S.player.x=15*T;S.player.y=15*T;
const unit=(id,x,map='garden',end=1)=>({id,kind:'jam',map,x,y:15,job:{p:'jam',q:0,end}});
const group=[unit('near1',16),unit('near2',20),unit('far',24),unit('other',15,'farmland'),unit('busy',17,'garden',M.now(S)+60)];
M.st(S).list=group;
assert.match(G.panel(S,'machine-near1',()=> '').html,/machine:collectNear:near1/);
assert(!act('collectNear','far').ok);
S.inventory={jam:F.STACK_SIZE*F.bagCapacity(S)-2};
let batch=act('collectNear','near1');
assert.match(batch.text,/가방이 부족/);assert.equal(F.roomFor(S,'jam'),0);
assert.deepEqual(group.map(x=>!!x.job),[false,true,true,true,true]);
assert(!act('collectNear','near1').ok);
S.inventory={};assert(act('collectNear','near1').ok);assert.equal(S.inventory.jam,2);
assert(!act('collectNear','near1').ok);
assert.deepEqual(group.map(x=>!!x.job),[false,false,true,true,true]);
