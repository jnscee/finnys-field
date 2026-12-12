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
require('../chop.js');
const s=F.newGame();G.ensure(s);
const p=(x,y)=>{const v=F.hallAt(x,y);return [v.x*T,v.y*T];};
function walk(room,...stops) {
 for(let j=1;j<stops.length;j++){
   const [x,y]=p(...stops[j-1]),[u,v]=p(...stops[j]),n=Math.ceil(Math.hypot(u-x,v-y)/2);
   for(let i=0;i<=n;i++)assert(F.canStand(room,x+(u-x)*i/n,y+(v-y)*i/n,11),room+' blocked at '+[x+(u-x)*i/n,y+(v-y)*i/n]);
 }
}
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
assert(tree.garden); for(let i=0;i<3;i++)assert(GardenChop.hit(s,tree).ok);
assert(GardenChop.isDown(s,tree.chopId));
assert(GardenChop.facing(s,14.5*T,26.5*T));
assert(GardenChop.hit(s,tree).ok);
assert(!GardenChop.facing(s,14.5*T,26.5*T));
console.log('OK · 3F workbench, Lau access, Snake companion, garden stump');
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

for(const name of ['camp-gear','camp-shelters','timber-trees','garden-stumps'])asset(name+'.webp');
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
