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
  assert(!choice('이야기 나누기'));
  assert(!talk.start().ok);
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
for (const [available,rp,minutes,expect] of [[5,40,480,5],[3,40,480,3],[5,7,480,5],[5,2,480,2],[5,40,1380,1],[5,40,1410,0]]){
  const s=fresh(16);s.inventory={turnip:available,carrot:available};s.player.rp=rp;s.minutes=minutes;
  const r=F.cookBatch(s,'soup',5,30);
  assert.equal(r.ok,expect>0);
  assert.equal(s.inventory.soup||0,expect);
  assert.equal(s.inventory.turnip||0,available-expect);
  assert.equal(s.player.rp,rp-expect);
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

// 첫 사흘의 세바스찬 안내와 다른 사용인의 수업은 서로의 순서를 막지 않는다.
{
  const t=GardenTutorial, tale=GardenTale;
  const first=()=>{const s=F.newGame();G.ensure(s);s.mapId='garden';s.minutes=600;
    assert(t.start(s));s.flags.introSeen=true;t.intro(s);s.quests.prepare=true;return s;};
  for(const touch of [false,true]){
    window.matchMedia=()=>({matches:touch});
    const s=first();
    assert(t.inGarden(s));assert(t.shopTourDue(s));assert(!t.explain(s,'shipping'));
    const shop=t.poll(s);assert.equal(shop.id,'shop');assert.match(shop.lines[0],/물품 창고/);
    assert.match(shop.lines[0],touch?/사용/:/X/);assert(!t.shopTourDue(s));
    assert.equal(t.poll(s).id,'bed');assert.equal(t.poll(s),null);assert.match(t.upcoming(s),/내일.*출하/);
    assert.equal(tale.poll(s)?.id?.startsWith('week')||false,false);
    s.day=2;s.tutorial.lessonDay=2;
    assert.equal(t.poll(s).id,'shipping');assert.equal(t.poll(s),null);
    assert.equal(t.lessonFor(s,'tanaka').id,'fishing');assert.match(t.upcoming(s),/내일.*꽃/);
    assert(!F.getQuestStatus(s,'receptionFlowers').active);
    s.day=3;
    assert(t.inGarden(s));G.schedule(s);
    assert(F.MAPS.garden.objects.some(o=>o.id==='sebastian'));
    const flowers=t.poll(s);assert.equal(flowers.id,'flowers');assert.match(flowers.lines.join(' '),/도련님을 모시러/);
    assert(F.getQuestStatus(s,'receptionFlowers').active);assert.equal(t.poll(s),null);
    assert(!t.inGarden(s));G.schedule(s);assert(!F.MAPS.garden.objects.some(o=>o.id==='sebastian'));
    assert.equal(t.lessonFor(s,'bard').id,'tools');
    s.day=4;assert.equal(t.poll(s),null);assert.equal(t.lessonFor(s,'snake').id,'ranch');
    for(const id of ['week2','week3','week4'])assert.equal(tale.start(s,id,false),null);
    for(const d of [5,6,7]){s.day=d;const id='week'+d;const scene=tale.start(s,id,false);assert(scene,id);
      assert(scene.lines.every(l=>l.speaker!=='sebastian'));
      tale.finish(s,id);const once=s.gold;tale.finish(s,id);assert.equal(s.gold,once);}
  }
  window.matchMedia=()=>({matches:false});
  const s=first();s.day=3;s.tutorial={enabled:true,seen:{shop:true,bed:true},lessonDay:3};
  assert.equal(t.poll(s).id,'shipping');assert.equal(t.poll(s).id,'flowers');assert(!t.poll(s));
  const skipped=first();skipped.tutorial.enabled=false;assert(!t.poll(skipped));assert(!t.inGarden(skipped));
  assert(!tale.start(skipped,'week2',false));assert(!tale.poll(skipped)?.id.startsWith('week'));
}

// The same question survives a cancelled conversation. Once answered it stays hidden until tomorrow.
// A full set is exhausted before it repeats, even across a season boundary.
{
  const H=window.Household;
  for(const id of H.ids()){
    const s=fresh(27), first=H.greeting(s,id);
    assert.equal(first.choices.length,2);
    F.save(s);
    assert.deepEqual(H.greeting(F.loadSlot('auto'),id),first);
    const count=1+s.dailyTopics['staff:'+id].remaining.length;
    let last;
    for(let cycle=0;cycle<2;cycle++){
      const seen=new Set();
      for(let i=0;i<count;i++){
        const prompt=H.greeting(s,id), line=prompt.text.split('\n').pop();
        assert.notEqual(line,last,id);
        assert.equal(prompt.choices.length,2);
        const r=H.act(s,id,'reply1',true), affinity=s.relationships[id];
        assert.equal(r.dialogue[0],'피니안|'+prompt.choices[0].text);
        assert.deepEqual(H.greeting(s,id).choices,[]);
        const reloaded=F.loadSlot('auto');
        assert.deepEqual(H.greeting(reloaded,id).choices,[]);
        assert(!H.act(reloaded,id,'reply2',true).ok);
        assert.equal(reloaded.relationships[id],affinity);
        seen.add(line);last=line;s.day++;
      }
      assert.equal(seen.size,count,id);
    }
  }
  for(const [id,g] of Object.entries(G.GUESTS)){
    const s=fresh(27), option=x=>G.guest(x,id).choices.find(c=>c.text==='이야기 나누기');
    const first=option(s).start().lines[0], reloaded=F.loadSlot('auto');
    assert(!option(s));assert(!option(reloaded));
    assert.equal(reloaded.content.guests[id].rel,.5);
    const lines=new Set([first]);let last=first;
    for(let i=1;i<=g.chat.length;i++){
      s.day++;
      const line=option(s).start().lines[0];
      assert.notEqual(line,last,id);
      if(i<g.chat.length)lines.add(line);
      last=line;
    }
    assert.equal(lines.size,g.chat.length,id);
  }
}
{
  const random=Math.random;
  try{
    for(const [roll,sky] of [[.1,'rain'],[.3,'wind'],[.8,'clear']]){
      const s=fresh(2);s.plots[0].tilled=true;
      Math.random=()=>roll;F.sleep(s);
      Math.random=()=>1-roll;
      assert.equal(s.day,3);
      for(const x of [s,F.loadSlot('auto')]){
        assert.equal(F.hooks.sky(3,x),sky);
        assert.equal(F.hooks.weather(x),sky==='rain'?'rain':'sunny');
        assert.equal(x.weather,F.hooks.weather(x));
        assert.equal(x.plots[0].watered,sky==='rain');
      }
    }
    Math.random=()=>0;
    for(const f of G.FESTIVALS)assert.equal(G.skyFor(f.season*28+f.day),'clear');
    for(const day of [1,29,57,85])assert.equal(G.skyFor(day),'clear');
    const s=fresh(29);F.sleep(s);
    assert.equal(s.content.sky,'storm');
    const before=s.inventory.timber||0;
    Math.random=()=>.95;F.sleep(s);
    assert.equal(s.content.sky,'clear');assert.equal(s.inventory.timber,before+3);
  }finally{Math.random=random;}
}
for(const level of [0,1,2]){
  const s=fresh(1), p=F.activePlots(s)[0],water=()=>F.farmAction(s,0,'water');
  s.upgrades.water=level;
  assert.equal(F.canCapacity(s),30+15*level);
  s.player.rp=1;s.can=0;p.tilled=true;p.watered=false;
  assert(!water().ok);assert.equal(s.player.rp,1);
  s.can=2;assert(water().ok);assert.equal(s.player.rp,0);assert.equal(s.can,1);
  s.player.rp=5;assert(!water().ok);assert.equal(s.player.rp,5);assert.equal(s.can,1);
  p.watered=false;s.player.rp=0;assert(!water().ok);assert.equal(s.can,1);
}

// Every paid action works with the last point of energy. Free actions stay free.
{
  const s=fresh(5);
  const once=act=>{
    s.player.rp=1;
    const r=act();assert.ok(r.ok,r.text);assert.equal(s.player.rp,0);
  };
  assert.equal(F.ACTION_RP,1);
  for(const recipe of Object.values(F.RECIPES))assert.equal(recipe.rp,1,recipe.id);
  assert.equal(G.growth.heavyCost(s),1);
  const tree=GardenChop.gardenTrees()[0];
  for(let i=0;i<4;i++)once(()=>GardenChop.hit(s,tree));
  s.player.rp=1;assert(!GardenChop.hit(s,tree).ok);assert.equal(s.player.rp,1);
  s.content.rod=true;
  once(()=>G.cast(s,'garden'));
  assert(!G.cast(s,'garden').ok);
  s.stats.enemiesDefeated=4;assert(G.action(s,'deep','start').ok);
  once(()=>G.action(s,'deep','forage'));
  assert(!G.action(s,'deep','forage').ok);
  const ranch=GardenRanch.st(s);ranch.barn=true;ranch.clean.barn=40;
  once(()=>G.action(s,'rch','clean','barn'));
  s.upgrades.wideHoe=s.upgrades.wideWater=1;
  const row=F.activePlots(s).slice(0,3);
  once(()=>F.farmAction(s,1,'hoe'));
  assert(row.every(p=>p.tilled));
  const n=s.can;once(()=>F.farmAction(s,1,'water'));
  assert(row.every(p=>p.watered));assert.equal(s.can,n-3);
}
