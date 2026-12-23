// 품질별 선물 회귀: 실제 게임 스크립트, 저장소·UI 셸만 대체.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), body: { classList: { toggle() {} }, append() {}, dataset: {} }, addEventListener() {} };
global.addEventListener = () => {}; global.setInterval = () => 0; global.Image = class {}; global.performance = global.performance || { now: () => Date.now() };
// index.html 순서대로, 화면 전용 스크립트만 빼고 불러온다
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const required = new Set(['model.js','household.js','content.js','guests.js','fields.js','farm-machines.js','growth.js','variety.js','ranch-plus.js','daily.js']);
for (const m of html.matchAll(/<script src="([^"?]+)\?/g)) {
  const f = m[1];
  if (/^(game|windows|ms-icons|orient|renderer|edge|estate-map|field-pointer|manor|greenhouse)/.test(f)) continue;
  try { require(path.join(root, f)); } catch (e) {
    if (required.has(f)) throw e;
    // 화면 의존 모듈은 기존 ranch.cjs와 동일하게 건너뛴다.
  }
}
let S; window.GardenScene = { state: () => S, toast() {}, busy: () => false, itemIcon: () => '', reset() {} };
const F = window.FarmModel, G = window.GardenContent, RP = window.GardenRanch, I = F.ITEMS;
const V = window.GardenVariety, H = window.Household;
assert(F && G && V && H && RP, '필수 실제 게임 모듈 로딩');
const Q = ['', '_prime', '_gold'];
const fresh = (day = 1) => {
  S = F.newGame(); F.normalize(S); G.ensure(S);
  S.day = day; S.inventory = {}; S.storage = {}; S.giftsToday = {};
  S.content.giftWeek = {week: Math.floor((day-1)/7), n: {}};
  S.content.tastes = {};
  return S;
};
const ids = base => Q.map(q => base + q);
const stock = (s, base, n = 3) => {
  for (const id of ids(base)) {
    assert(I[id], '게임 등록 아이템: ' + id);
    s.inventory[id] = n;
  }
};
const give = (s, npc, id) => F.NPC_NAMES[npc] ? H.act(s, npc, 'gift:' + id, true) : G.guestGift(s, npc, id);
const rel = (s, npc) => F.NPC_NAMES[npc] ? s.relationships[npc] : s.content.guests[npc].rel;
const advance = (s, day) => { s.day = day; s.giftsToday = {}; };
let failed = 0, passed = 0;
const caseRun = (name, f) => {
  try { f(); passed++; console.log('PASS ' + name); }
  catch(e) { failed++; console.error('FAIL ' + name + '\n' + e.stack); }
};
caseRun('저택 식구 love/like/dislike/neutral + 반응 + 정확한 품질 12건', () => {
  for (const [npc, base, tier, amount] of [['snake','egg','love',2], ['ciel','strawberry','like',1.1], ['ciel','spinach','dislike',-.5], ['ciel','potato','neutral',.5]]) {
    let dialogue;
    for (const id of ids(base)) {
      const s = fresh(); s.relationships[npc] = 10; stock(s,base);
      const r = give(s,npc,id);
      assert(r.ok, r.text); assert.equal(r.amount,amount,npc+':'+id); assert.equal(rel(s,npc),10+amount);
      assert.equal(r.liked,['love','like'].includes(tier)); assert.equal(r.loved,tier==='love'); assert.equal(r.disliked,tier==='dislike');
      if (!dialogue) dialogue = r.dialogue; else assert.deepEqual(r.dialogue,dialogue);
      assert.deepEqual(ids(base).map(k=>s.inventory[k]),ids(base).map(k=>k===id?2:3));
      assert.deepEqual(G.knownTastes(s,npc),{[base]:tier}); assert(r.text.includes(I[id].name));
      assert.equal(r.text.includes('취향 발견:'),tier!=='neutral');
      const html=G.tasteBookHtml(s); if(tier!=='neutral') assert(html.includes('<b>'+I[base].name+'</b>'));
    }
  }
});
caseRun('방문객 love/like/neutral 및 친밀도 상한 공식 9건', () => {
  for(const [base,tier,amount] of [['rose','love',2],['strawberry','like',1.1],['potato','neutral',.5]]) {
    let dialogue;
    for(const id of ids(base)) {
      const s=fresh(); stock(s,base); s.content.guests.lizzy={rel:70, met:1};
      const r=give(s,'lizzy',id); assert(r.ok,r.text);
      assert.equal(r.liked,tier!=='neutral'); assert.equal(rel(s,'lizzy'),Math.round((70+F.AFFINITY.gain(70,amount))*100)/100);
      assert.deepEqual(G.knownTastes(s,'lizzy'),{[base]:tier});
      if(!dialogue) dialogue=r.dialogue; else assert.deepEqual(r.dialogue,dialogue);
      assert.deepEqual(ids(base).map(k=>s.inventory[k]),ids(base).map(k=>k===id?2:3)); assert(r.text.includes(I[id].name));
      if(tier!=='neutral') assert(G.tasteBookHtml(s).includes('<b>'+I[base].name+'</b>'));
    }
  }
});
caseRun('생일 8배 및 주간 한도 예외/하루 한도 (3품질)', () => {
  for(const id of ids('strawberry')) {
    const s=fresh(98); stock(s,'strawberry'); s.relationships.ciel=10; // 겨울 14일
    s.content.giftWeek.n.ciel=2;
    assert(G.giftStatus(s,'ciel').birthday);
    const r=give(s,'ciel',id); assert(r.ok,r.text); assert(r.birthday); assert.equal(r.amount,8.8);
    assert.equal(rel(s,'ciel'),18.8); assert.deepEqual(r.dialogue,[G.REACT.ciel.birthday]);
    assert.equal(G.giftStatus(s,'ciel').count,3);
    assert(!give(s,'ciel',id).ok); assert.equal(s.inventory[id],2);
  }
});
caseRun('하루 1회·주 2회·다음 주 갱신 (저택/방문객)', () => {
  for(const npc of ['ciel','lizzy']) {
    const s=fresh(); stock(s,'strawberry');
    assert(give(s,npc,'strawberry_prime').ok);
    assert(!give(s,npc,'strawberry_gold').ok); assert.equal(s.inventory.strawberry_gold,3);
    advance(s,2); const r=give(s,npc,'strawberry_gold'); assert(r.ok); assert(!r.text.includes('취향 발견'));
    advance(s,3); const denied=give(s,npc,'strawberry'); assert(!denied.ok); assert(denied.refuse);
    assert.equal(s.inventory.strawberry,3); assert.equal(G.giftStatus(s,npc).count,2);
    advance(s,8); assert(give(s,npc,'strawberry').ok);
    assert.equal(G.giftStatus(s,npc).count,1);
  }
});
caseRun('이전 품질별 도감 복구·중복 방지·미발견 숨김', () => {
  const s=fresh(); s.content.tastes={snake:{egg_prime:'neutral',egg_gold:'neutral'},ciel:{strawberry:'like',strawberry_prime:'neutral'},lizzy:{rose_gold:'neutral'}};
  s.content.guests.lizzy={met:1,rel:3};
  assert.deepEqual(G.knownTastes(s,'snake'),{egg:'love'}); assert.deepEqual(G.knownTastes(s,'ciel'),{strawberry:'like'});
  assert.deepEqual(G.knownTastes(s,'lizzy'),{rose:'love'}); assert.equal(s.content.guests.lizzy.rel,3);
  assert(!G.knownTastes(s,'snake').large_egg); assert(!G.knownTastes(s,'ciel').blueberry);
  assert(G.tasteLine(s,'snake').includes('아주 좋아함 · 달걀')); assert(!G.tasteLine(s,'snake').includes('특상'));
  assert.equal(G.learnTaste(s,'snake','egg_gold','love'),false); assert.equal(G.learnTaste(s,'snake','large_egg','love'),true);
  assert.equal(G.tasteItem('prime_star'),'prime_star'); assert.equal(G.tasteItem('egg_gold_missing'),'egg_gold_missing');
});
caseRun('정확한 품질 재고 없으면 거절, 다른 품질/횟수/취향 보존', () => {
  for(const npc of ['ciel','lizzy']) {
    const s=fresh(); s.inventory.strawberry_gold=2;
    assert(!give(s,npc,'strawberry').ok); assert(!give(s,npc,'strawberry_prime').ok);
    assert.deepEqual(s.inventory,{strawberry_gold:2}); assert.deepEqual(G.knownTastes(s,npc),{}); assert.equal(G.giftStatus(s,npc).count,0);
  }
});
caseRun('품종 Lv 낮은/높은 우선 및 자동저장 재로딩 (저택/방문객/스네이크 위임)', () => {
  for(const [npc,base,route] of [['ciel','strawberry',give],['lizzy','rose',give],['snake','egg',(s,npc,id)=>G.guestGift(s,npc,id)]]) {
    for(const low of [true,false]) for(const selected of ids(base)) {
      const s=fresh(); stock(s,base);
      for(const id of ids(base)) V.setDist(s,'bag',id,{1:1,3:1,7:1});
      V.V(s).opt.useLow=low;
      const r=route(s,npc,selected); assert(r.ok,r.text);
      const loaded=F.loadSlot('auto'); assert(loaded,'자동저장 불러오기');
      for(const state of [s,loaded]) for(const id of ids(base)) {
        assert.equal(state.inventory[id],id===selected?2:3);
        assert.deepEqual(V.dist(state,'bag',id),id!==selected?{1:1,3:1,7:1}:low?{3:1,7:1}:{1:1,3:1});
      }
    }
  }
});
caseRun('실제 선물 선택창 HTML: 품질별 라벨·정렬·원래 ID 유지', () => {
  const s=fresh(); stock(s,'strawberry'); s.inventory.potato=1;
  const code=fs.readFileSync(path.join(root,'game.js'),'utf8');
  const start=code.indexOf('  function openGiftPicker(npc)'),end=code.indexOf('  // 같은 행',start);
  assert(start>=0&&end>start);
  const vm=require('node:vm'); let rendered='';
  const ctx={window:global,F,S:s,guestOnly:id=>!F.NPC_NAMES[id],giftable:id=>F.GIFT_TYPES.includes(I[id]?.type),esc:G._.esc,itemIcon:()=>'',openModal:(_,__,html)=>{rendered=html;},giftTarget:''};
  vm.runInNewContext(code.slice(start,end)+'\nopenGiftPicker("ciel");',ctx);
  assert(!rendered.includes('t-like'));
  G.learnTaste(s,'ciel','strawberry_prime','like');
  vm.runInNewContext(code.slice(start,end)+'\nopenGiftPicker("ciel");',ctx);
  for(const id of ids('strawberry')) assert(rendered.includes('gift-card t-like" data-gift-pick="'+id+'"'));
  assert(rendered.lastIndexOf('t-like')<rendered.indexOf('data-gift-pick="potato"'));
});
caseRun('모든 등록 품질·NPC 취향표와 친밀도 상한 및 비선물 물품', () => {
  let n=0;
  for(const [id,it] of Object.entries(I)) {
    if(!/_(prime|gold)$/.test(id) || !it.prime || !I[it.prime]) continue;
    assert.equal(G.tasteItem(id),it.prime);
    for(const npc of new Set([...Object.keys(G.TASTES),...Object.keys(G.GUESTS)])) {
      assert.equal(G.tasteTier(npc,id),G.tasteTier(npc,it.prime),npc+':'+id);
      n++;
    }
  }
  assert(n>0); console.log('  등록 품질×NPC 취향 비교 '+n+'건');
  for(const id of ids('rose')) {
    const s=fresh(); stock(s,'rose'); s.content.guests.lizzy={rel:99.4,met:1};
    assert(give(s,'lizzy',id).ok); assert.equal(rel(s,'lizzy'),100);
  }
  for(const npc of ['ciel','lizzy']) {
    const s=fresh(); s.inventory.fishing_rod=1;
    assert(!give(s,npc,'fishing_rod').ok); assert.equal(s.inventory.fishing_rod,1);
  }
});
console.log('gift-quality: '+passed+' PASS / '+failed+' FAIL');
if(failed) process.exitCode=1;
