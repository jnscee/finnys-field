'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.join(__dirname, '..'), read = p => fs.readFileSync(path.join(root,p),'utf8');
const storage = new Map();
const localStorage = {getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
const noop=()=>{};
const box={console,performance,localStorage,Image:class{},setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop,requestAnimationFrame:noop,
  document:{readyState:'loading',addEventListener:noop,getElementById:()=>null,createElement:()=>({getContext:()=>null}),body:{classList:{toggle:noop}}},
  navigator:{userAgent:'Node'},addEventListener:noop};
box.window=box; vm.createContext(box);
const source=read('model.js');
const start=source.indexOf('  function canStand(mapId'), end=source.indexOf('  // 화단 위처럼',start);
assert.ok(start>=0&&end>start);
const original=source.slice(start,end).replace('function canStand(', 'function linearStand(').replace('collisionCandidates(map, x, y, radius)', 'map.solids');
vm.runInContext(source.slice(0,end)+original+'\nwindow.linearStand=linearStand; window.candidates=collisionCandidates;\n'+source.slice(end),box,{filename:'model.js'});
// Load the actual shipped map/gameplay modules, in index.html order; UI/renderer-only scripts are unnecessary for headless collision.
const modules=['manor-layout.js','manor-polish.js','renderer.js','renderer-b.js','renderer-interior.js','content.js','life.js','guests.js','guest-bonds.js','fields.js','farm-land.js','woods-trees.js','map-apply.js','debris.js','chop.js','harvest.js','balance.js','manor.js','manor-decor.js','depth.js','after.js','more.js','tale.js','ask-more.js','together.js','daily.js','tribute.js','fest-lines.js','chatter.js','talk-plus.js','season-plus.js','guest-ask.js','topics-plus.js','rain-plus.js','storage.js','farm-edit.js','farm-machines.js','farm-flowers.js','farm-orchard.js','greenhouse.js','growth.js','variety.js','soil.js','ranch-plus.js','npc-life-data.js','npc-life.js','npc-walk.js','business.js','intros.js','festivals.js','combat.js','combat-plus.js','balance-late.js'];
for(const f of modules) vm.runInContext(read(f),box,{filename:f});
const F=box.FarmModel, G=box.GardenContent, T=F.TILE;
let s=F.newGame();box.GardenScene={state:()=>s,reset:noop};
G.ensure(s);
let checks=0;
function parity(id,x,y,r){assert.equal(F.canStand(id,x,y,r),box.linearStand(id,x,y,r),id+' '+x+','+y+' r='+r);checks++;}
function mapParity(id, stride=31){
  const m=F.MAPS[id];
  for(let y=0;y<m.h*T;y+=stride)for(let x=0;x<m.w*T;x+=stride)for(const r of [0,9,10,14,16,24,36]) parity(id,x,y,r);
  for(const o of m.solids)for(const r of [0,10,24]) for(const d of [-.01,0,.01]){
    parity(id,o.x*T-r+d,(o.y+o.h/2)*T,r);
    parity(id,(o.x+o.w)*T+r+d,(o.y+o.h/2)*T,r);
    parity(id,(o.x+o.w/2)*T,o.y*T-r+d,r);
    parity(id,(o.x+o.w/2)*T,(o.y+o.h)*T+r+d,r);
  }
}
for(const id of Object.keys(F.MAPS))mapParity(id);
console.log('Expanded maps:',Object.keys(F.MAPS).join(', '),'parity',checks);
const garden=F.MAPS.garden;
// Real ranch module swaps two blockers with unchanged array length.
for(const ranch of [{coop:1,animals:[]},{barn:1,animals:[]},{animals:[]}]){G.RANCH.syncRanchMap(ranch);mapParity('garden',47);}
const tree=F.MAPS.woods.solids.find(o=>o.chopId);
assert.ok(tree);const treePoint=[(tree.x+tree.w/2)*T,(tree.y+tree.h/2)*T];
s.day=10;box.GardenChop.sync(s);assert.ok(F.MAPS.woods.solids.includes(tree));parity('woods',...treePoint,10);
s.content.chop.cut[tree.chopId]=10;box.GardenChop.sync(s);assert.ok(!F.MAPS.woods.solids.includes(tree));mapParity('woods',43);
s.day=17;box.GardenChop.sync(s);assert.ok(F.MAPS.woods.solids.includes(tree));mapParity('woods',43);
// Fresh save state and different maze objects, including switching back.
for(const floor of [1,2,5,10,20,1]){box.GardenCombat.setFloor(s,floor);mapParity('maze',41);}
const piece=garden.solids.find(o=>o.kind==='shed');assert.ok(piece);
box.GardenLayout.shiftFixture(garden,piece,4,0);mapParity('garden',37);
box.GardenLayout.shiftFixture(garden,piece,-4,0);mapParity('garden',37);
// Actual extension providers: add, move, remove and temporary edit exclusion.
const land=F.MAPS.farmland;
const open=[];for(let y=4;y<land.h-2;y++)for(let x=4;x<land.w-2;x++)if(F.canStand('farmland',x*T,(y-.45)*T,10))open.push([x,y]);
assert.ok(open.length>8);
const [a,b,c]=[open[0],open[4],open[8]];
const chest={id:'c99',map:'farmland',x:a[0],y:a[1],items:{}};
const machine={id:'m99',map:'farmland',x:b[0],y:b[1],kind:'keg'};
const orchard={id:'tree99',map:'farmland',x:c[0],y:c[1],custom:true,tree:'apple'};
s.content.chests.list.push(chest);s.content.machines.list.push(machine);s.orchard.push(orchard);
for(const [o,dy] of [[chest,.45],[machine,.45],[orchard,.42]]){const x=o.x*T,y=(o.y-dy)*T;assert.equal(F.canStand('farmland',x,y,0),false);parity('farmland',x,y,0);box.FarmEdit._state.ignore=o.id;assert.equal(F.canStand('farmland',x,y,0),true);parity('farmland',x,y,0);box.FarmEdit._state.ignore=null;}
mapParity('farmland',37);
chest.x+=1;machine.y+=1;orchard.x+=1;mapParity('farmland',37);
s.content.chests.list.pop();s.content.machines.list.pop();s.orchard.pop();mapParity('farmland',37);
// Restore slot with previously-felled tree and specific floor.
s.mapId='garden';s.day=12;s.content.chop.cut[tree.chopId]=10;
assert.equal(F.saveSlot(s,1).ok,true);
s=F.newGame();G.ensure(s);box.GardenChop.sync(s);assert.ok(F.MAPS.woods.solids.includes(tree));
s=F.loadSlot(1);assert.ok(s);G.ensure(s);box.GardenChop.sync(s);assert.ok(!F.MAPS.woods.solids.includes(tree));mapParity('woods',43);
console.log('Total parity including mutations:',checks);
// Count exact obstacle predicate invocations on walkable sample points; warm-up,
// then run the original moveEntity stepping routine in a deterministic synthetic frame workload.
const moveEntity=read('game.js').match(/  function moveEntity\(e,dx,dy\)\{[^\n]+/)[0];
vm.runInContext(`
window.benchmark = function() {
  const F=FarmModel, T=F.TILE, out=[];
  for(const id of ['garden','woods','deepwoods','farmland','hall','maze']){
    const m=F.MAPS[id], points=[];
    let before=0,after=0;
    for(let y=30;y<m.h*T-30;y+=23)for(let x=30;x<m.w*T-30;x+=23)if(linearStand(id,x,y,10)){
      points.push([x,y]);before+=m.solids.length;after+=candidates(m,x,y,10).length;
    }
    const repeat=400, n=100;
    const mover=stand=>{const F={canStand:stand},S={mapId:id}; ${moveEntity}; return moveEntity;};
    const frame=(move,i)=>{let ok=0;for(let j=0;j<n;j++){const p=points[(i*n+j)%points.length],e={x:p[0],y:p[1]};move(e, 12, 9);ok+=e.x+e.y;}return ok;};
    const run=stand=>{const times=[];let checksum=0;for(let i=0;i<repeat;i++){let a=performance.now();checksum+=frame(stand,i);times.push(performance.now()-a);}times.sort((a,b)=>a-b);return {median:times[Math.floor(repeat/2)],p95:times[Math.floor(repeat*.95)],checksum};};
    const a=mover(linearStand),b=mover(F.canStand);
    for(let i=0;i<100;i++){frame(a,i);frame(b,i);}
    const normal=run(a),grid=run(b);if(normal.checksum!==grid.checksum)throw Error('frame parity '+id);
    out.push({id,solids:m.solids.length,points:points.length,before,after,normal,grid});
  }
  return out;
};`,box);
const results=box.benchmark();console.log(JSON.stringify(results,null,2));
