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
const visitors={
  edward:[[9],660,960,'grandFoyer','garden','study'],
  lizzy:[[2,9],600,1020,'reception','garden','privateLounge'],
  frances:[[2],600,900,'grandFoyer','garden','dining'],
  soma:[[4,11],600,1080,'kitchen','garden','musicRoom'],
  agni:[[4,11],600,1080,'kitchen','dining','kitchen'],
  phipps:[[6,13],720,1020,'grandFoyer','reception'],
  grey:[[6,13],720,1020,'dining','kitchen'],
  nina:[[8],600,960,'reception','privateLounge','musicRoom'],
  lau:[[1,7],780,1080,'reception','study','reception']
};
const rain={edward:'dining',lizzy:'musicRoom',frances:'musicRoom',soma:'dining'};
// 비 오는 날 동선이 통째로 다른 손님
const rainStops={phipps:['grandFoyer','musicRoom'],grey:['dining','reception'],nina:['reception','privateLounge','dining'],lau:['reception','study','musicRoom']};
const s=F.newGame(); G.ensure(s);
let checks=0, crossings=0;
function actor(id) {
  const found=[];
  for (const m of maps) for (const o of m.objects) if(o.id===id && o.kind==='npc') found.push({map:m.id,...o});
  assert(found.length<=1,'duplicate '+id);
  return found[0];
}
function threshold(a,b) {
  const door=F.MAPS[a.map].portals.find(p=>p.to===b.map);
  assert(door,a.map+' to '+b.map);
  assert(Math.hypot(a.x-door.x-door.w/2,a.y-door.y-door.h/2)<.11,door.id);
}
function step(id,prev) {
  const a=actor(id);
  assert(a,id+' missing at '+s.minutes);
  assert(F.canStand(a.map,a.x*T,a.y*T,11),id+' blocked at '+s.minutes);
  if (prev && prev.map!==a.map) {threshold(prev,a);threshold(a,prev);crossings++;}
  else if (prev) assert(Math.hypot(a.x-prev.x,a.y-prev.y)<.1,id+' jumped at '+s.minutes);
  checks++;
  return a;
}
function checkTrail(id,start,end,expected,exiting=false) {
  let prev,roomTime=0;
  const trail=[];
  for (let tick=start*20;tick<end*20;tick++) {
    s.minutes=tick/20;
    G.advanceArrivals(s);
    if(exiting && !actor(id))break;
    const a=step(id,prev);
    if(trail.at(-1)!==a.map)trail.push(a.map);
    for(const o of F.MAPS[a.map].objects) {
      if(o.id!==id && o.arrival) assert(Math.hypot(a.x-o.x,a.y-o.y)>.7,id+' overlaps '+o.id);
    }
    if(exiting)assert(a.arrival.departing && !G.guestPresent(s,id));
    if(!a.arrival.moving) {
      const inside=r=>a.x>=r.x && a.y>=r.y && a.x<r.x+r.w && a.y<r.y+r.h;
      const rooms=F.MAPS[a.map].rooms?.filter(inside).map(r=>r.id)||[];
      if(a.map===expected[0] || rooms.includes(expected[0])) {
        assert(F.canStand(a.map,a.x*T,(a.y+1.1)*T,10),id+' has no talking space in '+expected[0]);
        expected.shift();
      }
      if(rooms.includes(id==='lizzy'?'roseGuestRoom':id==='edward'?'francesRoom':id+'Room')) {
        roomTime+=.05;
        assert(F.canStand(a.map,a.x*T,(a.y+1.1)*T,10),'no talking space');
      }
    }
    prev=a;
  }
  assert.deepEqual(expected,[],id+' missed stop');
  if(exiting)assert.deepEqual(trail,['upperGallery','hall2','hall','grandHall','forecourt']);
  else {
    assert.deepEqual(trail.slice(0,3),['forecourt','grandHall','hall']);
    if(id==='lizzy') assert.deepEqual(trail.slice(0,5),['forecourt','grandHall','hall','hall2','upperGallery']);
    else {
      assert(Math.abs(roomTime-30)<.1);
      assert.deepEqual(trail.slice(-5),['upperGallery','hall2','hall','grandHall','forecourt']);
    }
  }
  if(exiting||id!=='lizzy') {
    assert.equal(prev.map,'forecourt');
    assert(Math.hypot(prev.x-14,prev.y-3.05)<1);
    assert(G.coachAt(s)?.open);
    if (!exiting) s.minutes=end;
    G.advanceArrivals(s);assert(!actor(id));
  }
}
for (const [id,[days,start,end,...stops]] of Object.entries(visitors)) {
  assert.deepEqual(G.GUESTS[id].when,days);
  assert.deepEqual(G.GUESTS[id].hours,[start,end]);
  s.day=days[0];s.minutes=start;s.quests.firstHarvest=false;s.flags.opened=false;s.stats.harvested=0;
  if(s.day<4){assert(!G.guestPresent(s,id));assert(!G.coachAt(s));}
  else assert(F.opened(s));
  assert(G.guestPresent(s,'snake'));
  s.quests.firstHarvest=true;
  if (['phipps','grey'].includes(id)) {
    s.content.saga.stage=2;assert(!G.guestPresent(s,id));assert(!G.coachAt(s));
  }
  s.content.saga.stage=3;
  for (s.day=1;s.day<=28;s.day++) {
    s.minutes=start;assert.equal(!!G.guestPresent(s,id),days.includes(s.day%14)||G.guestVisitDay(id,s.day),id);   // 축제 날(봄 9일)에는 모두 온다
  }
  // 축제 날(모든 손님이 모이는 날)은 따로 본다. 평소 동선은 축제가 아닌 방문일로 확인한다.
  const visit=G.guestVisitDay(id,days[0])&&[9].includes(days[0])?days[0]+14:days[0];
  days[0]=visit;s.day=visit;
  for(const weather of ['clear','rain']) {
    s.weather=weather;s.minutes=start-1;G.schedule(s);assert(!actor(id));assert(G.coachAt(s).x<14);
    s.minutes=start;assert(G.coachAt(s).open);G.schedule(s);
    const order=weather==='rain'&&rainStops[id]?[...rainStops[id]]:stops.map(t=>weather==='rain' && t==='garden'?rain[id]:t);
    if(id==='lizzy')order.unshift('roseGuestRoom');
    checkTrail(id,start,end,order);
    if(id==='lizzy') {
      for (const minute of [1020,1260,1439,360,539.99]) {
        s.day=days[0]+Number(minute<540);s.minutes=minute;G.schedule(s);
        const a=actor(id);
        assert.equal(F.getRoom({mapId:a.map,player:{x:a.x*T,y:a.y*T}})?.id,'roseGuestRoom');
      }
      checkTrail(id,540,660,[],true);s.day=days[0];
    } else {s.minutes=end;assert(!G.guestPresent(s,id));assert(G.coachAt(s,end+5).x>14);}
  }
}
for(const m of maps.filter(m=>m.interior||m.id==='forecourt'))for(const p of m.portals) {
  assert(F.canStand(p.to,p.spawn.x,p.spawn.y),p.id);
  // 돌아오는 길: 문(portal)이거나, 온실처럼 조사해서 들어가는 물건(kind가 그 지도 id)이어도 된다.
  assert(F.MAPS[p.to].portals.some(q=>q.to===m.id)||F.MAPS[p.to].objects?.some(o=>o.kind===m.id),p.id);
}
// Re-entering a map, changing slots and skipping time all use the same clock.
s.content.guests.lizzy={rel:41,req:1};s.day=9;s.minutes=643.25;s.mapId='upperGallery';
Object.assign(s.player,F.MAPS.upperGallery.entry);
G.schedule(s);const pose=G.guestPresent(s,'lizzy');
assert(F.saveSlot(s,1).ok);
s.day=7;s.minutes=904;G.schedule(s);assert(!actor('lizzy'));
const loaded=F.loadSlot(1);
assert.deepEqual(loaded.content.guests.lizzy,{rel:41,req:1});
assert.equal(loaded.mapId,'upperGallery');
assert.equal(loaded.player.x,s.player.x);
G.schedule(loaded);assert.deepEqual(G.guestPresent(loaded,'lizzy'),pose);
G.advanceArrivals(loaded,.375);
assert.equal(actor('lizzy').map,pose[0]);
assert.notDeepEqual([actor('lizzy').x,actor('lizzy').y],pose.slice(1,3));
console.log('OK · 9 visitors × 2 weather routes · '+checks+' positions · '+crossings+' crossings · eligibility, overnight, reload');

// 축제 날(봄 9일): 방문 손님이 모두 오고, 머무는 동안 서로 겹쳐 서지 않는다.
{
  s.day=9;s.weather='clear';s.quests.firstHarvest=true;s.content.saga.stage=3;
  const ids=Object.keys(G.GUESTS).filter(id=>!G.GUESTS[id].resident);
  const seen=new Set();
  for(let m=600;m<1080;m+=1){
    s.minutes=m;G.schedule(s);
    const here=ids.map(actor).filter(Boolean);here.forEach(a=>seen.add(a.id));
    for(const a of here)assert(F.canStand(a.map,a.x*T,a.y*T,10),a.id+' blocked on festival at '+m);
    for(const a of here)for(const b of here)if(a.id<b.id&&a.map===b.map&&a.arrival?.doing&&b.arrival?.doing)
      assert(Math.hypot(a.x-b.x,a.y-b.y)>.3,a.id+' stands on '+b.id+' at '+m);
  }
  assert.equal(seen.size,ids.length,'festival guests '+[...seen]);
}
