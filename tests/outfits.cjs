// Node 18+ · localStorage는 테스트용 메모리만 사용한다.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const store=new Map();
global.window=global;
global.document={body:{dataset:{}},getElementById:()=>null,querySelector:()=>null,addEventListener(){}};
global.Image=class {};
global.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
global.addEventListener=()=>{};
for (const mod of ['model','asset-slots','content','life','guests','fields','balance','farm-machines','emotes']) require('../'+mod+'.js');
const G=GardenContent,F=FarmModel,E=GardenEmote, A=GardenAssets;
const stock=s=>G.guest(s,'nina').choices.find(c=>c.text==='도련님 옷 맞추기')?.menu||[];
const order=(s,name)=>stock(s).find(c=>c.text.startsWith(name)).menu[0];
const gift=(s,name)=>G.npcScenes(s,'ciel').find(x=>x.title==='옷 선물하기 · '+name);
const wardrobe=s=>G.npcScenes(s,'ciel').find(x=>x.title==='오늘 입을 옷 고르기')?.start().choices;
const snapshot=s=>JSON.stringify([s.gold,s.inventory,s.content.outfits,s.content.cielOutfit,s.relationships.ciel,s.journal]);
function size(file,w,h) {
  const data=fs.readFileSync(path.join(__dirname,'..','assets',file+'.webp'));
  assert.equal(data.toString('ascii',12,16),'VP8X');
  assert.equal(data.readUIntLE(24,3)+1,w);
  assert.equal(data.readUIntLE(27,3)+1,h);
  assert.ok(data[20]&16,'알파 채널 '+file);
}
const s=F.newGame();s.day=8;G.ensure(s);s.quests.prepare=true;
const keys=Object.keys(G.OUTFITS);
assert.equal(keys.length,4);
for (const k of keys) {
  const [name,price,line,cost]=G.OUTFITS[k];
  assert(cost.cloth>0 && Object.keys(cost).length>1);
  for(const id of Object.keys(cost)) assert(F.ITEMS[id],id);
  s.inventory={...cost};s.gold=price-1;
  let before=snapshot(s);
  assert.match(stock(s).find(c=>c.text.startsWith(name)).prompt,/공임만 1펜스/);
  assert.match(order(s,name).text,/부족한 공임 · 1펜스/);
  assert.match(order(s,name).start().text,/1펜스/);
  assert.equal(snapshot(s),before);
  s.gold=price;
  let pending=order(s,name);
  s.inventory.cloth--;before=snapshot(s);
  assert.match(pending.start().text,/옷감 1개/);
  assert.equal(snapshot(s),before);
  s.inventory.cloth++;
  pending=order(s,name);
  assert.match(pending.text,/제작 의뢰/);
  assert.ok(pending.start().ok);
  assert.equal(s.gold,0);
  assert.deepEqual(s.inventory,{});
  assert.equal(s.content.outfits[k],'made');
  // 주문만 한 옷은 잘못된 착용 정보가 있어도 먼저 보이지 않아야 한다.
  G.applyOutfit({content:{cielOutfit:k,outfits:{[k]:'made'}}});
  assert.equal(G.outfitSheet('ciel','walk'),'');
  G.applyOutfit(s);
  before=snapshot(s);
  assert(!pending.start().ok);assert.equal(snapshot(s),before);
  assert(!stock(s).some(x=>x.text.startsWith(name)));
  assert(F.saveSlot(s,2).ok);
  assert(gift(F.loadSlot(2),name));
  const present=gift(s,name);
  assert(!wardrobe(s)?.some(x=>x.title===name));
  assert(present.start().ok);
  assert.equal(s.content.outfits[k],'given');
  assert.equal(s.content.cielOutfit,k);assert.equal(document.body.dataset.cielOutfit,k);
  assert(G.mapFace('ciel')[0].includes(k));
  assert(E.pick('ciel',line).emo);assert.equal(E.pick('ciel','[화남] 그만해!').emo,'');
  before=snapshot(s);
  assert(!present.start().ok);assert.equal(snapshot(s),before);
  for (const act of ['walk','eat','read','sit','tea','window']) {
    const key=G.outfitSheet('ciel',act);
    assert.equal(key,'life-ciel-'+k.replace('_','-')+'-'+act);
    assert.deepEqual(A.slotOf(key),{cols:4,rows:4});
    size(key,1024,1024);
  }
  size('emote-ciel-'+k,3072,1024);
}
assert.equal(stock(s).length,0);
assert(F.saveSlot(s,1).ok);
const reload=F.loadSlot(1);
assert.equal(reload.content.cielOutfit,keys.at(-1));
const points=reload.relationships.ciel;
for (const k of ['',...keys]) {
  const choice=wardrobe(reload).find(v=>v.title===(k?G.OUTFITS[k][0]:'평소 옷'));
  assert(choice.start().ok);
  assert.equal(reload.content.cielOutfit,k);
  assert.equal(reload.relationships.ciel,points);
  assert.equal(reload.gold,0);
}
const fresh=F.newGame();G.ensure(fresh);G.applyOutfit(fresh);
assert.equal(G.outfitSheet('ciel','tea'),'');
assert.equal(document.body.dataset.cielOutfit,'');
assert.equal(wardrobe(fresh),undefined);
assert.equal(G.outfitSheet('bard','tea'),'');
// 등급을 바꿔치기한 오래된 주문표로 고급 재료를 쓰지 않는다.
fresh.gold=900;fresh.inventory={cloth:2,chestnut:3};
const item=G.OUTFITS.autumn_tweed[0],old=order(fresh,item);
assert(F.ITEMS.cloth_prime && F.ITEMS.cloth_gold);
Object.assign(fresh.inventory,{cloth:1,cloth_prime:1,cloth_gold:1});
let before=snapshot(fresh);
assert(!old.start().ok);assert.equal(snapshot(fresh),before);
const invoice=order(fresh,item);
assert.match(invoice.text,/특상 옷감/);
assert(invoice.start().ok);
assert.deepEqual(fresh.inventory,{cloth_gold:1});
// 양을 잘 돌봐 고운 양털만 나와도 겨울옷을 맡길 수 있다.
const [winter,fee]=G.OUTFITS.winter_cape;
fresh.gold=fee;
fresh.inventory={cloth:2,wool:1,large_wool:2,holly:2};
const last=order(fresh,winter);
assert.match(last.text,/고운 양털/);
assert(last.start().ok);
assert.deepEqual(fresh.inventory,{large_wool:1});
// 예전 형식의 맞춤/선물 기록은 재료를 소급 청구하지 않는다.
const oldSave=F.newGame();G.ensure(oldSave);oldSave.gold=0;oldSave.inventory={};
oldSave.content.outfits={spring_coat:'made',summer_sailor:'given'};
oldSave.content.cielOutfit='summer_sailor';
assert(F.saveSlot(oldSave,3).ok);
const migrated=F.loadSlot(3);G.applyOutfit(migrated);
assert.equal(G.outfitSheet('ciel','read'),'life-ciel-summer-sailor-read');
assert(gift(migrated,G.OUTFITS.spring_coat[0]).start().ok);
assert.equal(migrated.gold,0);
assert.equal(migrated.content.cielOutfit,'spring_coat');
assert.equal(stock(migrated).length,2);
console.log('outfits ok · 4벌, 재검사·등급·중복 차감·선물·재착용·저장 복원, 시트 28장');
