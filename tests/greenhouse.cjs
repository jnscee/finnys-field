// node --test tests/greenhouse.cjs
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function game() {
  const slots = new Map();
  const ctx = vm.createContext({ console, Image: class {}, localStorage: {
    getItem: key => slots.get(key) ?? null,
    setItem: (key, value) => slots.set(key, value),
    removeItem: key => slots.delete(key)
  }});
  ctx.window = ctx;
  for (const name of ['model','content','life','guests','fields','harvest','balance','depth']) {
    const filename = path.join(__dirname,'..',name+'.js');
    vm.runInContext(fs.readFileSync(filename,'utf8'),ctx,{filename});
  }
  const F=ctx.FarmModel, s=F.newGame();
  ctx.GardenContent.ensure(s);
  return {F,s};
}
function ok(r) { assert.equal(r.ok,true,r.text); return r; }
function enter(F,s) {
  s.mapId='greenhouse';
  Object.assign(s.player,F.MAPS.greenhouse.entry);
}
function restore(F,s) {
  s.quests.receptionFlowers=true;
  Object.assign(s.inventory,F.QUESTS.greenhouse.costs);
  s.gold=F.QUESTS.greenhouse.goldCost;
  ok(F.claimQuest(s,'greenhouse'));
  enter(F,s);
}

test('잠긴 온실은 파종을 거절하고 기존 복구 저장은 야외 밭을 유지한다',()=>{
  const {F,s}=game();
  s.plots[0].tilled=true;
  const seeds=s.inventory.turnip_seed;
  enter(F,s);
  assert.equal(F.farmAction(s,0,'seed','turnip_seed').ok,false);
  assert.equal(s.inventory.turnip_seed,seeds);
  F.normalize(s);
  assert.equal(s.mapId,'garden');
  delete s.greenhousePlots;
  s.quests.greenhouse=true;
  const outside=JSON.stringify(s.plots);
  F.normalize(s);
  assert.equal(JSON.stringify(s.plots),outside);
  assert.equal(s.greenhousePlots.length,80);
  assert.equal(new Set(s.greenhousePlots.map(p=>p.x+','+p.y)).size,80);
  const room=F.MAPS.greenhouse;
  assert.ok(F.canStand(room.id,room.entry.x,room.entry.y));
  for(const p of s.greenhousePlots)assert.ok(F.canStand(room.id,(p.x+.5)*F.TILE,(p.y+.5)*F.TILE));
  const door=F.MAPS.garden.objects.find(o=>o.kind==='greenhouse');
  door.x+=.5;
  assert.equal(room.portals[0].spawn.x,door.x*F.TILE);
});

test('비가 와도 실내는 직접 물을 주며 비제철 토마토는 수확 후에도 마른 상태다',()=>{
  const {F,s}=game();
  restore(F,s);
  s.weather='rain';s.inventory.tomato_seed=2;
  Object.assign(s.plots[0],{crop:'turnip',tilled:true});
  ok(F.farmAction(s,0,'hoe'));
  s.player.rp=0;
  ok(F.farmAction(s,0,'seed','tomato_seed'));
  assert.equal(F.farmAction(s,0,'seed','tomato_seed').ok,false);
  assert.equal(s.inventory.tomato_seed,1);
  assert.equal(s.player.rp,0);
  assert.equal(s.greenhousePlots[0].watered,false);
  ok(F.sleep(s));
  assert.equal(s.greenhousePlots[0].growth,0);
  assert.equal(s.plots[0].growth,1);
  for(let i=0;i<F.CROPS.tomato.days;i++){
    enter(F,s);ok(F.farmAction(s,0,'water'));ok(F.sleep(s));
  }
  enter(F,s);s.weather='rain';
  assert.equal(ok(F.farmAction(s,0,'harvest')).item,'tomato');
  assert.equal(s.greenhousePlots[0].watered,false);
  assert.equal(s.plots[0].crop,'turnip');
});

test('실내외 같은 번호의 퇴비·스프링클러·넓은 도구를 각각 관리한다',()=>{
  const {F,s}=game();
  restore(F,s);
  s.inventory.sprinkler=2;s.inventory.fertilizer=2;
  s.upgrades.wideHoe=1;
  ok(F.farmAction(s,1,'hoe'));
  ok(F.farmAction(s,0,'seed','fertilizer'));
  ok(F.farmAction(s,1,'seed','sprinkler'));
  assert.equal(s.plots[0].tilled,false);
  assert.equal(s.greenhousePlots[2].tilled,true);
  assert.equal(s.content.fert[0],undefined);
  s.mapId='garden';
  ok(F.farmAction(s,0,'hoe'));
  ok(F.farmAction(s,0,'seed','fertilizer'));
  ok(F.farmAction(s,1,'seed','sprinkler'));
  ok(F.farmAction(s,1,'hoe'));
  ok(F.sleep(s));
  assert.equal(s.greenhousePlots[0].watered,true);
  assert.equal(s.greenhousePlots[2].watered,true);
  assert.equal(s.plots[0].watered,s.weather==='rain','실외에는 비가 올 때만 물이 들어간다');
  enter(F,s);ok(F.farmAction(s,1,'hoe'));
  assert.equal(s.inventory.sprinkler,2);
});

test('겨울 시험 재배를 실내에서 저장하고 불러오면 시료 한 개만 수확한다',()=>{
  const {F,s}=game();
  restore(F,s);
  s.day=85;F.opened(s);s.flags.trailReported=true;ok(F.boxTrial(s,'sebastian'));
  ok(F.farmAction(s,29,'hoe'));
  ok(F.farmAction(s,29,'seed','box_seed'));
  ok(F.saveSlot(s,1));
  const loaded=F.loadSlot(1);
  assert.equal(loaded.mapId,'greenhouse');
  assert.equal(loaded.inventory.box_seed,undefined);
  assert.equal(loaded.greenhousePlots[29].boxTrial,true);
  for(let i=0;i<F.CROPS.white_strawberry.days;i++){
    enter(F,loaded);ok(F.farmAction(loaded,29,'water'));ok(F.sleep(loaded));
  }
  enter(F,loaded);
  assert.equal(ok(F.farmAction(loaded,29,'harvest')).item,'box_sample');
  assert.equal(loaded.inventory.box_sample,1);
  assert.equal(loaded.flags.boxStage,2);
  assert.equal(loaded.inventory.box_seed,undefined);
});

test('30칸 저장을 확장해도 두 밭의 작물과 장비 위치, 출입구가 한 번만 이동한다',()=>{
  const {F,s}=game();
  restore(F,s);
  s.greenhousePlots=Array.from({length:30},(_,i)=>({
    x:(i<15?2:10)+i%5, y:5+Math.floor(i%15/5), greenhouse:true, tilled:i!==16,
    crop:i===16?null:i===29?'white_strawberry':'tomato', boxTrial:i===29,
    watered:i%2===1&&i!==16, growth:i%4, quality:i%2+1
  }));
  s.content.fert={'gh:4':1};
  s.content.sprinklers={'gh:16':1};
  s.player.x=8.5*F.TILE;s.player.y=9.1*F.TILE;
  const before=JSON.parse(JSON.stringify(s.greenhousePlots));
  F.normalize(s);
  assert.equal(s.greenhousePlots.length,80);
  assert.equal(s.player.x,11.5*F.TILE);
  assert.equal(s.player.y,11.1*F.TILE);
  for(const [i,old] of before.entries()){
    const p=s.greenhousePlots[i];
    assert.equal(p.x,old.x+3);
    assert.equal(p.y,old.y);
    for(const key of ['tilled','crop','watered','boxTrial'])assert.equal(p[key],old[key]);
    if(old.crop)for(const key of ['growth','quality'])assert.equal(p[key],old[key]);
  }
  assert.ok(s.greenhousePlots.slice(30).every(p=>!p.tilled&&!p.crop&&!p.watered));
  assert.equal(s.content.fert['gh:4'],1);
  assert.equal(s.content.sprinklers['gh:16'],1);
  ok(F.saveSlot(s,1));
  const again=F.loadSlot(1);
  assert.equal(JSON.stringify(again.greenhousePlots),JSON.stringify(s.greenhousePlots));
  assert.equal(again.player.x,s.player.x);
  assert.equal(again.player.y,s.player.y);
  ok(F.farmAction(again,16,'hoe'));
  assert.equal(again.inventory.sprinkler,1);
  assert.equal(again.content.sprinklers['gh:16'],undefined);
});

test('확장한 좌우 끝에서 기력 없이 파종하고 저장해도 모두 유지된다',()=>{
  const {F,s}=game();restore(F,s);
  const edges=s.greenhousePlots.map((p,i)=>({p,i})).filter(({p})=>[2,9,13,20].includes(p.x)&&[5,9].includes(p.y));
  assert.equal(edges.length,8);
  for(const {i} of edges)ok(F.farmAction(s,i,'hoe'));
  s.player.rp=0;s.inventory.turnip_seed=8;
  for(const {i} of edges)ok(F.farmAction(s,i,'seed','turnip_seed'));
  const saved=F.loadSlot('auto');
  assert.equal(saved.player.rp,0);
  assert.equal(saved.greenhousePlots.filter(p=>p.crop==='turnip').length,8);
  assert.equal(saved.plots.some(p=>p.crop),false);
});
