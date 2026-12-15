// 전투 확장: 검은 숲 미궁(층 생성·길 연결·보스층·계단 잠금·지름길), 보스 패턴, 무기 강화·새 무기·돌 던지기, 여왕의 번견 의뢰·저택 습격 방어.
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
const F = window.FarmModel, G = window.GardenContent, C = window.GardenCombat, T = F.TILE;
assert(C, 'combat.js');
// --- 층 생성: 같은 층은 같은 모습, 입구에서 계단까지 걸어갈 수 있다 ---
for (let f = 1; f <= C.MAX; f++) {
  const m = C.buildFloor(f); assert.deepEqual(JSON.stringify(C.buildFloor(f)), JSON.stringify(m), '층 고정 ' + f);
  F.MAPS.maze = m;
  const step = 12, start = m.entry, goal = m.portals.find(p => p.id === 'mazeDown') || m.portals[0];
  const gx = (goal.x + goal.w / 2) * T, gy = (goal.y + goal.h / 2) * T;
  const seen = new Set(), q = [[start.x, start.y]]; let reached = false;
  while (q.length && !reached) { const [x, y] = q.shift(); const k = Math.round(x / step) + ',' + Math.round(y / step); if (seen.has(k)) continue; seen.add(k);
    if (Math.hypot(x - gx, y - gy) < 60) { reached = true; break; }
    for (const [dx, dy] of [[step, 0], [-step, 0], [0, step], [0, -step]]) if (F.canStand('maze', x + dx, y + dy, 10)) q.push([x + dx, y + dy]); }
  assert(reached, `${f}층 입구 → 계단 길`);
  const boss = m.spawns.find(e => e.boss);
  if ([5, 10, 15, 20].includes(f)) { assert(boss && boss.bossFlag === 'mazeBoss' + f && boss.pattern, '보스층 ' + f); if (f < 20) assert.equal(m.portals.find(p => p.id === 'mazeDown').requiredFlag, 'mazeClear', '계단 잠금'); assert.equal(m.objects.find(o => o.kind === 'chest').requiredFlag, 'mazeBoss' + f); }
  else assert(!boss);
  if (f === 20) assert(!m.portals.some(p => p.id === 'mazeDown'), '20층이 끝');
}
assert(C.buildFloor(12).spawns[0].hp > C.buildFloor(2).spawns[0].hp, '깊을수록 강함');
assert.equal(C.gateFloor(0), 1); assert.equal(C.gateFloor(7), 6); assert.equal(C.gateFloor(5), 1, "보스를 넘기 전에는 처음부터"); assert.equal(C.gateFloor(6), 6); assert.equal(C.gateFloor(20), 16);
assert(F.MAPS.deepwoods.portals.some(p => p.id === 'mazeGate' && p.requiredFlag === 'mazeOpen'), '깊은 숲 입구');
// --- 침입자를 모두 제압해야 아래로 가는 계단이 열린다 ---
{ const Z = F.newGame(); G.ensure(Z); Z.mapId = 'maze'; G.beforeMap(Z, 'maze', { mazeFloor: 2 });
  assert.equal(F.MAPS.maze.portals.find(p => p.id === 'mazeDown').requiredFlag, 'mazeClear');
  assert(!Z.flags.mazeClear, '들어오면 잠겨 있다');
  const foes = F.MAPS.maze.spawns; foes.slice(0, -1).forEach(e => { Z.defeated['maze:' + e.id] = true; G.defeated(Z, e); });
  assert(!Z.flags.mazeClear, '한 명이라도 남으면 잠김');
  const last = foes[foes.length - 1]; Z.defeated['maze:' + last.id] = true; const t = G.defeated(Z, last);
  assert(Z.flags.mazeClear && /계단이 열렸습니다/.test(t), '모두 제압하면 열림');
  G.beforeMap(Z, 'maze', { mazeFloor: 3 }); assert(!Z.flags.mazeClear, '다음 층은 다시 잠김'); }
// --- 들어가기: 층을 만들고, 최고 층을 기록, 지름길 ---
S = F.newGame(); F.normalize(S); G.ensure(S);
let r = G.beforeMap(S, 'maze', { mazeGate: true }); assert(r.spawn && F.MAPS.maze.mazeFloor === 1);
r = G.beforeMap(S, 'maze', { mazeFloor: 6 }); assert.equal(S.content.combat.maze.best, 6); G.beforeMap(S, 'maze', { mazeGate: true }); assert.equal(F.MAPS.maze.mazeFloor, 6, '지름길');
assert.equal(G.beforeMap(S, 'garden', {}), null);
// --- 보스 패턴 ---
const ctx = (e, hits) => ({ S, dt: .1, damagePlayer: n => hits.push(n), addEffect() {}, moveEntity: (o, dx, dy) => { o.x += dx; o.y += dy; }, foeSay() {}, spawn: x => hits.push('spawn:' + x.name) });
S.player.x = 0; S.player.y = 0;
{ const hits = [], e = { pattern: 'charge', x: 300, y: 0, attack: 20, hp: 100, maxHp: 100, pt: 5 };
  assert(G.bossAI(e, ctx(e, hits)) && e.wind, '돌진 준비'); for (let i = 0; i < 20; i++) G.bossAI(e, ctx(e, hits)); assert(hits.length && e.x < 300, '돌진해서 맞힘'); }
{ const hits = [], e = { pattern: 'slam', x: 100, y: 0, attack: 20, hp: 100, maxHp: 100, pt: 6 };
  G.bossAI(e, ctx(e, hits)); for (let i = 0; i < 15; i++) G.bossAI(e, ctx(e, hits)); assert.equal(hits[0], 30, '내려찍기 1.5배'); }
{ const hits = [], e = { pattern: 'summon', x: 600, y: 0, attack: 20, hp: 60, maxHp: 100 };
  G.bossAI(e, ctx(e, hits)); assert.equal(hits.filter(h => /spawn/.test(h)).length, 2, '부하 부르기'); e.hp = 30; G.bossAI(e, ctx(e, hits)); assert.equal(hits.filter(h => /spawn/.test(h)).length, 4); G.bossAI(e, ctx(e, hits)); assert.equal(hits.filter(h => /spawn/.test(h)).length, 4, '두 번까지'); }
// --- 무기: 새 무기, 강화, 돌 던지기 ---
assert(G.WEAPONS.some(w => w[0] === 'w_shears') && G.WEAPONS.some(w => w[0] === 'w_scythe'));
S.content.weapons = { w_club: 1 }; S.content.weapon = 'w_club'; const p0 = G.weaponPower(S);
S.inventory.iron = 100; S.inventory.dark_iron = 30; S.gold = 99999;
assert(G.action(S, 'weapon2', 'up', 'w_club').ok); assert(G.weaponPower(S) > p0, '강화하면 공격력');
for (let i = 0; i < 4; i++) G.action(S, 'weapon2', 'up', 'w_club'); assert.equal(C.wl(S, 'w_club'), 5); assert(!G.action(S, 'weapon2', 'up', 'w_club').ok, '최대 +5');
assert(!G.action(S, 'weapon2', 'up', 'w_rake').ok, '없는 무기');
S.skills.combat = 1; assert(!G.throwSkill(S).ok); S.skills.combat = 3; S.inventory.stone = 1; assert(G.throwSkill(S).ok && !S.inventory.stone, '돌 하나'); assert(!G.throwSkill(S).ok, '돌이 없으면');
assert(/무기 강화/.test(G.weaponBench(S, () => '')));
// --- 의뢰 ---
for (const day of [1, 2]) {
  const early=F.newGame(); F.normalize(early); G.ensure(early);
  early.day=day;
  const offers=()=>G.npcScenes(early,'ciel').filter(x=>x.title==='여왕의 번견 의뢰');
  early.stats.enemiesDefeated=2;
  assert.equal(offers().length,0);
  early.stats.enemiesDefeated=3;
  assert.equal(offers().length,1,'날짜에 관계없이 누적 3명 제압으로 시엘의 의뢰가 열린다');
  assert.deepEqual(G.missionRows(early),[],'해금만으로 자동 수주되지 않는다');
}
S.stats.enemiesDefeated = 3; S.flags.deepOpen = true; S.day = 15;
const list = C.missions(S); assert(list.length >= 2 && list.some(m => m.kind === 'defend'));
const menu = () => G.npcScenes(S, 'ciel').filter(x => x.title === '여왕의 번견 의뢰');
assert.equal(menu().length, 1);
assert.equal(menu()[0].mark, '?', '이번 주에 처음 확인하는 의뢰');
assert.equal(menu()[0].start().panel, 'missions');
assert.equal(menu()[0].mark, '', '확인한 뒤 진행 중인 의뢰');
const hunt = list.find(m => m.kind === 'hunt'), def = list.find(m => m.kind === 'defend');
const accept = m => G.action(S,'missions','accept',list.indexOf(m));
assert.match(G.panel(S,'missions').html,/수주하기/);
S.mapId='woods';
G.defeated(S,{id:'early'});
assert.equal(hunt.got,0,'수주 전에 제압한 침입자는 제외');
assert.deepEqual(G.missionRows(S),[],'목록을 열어도 수주되지 않음');
assert(accept(hunt).ok);assert(!accept(hunt).ok);
assert.deepEqual(G.missionRows(S).map(m=>m.need),['0/6']);
assert.deepEqual(G.missionRows(F.loadSlot('auto')).map(m=>m.need),['0/6']);
S.mapId='garden';G.defeated(S,{id:'outside'});assert.equal(hunt.got,0);
for(const [i,map] of ['woods','camp','deepwoods','ruins','maze','woods'].entries()){
  S.mapId=map;G.defeated(S,{id:'x'+i});
  assert.equal(hunt.got,i+1,map);
  const [row]=G.missionRows(S);
  assert.equal(row.ok,i===5);
  if(!row.ok){
    assert.equal(row.need,(i+1)+'/6');
    assert.equal(row.goal.have,i+1);
    assert.equal(row.goal.total,6);
  }else assert.equal(row.goal,null);
  if(i===2){F.save(S);assert.equal(G.missionRows(F.loadSlot('auto'))[0].need,'3/6');}
}
assert(hunt.done); const g1 = S.gold; r = G.action(S, 'missions', 'claim', list.indexOf(hunt)); assert(r.ok && S.gold > g1); assert(!G.action(S, 'missions', 'claim', list.indexOf(hunt)).ok, '한 번만');
assert.deepEqual(G.missionRows(S),[],'보고한 의뢰는 숨김');
S.day=def.day; S.minutes=1230;
assert(!G.extraSpawns(S,'garden').some(e=>e.defender));
assert(accept(def).ok); S.minutes = 600; assert(!G.extraSpawns(S, 'garden').some(e => e.defender), '낮엔 없음');
S.minutes = 1230; const sp = G.extraSpawns(S, 'garden').filter(e => e.defender); assert.equal(sp.length, 4, '밤엔 습격');
S.mapId = 'garden'; G.defeated(S, sp[0]); S.defeated['garden:'+sp[0].id]=true;
const remaining=G.extraSpawns(S,'garden').filter(e=>e.defender);
assert.deepEqual(remaining.map(e=>e.id),sp.slice(1).map(e=>e.id));
for (const e of remaining) G.defeated(S, e); assert(def.done, '방어 완료');
assert(/여왕의 번견/.test(G.panel(S, 'missions').html));
assert.equal(menu()[0].mark, '!', '끝낸 의뢰를 보고할 수 있음');
S.day = 22; assert.notEqual(C.missions(S), list, '매주 새 의뢰');
assert.deepEqual(G.missionRows(S),[]);
for(const seen of [false,true]){
  const old=F.newGame();F.normalize(old);G.ensure(old);old.stats.enemiesDefeated=6;
  const m=C.missions(old)[0];delete m.accepted;m.got=2;
  if(seen)C.st(old).missions.seen=0;
  assert.deepEqual(G.missionRows(old).map(r=>r.need),seen?['2/6']:[]);
  assert.equal(m.got,seen?2:0);
}
// --- 미궁이 열리는 조건 ---
const s2 = F.newGame(); F.normalize(s2); G.ensure(s2); s2.flags.deepOpen = true; s2.stats.enemiesDefeated = 3; s2.skills.combat = 3; s2.skillXP.combat = 400; s2.minutes = 1300; F.sleep(s2); assert(s2.flags.mazeOpen, '전투 숙련 3이면 미궁');
// --- 저장: 미궁 안에서 저장하고 불러와도 그 층 ---
S.mapId = 'maze'; G.beforeMap(S, 'maze', { mazeFloor: 9 }); F.save(S); F.MAPS.maze = C.buildFloor(1); S = F.load(); G.ensure(S); assert.equal(F.MAPS.maze.mazeFloor, 9, '불러오면 그 층');
console.log('combat: ok · 미궁 20층(보스 4), 보스 패턴 3가지, 무기 강화, 의뢰 4종');

// 예고된 위치 고정, 안전 지역, 한 번만 피해, 전리품과 적의 위치가 겹치지 않는지 확인.
for (let floor=1;floor<=C.MAX;floor++){
  const m=C.buildFloor(floor);
  const points=[...m.spawns,...m.objects.filter(x=>x.kind==='chest'||x.kind==='gather')];
  assert.equal(new Set(points.map(p=>p.x+','+p.y)).size,points.length);
}
for (const [floor,pattern,goal,hit] of [[2,'mark',100,true],[2,'mark',180,false],[3,'ring',100,true],[3,'ring',35,false],[3,'ring',185,false]]){
  const e={...C.buildFloor(floor).spawns[0],x:0,y:0,pt:4},hits=[],effects=[];
  const sim={...ctx(e,hits),addEffect:(...args)=>effects.push(args)};
  assert.equal(e.pattern,pattern);
  S.player.x=100;S.player.y=0;
  assert(G.bossAI(e,sim));assert.equal(effects[0][0],'warning');
  assert.equal(effects[0][1],pattern==='mark'?100:0);
  S.player.x=goal;
  for(let i=0;i<10;i++)G.bossAI(e,sim);
  assert.equal(hits.length,0);
  for(let i=0;i<6;i++)G.bossAI(e,sim);
  assert.deepEqual(hits,hit?[e.attack]:[]);
  assert.equal(effects.at(-1)[0],'shockwave');
}
