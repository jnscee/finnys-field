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
