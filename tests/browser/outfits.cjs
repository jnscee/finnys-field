// Run with Playwright, e.g. CHROMIUM_PATH=/usr/bin/chromium node tests/browser/outfits.cjs
// 테스트 페이지의 메모리에서만 대화 진입점을 노출한다. 실제 저장이나 서버는 사용하지 않는다.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
async function run(browser,width,height,touch) {
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.setDefaultTimeout(8000);
  await p.route('**/*',route=>{
    const url=new URL(route.request().url()),file=path.join(root,url.pathname);
    if(url.origin!=='http://localhost'||!file.startsWith(root+path.sep)||!fs.existsSync(file)||route.request().resourceType()==='media')return route.abort();
    if(url.pathname==='/game.js'){
      const src=fs.readFileSync(file,'utf8').replace('  init();\n})();',`  init();
        window.testScene={
          start(){
            S=F.newGame(); S.day=8; S.minutes=660; S.flags.introSeen=true; S.quests.prepare=true;
            S.gold=1200; Object.assign(S.inventory,{cloth:1,rose:2});
            window.GardenContent.ensure(S);
            $('startScreen').classList.add('hidden');
            $('game').classList.remove('hidden');
            openGuest('nina');presentChoices();
          },
          nina(){openGuest('nina',true)},
          restore(){
            const loaded=F.loadSlot('auto');
            if(!loaded)throw Error('자동 저장 없음');
            beginGame(loaded);
            openNPC('ciel');
          },
          ciel(){openNPC('ciel')}, next(){finishDialogueLine();nextDialogue()}
        };
      })();`);
      return route.fulfill({body:src,contentType:'application/javascript'});
    }
    return route.fulfill({path:file});
  });
  await p.goto('http://localhost/index.html');
  if (await p.locator('#rotateAsk .rotate-skip').isVisible()) await p.locator('#rotateAsk .rotate-skip').tap();
  await p.evaluate(()=>testScene.start());
  const press=async label=>{
    const el=p.locator('#dialogueChoices button').filter({hasText:label}).first();
    if (touch) await el.tap(); else await el.click();
  };
  await press('의뢰');await press('도련님 옷 맞추기');
  const labels=await p.locator('#dialogueChoices button').allTextContents();
  assert.equal(labels.length,5);assert.match(labels[0],/옷감 1\/1/);
  assert(await p.evaluate(()=>[...document.querySelectorAll('#dialogueChoices button')].every(x=>x.scrollWidth<=x.clientWidth+1 && x.scrollHeight<=x.clientHeight+2)),'의상 목록 글자 잘림');
  await press('겨울 망토 외투');
  await p.locator('#dialogueChoices button').filter({hasText:'부족한 재료'}).waitFor();
  await press('뒤로가기');
  assert.deepEqual(await p.locator('#dialogueChoices button').allTextContents(),labels);
  await press('봄 산책복');await press('제작 의뢰');
  assert.deepEqual(await p.evaluate(()=>{const s=GardenScene.state();return [s.gold,s.content.outfits.spring_coat,s.inventory.rose||0]}),[600,'made',0]);
  await p.evaluate(()=>testScene.ciel());
  await press('옷 선물하기');
  await p.evaluate(()=>testScene.next());
  await p.waitForSelector('#dialoguePortrait.ciel.emo-happy');
  const check=await p.evaluate(async()=>{
    const G=GardenContent,A=GardenAssets,s=GardenScene.state(),el=document.querySelector('#dialoguePortrait');
    const expect=(ok,m)=>{if(!ok)throw Error(m)};
    expect(s.content.cielOutfit==='spring_coat'&&getComputedStyle(el).backgroundImage.includes('emote-ciel-spring_coat'),'선물 직후 표정');
    const canvas=document.createElement('canvas');
    canvas.width=128;canvas.height=128;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const r=Object.create(WorldRenderer.prototype);r.inkedSprites=new WeakMap();r.art={};r.artLoads={};r.model=FarmModel;
    // 이동 도중 경로 탐색을 위해 한 프레임 멈춰도 목적지의 의자에 앉지 않는다.
    const drawLog=[];
    r.anchoredPose=function(c,im,...args){drawLog.push({key:im.src,cell:args[2],y:args[4]});return WorldRenderer.prototype.anchoredPose.call(this,c,im,...args)};
    let frames=0,faces=0;
    for(const k of Object.keys(G.OUTFITS)){
      G.applyOutfit({content:{cielOutfit:k,outfits:{[k]:'given'}}});
      for(const [emo,x] of [['happy','0%'],['panic','50%'],['shock','100%'],['','50%']]){
        GardenEmote.apply(el,emo);
        if(emo)for(let i=0;i<150&&!el.classList.contains('emo-'+emo);i++)await new Promise(resolve=>setTimeout(resolve,15));
        const cs=getComputedStyle(el);
        expect(cs.backgroundImage.includes(emo?'emote-ciel-'+k:'ciel-'+k+'-portrait'),k+' '+emo+' '+cs.backgroundImage);
        expect(cs.backgroundPositionX===x && (!emo || cs.backgroundSize==='300% 100%'),k+':'+emo+' '+cs.backgroundPosition+' '+cs.backgroundSize);
        faces++;
      }
      for(const act of ['walk','sit','read','eat','tea','window']){
        const key=G.outfitSheet('ciel',act);
        for (let i=0;i<100&&!A.img(key);i++)await new Promise(resolve=>setTimeout(resolve,10));
        const img=A.img(key);
        expect(img, "missing "+k+" "+act+" "+key+" "+document.body.dataset.cielOutfit); await img.decode();

        expect(img.naturalWidth===1024&&img.naturalHeight===1024,key);
        for(const [d,face] of ['down','up','left','right'].entries()) {
          const hashes=new Set();
          for(let f=0;f<4;f++){
            ctx.clearRect(0,0,128,128);ctx.drawImage(img,f*256,d*256,256,256,0,0,128,128);
            const pixels=ctx.getImageData(0,0,128,128).data;
            let ink=0,hash=0;
            for(let i=3;i<pixels.length;i+=4)if(pixels[i]>70){
              const x=i>>2&127,y=i>>9;
              expect(x>0&&x<127&&y>0&&y<127,key+' 셀 침범');
              hash=(Math.imul(hash,31)+pixels[i-1]+i)|0;ink++;
            }
            expect(ink>800,key+' 빈 프레임');hashes.add(hash);frames++;
          }
          expect(hashes.size===4,key+' 정지 프레임 '+face);
          const actor={id:'ciel',x:64,y:117,face,lifeAct:act==='walk'?'':act,moving:act==='walk',walkTime:200};
          r.illustratedActor(ctx,actor,800,s);
          expect(drawLog.at(-1).key.includes(key+'.webp'),key+' 다른 의상으로 전환');
          expect(Math.floor(drawLog.at(-1).cell/4)===d,key+' 방향 '+face);
          if(act==='sit') {
            for(const moving of [true,false]){
              const inTransit={...actor,moving,travel:{path:[{x:130,y:130}]}};
              r.illustratedActor(ctx,inTransit,820,s);
              const log=drawLog.at(-1);
              expect(log.key.includes(G.outfitSheet('ciel','walk'))&&log.y===inTransit.y,key+' 도착 전 착석');
            }
          }
        }
      }
    }
    G.applyOutfit(s);
    return {frames,faces};
  });
  assert.deepEqual(check,{frames:384,faces:16});
  for (const [label,key] of [['평소 옷',''],['봄 산책복','spring_coat']]) {
    await p.evaluate(()=>testScene.next());
    await press('함께하기');
    await press('오늘 입을 옷 고르기');
    await p.evaluate(()=>testScene.next());
    await press(label);
    assert.deepEqual(await p.evaluate(()=>[GardenScene.state().content.cielOutfit,document.body.dataset.cielOutfit,GardenScene.state().gold]),[key,key,600]);
  }
  // 남은 세 벌도 실제 메뉴에서 주문하여 자동 저장, 선물 직후 각 표정, 재시작을 확인한다.
  await p.evaluate(()=>{
    const s=GardenScene.state();
    s.gold=2100;
    Object.assign(s.inventory,{cloth:5,blueberry:3,fiber:6,chestnut:3,large_wool:2,holly:2});
  });
  for(const [name,key,emo,left] of [
    ['여름 세일러복','summer_sailor','panic',1500],
    ['가을 트위드','autumn_tweed','shock',800],
    ['겨울 망토 외투','winter_cape','happy',0]
  ]) {
    await p.evaluate(()=>testScene.nina());
    await press('의뢰');await press('도련님 옷 맞추기');await press(name);
    assert(await p.evaluate(()=>[...document.querySelectorAll('#dialogueChoices button')].every(x=>x.scrollWidth<=x.clientWidth+1&&x.scrollHeight<=x.clientHeight+2)),name+' 확정 화면 잘림');
    await press('제작 의뢰');
    assert.deepEqual(await p.evaluate(k=>{const s=FarmModel.loadSlot('auto');return [s.gold,s.content.outfits[k]]},key),[left,'made']);
    await p.evaluate(()=>testScene.ciel());
    await press('옷 선물하기');await p.evaluate(()=>testScene.next());
    await p.waitForSelector('#dialoguePortrait.ciel.emo-'+emo);
    assert.deepEqual(await p.evaluate(k=>{
      const s=FarmModel.loadSlot('auto');
      const style=getComputedStyle(document.querySelector('#dialoguePortrait'));
      return [s.content.outfits[k],s.content.cielOutfit,style.backgroundImage.includes('emote-ciel-'+k)];
    },key),['given',key,true]);
  }
  await p.evaluate(()=>testScene.restore());
  assert.deepEqual(await p.evaluate(()=>{
    const s=GardenScene.state();
    return [s.gold,Object.values(s.content.outfits).filter(x=>x==='given').length,
      document.body.dataset.cielOutfit,GardenContent.outfitSheet('ciel','window')];
  }),[0,4,'winter_cape','life-ciel-winter-cape-window']);
  await press('함께하기');await press('오늘 입을 옷 고르기');
  await p.evaluate(()=>testScene.next());
  const titles=await p.locator('#dialogueChoices button').allTextContents();
  assert.deepEqual(titles,['봄 산책복','여름 세일러복','가을 트위드','평소 옷','그대로 두기']);
  await press('가을 트위드');
  assert.equal(await p.evaluate(()=>FarmModel.loadSlot('auto').content.cielOutfit),'autumn_tweed');
  assert.deepEqual(errors,[]);
  console.log(width+'x'+height,check,'Nina → Ciel OK');
  await p.close();
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu']});
 try {for (const args of [[1366,768,false],[844,390,true],[390,844,true]])await run(browser,...args);}
 finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1});
