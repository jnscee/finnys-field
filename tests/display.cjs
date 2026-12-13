'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {EventEmitter}=require('node:events');
const source=require('node:fs').readFileSync(require.resolve('../windows/main.cjs'),'utf8');
function desktop(area, saved){
  const screen=Object.assign(new EventEmitter(),{
    getDisplayMatching:()=>({workArea:area}),
    getPrimaryDisplay:()=>({workArea:area})
  });
  const fs={readFileSync:()=>saved,writeFileSync:(_,data)=>{saved=data;}};
  const ctx={screen,fs,windowFile:'window.json',setTimeout,clearTimeout};
  vm.runInNewContext(source.slice(source.indexOf('function fitWindow'),source.indexOf('function openWindow')),ctx);
  return ctx;
}
test('Window bounds fit portrait, low resolution, and negative monitor coordinates',()=>{
  const area={x:-720,y:0,width:720,height:1240};
  const d=desktop(area,'{');
  assert.deepEqual({...d.initialWindow()},{x:-720,y:210,width:720,height:820,minWidth:640,minHeight:480});
  const tiny={x:0,y:0,width:560,height:400};
  assert.deepEqual({...d.fitWindow(d.initialWindow(),tiny)},{...tiny,minWidth:560,minHeight:400});
});
test('Unplug, fullscreen exit and restart recover the last usable window',async()=>{
  const area={x:0,y:0,width:1280,height:680};
  const d=desktop(area,'{}');
  let b={x:1920,y:50,width:1000,height:650},full=true;
  const win=Object.assign(new EventEmitter(),{
    getBounds:()=>b,getNormalBounds:()=>b,setBounds:r=>{b=r;},setMinimumSize(){},
    isFullScreen:()=>full,isMaximized:()=>false,isMinimized:()=>false,isDestroyed:()=>false,
    webContents:{executeJavaScript:async()=>{}}
  });
  d.watchDisplays(win);
  const settle=()=>new Promise(resolve=>setTimeout(resolve,180));
  d.screen.emit('display-removed');await settle();assert.equal(b.x,1920);
  full=false;win.emit('leave-full-screen');await settle();
  assert.deepEqual({...b},{x:280,y:30,width:1000,height:650});
  area.width=960;d.screen.emit('display-metrics-changed');await settle();
  assert.equal(b.width,960);assert.equal(b.x,0);
  win.emit('close');win.emit('closed');
  assert.equal(d.initialWindow().height,650);
  assert.equal(d.screen.listenerCount('display-removed'),0);
});

test('Moving across displays refits once, preserves normal moves and restores maximized state',async()=>{
  const primary={x:0,y:0,width:1920,height:1040};
  const small={x:-600,y:-40,width:600,height:900};
  const d=desktop(primary,JSON.stringify({...primary,maximized:'false'}));
  assert.equal(d.initialWindow().maximized,undefined);
  d.screen.getDisplayMatching=b=>b.x<0?{id:2,workArea:small}:{id:1,workArea:primary};
  let bounds={x:240,y:48,width:1000,height:920},min,writes=0;
  const win=Object.assign(new EventEmitter(),{
    getBounds:()=>bounds,getNormalBounds:()=>bounds,setMinimumSize:(w,h)=>{min=[w,h];},
    setBounds:r=>{bounds=r;writes++;win.emit('moved');},
    isFullScreen:()=>false,isMaximized:()=>false,isMinimized:()=>false,isDestroyed:()=>false,
    webContents:{executeJavaScript:async()=>{}}
  });
  d.watchDisplays(win);
  const settle=()=>new Promise(resolve=>setTimeout(resolve,180));
  bounds.x=-650;
  win.emit('moved');await settle();
  assert.deepEqual({...bounds},small);
  assert.deepEqual(min,[600,480]);
  bounds={...bounds,x:-595};
  win.emit('moved');await settle();
  assert.equal(writes,1);
  bounds={...bounds,x:350};
  win.emit('moved');await settle();
  assert.deepEqual(min,[640,480]);
  assert.equal(bounds.width,640);
  win.isMaximized=()=>true;
  win.emit('close');win.emit('closed');
  assert.equal(d.initialWindow().maximized,true);
  assert.equal(d.initialWindow().x,350);
});

test('Logical display scaling preserves world picking and user zoom through repeated resizes',()=>{
  const ctx={window:{}};
  for(const name of ['renderer','renderer-b']){
    const src=require('node:fs').readFileSync(require.resolve('../'+name+'.js'),'utf8');
    vm.runInNewContext(src,ctx);
  }
  let box,cssScale;
  const game={style:{setProperty:(key,value)=>{if(key==='--display-scale')cssScale=Number(value);}}};
  const canvas={closest:()=>game,getBoundingClientRect:()=>box};
  const r=Object.assign(Object.create(ctx.window.WorldRenderer.prototype),{
    canvas,ctx:{},labelCache:new Map(),camera:{x:73,y:29},presentation:{zoom:1.25}
  });
  for(const [width,height,scale] of [[640,480,1],[3840,2160,2],[3440,1440,1.3125],[1080,1920,1],[1920,1080,1]]){
    box={width,height,left:17.125,top:11.75};
    r.resize();
    assert.equal(cssScale,scale);
    assert.equal(canvas.width,Math.round(width/scale));
    assert.equal(canvas.height,Math.round(height/scale));
    assert.equal(r.presentation.zoom,1.25);
    for(const focal of [0,Infinity,2700]){
      r.bOutdoor=!!focal;
      r.bView={x:250,y:130,ox:r.width/2,oy:r.height/2,zoom:1.25,pitch:focal===2700?.69:1,focal};
      r.resize();
      assert.ok(r.bView);
      const p=r.worldToScreen(345,256);
      const q=r.screenToWorld(box.left+p.x*scale,box.top+p.y*scale);
      assert.ok(Math.hypot(q.x-345,q.y-256)<1e-8);
    }
  }
});
