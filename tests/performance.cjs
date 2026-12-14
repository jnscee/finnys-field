'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../game.js'),'utf8');
function section(a,b){return source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));}
function make(fps){
  let now=0, id=0, elapsed=0, draws=0, longest=0;
  const jobs=new Map();
  const ctx={performance:{now:()=>now},document:{hidden:false},started:true,paused:()=>false,
    requestAnimationFrame:f=>{jobs.set(++id,f);return id;},cancelAnimationFrame:i=>jobs.delete(i),clearTimeout,
    presentation:{fps,quality:'standard',perspective:false,edgeBlur:'soft',autoQuality:true},
    lastFrame:0,lastPaintKey:'',movementTiming:{},toast(){},console,
    update:dt=>{elapsed+=dt;longest=Math.max(longest,dt);},
    gameSession:0,S:{player:{moving:true},mapId:'garden',minutes:420},keys:{},entities:[],npcs:[],buddies:[],
    enemies:[],effects:[],shake:0,walkTime:0,invincible:0,dodgeTime:0,dialogue:null,transition:false,
    cutscene:null,modalType:'',targetMarkers:false,field:null,compactHUD:true,tick:0,hudTick:0,miniTick:0,
    toolBundle:null,fadeNearbyHud(){},updateHUD(){},recordMovingFrame(){},renderer:{draw(){draws++;},setPresentation(v){this.active=v;}}};
  ctx.window=ctx;
  vm.runInNewContext(section('  let performanceStage','  function startSpringAppearance')+
    section('  let frameId','  function exportSave'),ctx);
  ctx.restartFrames();
  return {ctx,jobs,run(hz,seconds){
    const base=now;
    for(let i=1;i<=hz*seconds;i++){
      now=base+i*1000/hz;
      const queue=[...jobs.values()];jobs.clear();
      for(const f of queue)f(now);
    }
    assert(!ctx.__reportedGameError);
    return {elapsed,draws,longest};
  }};
}
test('30/60/120/unlimited caps preserve time across refresh rates',()=>{
  for(const fps of [30,60,120,0])for(const hz of [30,60,75,120,144,165,240]){
    const {elapsed,draws}=make(fps).run(hz,10);
    assert(Math.abs(elapsed-10)<.035);
    assert(Math.abs(draws-Math.min(fps||hz,hz)*10)<=1,JSON.stringify({fps,hz,draws}));
  }
});
test('Slow frames use small movement steps while a long stall stays bounded',()=>{
  const game=make(60);
  const first=game.run(5,5);assert(Math.abs(first.elapsed-5)<.001);assert(first.longest<=.05);
  assert.equal(game.ctx.renderer.active.quality,'low');
  assert.equal(game.ctx.presentation.quality,'standard');
  assert(game.run(.1,10).elapsed<=5.251);
});
test('Frame pacing resets on wake without duplicating work',()=>{
  const g=make(30);g.run(144,1);g.ctx.stopFrames();g.run(60,30);
  assert.equal(g.jobs.size,0);
  for(let i=0;i<25;i++)g.ctx.restartFrames();
  assert.equal(g.jobs.size,1);
  const {elapsed,draws}=g.run(60,1);assert(draws<=61);assert(Math.abs(elapsed-2)<.06);
});
test('Stable 30 FPS, transient stalls and opt-out preserve quality',()=>{
  const g=make(30);g.run(144,5);g.run(5,.2);g.run(60,2);
  assert.equal(g.ctx.renderer.active,undefined);
  g.ctx.presentation.autoQuality=false;g.run(10,10);
  assert.equal(g.ctx.renderer.active,undefined);
});
test('Large map caches evict stale canvases while keeping the current map',()=>{
  const renderer=fs.readFileSync(require.resolve('../renderer.js'),'utf8');
  const method=renderer.slice(renderer.indexOf('    cacheCanvas('),renderer.indexOf('    resize()'));
  const r=vm.runInNewContext('({presentation:{quality:"low"},'+method+'})'),cache=new Map();
  for(let n=0;n<10000;n++)r.cacheCanvas(cache,n,{width:1024,height:1024},6,16);
  assert.equal(cache.size,2);assert(cache.has(9999));
  r.cacheCanvas(cache,10000,{width:4096,height:4096},6,16);
  assert.equal(cache.size,1);assert(cache.has(10000));
});
