// 축제 개편: 8개 축제(빅토리아 시대·원작 분위기), id 유지(저장 호환), 날짜 겹침 없음, 놀이 종류와 상품, 말투.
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
const F = window.FarmModel, G = window.GardenContent;
const FE = G.FESTIVALS;
assert.equal(FE.length, 8, '축제 8개');
assert.deepEqual(FE.map(f => f.id).sort(), ['eggRoll', 'flowerShow', 'grapeStomp', 'harvestThanks', 'pondDerby', 'snowman', 'summerTasting', 'winterFeast'], 'id 유지');
for (const n of ['저택 꽃 박람회', '부활절 달걀 찾기', '커리 품평회 연습', '연못 낚시 대회', '수확 감사제', '본파이어 나이트', '크리스마스 이브 만찬', '박싱 데이']) assert(FE.some(f => f.name === n), n);
for (let si = 0; si < 4; si++) assert.equal(FE.filter(f => f.season === si).length, 2, '계절마다 2개');
const days = FE.map(f => f.season + ':' + f.day); assert.equal(new Set(days).size, 8, '날짜 겹침 없음');
for (const [id, b] of Object.entries(G.BIRTHDAYS)) assert(!days.includes(b[0] + ':' + b[1]), '생일과 겹치지 않음 ' + id);
const kinds = new Set();
for (const f of FE) {
  const g = G.GAMES[f.id]; assert(g, '놀이 ' + f.id); kinds.add(g[0]);
  assert(['memory', 'timing'].includes(g[0]) || G.FEST_KINDS[g[0]], '놀이 종류 ' + g[0]);
  assert(G.DECO[g[5]], '기념품 ' + g[5]);
  for (const k of Object.keys(f.cost)) assert(F.ITEMS[k], '준비물 ' + k);
  assert(f.lines.length >= 3);
}
assert(kinds.size >= 6, '놀이 종류 ' + [...kinds].join(','));
const said = id => FE.filter(f => f.host === id).flatMap(f => f.lines).filter(l => !/^피니안\|/.test(l));
assert.deepEqual(said('bard').filter(t => /다[.!]?$|냐\?$/.test(t.trim())), [], '바르도');
assert(said('meyrin').every(t => /요/.test(t)), '메이린');
assert(said('ciel').every(t => !/습니다|세요/.test(t)), '시엘');
// 축제 날 대화 → 참가 → 놀이 장면이 열린다(예: 박싱 데이)
S = F.newGame(); F.normalize(S); G.ensure(S); const box = FE.find(f => f.id === 'snowman'); S.day = 1 + box.season * 28 + box.day - 1; S.inventory.holly = 1;
let sc = G.npcScenes(S, 'ciel').find(x => /박싱 데이/.test(x.title)); assert(sc, '축제 장면'); assert(sc.start().ok);
sc = G.npcScenes(S, 'ciel').find(x => /축제 놀이 · 선물 상자 따라가기/.test(x.title)); assert(sc, '놀이 장면');
console.log(`festivals: ok · 축제 ${FE.length}개, 놀이 종류 ${kinds.size}가지`);

// 첫해와 연차별 반복 대사를 모두 거쳐 실제 진행자와 놀이의 첫마디를 확인한다.
const { check } = require('./voice-rules.cjs');
for (let y = 1; y <= 5; ++y) for (const f of FE) {
  S = F.newGame();
  S.day = (y - 1) * 112 + f.season * 28 + f.day;
  F.normalize(S); G.ensure(S);
  Object.assign(S.inventory, f.cost);
  const label = y + '년 차 ' + f.name;
  const signup = G.npcScenes(S, f.host).find(x => x.title.startsWith('축제 · '));
  assert(signup, label);
  const intro = signup.start();
  assert(intro.ok, label);
  const play = G.npcScenes(S, f.host).find(x => x.title.startsWith('축제 놀이 · '));
  assert(play, label);
  const start = play.start();
  assert(start.ok && f.playLine, label);
  assert.deepEqual(start.lines, [f.playLine], label);
  for (const line of [...intro.lines, ...start.lines]) {
    const by = line.startsWith('피니안|') ? 'finnian' : f.host;
    assert.deepEqual(check(by, line.replace(/^피니안\|/, '')), [], label + ' ' + line);
    if (f.id === 'summerTasting') assert.doesNotMatch(line, /블루베리/);
    if (f.id === 'snowman') assert.doesNotMatch(line, /눈사람|습니다요/);
  }
}
console.log('축제 참가와 놀이 안내 5년 × 8종 확인');
