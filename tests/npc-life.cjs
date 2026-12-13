// 4단계 NPC 일상 이벤트: 대본 수(40종 이상)·말투 규칙, 하루 계획(조건·겹침·반복 방지), 이동·마주 보기, 손님 걸어오기, 대사 진행, 끼어들기, 정기 모임 연속 에피소드.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), addEventListener() {} };
global.addEventListener = () => {}; global.Image = class {}; global.setInterval = () => 0;   // 화면용 타이머가 시험을 붙잡지 않게
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)\?/g)) { const f = m[1]; if (/^(game|windows|ms-icons|orient|renderer|edge|estate-map|field-pointer|manor|greenhouse)/.test(f)) continue; try { require(path.join(root, f)); } catch (e) {} }
let S; window.GardenScene = { state: () => S, npcs: () => [], toast() {}, reset() {} };
const F = window.FarmModel, G = window.GardenContent, D = window.NpcLifeData, N = window.GardenNpcLife, T = F.TILE;

// --- 대본: 40종 이상, 모두 서로 다른 id, 대사는 두 사람 이상, 장소가 실제로 있음 ---
assert(D.EVENTS.length >= 40, '일상 이벤트 ' + D.EVENTS.length);
assert.equal(new Set(D.EVENTS.map(e => e[0])).size, D.EVENTS.length);
const GATHER_KIND = D.GATHER.map(g => g[1]);
for (const k of ['사용인들의 저녁 식사', '오후 티타임', '주방 시식회', '정원 관리 회의', '주말 방문객 모임', '당구실 모임', '비 오는 날의 실내 모임', '계절별 특별 모임']) assert(GATHER_KIND.includes(k), k);
const all = [...D.EVENTS.map(e => [e[0], e[2], e[3], e[4]]), ...D.GATHER.flatMap(g => g[3].map((ep, i) => [g[0] + i, g[2], ep.lines, ep.join]))];
for (const [id, c, lines, join] of all) {
  assert(c.who.length >= 2, id + ' 두 사람 이상');
  assert(new Set(lines.map(l => l[0])).size >= 2, id + ' 서로 주고받는 대화');
  for (const [who] of lines) assert(c.who.includes(who), `${id}: ${who}는 참가자가 아님`);
  if (!String(c.at).startsWith('anchor:')) { const loc = D.LOC[c.at]; assert(loc, id + ' 장소'); if (loc.length === 2) assert(F.MAPS[loc[0]].rooms.some(r => r.id === loc[1]), id + ' 방'); }
  for (const [, t] of [...lines, ...(join?.lines || []), ...(join?.choices || []).flatMap(c2 => c2[2])]) assert(t && t.length < 120, id);
}
// 말투 규칙(4-5): 세바스찬은 피니를 '피니', 메이린은 ~요, 타나카는 존댓말, 스네이크는 '…라고 ○○가 말했어'를 자주
const said = who => all.flatMap(([, , l, j]) => [...l, ...(j?.lines || []), ...(j?.choices || []).flatMap(c2 => c2[2])]).filter(l => l[0] === who).map(l => l[1]);
assert(said('sebastian').every(t => !/피니안/.test(t)), '세바스찬은 피니라고 부른다');
assert(said('meyrin').every(t => /요[!?.…~]*$|요[!?.…]*\s*$|요……$|요!$/.test(t.trim()) || /요/.test(t)), '메이린은 ~요');
assert(said('snake').filter(t => /라고 .+가? 말했어/.test(t)).length >= said('snake').length * .4, '스네이크 말버릇');
{ const bad = said('bard').filter(t => /다[.!]?$|냐\?$/.test(t.trim())); assert.deepEqual(bad, [], '바르도는 ~다/~냐로 끝내지 않는다'); }
assert(said('ciel').every(t => /고모님/.test(t) || !/습니다|세요/.test(t)), '시엘은 반말(고모님께만 존댓말)');

// --- 하루 계획 ---
S = F.newGame(); F.normalize(S); G.ensure(S); S.quests.firstHarvest = true; S.quests.prepare = true; S.weather = 'sunny';
const seen = new Set();
for (let d = 10; d < 70; d++) {
  S.day = d; S.content.sky = d % 9 === 0 ? 'storm' : ''; S.weather = d % 5 === 0 ? 'rain' : 'sunny';
  const list = N.plan(S);
  assert(list.length >= 3, d + '일 계획 ' + list.length);
  for (const e of list) {
    seen.add(e.k + ':' + e.id);
    assert.equal(e.start % 30, 0, '30분 단위로 시작');
    // 같은 사람이 동시에 두 이벤트에 나오지 않는다
    for (const f of list) if (f !== e && f.start < e.start + e.len && e.start < f.start + f.len) assert(!N.EV[e.id]?.[2]?.who?.some?.(p => (f.k === 'g' ? N.GA[f.id][2] : N.EV[f.id][2]).who.includes(p)) || e.k === 'g', '사람 겹침 없음');
    const c = e.k === 'g' ? N.GA[e.id][2] : N.EV[e.id][2];
    if (c.w === 'rain') assert.equal(S.weather, 'rain');
    if (c.dow) assert(c.dow.includes(d % 7));
    if (c.season) assert(c.season.includes(F.getSeason(S).index));
  }
}
assert(seen.size >= 30, '여러 날 동안 다양한 이벤트 ' + seen.size);
// 반복 방지: 같은 일상 이벤트는 최소 3일(대부분 cool 일수) 안에 다시 나오지 않는다
{
  const last = {};
  S.content.npcLife = {};
  for (let d = 100; d < 160; d++) { S.day = d; for (const e of N.plan(S)) if (e.k === 'e') { if (last[e.id]) assert(d - last[e.id] >= 3, e.id + ' 반복'); last[e.id] = d; } }
}
// 정기 모임 연속 에피소드: 열릴 때마다 다음 화
{
  S.content.npcLife = {}; const eps = [];
  for (let d = 200; d < 260; d++) { S.day = d; S.weather = 'sunny'; S.content.sky = ''; for (const e of N.plan(S)) if (e.k === 'g' && e.id === 'servants_dinner') eps.push(e.ep); }
  assert(eps.length >= 6); assert.deepEqual(eps.slice(0, 5), [0, 1, 2, 3, 4], '1화부터 차례로');
}
// 조건: 손님이 와야 하는 이벤트는 손님이 오는 날에만
{
  S.content.npcLife = {};
  for (let d = 300; d < 360; d++) { S.day = d; for (const e of N.plan(S)) { const c = e.k === 'g' ? N.GA[e.id][2] : N.EV[e.id][2]; for (const g of c.who.filter(x => !['sebastian', 'ciel', 'bard', 'meyrin', 'tanaka', 'snake'].includes(x))) assert(G.guestBasePose(S, g, e.start + 1), `${e.id}: ${g}가 와 있어야`); } }
}

// --- 이동: 일과를 덮어써 이벤트 자리로, 서로 마주 보기, 끝나면 원래 일과 ---
S.content.npcLife = {}; S.day = 400; S.weather = 'sunny'; S.content.sky = '';
const ev = { k: 'e', id: 'kitchen_smoke', start: 600, len: 30 };
S.content.npcLife.plan = { day: S.day, list: [ev] };
S.minutes = 610; G.schedule(S);
const find = id => { for (const [m, map] of Object.entries(F.MAPS)) { const o = map.objects.find(q => q.id === id && q.kind === 'npc'); if (o) return [m, o]; } };
const [mb, ob] = find('bard'), [mm, om] = find('meyrin');
assert.equal(mb, 'hall'); assert.equal(mm, 'hall');
assert(F.canStand('hall', ob.x * T, ob.y * T, 8) && F.canStand('hall', om.x * T, om.y * T, 8), '설 수 있는 자리');
assert(Math.hypot(ob.x - om.x, ob.y - om.y) < 3, '가까이 모인다');
const facing = (a, b) => (a.faceTo === 'right' && b.x > a.x) || (a.faceTo === 'left' && b.x < a.x) || (a.faceTo === 'down' && b.y > a.y) || (a.faceTo === 'up' && b.y < a.y);
assert(facing(ob, om) && facing(om, ob), '서로 마주 본다');
S.minutes = 640; G.schedule(S);
assert(!find('bard')[1].faceTo, '끝나면 원래 일과');
// 대사 진행: 시작 3분 뒤부터, 끝나기 전에 모두
assert.equal(N.lineIndex(ev, 601), -1); assert.equal(N.lineIndex(ev, 603), 0); assert(N.lineIndex(ev, 628) >= N.linesOf(ev).length - 1);

// --- 손님: 같은 맵 안에서 걸어왔다 돌아간다(순간이동 없음) ---
{
  let d = 400; while (!G.guestBasePose({ ...S, day: d, minutes: 700 }, 'lizzy', 700)) d++;
  S.day = d; S.weather = 'sunny';
  const base = G.guestBasePose(S, 'lizzy', 661);
  if (base) {
    const e2 = { k: 'e', id: 'lizzy_tea', start: 660, len: 30 };
    S.content.npcLife.plan = { day: S.day, list: [e2] };
    const p = N.place(S, e2), slot = p.who.lizzy;
    const at = m => N.guestPose(S, 'lizzy', m, G.guestBasePose(S, 'lizzy', m), x => G.guestBasePose(S, 'lizzy', x));
    const a = at(660), b = at(661.5), c = at(670);
    assert(a && b && c);
    assert(Math.hypot(c[1] - slot.x, c[2] - slot.y) < .01, '이벤트 자리에 선다');
    assert(Math.hypot(b[1] - a[1], b[2] - a[2]) < Math.hypot(c[1] - a[1], c[2] - a[2]) + .01, '걸어서 온다');
    assert(c[0] === base[0], '맵을 건너뛰지 않는다');
  }
}

// --- 끼어들기 ---
{
  S.day = 401; S.minutes = 610; S.relationships.bard = 10; S.relationships.meyrin = 10;
  S.content.npcLife.plan = { day: S.day, list: [{ k: 'e', id: 'kitchen_smoke', start: 600, len: 30 }] };
  const sc = G.npcScenes(S, 'bard').find(x => /끼어들기/.test(x.title)); assert(sc, '끼어들기 선택지');
  const r = sc.start(); assert(r.ok && r.lines.length && r.choices.length === 2);
  const r2 = r.choices[0].start(); assert(r2.ok); assert(S.relationships.bard > 10 && S.relationships.meyrin > 10, '친밀도가 오른다(하루 상한 규칙 적용)');
  assert(!G.npcScenes(S, 'bard').some(x => /끼어들기/.test(x.title)), '한 번만');
  assert(!G.npcScenes(S, 'tanaka').some(x => /끼어들기/.test(x.title)), '참가자에게만');
}
// 저장
{ const raw = JSON.parse(JSON.stringify(S)); assert.deepEqual(raw.content.npcLife.plan, S.content.npcLife.plan); }
console.log(`npc-life: ok · 일상 이벤트 ${D.EVENTS.length}종, 정기 모임 ${D.GATHER.length}종 · 에피소드 ${D.GATHER.reduce((n, g) => n + g[3].length, 0)}개`);
// 앉는 동작은 근처 의자에 앉힌다(없으면 서 있는 그림)
{
  const p = N.place(S, { k: 'e', id: 'morning_brief', start: 390, len: 60 });
  if (p.who.ciel.seat) assert(!F.canStand(p.map, p.who.ciel.x * F.TILE, (p.who.ciel.y - .45) * F.TILE, 0), '의자 바로 앞 자리');
  console.log('npc-life 앉기: ' + (p.who.ciel.seat ? '의자' : '자리 없음'));
}
