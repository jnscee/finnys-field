// 새 시스템 소개 이벤트: 열리는 조건, 담당 인물의 방에서 자동(제목 '안내 · '), 한 번씩, 하나씩, 말투.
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
const F = window.FarmModel, G = window.GardenContent, IN = window.GardenIntros;
assert(IN && IN.INTROS.length >= 9);
assert(/\(친밀도 이야기\|일화\|안내\) · /.test(fs.readFileSync(path.join(root, 'game.js'), 'utf8')), '방에 들어가면 자동');
for (const id of ['field', 'edit', 'machines', 'flowers', 'seedbook', 'soil', 'orchard', 'ranch', 'biz']) assert(IN.INTROS.some(x => x.id === id), id);
S = F.newGame(); F.normalize(S); G.ensure(S); S.day = 3;
const intro = npc => (G.npcScenes(S, npc) || []).filter(x => /^안내 · /.test(x.title));
for (const n of ['sebastian', 'bard', 'meyrin', 'ciel', 'tanaka', 'snake']) assert.equal(intro(n).length, 0, '처음엔 없음 ' + n);
S.flags.fieldOpen = true; S.day = 10;
let list = intro('sebastian'); assert.equal(list.length, 1, '하나씩'); assert(/개간지/.test(list[0].title), '먼저 열린 것부터');
const r = list[0].start(); assert(r.ok && r.lines.length >= 3 && r.tip && r.tip.rows.length >= 2 && !r.text);
assert(r.lines.every(l => l.speaker && l.text));
list = intro('sebastian'); assert(/편집 모드/.test(list[0].title), '다음 안내');
list[0].start(); assert.equal(intro('sebastian').length, 0, '한 번씩');
S.quests.firstHarvest = true; S.quests.receptionFlowers = true; S.quests.pantryDelivery = true; S.quests.rareTrial = true; S.quests.orchardStart = true; S.day = 20; S.content.ranch = { ...(S.content.ranch || {}), coop: 1 };
for (const [n, k] of [['bard', '가공'], ['meyrin', '화단'], ['tanaka', '흙'], ['snake', '목장'], ['sebastian', '과수원']]) { const x = intro(n); assert(x.length && x[0].title.includes(k), n); x[0].start(); }
assert(/품종/.test(intro('ciel')[0].title)); intro('ciel')[0].start(); assert(/팬텀 사/.test(intro('ciel')[0].title));
F.save(S); S = F.load(); G.ensure(S); assert(S.content.intros.field && S.content.intros.ranch, '저장');
// 말투
const said = id => IN.INTROS.flatMap(x => x.lines).filter(l => l.speaker === id).map(l => l.text);
assert.deepEqual(said('bard').filter(t => /다[.!]?$|냐\?$/.test(t.trim())), [], '바르도 ~다/~냐 금지');
assert(said('meyrin').every(t => /요/.test(t)), '메이린 ~요');
assert(said('ciel').every(t => !/습니다|세요/.test(t)), '시엘 반말');
assert(said('sebastian').every(t => !/피니안/.test(t)), '세바스찬은 피니');
assert(said('snake').every(t => /라고 .+ 말했어|말해 줘/.test(t)), '스네이크 말버릇');
console.log(`intros: ok · 안내 ${IN.INTROS.length}종`);
