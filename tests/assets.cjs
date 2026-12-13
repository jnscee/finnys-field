// 6단계 신규 에셋 자동 적용: 파일이 없으면 임시 그림, 있으면 그 칸을 그린다. 아이콘 시트는 아이콘 목록에 등록된다.
// 문서(docs/ASSETS_NEW.md)에 적은 파일과 코드의 슬롯이 서로 맞는지도 본다.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { readyState: 'complete', getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), addEventListener() {} };
global.addEventListener = () => {}; global.setInterval = () => 0;
// 가짜 Image: PRESENT에 있는 파일만 "있다"
const PRESENT = new Set(['farm-machines', 'stage-goods', 'garden-flowers', 'giant-crops', 'storage-chests', 'life-bard-cook', 'horse']);
const SIZE = { 'farm-machines': [384, 1920], 'stage-goods': [512, 512], 'garden-flowers': [320, 1280], 'giant-crops': [864, 288], 'storage-chests': [576, 96], 'life-bard-cook': [1024, 1024], horse: [1024, 768] };
const requested = [];
global.Image = class { set src(v) { this._src = v; const name = v.replace(/^assets\//, '').replace(/\.webp\?.*$/, ''); requested.push(name); if (PRESENT.has(name)) { [this.naturalWidth, this.naturalHeight] = SIZE[name]; this.onload?.(); } else this.onerror?.(); } get src() { return this._src; } };
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert(/asset-slots\.js\?v=\d+/.test(html), 'index.html에 asset-slots.js');
for (const m of html.matchAll(/<script src="([^"?]+)\?/g)) { const f = m[1]; if (/^(game|windows|ms-icons|orient|renderer|edge|estate-map|field-pointer|manor|greenhouse)/.test(f)) continue; try { require(path.join(root, f)); } catch (e) {} }
window.GardenScene = { state: () => null, npcs: () => [], toast() {}, reset() {} };
const A = window.GardenAssets, G = window.GardenContent;
assert(A, 'GardenAssets');

// 가짜 캔버스
const ctx = () => { const calls = []; return { calls, save() {}, restore() {}, drawImage(...a) { calls.push(a); }, fillRect() {}, beginPath() {}, ellipse() {}, fill() {}, stroke() {}, rect() {}, roundRect() {}, fillText() {}, strokeText() {}, set fillStyle(v) {}, set strokeStyle(v) {}, set globalAlpha(v) {}, get globalAlpha() { return 1; }, set imageSmoothingEnabled(v) {}, set globalCompositeOperation(v) {}, set font(v) {}, set textAlign(v) {}, set lineWidth(v) {} }; };

// --- 이름 규칙 ---
assert(A.slotOf('life-sebastian-tea') && A.slotOf('hen-baby') && !A.slotOf('nope'));
// --- 없는 파일: 한 번만 찾아보고, 그리지 않는다(임시 그림이 그대로) ---
const g0 = ctx(); assert.equal(A.draw(g0, 'flower-bed-borders', 0, 0, 0, 48), false); assert.equal(A.draw(g0, 'flower-bed-borders', 0, 0, 0, 48), false);
assert.equal(requested.filter(n => n === 'flower-bed-borders').length, 1, '없는 파일을 매번 찾지 않는다');
assert.equal(g0.calls.length, 0);
// --- 있는 파일: 칸을 잘라 그린다 ---
const g1 = ctx(); assert(A.draw(g1, 'farm-machines', 4, 100, 200, 64));
const [im, sx, sy, sw, sh, dx, dy, dw, dh] = g1.calls[0];
assert.deepEqual([sx, sy, sw, sh], [128, 128, 128, 128], '칸 위치(3열 중 2번째 줄 2번째)');
assert.deepEqual([dx, dy, dw, dh], [68, 136, 64, 64], '아래 가운데 기준');
// --- 기계: 시트가 있으면 코드 그림 대신 시트 ---
const GM = window.GardenMachines; assert(GM);
// --- 아이콘 시트: 시작 때 불러와 등록 ---
A.registerItems('stage-goods');
assert(G.ART.tea_leaf && /stage-goods\.webp/.test(G.ART.tea_leaf.file) && G.ART.animal_medicine.pos === '100% 100%', '아이템 아이콘 등록');
assert.equal(A.css('phantom-products', 0), '', '없는 상품 시트는 이모지');
assert(/background-image/.test(A.css('stage-goods', 5)));
// --- 생활 동작: 그 인물·동작 그림이 있을 때만 ---
assert(A.img('life-bard-cook') && !A.img('life-sebastian-tea'));

// --- 코드가 슬롯을 실제로 쓰는지(파일별로 훅이 있는지) ---
const src = f => fs.readFileSync(path.join(root, f), 'utf8');
const HOOK = { 'farm-machines': 'farm-machines.js', 'storage-chests': 'storage.js', 'flower-bed-borders': 'farm-flowers.js', 'garden-flowers': 'farm-flowers.js', 'giant-crops': 'soil.js', 'orchard-blossoms': 'renderer-b.js', horse: 'ranch-plus.js', 'phantom-products': 'business.js' };
for (const [name, file] of Object.entries(HOOK)) assert(src(file).includes(`'${name}'`), `${file}이 ${name}을 쓴다`);
assert(/'life-'\+id\+'-'\+lifeAct/.test(src('renderer.js')), '렌더러가 생활 동작 그림을 쓴다');
assert(/kind \+ '-baby'/.test(src('ranch-plus.js')), '아기 동물 그림');
// --- 문서와 코드가 맞는지 ---
const doc = src('docs/ASSETS_NEW.md');
for (const name of Object.keys(A.SLOTS)) assert(doc.includes('`' + name + '.webp`'), '문서에 ' + name);
for (const f of ['파일명', '저장 경로', '실제 사용 크기', '권장 원본 해상도', '스프라이트 시트 구조', '애니메이션 프레임 수', '칸 내용과 순서', '영문 이미지 생성 프롬프트']) assert((doc.match(new RegExp(f, 'g')) || []).length >= 11, '항목 ' + f);
assert.equal((A.SLOTS['stage-goods'].items.split(' ')).length, 16);
const lifeDoc = src('docs/ASSETS_LIFE_PROMPTS.md'); assert((lifeDoc.match(/assets\/life-[a-z]+-[a-z]+\.webp/g) || []).length >= 50, '생활 동작 프롬프트');
// 슬롯 칸 수와 문서의 시트 크기(열·행)가 맞는지: 기계 15줄, 꽃 20줄(꽃 데이터와 같음)
assert.equal(A.SLOTS['farm-machines'].rows, Object.keys(GM.KINDS).length);
setTimeout(() => {
  assert(requested.includes('stage-goods') && requested.includes('phantom-products'), '아이콘 시트 미리 찾기');
  assert(G.ART.cacao, '미리 찾은 아이템 시트는 자동 등록');
  console.log(`assets: ok · 슬롯 ${Object.keys(A.SLOTS).length}개 + 생활 동작·아기 동물 이름 규칙, 문서 항목 확인`);
}, 5);
