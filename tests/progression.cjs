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
  for(s.day=1;s.day<=3;s.day++)assert(t.firstWeek(s).detail);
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
  assert(r.ok,r.text);assert.equal(s.gold,gold+250);
  assert.equal(s.relationships.sebastian,100);assert.equal(s.relationships.meyrin,1);
  assert(!window.EstateLife.act(s,'party').ok);
  assert.equal(s.inventory.bread,1);
}
for (const [available,rp,minutes,expect] of [[5,40,480,5],[3,40,480,3],[5,7,480,5],[5,2,480,2],[5,40,1380,1],[5,40,1410,0]]){
  const s=fresh(16);s.inventory={turnip:available,carrot:available};s.player.rp=rp;s.minutes=minutes;
  const r=F.cookBatch(s,'soup',5);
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
  for(const i of [6,9,-1])assert.equal(F.clearHotbarSlot(s,i),false);
  assert(F.clearHotbarSlot(s,s.hotbarOrder[0]));
  assert.equal(s.selectedSeed,'turnip_seed'); // 같은 물건이 등록된 다른 칸은 유지
  for(const i of [0,1,2,3,4,8])assert(F.clearHotbarSlot(s,i));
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
    const ship=t.poll(s);assert.equal(ship.id,'shipping');assert.equal(t.poll(s),null);
    assert.equal(ship.lines.filter(l=>l==='참고로 제가 밖에 나와 있는 이유는 당신이 사고를 치지 않나 감시하기 위해서입니다.').length,1);
    assert.equal(t.lessonFor(s,'tanaka').id,'fishing');assert.match(t.upcoming(s),/내일.*꽃/);
    const h=window.Household,fish=st=>h.favor(st,'tanaka');
    assert(fish(s).active&&fish(s).tutorial);assert.equal(fish(s).key,'crucian');
    assert.equal(fish(s).qty,0);assert.equal(h.progress(s).active,1);
    const legacy=JSON.parse(JSON.stringify(s));delete legacy.household.tanaka.index;
    legacy.day=16;F.normalize(legacy);assert(fish(legacy).active&&fish(legacy).tutorial);
    const blocked=JSON.parse(JSON.stringify(legacy));blocked.household.tanaka.index=0;
    F.normalize(blocked);assert.equal(fish(blocked).index,0);
    const skipped=JSON.parse(JSON.stringify(s));delete skipped.household;skipped.tutorial.enabled=false;
    F.normalize(skipped);assert(!fish(skipped)?.active);
    assert(F.addItem(s,'carp',1));assert(!fish(s).ready);
    assert(F.addItem(s,'crucian',1));assert(fish(s).ready);
    assert(F.save(s).ok);assert(fish(F.loadSlot('auto')).ready);
    assert(h.act(s,'tanaka','finish',true).ok);assert.equal(s.inventory.carp,1);assert(!s.inventory.crucian);
    assert(!h.act(s,'tanaka','finish',true).ok);assert(fish(F.loadSlot('auto')).done);
    assert(!F.getQuestStatus(s,'receptionFlowers').active);
    s.day=3;
    assert(t.inGarden(s));G.schedule(s);
    assert(F.MAPS.garden.objects.some(o=>o.id==='sebastian'));
    const flowers=t.poll(s);assert.equal(flowers.id,'flowers');assert.match(flowers.lines.join(' '),/도련님을 모시러/);
    assert(F.getQuestStatus(s,'receptionFlowers').active);assert.equal(t.poll(s),null);
    assert(!t.inGarden(s));G.schedule(s);for(let k=0;k<6;k++){s.minutes+=10;G.schedule(s);}assert(!F.MAPS.garden.objects.some(o=>o.id==='sebastian'),'문을 지나 저택으로 걸어 들어간다');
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

// Hoe levels add rows, the independent wide blade adds columns. One paid swing,
// with the normal two farming XP per newly tilled tile, also in existing saves.
for (const level of [0,1,2]) for (const blade of [0,1]) {
  const old=fresh(9);
  old.upgrades.hoe=level;old.upgrades.wideHoe=blade;
  F.save(old);
  const s=F.loadSlot('auto'), count=(level+1)*(blade?3:1);
  s.weather='rain';s.player.x=13.5*T;s.player.y=11.5*T;
  const i=s.plots.findIndex(p=>p.x===13&&p.y===12);
  const preview=F.hoeArea(s,s.plots[i]);
  assert.equal(preview.length,count);
  assert(preview.every(p=>Math.abs(p.x-13)<=blade&&p.y>=12&&p.y<=12+level));
  s.player.rp=0;assert(!F.farmAction(s,i,'hoe').ok);assert.equal(s.stats.tilled,0);
  s.player.rp=F.HEAVY_RP;
  const r=F.farmAction(s,i,'hoe');
  assert(r.ok,r.text);assert.deepEqual(r.tiles,preview);
  assert.equal(s.player.rp,0);assert.equal(s.stats.tilled,count);assert.equal(s.skillXP.farming,0,'스타듀밸리처럼 땅 갈기는 경험치가 없다');
  const saved=F.loadSlot('auto');
  assert.equal(saved.plots.filter(p=>p.tilled&&p.watered).length,count);
  s.player.rp=5;assert(!F.farmAction(s,i,'hoe').ok);assert.equal(s.player.rp,5);
}
{
  const s=fresh(9);
  Object.assign(s.upgrades,{hoe:2,wideHoe:1});
  s.player.x=13.5*T;s.player.y=15.5*T;
  const at=(x,y)=>s.plots.findIndex(p=>p.x===x&&p.y===y);
  const plant=s.plots[at(12,14)], sprinkler=at(14,13), bare=s.plots[at(12,12)];
  Object.assign(plant,{tilled:true,crop:'turnip',growth:1});
  s.content.sprinklers[sprinkler]=s.day;bare.tilled=true;
  assert.equal(F.farmAction(s,at(13,14),'hoe').tiles.length,6);
  assert.equal(plant.growth,1);assert.equal(plant.crop,'turnip');
  assert.equal(s.content.sprinklers[sprinkler],s.day);assert(!s.plots[sprinkler].tilled);
  assert.equal(s.skillXP.farming,0);
  const rp=s.player.rp;assert(F.farmAction(s,sprinkler,'hoe').ok);
  assert.equal(s.player.rp,rp);assert.equal(s.stats.tilled,6);
}
{
  const s=fresh(9), L=window.GardenLand;
  s.flags.fieldOpen=true;s.mapId='farmland';s.player.x=13.5*T;s.player.y=11.5*T;
  Object.assign(s.upgrades,{hoe:2,wideHoe:1});
  s.content.debris={seeded:1,lotsSeeded:true,wild:{farmland:1},list:[{m:'farmland',k:'stone',x:12.5,y:13.5}]};
  const sprinkle=L.claim(s,14,12);s.content.sprinklers['ld:'+sprinkle.index]=s.day;
  const {index}=L.claim(s,13,12);
  const before=JSON.stringify(s.landPlots);
  assert.equal(F.hoeArea(s,s.landPlots[index]).length,7);
  assert.equal(JSON.stringify(s.landPlots),before);
  const r=F.farmAction(s,index,'hoe');
  assert(r.ok,r.text);assert.equal(r.tiles.length,7);assert.equal(L.tilledCount(s),7);
  assert(!s.landPlots[sprinkle.index].tilled);assert(!s.landPlots.some(p=>p.x===12&&p.y===13));
  assert.equal(L.tilledCount(F.loadSlot('auto')),7);
  // A swing near the field limit should use only the remaining capacity.
  s.landPlots=Array.from({length:L.MAX_TILLED-2},(_,i)=>({
    x:1+i%30,y:2+Math.floor(i/30),land:true,tilled:true,zone:'vegetables'
  }));
  s.content.sprinklers={};s.content.debris.list=[];
  const last=L.claim(s,13,12);
  assert.equal(F.hoeArea(s,s.landPlots[last.index]).length,2);
  assert.equal(F.farmAction(s,last.index,'hoe').tiles.length,2);
  assert.equal(L.tilledCount(s),L.MAX_TILLED);
}
{
  const s=fresh(9);
  s.flags.greenhouseRestored=true;s.mapId='greenhouse';F.normalize(s);
  s.weather='rain';s.player.x=7.5*T;s.player.y=4.5*T;
  Object.assign(s.upgrades,{hoe:2,wideHoe:1});
  const r=F.farmAction(s,2,'hoe');
  assert(r.ok,r.text);assert.equal(r.tiles.length,9);
  assert.equal(s.greenhousePlots.filter(p=>p.tilled&&!p.watered).length,9);
  assert(!s.plots.some(p=>p.tilled));
}

// Every paid action works with the last point of energy. Free actions stay free.
{
  const s=fresh(5);
  const once=(act,cost=1)=>{
    s.player.rp=cost;
    const r=act();assert.ok(r.ok,r.text);assert.equal(s.player.rp,0);
  };
  assert.equal(F.ACTION_RP,1);
  for(const recipe of Object.values(F.RECIPES))assert.equal(recipe.rp,1,recipe.id);
  assert.equal(G.growth.heavyCost(s),1);
  const tree=GardenChop.gardenTrees()[0];
  for(let i=0;i<4;i++)once(()=>GardenChop.hit(s,tree),F.HEAVY_RP);
  s.player.rp=F.HEAVY_RP-1;assert(!GardenChop.hit(s,tree).ok);assert.equal(s.player.rp,F.HEAVY_RP-1);
  s.content.rod=true;
  once(()=>G.cast(s,'garden'),F.FISH_RP);
  assert(!G.cast(s,'garden').ok);
  s.stats.enemiesDefeated=4;assert(G.action(s,'deep','start').ok);
  once(()=>G.action(s,'deep','forage'));
  assert(!G.action(s,'deep','forage').ok);
  const ranch=GardenRanch.st(s);ranch.barn=true;ranch.clean.barn=40;
  once(()=>G.action(s,'rch','clean','barn'));
  s.upgrades.wideHoe=s.upgrades.wideWater=1;
  const row=F.activePlots(s).slice(0,3);
  once(()=>F.farmAction(s,1,'hoe'),F.HEAVY_RP);
  assert(row.every(p=>p.tilled));
  const n=s.can;once(()=>F.farmAction(s,1,'water'));
  assert(row.every(p=>p.watered));assert.equal(s.can,n-3);
}

// 1–9 all accept the rod, including built-in slots, in the player's own hotbar order.
{
  const s=fresh(9);
  s.inventory.fishing_rod=1;s.content.rod=true;
  s.hotbarOrder=[6,0,4,1,7,2,5,8,3];
  s.quickSlots[3]='fishing_rod';
  const inventory={...s.inventory};
  for (const i of s.hotbarOrder) {
    assert(F.setHotbarSlot(s,i,'fishing_rod'));
    assert.equal(F.hotbarItem(s,i),'fishing_rod');
    assert.equal(s.hotbarOrder.filter(n=>F.hotbarItem(s,n)==='fishing_rod').length,1);
    s.activeSlot=i;F.save(s);
    const copy=F.loadSlot('auto');
    assert.equal(F.hotbarItem(copy,i),'fishing_rod');
    assert.equal(copy.activeSlot,i);
    assert.deepEqual(copy.hotbarOrder,s.hotbarOrder);
  }
  assert.deepEqual(s.inventory,inventory);
  assert(F.clearHotbarSlot(s,3));assert.equal(F.hotbarItem(s,3),null);
  for(const i of [0,1,2,3,4,5,6,7,8]){

    assert(F.setHotbarSlot(s,i,'fishing_rod'));
    assert(F.clearHotbarSlot(s,i));
    assert.equal(F.hotbarItem(s,i),null);
  }
  assert(!F.setHotbarSlot(s,-1,'fishing_rod'));assert(!F.setHotbarSlot(s,9,'fishing_rod'));
  assert(!F.setHotbarSlot(s,0,'missing'));
  assert(F.setHotbarSlot(s,1,'fishing_rod'));
  delete s.inventory.fishing_rod;F.cleanHotbar(s);assert.equal(F.hotbarItem(s,1),null);
  delete s.slotOverrides;F.normalize(s);assert.deepEqual(s.slotOverrides,Array(5).fill(null));
}

// 옛 저장의 빈 칸 수마다 한 번만 지급하고, 넘친 도구는 원래 위치에서 다시 줍는다.
{
  const s=fresh(1), ids=['hoe','water','hand'];
  assert.deepEqual(F.bagStacks(s).slice(0,3),ids.map(id=>({id,qty:1})));
  assert.deepEqual(ids.map(id=>I[id].name),['괭이','물뿌리개','목장갑']);
  assert.equal(F.bagUsed(s),5);
  assert(F.addItem(s,'timber',1));
  for(const id of [...ids,'turnip_seed','bread','timber']){
    for(let i=0;i<9;i++){
      assert(F.setHotbarSlot(s,i,id));assert.equal(F.hotbarItem(s,i),id);
      if(ids.includes(id))assert.equal(s.hotbarOrder.filter(j=>F.hotbarItem(s,j)===id).length,1);
      assert.equal(F.hotbarItem(F.saveSnapshot(s),i),id);
      assert(F.clearHotbarSlot(s,i));assert.equal(F.hotbarItem(s,i),null);
    }
  }
  assert(F.deposit(s,'water').ok);assert(!F.loadSlot('auto').inventory.water);
  assert(F.withdraw(s,'water').ok);assert.equal(s.inventory.water,1);
  for(const id of ids){assert(!F.ship(s,id).ok);assert(!F.sell(s,id).ok);}
  for(let free=0;free<=3;free++){
    const old=fresh(7);delete old.starterToolsIssued;delete old.slotOverrides;
    old.inventory={bread:(20-free)*F.STACK_SIZE};old.storage={stone:2};
    F.normalize(old);const original=JSON.parse(JSON.stringify(old.toolDrop||null));
    assert.equal(F.bagUsed(old),20);assert.equal(old.inventory.bread,(20-free)*F.STACK_SIZE);
    assert.deepEqual(old.toolDrop?.items||[],ids.slice(free));
    assert.deepEqual(old.storage,{stone:2});
    if(free===3)continue;
    assert(!F.pickUpTools(old).ok);
    const loaded=F.saveSnapshot(old);assert.deepEqual(loaded.toolDrop,original);
    loaded.player.x+=T*3;assert(!F.canReachTools(loaded));loaded.player.x-=T*3;
    for(let j=free;j<3;j++){
      assert(F.removeItem(loaded,'bread',F.STACK_SIZE));assert(F.pickUpTools(loaded).ok);
      assert.deepEqual(F.loadSlot('auto').toolDrop?.items||[],ids.slice(j+1));
    }
    assert(!F.pickUpTools(loaded).ok);
    for(const id of ids)assert.equal(F.loadSlot('auto').inventory[id],1);
  }
}

// 출하 상자를 먼저 본 날에도 뒷숲에서 돌아와 세바스찬에게 첫 제압을 보고한다.
{
  const s=fresh(2),t=GardenTale;
  s.flags.introSeen=true;s.quests.prepare=true;s.mapId='garden';
  s.tutorial={enabled:true,seen:{shop:true,shipping:true}};
  G.schedule(s);t.finish(s,'week3');
  assert.equal(t.firstReport(s),null);
  s.mapId='woods';s.stats.enemiesDefeated=1;
  assert(!t.firstReport(s));
  s.mapId='garden';G.schedule(s);
  assert.equal(t.poll(s)?.id,'uninvited');
  t.defer(s,'uninvited');assert(!t.poll(s));
  assert(t.start(s,'uninvited',false));
  const old=F.saveSnapshot(s);delete old.content.tale.deferred.uninvited;old.content.tale.lastDay=s.day;
  old.stats.enemiesDefeated=0;old.defeated['woods:a']=true;
  assert.equal(t.poll(old)?.id,'uninvited');
  t.finish(old,'uninvited');const affinity=old.relationships.sebastian;
  assert(!t.poll(old));assert(!t.start(old,'uninvited',false));
  assert(t.start(old,'uninvited',true));t.finish(old,'uninvited');assert.equal(old.relationships.sebastian,affinity);
  assert(!t.firstReport(F.loadSlot('auto')));
}

// 같은 날 두 편 진행 / 나중에 보기는 해당 장면만 보류 / 재접속해도 결과 유지
{
  const s=fresh(2), story=GardenStory,t=GardenTale;
  s.mapId='hall';s.flags.introSeen=true;s.quests.prepare=true;s.quests.gardenExtension=true;
  story.init(s);s.story.lastDay=s.day;
  assert.equal(story.poll(s).id,'kitchen_spec');
  assert(story.finish(s,'kitchen_spec'));s.mapId='garden';
  assert.equal(story.poll(s).id,'southern_hedge');story.defer(s);story.normalize(s);
  assert(!story.poll(s));assert(story.finish(s,'southern_hedge'));
  assert(!story.start(s,'southern_hedge'));assert(story.start(s,'southern_hedge',{replay:true}));
  s.tutorial={enabled:true,seen:{shop:true,shipping:true}};G.schedule(s);
  s.stats.enemiesDefeated=1;s.relationships.sebastian=100;
  assert.equal(t.poll(s).id,'uninvited');t.defer(s,'uninvited');
  for(const scene of t.SCENES)if(!['seb20','seb100','uninvited'].includes(scene.id))s.content.tale.seen[scene.id]=1;
  assert.equal(t.poll(s).id,'seb20');t.finish(s,'seb20');
  assert.equal(t.poll(s).id,'seb100');t.finish(s,'seb100');
  const old=F.loadSlot('auto');assert(!t.firstReport(old));
  assert.equal(t.seen(old,'seb20'),s.day);assert.equal(t.seen(old,'seb100'),s.day);
  old.day++;assert.equal(t.firstReport(old).id,'uninvited');
}

// 표시 순서가 섞여 있어도 처음 얻은 물건은 제일 왼쪽 빈 단축칸으로 간다.
{
  const s=fresh(1),front=()=>s.hotbarOrder.map(i=>F.hotbarItem(s,i));
  assert.deepEqual(front().slice(0,5),['hoe','water','hand','turnip_seed','bread']);
  s.hotbarOrder=[4,1,0,2,6,5,3,8,7];
  F.clearHotbarSlot(s,1);
  assert(F.addItem(s,'stone'));assert.equal(front()[1],'stone');
  F.receiveItems(s,{fiber:3,carrot:104});
  assert.equal(front()[4],'fiber');assert.equal(front()[5],'carrot');
  const before=front();assert(F.addItem(s,'fiber',7));assert.deepEqual(front(),before);
  assert(F.setHotbarSlot(s,4,'stone'));assert.equal(front()[1],'bread');
  const layout=F.bagLayout(s,Object.keys(s.inventory).reverse());
  assert.deepEqual(layout.slice(0,9).map(x=>x.id),front());
  assert.equal(layout.filter(x=>x.id==='carrot').length,2);
  assert.equal(layout.filter(x=>x.id).length,F.bagUsed(s));
  const loaded=F.saveSnapshot(s);
  assert.deepEqual(F.bagLayout(loaded).slice(0,9).map(x=>x.id),front());
  assert(F.deposit(s,'hoe').ok);assert(F.withdraw(s,'hoe').ok);assert.equal(front()[2],'hoe');
  F.receiveItems(s,{tea:2,herb:3});
  const full=front();assert(!full.includes(null));assert(F.addItem(s,'iron'));assert.deepEqual(front(),full);
  assert(F.bagLayout(s).slice(9).find(x=>x.id==='iron'));
}
// 식탁과 바르도는 같은 식사 기록을 사용하며 점심과 저녁은 별개다.
{
  window.GardenScene.peopleHere=room=>room==='dining'?['bard','meyrin','snake']:['bard'];
  const s=fresh(1);s.mapId='grandHall';s.quests.prepare=false;s.inventory={};s.player.rp=20;
  for (const m of [719,780,1019,1140]){s.minutes=m;assert(!G.tableMeal(s));}
  s.minutes=770;
  assert.equal(G.tableMeal(s).period,'점심');
  assert.deepEqual(G.tableSchedule(s).map(t=>t.done),[false,false]);
  const lunch=G.tableMeal(s).start().choices.at(-1);
  assert(lunch.start().ok);assert(!lunch.start().ok);assert(!G.tableMeal(s));
  s.minutes=1050;s.inventory.bread=2;
  assert.deepEqual(G.tableSchedule(s).map(t=>t.done),[true,false]);
  const {period,from,to,recovery}=G.tableMeal(s);
  assert.deepEqual([period,from,to,recovery],['저녁',1020,1140,20]);
  const dinner=G.tableMeal(s).start().choices[0];
  assert(dinner.start().ok);assert.equal(s.inventory.bread,1);assert.equal(s.content.social.count,2);
  assert.deepEqual(G.tableSchedule(s).map(t=>t.done),[true,true]);
  assert.equal(s.player.rp,60);
  s.minutes=1090;s.quests.prepare=true;
  assert(!G.npcScenes(s,'bard').some(c=>c.title.includes('식사 함께하기')));
  s.day++;assert(G.tableMeal(s));
  const oldSave=F.saveSnapshot(s);oldSave.content.social.meal=s.day;
  assert(!G.tableMeal(oldSave));oldSave.minutes=720;assert(G.tableMeal(oldSave));
}
// 실제 참석자가 메뉴, 인사, 식사 대사, 친밀도를 결정한다.
{
  for (const dish of [false,true]) for (const seb of [false,true]) {
    const s=fresh(2);s.mapId='grandHall';s.minutes=1050;s.inventory={bread:1};
    const staff=['bard','meyrin','snake',...(seb?['sebastian']:[])];
    window.GardenScene.peopleHere=room=>room==='dining'?[...staff,'snake','ciel','agni']:['tanaka'];
    const event=G.tableMeal(s),start=event.start();
    assert.deepEqual(event.participants,staff);
    assert(start.lines.every(l=>staff.includes(l.speaker)));
    const r=start.choices.at(dish?0:-1).start();
    assert.deepEqual(r.lines.map(l=>l.speaker).filter(id=>id!=='finnian'),staff);
    for(const id of [...staff,'tanaka','ciel','sebastian'])
      assert.equal(!!s.content.relDay.talk[id],staff.includes(id),id);
    assert.equal(s.inventory.bread||0,dish?0:1);
    assert(!G.tableMeal(s));
  }
  const s=fresh(4);s.mapId='grandHall';s.minutes=770;s.inventory={};
  window.GardenScene.peopleHere=()=>['snake','tanaka'];
  const intro=G.tableMeal(s).start();
  assert.deepEqual(intro.lines.map(l=>l.speaker),['finnian']);
  assert.deepEqual(intro.choices.at(-1).start().lines.map(l=>l.speaker),['finnian','snake','tanaka']);
  s.minutes=1050;window.GardenScene.peopleHere=()=>['ciel'];
  assert(!G.tableMeal(s));
  s.minutes=1150;s.mapId='hall';window.GardenScene.peopleHere=()=>['bard','snake'];
  const late=G.npcScenes(s,'bard').find(e=>e.title.includes('식사 함께하기'));
  assert.deepEqual(late.participants,['bard','snake']);
  assert.deepEqual(late.start().choices.at(-1).start().lines.map(l=>l.speaker),['bard','finnian','snake']);
  delete window.GardenScene.peopleHere;
}
// 허브 두 개는 한 종류. 연속 조리와 빠른 손에도 같은 기준 적용.
{
  const s=fresh(8);s.inventory.herb=6;s.minutes=600;
  assert.equal(F.cookMinutes(s,F.RECIPES.tea),20);
  assert.equal(F.cookMinutes(s,F.RECIPES.soup),30);
  assert(F.cookBatch(s,'tea',2).ok);assert.equal(s.minutes,640);
  s.content.perks={quick:true};
  assert.equal(F.cookMinutes(s,F.RECIPES.tea),10);
  assert(F.cookBatch(s,'tea',1).ok);assert.equal(s.minutes,650);
}

// 가방 한 칸을 바닥에 놓고 회수한다. 품종과 수량, 보관함 및 퀵슬롯도 확인한다.
{
  const s=fresh(7),v=window.GardenVariety;
  s.inventory.carrot=103;v.setDist(s,'bag','carrot',{2:4,6:97});
  assert(!F.dropItem(s,'carrot',103).ok);
  assert(F.dropItem(s,'carrot',4).ok);
  assert.deepEqual(s.groundItems[0].levels,{1:2,2:2});
  assert.equal(s.inventory.carrot,99);
  assert(F.dropItem(s,'hoe',1).ok);
  assert(!F.dropItem(s,'hoe',1).ok);
  assert(!F.bagLayout(s).some(x=>x.id==='hoe'));
  assert(F.save(s).ok);const loaded=F.loadSlot('auto');
  assert(!loaded.inventory.hoe);assert.equal(loaded.groundItems.length,2);
  const [carrot,hoe]=loaded.groundItems;
  loaded.mapId='woods';assert(!F.pickUpItem(loaded,hoe).ok);
  loaded.mapId=s.mapId;
  loaded.player.x=hoe.x+3*T;assert(!F.pickUpItem(loaded,hoe).ok);
  loaded.player.x=s.player.x;assert(F.pickUpItem(loaded,hoe).ok);
  assert(!F.pickUpItem(loaded,hoe).ok);
  assert(F.bagLayout(loaded).slice(0,9).some(x=>x.id==='hoe'));
  assert(F.pickUpItem(loaded,carrot).ok);
  assert.deepEqual(v.dist(loaded,'bag','carrot'),{1:2,2:4,6:97});
  assert.equal(loaded.groundItems.length,0);
  const legacy=JSON.parse(JSON.stringify(loaded));delete legacy.groundItems;
  assert.deepEqual(F.saveSnapshot(legacy).groundItems,[]);
}
{
  const s=fresh(7);
  s.inventory={turnip:9};assert(F.dropItem(s,'turnip',9).ok);
  const item=s.groundItems[0];
  s.inventory.turnip=F.bagCapacity(s)*99;
  assert(!F.pickUpItem(s,item).ok);assert.equal(item.qty,9);
  s.inventory.turnip-=3;
  assert(F.pickUpItem(s,item).ok);assert.equal(item.qty,6);
  assert.equal(s.inventory.turnip,F.bagCapacity(s)*99);
  s.inventory.turnip=0;assert(F.pickUpItem(s,item).ok);assert.equal(s.inventory.turnip,6);
}
{
  const s=fresh(7);s.flags.trailReported=true;s.flags.boxStage=1;s.inventory.box_seed=1;
  assert(F.dropItem(s,'box_seed',1).ok);const dropMap=s.mapId;   // 아침에는 방에서 일어나므로 내려놓은 곳을 기억해 둔다
  F.sleep(s);const snap=F.saveSnapshot(s);
  assert(!snap.inventory.box_seed&&!snap.storage.box_seed);assert.equal(snap.groundItems.length,1);
  const oldMap=dropMap;
  s.mapId='maze';s.content.combat.maze.floor=1;
  assert(F.dropItem(s,'bread',1).ok);const bread=s.groundItems.at(-1);
  s.content.combat.maze.floor=2;assert(!F.sameGround(s,bread));assert(!F.pickUpItem(s,bread).ok);
  s.content.combat.maze.floor=1;assert(F.pickUpItem(s,bread).ok);
  s.mapId=oldMap;assert(F.sameGround(s,s.groundItems[0]));
}
