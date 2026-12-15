// node --test tests/music.cjs
'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../game.js'),'utf8');
const section=source.slice(source.indexOf('  const titleMusicFile'),source.indexOf('  function mixAudio()'));
function game(){
  const tracks=[];
  class Audio extends EventTarget {
    constructor(){super();this.paused=true;this.currentTime=0;tracks.push(this);}
    play(){this.paused=false;return new Promise(resolve=>{this.ready=resolve;});}
    pause(){this.paused=true;}
    removeAttribute(){this.src='';}
    load(){this.currentTime=0;this.error=null;this.paused=true;}
    fail(){this.error={code:4};this.dispatchEvent(new Event('error'));}
  }
  const ctx={Audio,document:new EventTarget(),localStorage:{getItem:()=>null},$:id=>id==='musicNotice'?{}:null,
    F:{getSeason:()=>({index:0,day:1})},S:{day:1,musicSeed:42},started:true,dialogue:null,
    modalType:'',musicOn:true,soundOn:true,map:()=>ctx.area,area:{}};
  const network=new EventTarget();
  ctx.addEventListener=network.addEventListener.bind(network);
  ctx.dispatchEvent=network.dispatchEvent.bind(network);
  ctx.navigator={onLine:true};
  ctx.window=ctx;
  vm.runInNewContext(section+';this.current=()=>musicRequest?.track;',ctx);
  const choose=(area={},npc=null,modal='')=>{
    ctx.area=area;ctx.dialogue=npc?{cast:npc}:null;ctx.modalType=modal;
    ctx.syncMusic();return ctx.current();
  };
  return {ctx,choose,tracks};
}

test('Nina keeps The Married Moana during tailoring and returns to the manor on exit',async()=>{
  const {choose,ctx}=game(),area={interior:true};
  const manor=choose(area);await manor.ready();
  ctx.startConversationMusic('nina');
  const theme=choose(area,'nina');await theme.ready();
  assert.equal(theme.src,'https://pub-c0954cee5b6a4971833a3b23234b92ba.r2.dev/Suikoden%20Tierkreis%20OST%20-%20D3%20-%2004.%20The%20Married%20Moana%20-%20Skytherius.mp3');
  assert(theme.loop);
  theme.currentTime=13;
  assert.equal(choose(area,'nina'),theme);
  assert.equal(theme.currentTime,13);
  assert.equal(choose(area),manor);
});

test('Handoff waits for playback, keeps the outgoing position and cancels obsolete loads',async()=>{
  const {ctx,choose,tracks}=game();
  const farm=choose();await farm.ready();farm.currentTime=27;
  const woods=choose({ground:'forest'});
  assert(!farm.paused);
  assert.equal(choose(),farm);
  await woods.ready();
  assert(woods.paused && !farm.paused);
  assert.equal(choose({ground:'forest'}),woods);
  await woods.ready();woods.currentTime=12;
  assert(farm.paused);
  await choose().ready();
  assert.equal(farm.currentTime,27);
  assert.equal(choose({ground:'forest'}).currentTime,12);
  ctx.document.hidden=true;ctx.syncMusic();
  assert(tracks.every(t=>t.paused));
  ctx.document.hidden=false;ctx.syncMusic();
  assert.equal(ctx.current().currentTime,12);
});

test('Conversation and cooking resume separately even after old audio buffers are released',async()=>{
  const {choose,tracks}=game();
  const farm=choose();await farm.ready();farm.currentTime=21;
  const theme=choose({},'bard');await theme.ready();theme.currentTime=8;
  const cook=choose({},'bard','cook');await cook.ready();cook.currentTime=17;
  await choose({},'bard').ready();assert.equal(theme.currentTime,8);
  await choose().ready();
  await choose({},null,'cook').ready();assert.equal(cook.currentTime,17);
  for(const npc of ['meyrin','tanaka','ciel','lizzy','soma','agni','snake'])await choose({},npc).ready();
  assert(!farm.src);
  assert.equal(choose().currentTime,21);
  await choose({},'bard').ready();
  assert.equal(choose({},'bard').currentTime,8);
  assert.equal(tracks.filter(t=>!t.paused).length,1);
});

test('Broken overlays fall back and the manor loops the daily song with a fallback',async()=>{
  const {choose,ctx}=game();
  const farm=choose();await farm.ready();farm.currentTime=10;
  choose({},'nina').fail();
  assert.equal(ctx.current(),farm);
  choose({},null,'cook').fail();
  assert.equal(ctx.current(),farm);
  assert.equal(farm.currentTime,10);
  const manor=choose({interior:true});await manor.ready();
  assert.equal(manor.loop,true);
  assert.equal(choose({interior:true}),manor);
  manor.fail();
  const next=ctx.current();assert.notEqual(next,manor);
  await next.ready();assert.equal(next.loop,true);
});

test('Daily manor choice is stable within a day and varies across dates',()=>{
  const {choose,ctx}=game(), songs=new Set();
  for(let day=1;day<=28;day++){
    ctx.S.day=day;
    const song=choose({interior:true}).src;
    songs.add(song);
    choose({});
    assert.equal(choose({interior:true}).src,song);
  }
  assert.equal(songs.size,2);
});

const MEYRIN="https://pub-2014991631204bdcaab8d992af01f641.r2.dev/character/LaTale%20Music%20-%20Ancient%20Forest%20(%EA%B3%A0%EB%AA%A9%EB%82%98%EB%AC%B4%20%EC%88%B2)%20-%20Girl's%20Heart%20(%E5%B0%91%E5%A5%B3%E5%BF%83)%20(%EC%86%8C%EB%85%80%EC%8B%AC).m4a";
test('Meyrin uses the LaTale Ancient Forest track, distinct from the manor playlist',async()=>{
  const {choose}=game();
  const manor=choose({interior:true});await manor.ready();manor.currentTime=19;
  const meyrin=choose({interior:true},'meyrin');await meyrin.ready();
  assert.equal(meyrin.src,MEYRIN);
  meyrin.currentTime=24;
  await choose({interior:true}).ready();
  assert.equal(manor.currentTime,19);
  assert.equal(choose({interior:true},'meyrin').currentTime,24);
});

test('Sebastian keeps field music while his tutorial runs, then plays The Tallest Tree until the conversation ends',async()=>{
  const {ctx,choose}=game();
  let guiding=true;
  ctx.GardenTutorial={guiding:()=>guiding};
  for(const day of [1,3]){
    ctx.S.day=day;
    const field=choose();await field.ready();
    ctx.startConversationMusic('sebastian');
    assert.equal(choose({},'sebastian'),field);
    assert.equal(choose({},null,'npc'),field);
  }
  guiding=false;ctx.S.day=3;
  const field=choose();await field.ready();field.currentTime=31;
  ctx.startConversationMusic('sebastian');
  const theme=choose({},'sebastian');await theme.ready();
  assert.equal(theme.src,'https://pub-2014991631204bdcaab8d992af01f641.r2.dev/character/LaTale%20Music%20-%20The%20Tallest%20Tree%20-%20Mob%20Theme.m4a');
  theme.currentTime=9;
  for(const modal of ['npc','gift','npc']){
    assert.equal(choose({},null,modal),theme);
    assert.equal(theme.currentTime,9);
  }
  assert.equal(choose(),field);await field.ready();
  assert.equal(field.currentTime,31);
  assert(theme.paused);
});

test('A failed Meyrin download retries once without interrupting the previous track',async()=>{
  const {ctx,choose}=game();
  const farm=choose();await farm.ready();farm.currentTime=12;
  const song=choose({},'meyrin');song.fail();
  assert.equal(ctx.current(),farm);assert(!farm.paused);
  ctx.syncMusic();assert.equal(ctx.current(),farm);
  ctx.syncMusic({isTrusted:true});
  assert.equal(ctx.current(),song);assert(!farm.paused);
  await song.ready();assert(farm.paused);
  assert.equal(choose().currentTime,12);
});

test('Meyrin keeps her theme while her shop, bag, gift and request windows are open',async()=>{
  const {ctx,choose}=game();
  const manor=choose({interior:true});await manor.ready();manor.currentTime=33;
  ctx.startConversationMusic('meyrin');
  const meyrin=choose({interior:true},'meyrin');await meyrin.ready();meyrin.currentTime=5;
  for(const modal of ['npc','gift','shop','bag']){
    const now=choose({interior:true},null,modal);
    assert.equal(now,meyrin,modal+' window restarted or changed the music');
    assert.equal(now.currentTime,5);
  }
  // Closing everything returns to the manor song at the same point.
  const back=choose({interior:true});await back.ready();
  assert.equal(back,manor);assert.equal(manor.currentTime,33);
});

test('Talking to several people quickly leaves one track playing',async()=>{
  const {choose,tracks}=game();
  const farm=choose();await farm.ready();
  const pending=['meyrin','bard','tanaka','meyrin'].map(npc=>choose({},npc));
  for(const t of pending)t.ready?.();
  await Promise.resolve();await Promise.resolve();
  assert.equal(choose({},'meyrin').src,MEYRIN);
  assert.equal(tracks.filter(t=>!t.paused).length,1);
});

test('Offline input does not start downloads, reconnect retries the active theme',async()=>{
  const {ctx,choose,tracks}=game();
  ctx.navigator.onLine=false;
  ctx.dispatchEvent(new Event('offline'));
  choose({},'meyrin');
  for(let i=0;i<20;i++)ctx.syncMusic({isTrusted:true});
  assert.equal(tracks.length,0);
  ctx.navigator.onLine=true;
  ctx.dispatchEvent(new Event('online'));
  assert.equal(ctx.current().src,MEYRIN);
  await ctx.current().ready();
  assert.equal(tracks.filter(t=>!t.paused).length,1);
});

test('Reconnect preserves a muted player preference',()=>{
  const {ctx,tracks}=game();
  ctx.musicOn=false;
  ctx.dispatchEvent(new Event('online'));
  assert.equal(tracks.length,0);
});

test('garden shuffles each full set, skips festivals and restores any date from the save seed',()=>{
  const {ctx}=game(), reload=game().ctx;
  for(const c of [ctx,reload]){
    c.F.getSeason=({day})=>({index:Math.floor((day-1)/28)%4,day:(day-1)%28+1});
    const FESTIVALS=[0,1,2,3].map(season=>({season,day:9}));
    c.GardenContent={FESTIVALS,festivalToday:s=>c.F.getSeason(s).day===9};
  }
  const firstSets=new Set();
  for(const musicSeed of [0,42,123456789,0xffffffff]){
    for(let season=0;season<8;season++){
      const size=season%4===3?2:3, songs=[];
      for(let d=1;d<=28;d++){
        const day=season*28+d;
        ctx.S={day,musicSeed};
        const url=ctx.musicPath();
        if(d===9){assert.match(url,/Shining Castle/);continue;}
        assert.match(url,/^piano\//);
        assert.notEqual(url,songs.at(-1));
        assert.equal(ctx.musicPath(),url);
        songs.push(url);
      }
      for(let i=0;i<songs.length;i+=size){
        const group=songs.slice(i,i+size);
        assert.equal(new Set(group).size,group.length);
      }
      assert.equal(new Set(songs).size,size);
      if(!season)firstSets.add(songs.slice(0,3).join('|'));
      for(let d=28;d>=1;d--){
        if(d===9)continue;
        reload.S={day:season*28+d,musicSeed};
        assert.equal(reload.musicPath(),songs[d-1-(d>9?1:0)]);
      }
    }
  }
  assert.ok(firstSets.size>1);
});
