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
  assert.equal(s.greenhousePlots.length,30);
  assert.equal(new Set(s.greenhousePlots.map(p=>p.x+','+p.y)).size,30);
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
  assert.equal(s.plots[0].watered,false);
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
