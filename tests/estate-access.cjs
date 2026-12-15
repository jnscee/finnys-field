// Run with Node 18+ from a source checkout. No disk or real save storage.
'use strict';
const assert = require('node:assert/strict');
global.window=global;
global.Image=class {};
global.document={body:{dataset:{}}};
const storage=new Map();
global.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
for (const name of ['model','content','life','guests','fields','manor','after','more','together','daily']) require('../'+name+'.js');
const F=FarmModel,G=GardenContent,T=F.TILE, maps=Object.values(F.MAPS);
require('../woods-trees.js');require('../chop.js');
const s=F.newGame();G.ensure(s);
const p=(room,x,y)=>{const v=F.hallAt(x,y,F.MAPS[room]);return [v.x*T,v.y*T];};
function walk(room,...stops) {
 for(let j=1;j<stops.length;j++){
   const [x,y]=p(room,...stops[j-1]),[u,v]=p(room,...stops[j]),n=Math.ceil(Math.hypot(u-x,v-y)/2);
   for(let i=0;i<=n;i++)assert(F.canStand(room,x+(u-x)*i/n,y+(v-y)*i/n,11),room+' blocked at '+[x+(u-x)*i/n,y+(v-y)*i/n]);
 }
}
// Check both edges of the two service doors as well as the approach from the rear hall.
for(const offset of [-20,0,20]){
  walk('hall',[334+offset,550],[334+offset,774]);
  walk('hall',[1194+offset,550],[1194+offset,774]);
}
walk('hall',[724,974],[724,550],[334,550],[334,800]);
walk('hall',[724,830],[481,830]);
walk('hall',[724,830],[962,830]);
walk('hall',[125,830],[270,830]);
walk('hall3',[789,378],[789,550],[1294,550],[1294,919],[1200,919]);
walk('upperGallery',[724,920],[724,566],[943,566],[943,820]);
const bench=F.MAPS.hall3.objects.find(o=>o.id==='room_tools');
assert.equal(bench.kind,'workbench');
assert(F.canStand('hall3',bench.x*T,bench.y*T));
assert.equal(F.getRoom({mapId:'hall3',player:{x:bench.x*T,y:bench.y*T}}).id,'workRoom');
s.quests.prepare=true;s.content.guests.snake={rel:30};
assert(G.inviteCompanion(s,'snake').start().ok);
assert.equal(s.content.social.party[0].id,'snake');
s.mapId='garden';const tree=GardenChop.facing(s,14.5*T,26.5*T);
// 처음에는 아홉 번 밀어야 넘어간다. 장갑과 채집 숙련을 다 올리면 세 번.
assert.equal(F.clearHits(s,9),9); s.upgrades.fists=2; s.skills.foraging=1e9; assert.equal(F.clearHits(s,9),3);
assert(tree.garden); for(let i=0;i<3;i++)assert(GardenChop.hit(s,tree).ok);
assert(GardenChop.isDown(s,tree.chopId));
assert(GardenChop.facing(s,14.5*T,26.5*T));
assert(GardenChop.hit(s,tree).ok);
assert(!GardenChop.facing(s,14.5*T,26.5*T));
console.log('OK · 3F workbench, Lau access, Snake companion, garden stump');
const garden = F.MAPS.garden;
const seasonTrees = garden.solids.filter(tree => tree.seasonalId);
assert.equal(seasonTrees.length, 6);
assert.equal(new Set(seasonTrees.map(tree => tree.chopId)).size, 6);
const plantedSave = F.newGame();
assert(F.saveSlot(plantedSave, 1).ok);
const clearing = F.newGame();
const removed = seasonTrees[0];
const x = (removed.x + removed.w / 2) * T, y = (removed.y + removed.h / 2) * T;
assert.equal(GardenChop.facing(clearing, x, y), removed);
assert(!F.canStand('garden', x, y));
clearing.upgrades.fists = 2; clearing.skills.foraging = 1e9;
for (let n = 0; n < 3; n++) {
  const r = GardenChop.hit(clearing, removed);
  assert(r.ok);
  assert.equal(!!r.fell, n === 2);
}
assert.equal(clearing.inventory.timber, 8);
assert(F.canStand('garden', x, y));
assert.equal(GardenChop.facing(clearing, x, y), removed); // stump
assert(GardenChop.hit(clearing, removed).ok);
assert.equal(clearing.inventory.timber, 10);
assert(F.saveSlot(clearing, 2).ok);
const restored = F.loadSlot(2);
restored.day += 30;
assert.equal(GardenChop.facing(restored, x, y), null);
assert(F.canStand('garden', x, y));
assert.equal(GardenChop.facing(F.loadSlot(1), x, y), removed);
assert(!F.canStand('garden', x, y));
console.log('OK · seasonal trees, timber, stump clearance and save slots');
const fs=require('node:fs'),path=require('node:path');
const asset=name=>assert(fs.existsSync(path.join(__dirname,'../assets',name)),name);
for(const id of Object.keys(F.CROPS)){
  const icon=G.ART[id],seed=G.ART[id+'_seed'];
  assert(icon?.sheet && seed?.sheet,id+' sheet');
  assert.equal(icon.file,seed.file);
  assert.equal(icon.pos,'0% 0%');assert.equal(seed.pos,'100% 0%');
  asset(icon.file);
}
for(const id of ['finnian',...Object.keys(F.NPC_NAMES),...Object.keys(G.GUESTS)])asset('walk-'+id+'.webp');
for(const id of ['sebastian','meyrin','bard','tanaka','snake']){
  asset('attack-'+id+'.webp');asset('effect-'+id+'.webp');
}
console.log('OK · '+Object.keys(F.CROPS).length+' crop sheets and actor assets');

for(const name of ['estate-fittings','estate-manor','camp-gear','camp-shelters','timber-trees','garden-stumps'])asset(name+'.webp');
const woods=F.MAPS.woods,trees=woods.solids.filter(o=>o.chopId),day=s.day;
s.mapId='woods';
for(const tree of trees.slice(0,2)){
  s.content.chop.cut={[tree.chopId]:day};
  GardenChop.sync(s);
  for(const o of trees)assert.equal(woods.solids.includes(o),o!==tree);
}
s.day=day+7;
GardenChop.sync(s);
assert(trees.length>=2&&trees.every(o=>woods.solids.includes(o)));
console.log('OK · cut trees by slot and regrowth');

// The wings line up across floors. Guest rooms must exceed even the shared bedroom.
for(const floor of [1,2,3]){
  const parts=maps.filter(m=>m.interior&&m.floor===floor);
  assert.deepEqual(parts.map(m=>[m.w,m.h]).sort(),[[36,27],[48,36]]);
  assert.equal(parts.reduce((area,m)=>area+m.w*m.h,0),2700);
}
const area=r=>r.w*r.h;
const suites=F.MAPS.upperGallery.rooms.filter(r=>r.rug);
const bedrooms=F.MAPS.hall3.rooms.filter(r=>['servantsRoom','staffBedroom','snakeRoom','butlerRoom','stewardRoom'].includes(r.id));
assert.equal(suites.length,8);
assert.equal(bedrooms.length,5);
const ratio=Math.min(...suites.map(area))/Math.max(...bedrooms.map(area));
assert(ratio>1);
assert(!F.MAPS.upperGallery.solids.some(o=>o.kind.startsWith('painting')));
for(const o of maps.flatMap(m=>m.solids))if(o.facing)assert(['left','right','up','down'].includes(o.facing));
for(let x=.5;x<F.MAPS.garden.w;x+=.25)assert(!F.canStand('garden',x*T,4*T));
for(const mapId of ['upperGallery','garden']){
  const old=Object.assign(F.newGame(),{hallLayoutVersion:12,day:23,gold:545,mapId});
  const pos=mapId==='garden'?{x:20,y:3}:F.hallAt(724,566);
  Object.assign(old.player,{x:pos.x*T,y:pos.y*T});
  const saved=F.normalize(old);
  assert.deepEqual([saved.mapId,saved.day,saved.gold],[mapId,23,545]);
  assert(F.canStand(mapId,saved.player.x,saved.player.y));
  if(mapId==='upperGallery')assert.equal(F.getRoom(saved).id,'pictureGallery');
  else assert(saved.player.y>7.82*T);
  const coords=[saved.player.x,saved.player.y];
  F.normalize(saved);
  assert.deepEqual([saved.player.x,saved.player.y],coords);
}
console.log('OK · equal floors, 8 suites, minimum size ratio '+ratio.toFixed(2)+', garden boundary and old save migration');

// Front-door visitors can reach all four public rooms without using a stair.
const wing=F.MAPS.grandHall;
for(const [id,x,y] of [['reception',462,350],['musicRoom',950,350],['dining',469,794],['winterSalon',954,794]]){
  assert(!F.MAPS.hall.rooms.some(r=>r.id===id));
  walk('grandHall',[724,180],[724,y],[x,y]);
  const [px,py]=p('grandHall',x,y);
  assert.equal(F.getRoom({mapId:'grandHall',player:{x:px,y:py}}).id,id);
}
for(const [id,room] of [['diningTable','dining'],['salonSeat','winterSalon'],['reception_vase','reception']]){
  const o=wing.objects.find(obj=>obj.id===id);
  assert(o&&F.canStand(wing.id,o.x*T,o.y*T),id);
  assert.equal(F.getRoom({mapId:wing.id,player:{x:o.x*T,y:o.y*T}}).id,room);
}
const visit=F.newGame();visit.day=17;G.ensure(visit);
for(let minute=390;minute<1440;minute+=15){
  visit.minutes=minute;G.schedule(visit);
  for(const m of maps)for(const o of m.objects.filter(o=>o.kind==='npc'&&!o.arrival)){
    assert(F.canStand(m.id,o.x*T,o.y*T,10),o.id+' in '+m.id+' at '+minute);
  }
}
console.log('OK · doorways, dining table, flower vase, winter salon and staff schedules');

// The same shaft and landing must agree in both directions.
for (const [low,high,x] of [['hall','hall2',588],['hall2','hall3',860]]) {
  const up=F.MAPS[low].portals.find(o=>o.to===high);
  const down=F.MAPS[high].portals.find(o=>o.to===low);
  for(const key of ['x','y','w','h'])assert.equal(up[key],down[key]);
  for(const [id,door] of [[low,up],[high,down]]){
    const solids=F.MAPS[id].solids, near=(a,b)=>Math.abs(a-b)<1e-6;
    const flight=solids.find(o=>o.kind==='stairs'&&o.x<=door.x&&o.x+o.w>=door.x+door.w-1e-6);
    assert(flight&&near(flight.y+flight.h,door.y));
    assert(solids.some(w=>w.kind==='wall'&&w.y<=flight.y&&w.y+w.h>=flight.y+flight.h-1e-6 &&
      (x===588?near(w.x+w.w,flight.x):near(w.x,flight.x+flight.w))),id+' stair side meets wall');
    assert(solids.some(w=>w.kind==='wall'&&near(w.y+w.h,flight.y) &&
      w.x<=flight.x+1e-6&&w.x+w.w>=flight.x+flight.w-1e-6),id+' stair back meets wall');
    assert(F.canStand(door.to,door.spawn.x,door.spawn.y));
    walk(id,[724,355],[x,355],[x,300]);
  }
}
walk('hall',[724,135],[724,921]);
for(const [x,room] of [[261,'bathRoom'],[1181,'linenPressRoom']]){
  walk('staffGallery',[724,920],[724,474],[x,474],[x,652]);
  const [px,py]=p('staffGallery',x,652);
  assert.equal(F.getRoom({mapId:'staffGallery',player:{x:px,y:py}}).id,room);
}
const v13=Object.assign(F.newGame(),{hallLayoutVersion:13,mapId:'upperGallery',day:31});
const [x13,y13]=p(v13.mapId,724,566);
Object.assign(v13.player,{x:x13,y:y13});
const v14=F.normalize(v13);
assert.deepEqual([v14.player.x,v14.player.y,v14.day],[x13,y13,31]);
console.log('OK · paired stair landings, main axis, 3F side rooms and v13 save');

// Moving the arch must not reassign previously felled trees.
assert.equal(F.MAPS.woods.solids.filter(o=>o.chopId).length,26);
assert(F.MAPS.woods.solids.some(o=>o.chopId==='woods:tree11'&&o.x===32.61&&o.y===5.86));
