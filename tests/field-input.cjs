'use strict';
const assert = require('node:assert/strict');
const events = {};
const world = {
  addEventListener(name,fn){events[name]=fn;},
  getBoundingClientRect:()=>({width:480,height:480,left:0,top:0})
};
global.window=global;
global.document={addEventListener(){},elementFromPoint:()=>world};
global.addEventListener=(name,fn)=>{events[name]=fn;};
require('../field-pointer.js');

const plots=[1,2,3].map(x=>({x,y:1,crop:'turnip',growth:4}));
const state={mapId:'garden',minutes:600,player:{x:100,y:100}};
const view={width:480,height:480,gardenPoint:(x,y)=>({x,y})};
const calls=[];
let tool='food';
const pointer=FieldPointer.create({
  world,model:{
    TILE:48,MAPS:{garden:{}},CROPS:{turnip:{days:4}},activePlots:()=>plots,canReachPlot:()=>true,
    farmAction:(_,i,act)=>{calls.push([act,i]);return {ok:true};}
  },
  state:()=>state,renderer:()=>view,input:()=>({tool,selectedSlot:4}),
  paused:()=>false,faceToward(){},toast(){},farmFeedback(){},start(){},updateHUD(){},
  groundAction:(cursor,point,label,button,touch)=>{
    if(!label && point.y===72)return false;
    calls.push([label?.id||'ground',button,touch]);return true;
  }
});
const down=(button,xy,pointerType='mouse')=>pointer.down({button,pointerId:1,clientX:xy,clientY:xy,pointerType});
assert.equal(down(1,200),false);
assert.equal(down(2,200),true);
assert.equal(down(0,200),true);
assert.equal(down(0,200,'touch'),true);
assert.deepEqual(calls.splice(0),[['ground',2,false],['ground',0,false],['ground',0,true]]);
// Holding either button over ripe crops collects each tile at most once.
for(const [button,buttons] of [[0,1],[2,2]]){
  assert.equal(down(button,72),true);
  events.pointermove({pointerId:1,clientX:168,clientY:72,buttons});
  events.pointermove({pointerId:1,clientX:72,clientY:72,buttons});
  events.pointerup({pointerId:1});
  assert.equal(pointer.dragging,false);
  assert.deepEqual(calls.splice(0),[['harvest',0],['harvest',1],['harvest',2]]);
}
// A prompt overlapping a ripe tile takes precedence for both buttons. Stale prompts never do.
view.actionLabel={x:72,y:72,width:130,mapId:'garden',target:{id:'forage_g1'}};
assert.equal(down(2,72),true);
assert.equal(down(0,72),true);
assert.equal(pointer.dragging,false);
view.actionLabel.mapId='woods';
assert.equal(down(0,72),true);
assert.deepEqual(calls.splice(0),[['forage_g1',2,false],['forage_g1',0,false],['harvest',0]]);
pointer.reset();
// A right click cannot start or continue a tool stroke.
tool='water';
plots.forEach(p=>Object.assign(p,{growth:0,tilled:true}));
assert.equal(down(2,72),false);
assert.equal(pointer.dragging,false);
assert.deepEqual(calls,[]);
assert.equal(down(0,72),true);
events.pointermove({pointerId:1,clientX:168,clientY:72,buttons:2});
assert.equal(pointer.dragging,false);
assert.deepEqual(calls,[['water',0]]);
console.log('Field action, work, touch, label and drag tests passed.');
