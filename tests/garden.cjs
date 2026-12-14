// node --test tests/garden.cjs
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
global.window=global;
global.Image=class {};
global.document={body:{dataset:{}}};
const slots=new Map();
global.localStorage={getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v),removeItem:k=>slots.delete(k)};
for(const name of ['model','content','debris','storage'])require('../'+name+'.js');
const F=FarmModel,G=GardenContent,D=GardenDebris,T=F.TILE;
const stand=(x,y,map='garden')=>F.canStand(map,x*T,y*T);
const place=(s,x,y)=>Object.assign(s.player,{x:x*T,y:y*T});

test('Extension has a clear east passage, with raised borders on both sides',()=>{
  for(const y of [21,21.35,21.7]){
    for(let x=17.5;x<=20.75;x+=.1)assert(stand(x,y),x+','+y);
  }
  for(const y of [20.3,22.5]){
    assert(!stand(18.43,y));
    assert(!stand(18.9,y));
  }
});

test('Raised borders block movement, leaving the farm, shops and pond accessible',()=>{
  for(const [x,y,w,h,k] of F.GARDEN_PLANTINGS){
    if(['pink','lavender','white','herb','nursery'].includes(k))assert(!stand(x+w/2,y+h/2));
  }
  for(const [x,y,w,h] of F.FORECOURT_BORDERS)assert(!stand(x+w/2,y+h/2,'forecourt'));
  const s=F.newGame();
  G.worldLayers(s,F.MAPS.garden);
  for(const id of ['seedShop','workbench','storeChest0','gardenWood','pondFishing','pondBench','greenhouse','shipping']){
    const o=F.MAPS.garden.objects.find(o=>o.id===id);
    assert(o && stand(o.x,o.y),id);
    const path=F.outdoorPath('garden',s.player,{x:o.x*T,y:o.y*T});
    assert(path.length && Math.hypot(path.at(-1).x-o.x*T,path.at(-1).y-o.y*T)<24,id);
  }
  assert(stand(13.5,12.5));
  assert(!stand(33,18));
  assert.equal(G.chestInfo(s).cap,36);
});

test('All 24 rose tiles can be tended from the rim, including after loading an old save',()=>{
  const s=F.newGame();
  const flowers=s.plots.filter(p=>p.zone==='flowers');
  assert.equal(flowers.length,24);
  for(const p of flowers){
    assert(stand(p.x+.5,p.y+.5));  // 꽃을 심는 화단이라 들어갈 수 있다
    place(s,p.x+.5,10.2);
    assert(stand(p.x+.5,10.2));
    assert(F.canReachPlot(s,p));
  }
  place(s,13.5,12.5);
  assert(!F.canReachPlot(s,flowers[0]));
  assert(!F.canReachPlot(s,s.plots.find(p=>p.x===15 && p.y===12)));
  assert(F.canReachPlot(s,s.plots.find(p=>p.x===14 && p.y===13)));
  place(s,27.5,13.5);
  flowers[0].tilled=true;
  s.inventory.rose_seed=1;
  assert(F.farmAction(s,s.plots.indexOf(flowers[0]),'seed','rose_seed').ok);
  F.save(s);
  const next=F.loadSlot('auto');
  assert.equal(next.mapId,'garden');
  assert(F.canStand('garden',next.player.x,next.player.y));
  assert.equal(next.plots.find(p=>p.zone==='flowers').crop,'rose');
});

test('Lot weeds are saved per slot, give fibre once, and disappear on completion',()=>{
  let s=F.newGame();
  const lots=()=>{G.worldLayers(s,F.MAPS.garden);return s.content.debris.list.filter(o=>o.site);};
  const all=lots();
  assert(all.length>0);
  for(const site of ['extension','coop','barn']){
    const weed=all.find(o=>o.site===site);
    assert(weed && stand(weed.x,weed.y));
    assert.equal(D.facing(s,weed.x*T,weed.y*T).id,weed.id);
    const rp=s.player.rp, amount=s.inventory.fiber||0;
    assert(D.hit(s,weed).done);
    assert(!D.hit(s,weed).ok);
    assert.equal(s.player.rp,rp);
    assert(s.inventory.fiber>amount);
    s=F.loadSlot('auto');
    assert(!lots().some(d=>d.id===weed.id));
  }
  F.sleep(s);
  assert.equal(lots().length,all.length-3);
  s.quests.gardenExtension=true;
  F.syncGardenPlots(s);
  assert(!lots().some(d=>d.site==='extension'));
  s.content.ranch.coop=true;
  assert(lots().every(d=>d.site==='barn'));
  s.content.ranch.barn=true;
  assert.equal(lots().length,0);
  s=F.newGame();
  assert.equal(lots().length,all.length);
});

test('Rose edging, terrace planters and the side of the extension gate are protected',()=>{
  for(const [x,y] of [[19.1,20.1],[15.77,8.14],[25.63,8.14],[29.6,15.7],[31,23.8]])
    assert(!F.canStand('garden',x*T,y*T,0));
  assert(stand(32.7,23.8));
  assert(stand(20.7,21.34));
  const s=F.newGame();place(s,19.1,20.1);s.gold=741;F.save(s);
  const restored=F.load();
  assert.equal(restored.mapId,'garden');assert.equal(restored.gold,741);
  assert(F.canStand('garden',restored.player.x,restored.player.y));
});
