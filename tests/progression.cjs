const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), addEventListener() {} };
global.addEventListener = () => {}; global.Image = class {}; global.setInterval = () => 0;
const root = path.resolve(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)\?/g)) { const f = m[1]; if (/^(game|windows|ms-icons|orient|renderer|edge|estate-map|field-pointer|manor|greenhouse)/.test(f)) continue; require(path.join(root, f)); }
let S, near = []; window.GardenScene = { state: () => S, npcs: () => near, toast() {}, reset() {} };
const F = window.FarmModel, G = window.GardenContent, B = window.GardenBusiness, I = F.ITEMS, T = F.TILE;
function fresh(day){S=F.newGame();F.normalize(S);G.ensure(S);S.day=day;S.minutes=900;S.quests.firstHarvest=true;return S;}
function chapter(s,ch) {
  const match = a => (a.title || a.text) === '본편 · ' + ch.title;
  return G.GUESTS[ch.who] ? G.guest(s,ch.who).choices.find(match) : G.npcScenes(s,ch.who).find(match);
}
for (const [i,ch] of G.SAGA.entries()) {
  const s=fresh(ch.from-1);
  s.content.saga.stage=i;
  s.flags.boxStage=5;
  s.flags.ruinsCleared=true;
  s.content.collection=Object.fromEntries(Object.keys(I).map(k=>[k,1]));
  s.content.bundles.done={a:1,b:1,c:1};
  Object.assign(s.inventory,ch.cost,{turnip_prime:20});
  const snapshot=()=>JSON.stringify([s.inventory,s.content.saga,s.gold]);
  const before=snapshot();
  assert(!chapter(s,ch),'premature '+ch.title);
  assert.equal(snapshot(),before);
  s.day++;
  const scene=chapter(s,ch);
  assert(scene,ch.title);
  s.day--;
  assert(!scene.start().ok,'stale date '+ch.title);
  assert.equal(snapshot(),before);
  s.day++;
  const result=scene.start();
  assert(result.ok,result.text);
  assert.equal(s.content.saga.stage,i+1);
  if (ch.ending) assert.equal(s.content.saga.ended,113);
  const after=snapshot();
  assert(!scene.start().ok);
  assert.equal(snapshot(),after);
}
for(const [id,direct] of [['lau',true],['lizzy',false]]){
  const s=fresh(21), choice=text=>G.guest(s,id).choices.find(c=>c.text.startsWith(text));
  const talk=choice('이야기 나누기'), st=s.content.guests[id];
  assert.match(talk.start().text,/친밀도 \+0\.5/);
  assert.equal(st.rel,.5);
  assert(!talk.start().text);
  assert.equal(st.rel,.5);
  if (!direct) choice('부탁 듣기').start();
  const want=G.GUESTS[id].requests[0].want;
  for (const [k,n] of Object.entries(want))s.inventory[k]=2*n;
  const request=choice('부탁 ·');
  assert.match(request.start().text,/친밀도 \+1 ·/);
  assert.equal(st.rel,1.5);
  const gold=s.gold;
  assert(!request.start().ok);
  assert.equal(st.rel,1.5);
  assert.equal(s.gold,gold);
  s.day++; st.rel=99.85;
  assert.match(choice('이야기 나누기').start().text,/친밀도 \+0\.15/);
  assert.equal(st.rel,100);
}


for(const value of [0, 32.42, 99.75, 100]){
  const s=fresh(21), h=window.Household, id='sebastian';
  s.relationships[id]=value;s.household={[id]:{index:0,start:0,since:19}};
  F.save(s);
  const q=h.favor(s,id);
  if(q.it)s.inventory[q.key]=q.n;else s.stats[q.key]=q.n;
  const gain=Math.min(100-value,1), r=h.act(s,id,'finish');
  assert(r.ok,r.text);assert(r.text.includes(gain?'친밀도 +'+gain:'친밀도 최대'),r.text);
  assert.equal(s.relationships[id],value+gain);
  assert(!h.act(s,id,'finish').ok);
  assert(h.act(s,id,'reply1').ok);assert.equal(s.relationships[id],Math.min(100,value+gain+.5));
  assert.equal(G.talkGain(s,id),0);
  F.save(s);assert.equal(s.relationships[id],Math.min(100,value+gain+.5));
}
{
  const s=fresh(1), t=window.GardenTutorial;
  s.quests={};s.tutorial={enabled:true,seen:{}};
  window.matchMedia=()=>({matches:true});
  assert(!/좌클릭|우클릭/.test(JSON.stringify(t.opening())));
  for(const [field,tool] of [['tilled','hoe'],['planted','seed'],['watered','water']]){
    assert.equal(t.firstWeek(s).tool,tool);
    s.stats[field]=3;
  }
  assert.equal(t.firstWeek(s).title,'밭 준비 보고');
  assert(F.claimQuest(s,'prepare').ok);
  assert.equal(F.loadSlot('auto').journal[0].author,'세바스찬');
  s.inventory.turnip=3;
  assert.equal(t.firstWeek(s).title,'순무 납품');
  s.quests.firstHarvest=true;
  for(s.day=1;s.day<=7;s.day++)assert(t.firstWeek(s).detail);
  assert.equal(t.firstWeek(s),null);
  s.day=1;s.tutorial.enabled=false;assert.equal(t.firstWeek(s),null);
  window.matchMedia=()=>({matches:false});
  assert(/좌클릭/.test(JSON.stringify(t.opening())));
}
{
  const s=fresh(1);
  s.estate={terrace:true};s.inventory={tea:2,bread:2};
  s.relationships.sebastian=99.75;
  F.save(s);
  const gold=s.gold;
  const r=window.EstateLife.act(s,'party');
  assert(r.ok,r.text);assert.equal(s.gold,gold+192);
  assert.equal(s.relationships.sebastian,100);assert.equal(s.relationships.meyrin,1);
  assert(!window.EstateLife.act(s,'party').ok);
  assert.equal(s.inventory.bread,1);
}
for (const [available,rp,minutes,expect] of [[5,40,480,5],[3,40,480,3],[5,7,480,2],[5,40,1380,1],[5,40,1410,0]]){
  const s=fresh(16);s.inventory={turnip:available,carrot:available};s.player.rp=rp;s.minutes=minutes;
  const r=F.cookBatch(s,'soup',5,30);
  assert.equal(r.ok,expect>0);
  assert.equal(s.inventory.soup||0,expect);
  assert.equal(s.inventory.turnip||0,available-expect);
  assert.equal(s.player.rp,rp-expect*3);
  assert.equal(s.minutes,minutes+30*expect);
}
{
  const s=fresh(32), i=s.plots.findIndex(p=>p.zone!=='flowers'), p=s.plots[i];
  s.player.x=(p.x+.5)*T;s.player.y=(p.y+1.4)*T;
  Object.assign(p,{tilled:true,crop:'blueberry',growth:F.CROPS.blueberry.days,watered:true});
  s.inventory={blueberry:F.STACK_SIZE*F.bagCapacity(s)-1};
  const before=s.inventory.blueberry;
  assert(F.CROPS.blueberry.yield>1);
  assert(!F.farmAction(s,i,'harvest').ok);
  assert.equal(s.inventory.blueberry,before);assert.equal(p.growth,F.CROPS.blueberry.days);
}

{
  const s=fresh(3);
  s.quickSlots=['turnip_seed',null,null,'bread'];
  s.hotbarOrder=[5,1,2,3,4,0,6,7,8];
  s.activeSlot=5;
  const before={...s.inventory};
  for(const i of [0,1,3,6,9,-1])assert.equal(F.clearHotbarSlot(s,i),false);
  assert(F.clearHotbarSlot(s,s.hotbarOrder[0]));
  assert.equal(s.selectedSeed,'turnip_seed'); // 같은 물건이 등록된 다른 칸은 유지
  for(const i of [2,4,8])assert(F.clearHotbarSlot(s,i));
  assert(F.save(s).ok);
  const saved=F.loadSlot('auto');
  assert.deepEqual(saved.inventory,before);
  assert.deepEqual(saved.hotbarOrder,s.hotbarOrder);
  assert.equal(saved.activeSlot,5);
  assert.deepEqual([saved.selectedSeed,saved.selectedFood,...saved.quickSlots],Array(6).fill(null));
}
console.log('progression: chapter gates, affinity, first week, party, batch cooking, harvest and hotbar passed');
