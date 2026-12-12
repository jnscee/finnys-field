// node tests/top-down.cjs — in-memory checks, no browser profile or real save.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.Image=class {};
global.document={body:{dataset:{}}};
const storage=new Map();
global.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
for (const name of ['model','content','life','fields','debris'])require('../'+name+'.js');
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
    assert(checks>=1,'no accessible lamp test in '+id);
  }
  const entry=m.portals[0],door=pos(entry.x+entry.w/2,entry.y+entry.h/2);
  if(id==='forecourt')walk(pos(m.coachStop.x,m.coachStop.y),door);
  else for(const o of m.objects)if(free(pos(o.x,o.y)))walk(door,pos(o.x,o.y));
}
const s=F.newGame(),g=GardenContent;
g.ensure(s);
for(const [k,hits] of [['weed',1],['stone',2],['branch',1],['log',3]]){
  const d={id:'test',k,v:2,x:12.5,y:19.5};
  s.content.debris={seeded:1,wild:{woods:1},list:[d]};
  const before=s.player.rp;
  for(let i=1;i<=hits;i++){
    const result=D.hit(s,d);
    assert(result.ok);assert.equal(!!result.done,i===hits);
    assert.equal(s.content.debris.list.length,i===hits?0:1);
  }
  assert.equal(s.player.rp,before-hits*D.KIND[k].rp);
}
console.log('OK · 12 lamp collisions and old saves · '+paths+' routes · 4 debris kinds');
