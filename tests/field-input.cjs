'use strict';
const assert = require('node:assert/strict');
const world = {
  addEventListener(){},
  getBoundingClientRect:()=>({width:480,height:480,left:0,top:0})
};
global.window=global;
global.document={addEventListener(){},elementFromPoint:()=>world};
global.addEventListener=()=>{};
require('../field-pointer.js');

const plots=[{x:1,y:1,crop:'turnip',growth:4}];
const state={mapId:'garden',minutes:600,player:{x:100,y:100}};
const view={width:480,height:480,gardenPoint:(x,y)=>({x,y})};
const calls=[];
const pointer=FieldPointer.create({
  world,model:{
    TILE:48,MAPS:{garden:{}},CROPS:{turnip:{days:4}},activePlots:()=>plots,canReachPlot:()=>true,
    farmAction:(_,i,act)=>{calls.push([act,i]);return {ok:true};}
  },
  state:()=>state,renderer:()=>view,input:()=>({tool:'food',selectedSlot:4}),
  paused:()=>false,faceToward(){},toast(){},farmFeedback(){},start(){},updateHUD(){},
  groundAction:(cursor,point,label)=>{calls.push(label?.id||'ground');return true;}
});
const down=(button,xy)=>pointer.down({button,pointerId:1,clientX:xy,clientY:xy});
assert.equal(down(2,200),false);
assert.equal(down(2,72),false);
assert.equal(pointer.dragging,false);
assert.deepEqual(calls,[]);
assert.equal(down(0,200),true);
assert.equal(down(0,72),true);
assert.deepEqual(calls,['ground',['harvest',0]]);
pointer.reset();

// A prompt overlapping a ripe tile takes precedence. A stale prompt from another map never does.
view.actionLabel={x:72,y:72,width:130,mapId:'garden',target:{id:'forage_g1'}};
assert.equal(down(2,72),false);
assert.equal(down(0,72),true);
assert.equal(pointer.dragging,false);
view.actionLabel.mapId='woods';
assert.equal(down(0,72),true);
assert.deepEqual(calls,['ground',['harvest',0],'forage_g1',['harvest',0]]);
console.log('Left-click interaction, harvest and label checks passed.');
