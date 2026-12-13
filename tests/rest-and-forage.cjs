'use strict';
// node --test tests/rest-and-forage.cjs
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
global.window = global;
const data = new Map();
global.localStorage = {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
require('../model.js');
require('../renderer.js');
const F = FarmModel;
function atSeat(id = 'garden') {
  const s = F.newGame(), o = F.MAPS[id].objects.find(o=>o.rest);
  s.mapId = id;
  s.minutes = 720;
  Object.assign(s.player,{x:o.x*F.TILE,y:o.y*F.TILE,rp:s.player.maxRp-20});
  return s;
}

test('세 좌석에서 미리 보기는 무료, 30분에 최대 15 회복. 늦은 시각과 거리 제한 유지',()=>{
  for(const id of ['garden','hall','grandHall']){
    const s = atSeat(id), day = s.day;
    assert.equal(F.benchRestStatus(s).recovered,15);
    assert.equal(F.restAtBench(s).recovered,15);
    assert.equal(F.restAtBench(s).recovered,5);
    assert.equal(F.restAtBench(s).ok,false);
    assert.equal(s.minutes,780);
    assert.equal(s.day,day);
    assert.equal(s.player.rp,s.player.maxRp);
    s.player.rp-=10;
    s.minutes=1410;
    assert.equal(F.restAtBench(s).ok,false);
    s.minutes=720;
    s.player.x+=110;
    assert.equal(F.restAtBench(s).ok,false);
    assert.equal(s.minutes,720);
    assert.equal(s.player.rp,s.player.maxRp-10);
  }
});

function fixture() {
  const src = fs.readFileSync(require.resolve('../game.js'),'utf8');
  const jobs = [], sounds = [], nodes = {};
  const ctx = {F,S:atSeat(),gameSession:1,transition:false,modalType:'interior',motionPreference:{matches:false},
    $:id=>nodes[id]??={style:{setProperty(){}},classList:new class extends Set{
      add(...keys){keys.forEach(k=>super.add(k));}remove(...keys){keys.forEach(k=>this.delete(k));}
    }},
    setTimeout:f=>jobs.push(f),sfx:k=>sounds.push(k),closeModal(){ctx.modalType='';},
    lastPaintKey:'',updateHUD(){},clearInput(){},checkQuestNotice(){},toast(){},applyResult(){},
    dialogue:null,syncMusic(){},prepareMap(){},resetRuntime(){}};
  vm.runInNewContext(src.slice(src.indexOf('  async function playRest('),src.indexOf('  async function sleepNow(')),ctx);
  return {ctx,sounds,step:async()=>{jobs.shift()();await new Promise(r=>setImmediate(r));}};
}

test('연타해도 암전 중에 한 번만 회복하고 화면이 밝아진 뒤 조작 가능',async()=>{
  const {ctx,sounds,step}=fixture();
  const done=ctx.restOnBench();
  await ctx.restOnBench();
  assert.equal(ctx.S.minutes,720);
  assert.equal(ctx.transition,true);
  assert.ok(ctx.$('fade').classList.has('show'));
  await step();
  assert.equal(ctx.S.minutes,750);
  assert.deepEqual(sounds,['rest']);
  await step();
  assert.ok(!ctx.$('fade').classList.has('show'));
  assert.equal(ctx.transition,true);
  await step();await done;
  assert.deepEqual(sounds,['rest','rested']);
  assert.equal(ctx.S.minutes,750);
  assert.equal(ctx.transition,false);
});

test('휴식 중 다른 세이브로 전환하면 예전 휴식 처리를 중단',async()=>{
  const {ctx,sounds,step}=fixture();
  const done=ctx.restOnBench();
  ctx.gameSession++;ctx.S=atSeat();
  await step();await done;
  assert.equal(ctx.S.minutes,720);
  assert.deepEqual(sounds,['rest']);
});

test('수면 시 암전 후 날짜를 넘기고 기상음과 함께 다음 날 화면 표시',async()=>{
  const {ctx,sounds,step}=fixture();
  const day=ctx.S.day,done=ctx.playRest(true);
  assert.equal(ctx.S.day,day);
  await step();
  assert.equal(ctx.S.day,day+1);
  assert.ok(ctx.$('dayTransition').classList.has('show'));
  assert.ok(ctx.$('fade').classList.has('show'));
  await step();
  assert.deepEqual(sounds,['sleep','wake']);
  assert.ok(!ctx.$('dayTransition').classList.has('show'));
  await step();await done;
  assert.equal(ctx.transition,false);
  assert.equal(ctx.S.player.rp,ctx.S.player.maxRp);
});

test('숲 채집물 6종의 16칸 및 기존 정원 시트 구분, 바위 타격 시 같은 그림 유지',()=>{
  const ctx={save(){},restore(){},beginPath(){},ellipse(){},fill(){},fillRect(){}};
  const r=Object.create(WorldRenderer.prototype);
  let frame;
  r.atlasFrame=(key,cols,rows,i)=>{frame=[key,i];return {sw:32,sh:32};};
  r.drawInked=()=>{};
  const kinds=['fern','herbp','shroom','berry','rock','ore'],indices=new Set();
  for(const [j,kind] of kinds.entries())for(let v=0;v<4;v++)for(let hits=0;hits<=2;hits++){
    assert.equal(r.gardenDebris(ctx,0,0,kind,v,hits),true);
    assert.deepEqual(frame,['forestDebris',[0,2,4,6,8,12][j]+v%(j<4?2:4)]);
    indices.add(frame[1]);
  }
  assert.equal(indices.size,16);
  for(const kind of ['weed','stone','branch','log']){
    r.gardenDebris(ctx,0,0,kind);assert.equal(frame[0],'debris');
  }
  for(const [resource,key] of [['herb','forestDebris'],['iron','forestDebris'],['truffle','forestGoods'],['amber','forestGoods']]){
    frame=null;r.gather(ctx,0,0,{resource},0);assert.equal(frame[0],key);
  }
});
