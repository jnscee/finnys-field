// node tests/top-down.cjs — in-memory checks, no browser profile or real save.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.Image=class {};
global.document={body:{dataset:{}}};
const storage=new Map();
global.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
for (const name of ['model','content','life','fields','woods-trees','debris'])require('../'+name+'.js');
const F=FarmModel,T=F.TILE,D=GardenDebris;
const pos=(x,y)=>({x:x*T,y:y*T});
let paths=0;
for(const [id,count] of [['garden',5],['forecourt',4],['camp',3]]){
  const m=F.MAPS[id],lamps=m.solids.filter(o=>o.kind==='lamp');
  assert.equal(lamps.length,count);
  const free=p=>F.canStand(id,p.x,p.y);
  function walk(a,b){
    assert(free(a)&&free(b));
    const path=F.outdoorPath(id,a,b);
    assert.deepEqual(path.at(-1),b);
    for(const end of path){
      const n=Math.max(1,Math.ceil(Math.hypot(end.x-a.x,end.y-a.y)/2));
      for(let i=1;i<=n;i++)assert(free({x:a.x+(end.x-a.x)*i/n,y:a.y+(end.y-a.y)*i/n}),id+' segment '+JSON.stringify([a,end]));
      a=end;
    }
    paths++;
  }
  for(const lamp of lamps){
    const x=lamp.x+lamp.w/2,y=lamp.y+lamp.h/2;
    assert(!free(pos(x,y)));
    assert(!free(pos(x,y+lamp.h/2)));
    const s=F.newGame();s.mapId=id;s.gold=735;
    Object.assign(s.player,pos(x,y));
    F.save(s);
    const restored=F.load();
    assert.equal(restored.mapId,id);assert.equal(restored.gold,735);
    assert(free(restored.player)&&Math.hypot(restored.player.x-x*T,restored.player.y-y*T)<T);
    let checks=0;
    for(const [dx,dy] of [[.6,0],[0,.6],[.59,.59],[.59,-.59]]){
      const a=pos(x-dx,y-dy),b=pos(x+dx,y+dy);
      if(free(a)&&free(b)){walk(a,b);walk(b,a);checks++;}
    }
    assert(checks>=1,'no accessible lamp test in '+id+' '+x+','+y);
    if(id==='garden' && x<F.HOUSE_AXIS && y>20 && y<22){
      // A walker must fit on both sides of the southwest base, including
      // the narrow strip between the iron post and the lavender bed.
      for(const side of [-1,1])for(let i=-48;i<=48;i++){
        assert(free(pos(x+side*.48,y+i/T)), 'southwest lamp clearance');
      }
    }
  }
  const entry=m.portals[0],door=pos(entry.x+entry.w/2,entry.y+entry.h/2);
  if(id==='forecourt')walk(pos(m.coachStop.x,m.coachStop.y),door);
  else for(const o of m.objects)if(free(pos(o.x,o.y)))walk(door,pos(o.x,o.y));
}
const s=F.newGame(),g=GardenContent;
g.ensure(s);
// 무거운 것은 처음에 더 여러 번(돌 5·통나무 8), 장갑과 채집 숙련을 다 올리면 예전 횟수(2·3)
assert.equal(F.clearHits(s,5),5);assert.equal(F.clearHits(s,8),8);s.upgrades.fists=2;s.skills.foraging=1e9;
for(const [k,hits] of [['weed',1],['stone',2],['branch',1],['log',3]]){
  const d={id:'test',k,v:2,x:12.5,y:19.5};
  // Isolate these four hits from construction-lot weed generation.
  s.content.debris={seeded:1,lotsSeeded:true,wild:{woods:1,deepwoods:1,ruins:1},list:[d]};
  const before=s.player.rp;assert.equal(D.KIND[k].rp,hits===1?0:F.HEAVY_RP);
  for(let i=1;i<=hits;i++){
    const result=D.hit(s,d);
    assert(result.ok);assert.equal(!!result.done,i===hits);
    assert.equal(s.content.debris.list.length,i===hits?0:1);
  }
  assert.equal(s.player.rp,before-hits*D.KIND[k].rp);
}
console.log('OK · 12 lamp collisions and old saves · '+paths+' routes · 4 debris kinds');

// An existing garden/woods save should receive the new forest exactly once.
const forest=F.newGame();
g.ensure(forest);
forest.mapId='deepwoods';
const harvest=(save,map)=>save.content.debris.list.filter(d=>d.m===map);
D.facing(forest,0,0);
assert.equal(harvest(forest,'woods').length,90);
const deep=harvest(forest,'deepwoods');
assert.equal(deep.length,108);
assert.equal(new Set(deep.map(o=>o.x+','+o.y)).size,deep.length);
for(const d of deep)assert(F.canStand('deepwoods',d.x*T,d.y*T,14));
const first=deep.find(d=>D.KIND[d.k].hits===1);
assert(D.hit(forest,D.facing(forest,first.x*T,first.y*T)).done);
F.save(forest);
const again=F.load();
D.facing(again,0,0);
assert.equal(harvest(again,'deepwoods').length,107);
F.sleep(again);
assert(harvest(again,'deepwoods').length>=117);   // 깊은 숲: 밤마다 10~12개(봄)
for(let i=0;i<5;i++)F.sleep(again);
assert.equal(harvest(again,'deepwoods').length,156);
for(const [map,limit] of [['woods',6],['deepwoods',7]])assert(harvest(again,map).filter(d=>d.k==='ore').length<=limit);
console.log('OK · deep woods harvest, save, overnight replenishment and caps');

// Load a slot which predates the ruins understory, with a felled original tree.
const ruins=F.MAPS.ruins, old=F.newGame();
g.ensure(old);
old.mapId='ruins';old.flags.ruinsOpen=true;old.gold=741;
old.content.chop={cut:{'ruins:tree2':old.day},hits:{}};
old.content.debris={seeded:1,wild:{woods:1,deepwoods:1},list:[...deep]};
const trees=ruins.solids.filter(o=>o.kind==='tree');
assert.equal(trees.length,26);
assert.deepEqual(trees.slice(0,10).map(t=>[t.x,t.y]),[[4,5],[8,16],[12,4],[14,17],[22,4.5],[26,15],[27,6],[6,9],[16,6.5],[24,18]]);
Object.assign(old.player,pos(trees[10].x+.65,trees[10].y+.65));
F.save(old);
const res=F.load();
assert.equal(res.gold,741);assert.equal(res.mapId,'ruins');
assert(F.canStand('ruins',res.player.x,res.player.y));
assert.equal(res.content.chop.cut['ruins:tree2'],old.day);
D.facing(res,0,0);
assert.equal(harvest(res,'ruins').length,54);
assert.deepEqual(harvest(res,'deepwoods'),deep);
const entry=pos(3,11);
const places=D.spots('ruins');
assert(places.length>=78);
for(const [x,y] of [...places,...ruins.spawns.map(o=>[o.x,o.y]),...ruins.objects.map(o=>[o.x,o.y]),[1.4,11]]){
  const goal=pos(x,y);
  assert(F.canStand('ruins',goal.x,goal.y,10));
  assert.deepEqual(F.outdoorPath('ruins',entry,goal).at(-1),goal);
}
const herb=harvest(res,'ruins').find(o=>D.KIND[o.k].hits===1);
assert(D.hit(res,D.facing(res,herb.x*T,herb.y*T)).done);
const saved=F.load();
D.facing(saved,0,0);
assert.equal(harvest(saved,'ruins').length,53);
for(let i=0;i<5;i++)F.sleep(saved);
const full=harvest(saved,'ruins');
assert.equal(full.length,78);assert(full.filter(o=>o.k==='ore').length<=4);
assert.equal(new Set(full.map(o=>o.x+','+o.y)).size,78);
console.log('OK · ruins: 26 trees, old slot, 54 → 53 → 78, '+places.length+' accessible sites');

// Map changes must preserve items interrupted mid-gather, as well as the camp approach.
const older=F.newGame();
g.ensure(older);
older.mapId='ruins';
older.flags.ruinsOpen=true;
const buried={ id:'old-ruins-rock',m:'ruins',k:'stone',n:1,v:2,x:11.5,y:15.5 };
older.content.debris={seeded:1,wild:{woods:1,deepwoods:1,ruins:1},list:[buried]};
assert(!F.canStand('ruins',buried.x*T,buried.y*T,14));
D.facing(older,0,0);
const shifted=harvest(older,'ruins')[0];
assert.equal(shifted.id,'old-ruins-rock');assert.equal(shifted.n,1);
assert(F.canStand('ruins',shifted.x*T,shifted.y*T,14));
assert.deepEqual(F.outdoorPath('ruins',entry,pos(shifted.x,shifted.y)).at(-1),pos(shifted.x,shifted.y));
const camp=F.MAPS.camp;
assert.equal(camp.solids.filter(o=>o.kind==='tree'&&o.w<2&&o.h<2).length,12);
for(const o of [...camp.objects,...camp.spawns,{x:18,y:12.5},{x:1.4,y:12.3}]) {
  const goal=pos(o.x,o.y);
  assert(F.canStand('camp',goal.x,goal.y));
  assert.deepEqual(F.outdoorPath('camp',pos(3,12.2),goal).at(-1),goal);
}
console.log('OK · old ruins forage and 12 camp trees');

// The deep forest arch, trail and return point must stay on one walkable axis.
{
  const m=F.MAPS.woods,gate=m.portals.find(p=>p.id==='deepPath');
  const back=F.MAPS.deepwoods.portals.find(p=>p.id==='deepBack').spawn;
  const route=m.trails.at(-1)[0],x=gate.x+gate.w/2,y=gate.y+gate.h/2;
  assert.deepEqual(route.at(-1),[x,y]);
  assert.equal(back.x,x*T);
  assert.equal(back.face,'down');
  assert(back.y>(gate.y+gate.h)*T+30);
  assert(!F.canStand('woods',x*T,gate.y*T,10));
  for(let i=route.length-2;i<route.length;i++){
    const [u,v]=route[i-1],[w,h]=route[i];
    for(let j=0;j<=32;j++)assert(F.canStand('woods',(u+(w-u)*j/32)*T,(v+(h-v)*j/32)*T,10));
  }
  const old=F.newGame();g.ensure(old);old.mapId='woods';
  const rock={id:'old-rock',m:'woods',k:'rock',n:2,v:1,x,y:3.5};
  old.content.debris={seeded:1,wild:{woods:1},list:[rock]};
  D.facing(old,0,0);
  const moved=harvest(old,'woods').find(o=>o.id==='old-rock');
  assert.equal(moved.n,2);
  assert(Math.hypot(x-moved.x,y-moved.y)>=2.4);
  assert(D.spots('woods').every(([u,v])=>Math.hypot(x-u,y-v)>=2.4));
  console.log('OK · deep forest entrance, trail, return and legacy gathering progress');
}
