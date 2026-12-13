// 5단계 팬텀 사 식품 사업: 상품 20종 이상과 재료 입수 경로, 시제품(주방)·시식회 7인 평가·재도전·보고(서재)·출시, 생산·거래처 판매·수요 한도,
// 정기 계약, 사업 단계 성장 조건, 투자(농장 재투자), 수입 원료, 감사·결산 연결, 무한 수익 방지, 저장.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), addEventListener() {} };
global.addEventListener = () => {}; global.Image = class {}; global.setInterval = () => 0;
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)\?/g)) { const f = m[1]; if (/^(game|windows|ms-icons|orient|renderer|edge|estate-map|field-pointer|manor|greenhouse)/.test(f)) continue; try { require(path.join(root, f)); } catch (e) {} }
let S, near = []; window.GardenScene = { state: () => S, npcs: () => near, toast() {}, reset() {} };
const F = window.FarmModel, G = window.GardenContent, B = window.GardenBusiness, I = F.ITEMS, T = F.TILE;
assert(B, 'business.js 로드');

// --- 상품 목록: 20종 이상, 재료는 모두 게임에 있는 아이템(없던 것은 수입 원료로 추가) ---
assert(B.PRODUCTS.length >= 20, '상품 ' + B.PRODUCTS.length);
for (const p of B.PRODUCTS) for (const id of Object.keys(p.recipe)) if (id !== '$season') assert(I[id], `${p.name}: 재료 ${id}`);
for (const n of ['팬텀 백딸기 잼', '팬텀 로즈 티', '팬텀 허니 비스킷', '팬텀 애플 파이', '팬텀 밀크 캐러멜', '팬텀 버터 쿠키', '팬텀 복숭아 콩포트', '팬텀 체리 타르트', '팬텀 포도 주스', '팬텀 크리스마스 푸딩', '왕실 납품용 초콜릿', '고급 홍차 선물 세트', '계절 한정 과자 세트'])
  assert(B.PRODUCTS.some(p => p.name === n), '예시 상품 ' + n);
assert(I.tea_leaf && I.cacao, '수입 원료');
assert.equal(Object.keys(B.JUDGES).length, 7);

const place = (map, room) => { const r = F.MAPS[map].rooms.find(x => x.id === room); S.mapId = map; S.player.x = (r.x + r.w / 2) * T; S.player.y = (r.y + r.h / 2) * T; };
const give = o => { for (const [k, n] of Object.entries(o)) S.inventory[k] = (S.inventory[k] || 0) + n; };
const act = (...a) => G.action(S, 'biz', ...a);
const sleep = () => { S.minutes = 1300; return F.sleep(S); };

S = F.newGame(); F.normalize(S); G.ensure(S); S.day = 40; S.minutes = 600;
// --- 시작 조건: 백딸기 시험 재배 의뢰 ---
assert(/희귀 품종 시험 재배/.test(G.panel(S, 'biz').html));
assert(!G.npcScenes(S, 'ciel').some(x => /사업 장부/.test(x.title)));
S.quests.rareTrial = true;
assert(G.npcScenes(S, 'ciel').some(x => /사업 장부/.test(x.title)), '시엘 대화에 사업 장부');
assert(G.npcScenes(S, 'bard').some(x => /시제품/.test(x.title)), '바르도 대화에 시제품');
const b = () => S.content.biz;
for (const [k] of [['home'], ['dev'], ['proto'], ['prod'], ['chan'], ['contract'], ['stock'], ['stats'], ['invest'], ['years']]) { assert(act('tab', k).ok); assert(G.panel(S, 'biz').html.length > 100, k); }

// --- 시제품: 주방에서만, 재료가 있어야 ---
S.inventory = {}; S.gold = 100000;
S.mapId = 'garden';
assert(!act('proto', 'wsjam').ok, '주방 밖');
place('hall', 'kitchen'); assert(B.inKitchen(S));
assert(/모자랍/.test(act('proto', 'wsjam').text), '재료 부족');
assert(!act('proto', 'rosetea').ok, '단계가 안 된 상품');
give({ white_strawberry: 3, honey: 1 });
let r = act('proto', 'wsjam'); assert(r.ok, r.text);
assert.equal(S.inventory.white_strawberry || 0, 0, '재료를 쓴다');
assert.equal(S.minutes, 630, '30분 흐른다');
// --- 시식회: 7인(스네이크는 있을 때) 평가, 낮으면 보류 → 재도전 ---
r = act('taste', 'wsjam'); assert(r.ok && r.lines.length >= 6, '시식 대사');
const sc = b().dev.wsjam.score; assert(sc && Object.keys(sc.judges).length >= 6);
for (const j of Object.keys(sc.judges)) assert(B.JUDGES[j]);
assert(r.lines.every(l => l.speaker && l.text), '대사는 화자와 함께');
let tries = 0;
while (!b().dev.wsjam.score.grade && tries++ < 8) { give({ white_strawberry_gold: 3, honey: 1 }); assert(act('proto', 'wsjam').ok); assert(act('taste', 'wsjam').ok); }
assert(b().dev.wsjam.score.grade, '고쳐서 다시 하면 통과(재도전)');
const firstAvg = sc.avg;
assert(b().dev.wsjam.score.avg > firstAvg, '좋은 재료·재도전이 점수를 올린다');
// --- 보고: 서재(또는 시엘 곁) ---
assert(!act('report', 'wsjam').ok, '주방에서는 보고 못 함');
place('hall2', 'study'); r = act('report', 'wsjam'); assert(r.ok && r.lines.length, r.text);
assert.equal(b().dev.wsjam.st, 'approved');
// --- 출시: 개발 비용 ---
let g0 = S.gold; r = act('launch', 'wsjam'); assert(r.ok, r.text); assert.equal(g0 - S.gold, B.devCostOf(B.PR.wsjam));
assert(b().prod.wsjam && b().prod.wsjam.grade);
// 출시 상품 정보 10가지
act('tab', 'prod'); const ph = G.panel(S, 'biz').html; for (const w of ['출시일', '등급', '개발 비용', '생산 원가', '판매 가격', '인기도', '재고', '누적 판매', '누적 순이익']) assert(ph.includes(w), w);

// --- 생산: 재료와 포장비, 하루 한도, 다음 날 입고 ---
give({ white_strawberry: 6, honey: 2 });
g0 = S.gold; r = act('make', 'wsjam'); assert(r.ok, r.text); assert(S.gold < g0, '포장비');
assert(!act('make', 'wsjam').ok, '하루 생산 묶음 한도(1)');
assert.equal(b().prod.wsjam.stock, 0);
const before = S.gold; sleep();
assert.equal(b().prod.wsjam.stock + b().prod.wsjam.sold, B.unitsOf(b()), '다음 날 입고(+그날 판매)');
assert(S.content.mail?.some(m => m.id === 'biz_open'), '사업 시작 편지'); { const n = S.content.mail.filter(m => m.id === 'biz_open').length; sleep(); assert.equal(S.content.mail.filter(m => m.id === 'biz_open').length, n, '편지는 한 번'); }

// --- 판매: 거래처 수요가 한도. 재고가 많아도 하루에 다 팔리지 않는다 ---
b().prod.wsjam.stock = 60; let sold0 = b().prod.wsjam.sold;
for (let i = 0; i < 7; i++) sleep();
const week = b().prod.wsjam.sold - sold0;
const cap = ['manor', 'shop'].reduce((a, ch) => a + B.weekDemand(S, b(), 'wsjam', ch), 0);
assert(week > 0 && week <= Math.ceil(cap) + 6, `주간 판매 ${week} ≤ 수요 ${cap.toFixed(1)}`);
assert(S.gold > before, '매출이 정원 예산으로 들어온다');
assert(b().daily.length >= 7 && b().total.rev > 0);
// 저택 내부 소비는 원가보다 싸다(되팔기 장사 불가)
assert(B.unitPrice(S, b(), 'wsjam', 'manor') < B.ingVal(S, B.PR.wsjam) / B.unitsOf(b()) * 1.0, '저택 내부 단가 < 재료값');
// 시장 단가 > 재료값(가공해 파는 의미가 있다)
assert(B.unitPrice(S, b(), 'wsjam', 'shop') > B.ingVal(S, B.PR.wsjam) / B.unitsOf(b()));

// --- 정기 계약: 평판·인기가 되면 주초에 제안 → 계약 → 납품 ---
b().rep.shop = 40; b().prod.wsjam.pop = 1;
while (S.day % 7 !== 0) sleep();
sleep(); assert(b().offers.length >= 1, '주간 제안');
const o = b().offers[0]; r = act('accept', 0); assert(r.ok, r.text); assert.equal(b().contracts.length, 1);
b().prod.wsjam.stock = 60; const rep0 = b().rep[o.chan];
for (let i = 0; i < 7; i++) sleep();
assert(b().rep[o.chan] > rep0 - .01, '납품 성공 시 평판 유지·상승');
b().prod.wsjam.stock = 0; const rep1 = b().rep[o.chan];
for (let i = 0; i < 7; i++) sleep();
assert(b().rep[o.chan] < rep1, '재고 부족으로 납품 실패 시 평판 하락');

// --- 성장: 조건이 모자라면 거절, 채우면 투자하고 성장 ---
assert(!act('grow').ok && /출시 상품/.test(act('grow').text));
b().prod.mintcandy = { day: S.day, grade: 'A', pop: 1, stock: 0, sold: 0, rev: 5000, cost: 1000, devCost: 300 };
g0 = S.gold; r = act('grow'); assert(r.ok, r.text); assert.equal(b().stage, 1); assert.equal(g0 - S.gold, B.STAGES[1].cost);
assert(r.lines.length, '성장 대사');
assert(B.PR.rosetea.stage <= b().stage);
// 수입 원료: 곤륜 상회
assert(act('buy', 'tea_leaf', 5).ok && S.inventory.tea_leaf >= 5);
assert(!act('buy', 'cacao', 1).ok, '카카오는 귀족 단계부터');
// 투자: 단계 제한, 농장 재투자(씨앗·기계)
assert(!act('invest', 'seedlab').ok);
assert(act('invest', 'line2').ok); assert.equal(B.capOf(b()), 3);
b().stage = 2; S.content.machines = S.content.machines || {}; G.ensure(S);
const pend0 = { ...(S.content.machines?.pending || {}) };
r = act('invest', 'machines'); assert(r.ok, r.text);
assert(Object.keys(pend0).length === 0 || ['mill', 'jam', 'beehive'].some(k => (S.content.machines.pending[k] || 0) > (pend0[k] || 0)), '기계 지원');
r = act('invest', 'seedlab'); assert(r.ok && /씨앗/.test(r.text), r.text);
// 왕실 납품은 본편 엔딩 뒤
b().stage = 3; Object.assign(b().prod, Object.fromEntries(['applepie', 'grapejuice', 'bluejam', 'rosetea', 'honeybiscuit', 'milkcaramel', 'rosejelly', 'melonjar', 'cordial', 'buttercookie'].map(id => [id, { day: S.day, grade: 'A', pop: 1, stock: 0, sold: 0, rev: 9000, cost: 1000, devCost: 300 }])));
b().rep.noble = 80; assert(/엔딩/.test(act('grow').text), '왕실 단계는 엔딩 뒤');

// --- 감사·결산 연결 ---
const yr = F.getSeason(S).year, part = G.bizAuditPart(S, yr); assert(part && part[0] === '팬텀 사 사업' && part[2] === 10);
assert(G.auditScore(S, yr).parts.some(p => p[0] === '팬텀 사 사업'), '연간 감사 항목');
assert(/팬텀 사 매출/.test(G.bizYearLine(S, yr)));

// --- 저장: 깨진 기록 정리, 예전 저장에는 아무 영향 없음 ---
S.content.biz.prod.nope = { stock: 3 }; S.content.biz.queue.push({ pid: 'nope', units: 2 }); S.content.biz.stage = 99;
F.save(S); S = F.load(); G.ensure(S); B.st(S);
assert(!S.content.biz.prod.nope && S.content.biz.stage === B.STAGES.length - 1);
const old = F.newGame(); F.normalize(old); G.ensure(old); assert(!old.content.biz, '예전 저장은 그대로');
// 하룻밤 처리는 사업이 열리기 전엔 아무것도 안 한다
const notes = []; B.overnight(old, notes, 1); assert.equal(notes.length, 0);

console.log(`business: ok · 상품 ${B.PRODUCTS.length}종, 거래처 ${Object.keys(B.CHANNELS).length}곳, 단계 ${B.STAGES.length}개, 주간 판매 ${week}개`);
