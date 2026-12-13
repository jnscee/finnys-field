'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
global.Image = class {};
global.document = {body:{dataset:{}}};
const db = new Map(), auto = 'phantomhive-garden-autosave-v2';
global.localStorage = {
  getItem:key => db.get(key) ?? null,
  setItem:(key,value) => db.set(key,value),
  removeItem:key => db.delete(key)
};
for (const name of ['model','content','storage']) require('../'+name+'.js');
const F=FarmModel;
test.beforeEach(()=>db.clear());

test('Corruption falls back to the previous auto only, never a manual slot',()=>{
  const s=F.newGame();
  s.gold=10; assert(F.saveSlot(s,1).ok);
  s.gold=20; assert(F.save(s).ok);
  s.gold=30; assert(F.save(s).ok);
  assert.equal(F.loadSlot('auto').gold,30);
  db.set(auto,'{');
  assert.equal(F.getSaveSlots().at(-1).recovered,true);
  assert.equal(F.loadSlot('auto').gold,20);
  s.gold=40; assert(F.save(s).ok);
  assert.equal(F.loadSlot('auto').gold,40);
  db.delete(auto);
  assert.equal(F.loadSlot('auto').gold,20);
  db.set(auto+'.previous',db.get('phantomhive-garden-slot-v2-1'));
  assert.equal(F.loadSlot('auto'),null);
  assert.equal(F.loadSlot(1).gold,10);
});

test('Write failures preserve the last successful checkpoint and timestamp',()=>{
  const s=F.newGame();
  assert(F.save(s).ok);
  const original=db.get(auto),time=s.savedAt,write=localStorage.setItem;
  s.gold++;
  for (const failKey of [auto+'.previous',auto]) {
    localStorage.setItem=(k,v)=>{if(k===failKey)throw Error('quota');write(k,v);};
    try {
      assert.equal(F.save(s).ok,false);
      assert.equal(db.get(auto),original);
      assert.equal(s.savedAt,time);
    } finally {localStorage.setItem=write;}
  }
});

test('Bad counts, nested records and malformed plots cannot replace good saves',()=>{
  const s=F.newGame();
  assert(F.saveSlot(s,2).ok);
  const copy=F.loadSlot(2);
  for (const patch of [{storage:{stone:1000000}},{inventory:{bread:-1}},
    {shipping:{bread:2.5}},{landPlots:[null]},{greenhousePlots:[{}]},
    {journal:[null]},{player:null},{content:[]},{gold:Infinity},
    {flags:JSON.parse('{"__proto__":true}')}]) {
    assert.equal(F.saveSlot({...s,...patch},2).ok,false);
    assert.deepEqual(F.loadSlot(2),copy);
  }
});

test('Overflow rewards survive while chest UI remains bounded',()=>{
  const s=F.newGame();
  s.storage={stone:5000};
  assert(F.save(s).ok);
  assert.equal(F.loadSlot('auto').storage.stone,5000);
  s.storage.stone=Number.MAX_SAFE_INTEGER;
  const html=GardenContent.panel(s,'chest',()=> '').html;
  assert.equal((html.match(/chest:take/g)||[]).length,36);
});

test('Old saves still load and unsafe player values are repaired',()=>{
  const s=F.newGame();
  delete s.landPlots;delete s.storage;delete s.greenhousePlots;
  s.player.face='bad';s.player.level=0;s.player.xp=Number.MAX_SAFE_INTEGER;
  s.mapId='constructor';s.minutes=9999;
  const copy=F.saveSnapshot(s);
  assert.equal(copy.mapId,'garden');assert.equal(copy.minutes,1440);
  assert.equal(copy.player.face,'down');assert.equal(copy.player.level,1);
  assert(copy.player.xp<160);assert.deepEqual(copy.storage,{});
});
