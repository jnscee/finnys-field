// 5-7 경제 밸런스 시뮬레이션: 농사·목축·가공·팬텀 사 상품 판매의 수익성을 구간별로 견준다.
// 실행: node tools/economy-sim.cjs → docs/ECONOMY_SIM.md
// 게임 코드를 그대로 불러 실제 값(출하가·단가·수요 공식)을 쓴다. 플레이 패턴(밭 칸 수, 동물 수 등)은 아래 가정표.
const fs = require('node:fs'), path = require('node:path');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), addEventListener() {} };
global.addEventListener = () => {}; global.Image = class {}; global.setInterval = () => 0;
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)\?/g)) { const f = m[1]; if (/^(game|windows|ms-icons|orient|renderer|edge|estate-map|field-pointer|manor|greenhouse)/.test(f)) continue; try { require(path.join(root, f)); } catch (e) {} }
window.GardenScene = { state: () => null, npcs: () => [], toast() {}, reset() {} };
const F = window.FarmModel, G = window.GardenContent, B = window.GardenBusiness, I = F.ITEMS, C = F.CROPS;
const coin = n => Math.round(n).toLocaleString('en-US') + '펜스';

// 작물 한 칸의 하루 수익(씨앗값을 뺀 값): 계절 작물 평균
function tileDay(seasonIdx) {
  const list = Object.values(C).filter(c => I[c.id + '_seed'] && (c.seasons == null || String(c.seasons).split(',').includes(String(seasonIdx))) && !['rose', 'white_strawberry'].includes(c.id));
  const v = list.map(c => { const seed = num(I[c.id + '_seed'].price); const harvests = c.regrow ? 1 + Math.floor((28 - c.days) / c.regrow) : Math.floor(28 / c.days); return (harvests * c.sell - (c.regrow ? seed : seed * harvests)) / 28; }).sort((a, b) => b - a);
  const top = v.slice(0, Math.max(3, Math.ceil(v.length / 2)));
  return top.reduce((a, b) => a + b, 0) / top.length;
}
function num(v) { return Number.isFinite(+v) ? +v : 0; }

// 가정: 구간별 플레이 규모
const PERIODS = [
  { key: 'y1a', name: '1년 차 초반 (봄)', season: 0, day: 20, tiles: 40, animals: { hen: 0, cow: 0 }, machines: 0, stage: 0, products: ['wsjam'], rep: 15, pop: .8, grade: 'B' },
  { key: 'y1b', name: '1년 차 중반 (여름~가을)', season: 1, day: 50, tiles: 90, animals: { hen: 4, cow: 0 }, machines: 3, stage: 1, products: ['wsjam', 'mintcandy', 'bluejam', 'rosetea'], rep: 30, pop: .95, grade: 'B' },
  { key: 'y1c', name: '1년 차 후반 (겨울)', season: 3, day: 100, tiles: 120, animals: { hen: 8, cow: 2 }, machines: 6, stage: 2, products: ['wsjam', 'mintcandy', 'rosetea', 'honeybiscuit', 'milkcaramel', 'xmaspudding'], rep: 45, pop: 1, grade: 'A' },
  { key: 'y2', name: '2년 차', season: 1, day: 160, tiles: 200, animals: { hen: 12, cow: 4 }, machines: 12, stage: 3, products: ['wsjam', 'rosetea', 'honeybiscuit', 'milkcaramel', 'rosejelly', 'buttercookie', 'peachcompote', 'teagift', 'seasonbox', 'cheesebasket'], rep: 60, pop: 1.05, grade: 'A' },
  { key: 'post', name: '엔딩 이후', season: 2, day: 260, tiles: 260, animals: { hen: 16, cow: 6 }, machines: 20, stage: 5, products: ['wsjam', 'rosetea', 'honeybiscuit', 'milkcaramel', 'rosejelly', 'buttercookie', 'teagift', 'seasonbox', 'cheesebasket', 'royalchoco', 'currypowder', 'applepie', 'cranscone', 'pumpkinpie', 'grapejuice', 'cordial'], rep: 70, pop: 1.1, grade: 'A' }
];
const rows = [];
for (const P of PERIODS) {
  const s = F.newGame(); F.normalize(s); G.ensure(s); s.day = P.day; s.quests.rareTrial = true;
  const b = B.st(s); b.stage = P.stage; for (const ch of Object.keys(B.CHANNELS)) b.rep[ch] = P.rep;
  if (P.stage >= 2) Object.assign(b.inv, { package: 1, line2: 1 }); if (P.stage >= 3) Object.assign(b.inv, { ads: 1, kettle: 1 });
  for (const id of P.products) b.prod[id] = { day: P.day - 20, grade: P.grade, pop: P.pop, stock: 999, sold: 0, rev: 0, cost: 0, devCost: 0 };
  // 농사(주)
  const farm = tileDay(P.season) * P.tiles * 7;
  // 목축(주): 닭 하루 달걀 1, 소 하루 우유 1
  const ranch = (P.animals.hen * num(I.egg.sell) + P.animals.cow * num(I.milk.sell)) * 7;
  // 가공(주): 기계 한 대가 이틀에 한 번, 재료값 £200어치를 1.4배로 → 순증가분
  const proc = P.machines * 3.5 * 200 * .4;
  // 팬텀 사(주): 수요만큼 팔리고, 생산 한도(하루 묶음×묶음 개수×7)를 넘지 않는다
  let demand = 0, rev = 0, ing = 0, pack = 0;
  const capUnits = B.capOf(b) * B.unitsOf(b) * 7;
  const items = P.products.map(id => { const chans = Object.keys(B.CHANNELS).filter(ch => B.STAGES.slice(0, b.stage + 1).some(x => x.chans.includes(ch)));
    const d = chans.map(ch => [ch, B.weekDemand(s, b, id, ch)]); return { id, d, total: d.reduce((a, x) => a + x[1], 0) }; });
  const totalDemand = items.reduce((a, x) => a + x.total, 0), k = Math.min(1, capUnits / totalDemand);
  for (const it of items) for (const [ch, d] of it.d) { const u = d * k; demand += u; rev += u * B.unitPrice(s, b, it.id, ch); ing += u * B.ingVal(s, B.PR[it.id]) / B.unitsOf(b); pack += u * Math.round(B.unitPrice(s, b, it.id) * .08); }
  const bizNet = rev - ing - pack;   // 재료를 그냥 출하했을 때보다 더 번 돈
  rows.push({ P, farm, ranch, proc, units: demand, capUnits, rev, ing, pack, bizNet, stageCost: B.STAGES[P.stage + 1]?.cost || 0 });
}
const out = [];
out.push('# 경제 밸런스 시뮬레이션 (5-7)', '', `\`node tools/economy-sim.cjs\`로 만든 문서입니다. 값은 게임 코드(출하가·단가·수요 공식)를 그대로 불러 계산했습니다. 화폐는 파운드(£)이고, 시작 예산은 £500입니다(balance.js). 게임의 £1은 스타듀밸리의 1골드에 맞춰져 있습니다.`, '');
out.push('## 가정', '', '| 구간 | 밭(칸) | 닭·소 | 가공 기계 | 사업 단계 | 출시 상품 | 거래처 평판 | 인기 | 등급 |', '|---|---|---|---|---|---|---|---|---|');
for (const r of rows) out.push(`| ${r.P.name} | ${r.P.tiles} | ${r.P.animals.hen}·${r.P.animals.cow} | ${r.P.machines} | ${B.STAGES[r.P.stage].name} | ${r.P.products.length}종 | ${r.P.rep} | ${r.P.pop} | ${r.P.grade} |`);
out.push('', '- 농사: 그 계절 작물 가운데 수익이 높은 절반의 칸당 하루 순수익(씨앗값 뺌) × 밭 칸 수.', '- 목축: 닭은 하루 달걀 1개, 소는 하루 우유 1통(보통 품질).', '- 가공: 기계 한 대가 이틀에 한 번, 재료값 £200어치를 1.4배로 만든다고 보고 늘어난 몫만 셈.', '- 팬텀 사: 거래처 주간 수요(계절·평판·인기·등급 반영, 축제 주간은 제외)만큼 팔리되, 하루 생산 묶음 × 묶음 개수 × 7을 넘지 않음. **순증가분 = 매출 − 재료를 그냥 출하했을 때의 값 − 포장비.**', '');
out.push('## 주간 수익 비교', '', '| 구간 | 농사 | 목축 | 가공(순증) | 팬텀 사 매출 | 팬텀 사 순증 | 판매 개수(생산 한도) | 상품에 드는 재료값 |', '|---|---|---|---|---|---|---|---|');
for (const r of rows) out.push(`| ${r.P.name} | ${coin(r.farm)} | ${coin(r.ranch)} | ${coin(r.proc)} | ${coin(r.rev)} | ${coin(r.bizNet)} | ${Math.round(r.units)} (${r.capUnits}) | ${coin(r.ing)} |`);
out.push('', '## 시설·투자 시점과 투자 회수 기간', '', '| 구간 | 다음 사업 단계 투자금 | 팬텀 사 주간 순증 | 회수 기간 |', '|---|---|---|---|');
for (const r of rows) out.push(`| ${r.P.name} | ${r.stageCost ? coin(r.stageCost) : '—'} | ${coin(r.bizNet)} | ${r.stageCost ? (r.stageCost / Math.max(1, r.bizNet)).toFixed(1) + '주' : '—'} |`);
out.push('', '| 투자 | 비용 | 열리는 단계 | 효과 |', '|---|---|---|---|');
for (const [k, x] of Object.entries(B.INVEST)) out.push(`| ${x[0]} | ${coin(x[1])} | ${B.STAGES[x[2]].name} | ${x[3]} |`);
out.push('', '## 무한 수익 방지 장치', '',
  '- 상품은 생산할 때 재료(가방)와 포장비(판매가의 8%)를 내야만 생긴다. 재료 없이 생기는 수입은 없다.',
  '- 거래처마다 주간 수요가 정해져 있어, 생산을 늘려도 수요 이상은 팔리지 않는다(남은 몫은 다음 날로 최대 3개까지만 이월).',
  '- 하루 생산 묶음과 상품별 재고 한도(60, 저온 저장고 +100)가 있다.',
  '- 저택 내부 소비 단가는 재료값보다 낮다(되팔기로 돈을 불릴 수 없음). 상품은 가방으로 꺼낼 수 없어 출하·선물로 이중 판매가 안 된다.',
  '- 수입 원료(홍차 찻잎·카카오 콩)는 사는 값이 출하가의 2배라, 원료를 사서 바로 되팔면 손해다. 수입 원료로 만든 상품도 다른 재료(장미·우유·꿀 등)를 함께 넣어야 한다.',
  '- 정기 계약은 동시에 (4 + 사업 단계)건까지, 납품 실패 시 평판이 깎인다.',
  '- 인기는 0.4~1.6, 출시 8주가 지나면 조금씩 식어 새 상품 개발을 유도한다.', '');
out.push('## 판단', '',
  '- 1년 차 초반: 상품 하나·거래처 두 곳뿐이라 팬텀 사 순증이 농사의 약 1/10이다. 백딸기 시험 재배 이야기를 이어 가는 맛보기 단계.',
  '- 1년 차 중반: 순증이 농사의 약 1/3. 가공 기계와 비슷한 부수입이고, 단계 투자금은 몇 주 안에 회수된다.',
  '- 1년 차 후반(겨울): 밭 수입이 줄어드는 계절을 사업이 받쳐 준다. 다만 상품에 드는 재료값이 그 주 농사 수익보다 커서, 가을에 저장해 둔 수확물·목장 산물이 있는 만큼만 만들 수 있다.',
  '- 2년 차·엔딩 이후: 농사의 약 3/4~9/10. 하루씩 굴린 시뮬레이션으로 보면 재료값 £1을 넣어 상품으로 팔면 £1.6~1.85가 돌아온다(스타듀밸리 잼·와인 같은 장인 상품과 비슷한 배율). 가공 기계(1.25~1.5배)보다 낫지만 주간 수요와 생산 한도가 있어 무한히 늘지는 않는다.',
  '- 사업 단계는 하루씩 굴린 시뮬레이션 기준(재료가 늘 충분하다고 가정한 빠른 진행)으로 런던 진출 1년 차 여름, 정식 브랜드 가을, 귀족 사회 겨울, 왕실 납품 엔딩 직후, 해외 진출 2년 차 가을. 실제 플레이는 재료 때문에 이보다 늦다.',
  '- 1년 차에는 개발비·단계 투자·설비 투자로 사업 현금이 마이너스다. 투자 회수는 2년 차부터.', '');
fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs', 'ECONOMY_SIM.md'), out.join('\n'));
console.log(out.slice(out.indexOf('## 주간 수익 비교'), out.indexOf('## 무한 수익 방지 장치')).join('\n'));
