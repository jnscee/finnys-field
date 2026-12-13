// 5-7 보강: 팬텀 사를 실제 규칙(business.js)대로 하루씩 굴려 본다. 재료는 밭에서 났다고 보고 그 출하가를 '재료값'으로 친다.
// 정책: 열리면 첫 상품 출시 → 단계가 허락하는 상품을 1주에 하나씩 출시 → 매일 생산 한도까지 재고가 적은 상품부터 생산
//       → 제안 오는 정기 계약은 재고로 감당되면 수락 → 조건이 차면 단계 투자 → 남는 사업 현금으로 투자 항목 구입.
// 실행: node tools/business-timeline.cjs [--md]
const fs = require('node:fs'), path = require('node:path');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { readyState: 'complete', getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), addEventListener() {} };
global.addEventListener = () => {}; global.Image = class {}; global.setInterval = () => 0;
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)\?/g)) { const f = m[1]; if (/^(game|windows|ms-icons|orient|renderer|edge|estate-map|field-pointer|manor|greenhouse)/.test(f)) continue; try { require(path.join(root, f)); } catch (e) {} }
let S; window.GardenScene = { state: () => S, npcs: () => [], toast() {}, reset() {} };
const F = window.FarmModel, G = window.GardenContent, B = window.GardenBusiness, I = F.ITEMS;
const coin = n => (n < 0 ? '-' : '') + '£' + Math.abs(Math.round(n)).toLocaleString('en-US');
function run({ open = 20, ended = 113, days = 420 } = {}) {
  S = F.newGame(); F.normalize(S); G.ensure(S); S.day = open; S.gold = 1e9; S.quests.rareTrial = true;
  const b = () => S.content.biz || B.st(S);
  let cash = 0, ing = 0, capex = 0; const stageDay = {}, weekly = {}, invest = [];
  const give = p => { for (const [id, n] of Object.entries(B.recipeOf(S, p))) S.inventory[id] = (S.inventory[id] || 0) + n; ing += B.ingVal(S, p); };
  const launch = (id, grade) => { const p = B.PR[id], cost = B.devCostOf(p); b().prod[id] = { day: S.day, grade, pop: 1, stock: 0, sold: 0, rev: 0, cost: 0, devCost: cost }; cash -= cost; capex += cost; };
  launch('wsjam', 'B'); let lastLaunch = S.day;
  for (let d = 0; d < days; d++) {
    const x = b(); if (S.day >= ended) S.content.saga = { ended };
    // 출시
    if (S.day - lastLaunch >= 7) {
      const next = B.PRODUCTS.find(p => p.stage <= x.stage && !x.prod[p.id]);
      if (next) { launch(next.id, S.day > 90 ? 'A' : 'B'); lastLaunch = S.day; }
    }
    // 계약
    for (let i = x.offers.length - 1; i >= 0; i--) { const o = x.offers[i]; if (x.prod[o.pid].stock + 12 >= o.qty * 2 && x.contracts.length < 4 + x.stage) B.act(S, 'accept', i); }
    // 생산: 재고가 적은 상품부터
    const ids = Object.keys(x.prod).sort((a, c) => x.prod[a].stock - x.prod[c].stock);
    for (const id of ids) { if (x.queue.filter(q => q.day === S.day).length >= B.capOf(x)) break; if (x.prod[id].stock > 30) continue; give(B.PR[id]); const g0 = S.gold; const r = B.act(S, 'make', id); if (r.ok) cash -= g0 - S.gold; }
    // 성장
    const nx = B.STAGES[x.stage + 1];
    if (nx && !B.needText(S, x, nx) && cash > nx.cost * .5) { const g0 = S.gold; if (B.act(S, 'grow').ok) { cash -= g0 - S.gold; capex += g0 - S.gold; stageDay[x.stage] = S.day; } }
    // 투자(사업 현금이 투자금의 2배 넘으면)
    for (const [k, v] of Object.entries(B.INVEST)) if (!x.inv[k] && x.stage >= v[2] && cash > v[1] * 2) { const g0 = S.gold; if (B.act(S, 'invest', k).ok) { cash -= g0 - S.gold; capex += g0 - S.gold; invest.push([k, S.day]); } }
    const g0 = S.gold; S.minutes = 1300; F.sleep(S); cash += S.gold - g0;
    const sd = F.getSeason(S), key = `${sd.year}년 ${sd.name}`;
    weekly[key] ||= { rev: 0, days: 0, ing0: ing, cash0: cash, cap0: capex }; weekly[key].days++; weekly[key].ing1 = ing; weekly[key].cash1 = cash; weekly[key].cap1 = capex;
  }
  return { stageDay, weekly, invest, b: b(), ing, cash };
}
const r = run();
const lines = ['## 팬텀 사 진행 시뮬레이션 (하루씩)', '', '`node tools/business-timeline.cjs`. 사업은 20일째(1년 차 봄)에 열리고, 본편 엔딩은 113일째로 가정했습니다. 재료는 밭에서 났다고 보고 출하가를 재료값으로 칩니다.', '',
  '| 사업 단계 | 도달 시점 |', '|---|---|', '| 소규모 시험 판매 | 1년 차 봄 20일 |'];
for (let i = 1; i < B.STAGES.length; i++) { const d = r.stageDay[i]; const sd = d ? F.getSeason({ day: d }) : null; lines.push(`| ${B.STAGES[i].name} | ${sd ? `${sd.year}년 차 ${sd.name} ${sd.day}일 (${d}일째)` : '도달 못 함'} |`); }
lines.push('', '| 계절 | 하루 영업 이익(매출 − 재료값 − 포장비) | 그 계절 투자·개발비 | 계절 동안 쓴 재료값 |', '|---|---|---|---|');
for (const [k, w] of Object.entries(r.weekly)) { const cap = w.cap1 - w.cap0, net = (w.cash1 - w.cash0) + cap - (w.ing1 - w.ing0); lines.push(`| ${k} | ${coin(net / w.days)} | ${coin(cap)} | ${coin(w.ing1 - w.ing0)} |`); }
lines.push('', '투자 시점: ' + r.invest.map(([k, d]) => `${B.INVEST[k][0]} ${d}일째`).join(' · '), '');
const out = lines.join('\n');
if (process.argv.includes('--md')) { const p = path.join(root, 'docs', 'ECONOMY_SIM.md'); let doc = fs.readFileSync(p, 'utf8'); doc = doc.replace(/\n## 팬텀 사 진행 시뮬레이션[\s\S]*?(?=\n## |$)/, ''); doc = doc.replace('\n## 무한 수익 방지 장치', '\n' + out + '\n## 무한 수익 방지 장치'); fs.writeFileSync(p, doc); }
console.log(out);
