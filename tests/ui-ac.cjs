// 동물의숲풍 화면: 수첩 앱(열린 기능만), 화면 표시 전환, 사업 장부 네 갈래, game.js가 수첩·일지 탭을 열 수 있는지.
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
const F = window.FarmModel, G = window.GardenContent, AC = window.GardenAC;
assert(AC);
S = F.newGame(); F.normalize(S); G.ensure(S);
let h = G.panel(S, 'phone').html;
for (const n of ['가방', '할 일', '지도', '달력', '도감', '설정', '저장']) assert(h.includes(n), n);
assert(!h.includes('팬텀 사 장부') && !h.includes('번견 의뢰') && !h.includes('목장'), '열리지 않은 앱은 숨김');
S.quests.rareTrial = true; S.stats.enemiesDefeated = 3; S.content.ranch = { ...(S.content.ranch || {}), coop: 1 };
h = G.panel(S, 'phone').html; for (const n of ['팬텀 사 장부', '번견 의뢰', '목장']) assert(h.includes(n), '열린 앱 ' + n);
for (const m of h.matchAll(/data-open="([^"]+)"/g)) assert(/^(bag|map|cook|saves|settings|panel:[a-z]+|journal:[a-z]+)$/.test(m[1]), m[1]);
assert.equal(AC.mode(), 'simple'); G.action(S, 'ui', 'mode', 'classic'); assert.equal(AC.mode(), 'classic'); G.action(S, 'ui', 'mode', 'simple'); assert.equal(AC.mode(), 'simple');
// 사업 장부: 네 갈래, 예전 탭 이름도 맞는 갈래로
const bh = G.panel(S, 'biz').html; assert.equal((bh.match(/data-content="biz:tab:/g) || []).length, 4, '네 갈래');
G.action(S, 'biz', 'tab', 'contract'); assert.equal(S.content.biz.ui.tab, 'trade');
G.action(S, 'biz', 'tab', 'proto'); assert(/시제품 · 시식회 · 보고/.test(G.panel(S, 'biz').html));
const gsrc = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
assert(/startsWith\('journal:'\)\)openJournal/.test(gsrc) && /window\.GardenUI=\{open/.test(gsrc), 'game.js 수첩 연결');
assert(/#hud\.ac \.menu-rail/.test(fs.readFileSync(path.join(root, 'content.css'), 'utf8')), '간단한 화면 CSS');
console.log('ui-ac: ok · 수첩 앱 ' + AC.APPS.length + '개');
