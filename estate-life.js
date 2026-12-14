(()=>{
  'use strict';
  const F=window.FarmModel;
  const week=s=>Math.floor((s.day-1)/7);
  const home=s=>s.mapId==='garden'||!!F.MAPS[s.mapId]?.interior;
  const count=s=>Object.keys(plans).filter(id=>s.estate?.[id]).length;
  const favors=s=>window.Household.progress(s).completed;
  // 일지(피니가 쓴 기록)에 남길 문장. 설명서 같은 말 대신 피니의 말투로.
  const DIARY={cart:'정원 수레를 들였다. 가방이 꽉 차면 수레가 보관함까지 날라 준다.',pantry:'주방에 공용 찬장을 짰다. 아침마다 식료품 선반에 먹을 게 놓인다.',irrigation:'빗물 저장통을 세웠다. 맑은 아침이면 밭에 물이 저절로 간다.',terrace:'뒤뜰에 다과회 테라스를 꾸몄다. 일주일에 한 번 다과회를 열 수 있다.'};
  const plans={
    cart:{name:'정원 수레',pic:'timber',price:300,cost:{timber:3,fiber:2},
      unlock:s=>s.quests.prepare||F.opened(s),goal:()=> '첫 밭 의뢰 보고',desc:'가방이 가득 차면 수확물과 채집물을 수레가 보관함으로 옮깁니다.'},
    pantry:{name:'공용 찬장',pic:'lunch',price:600,cost:{timber:2,stone:3},
      unlock:s=>s.stats.cooked>0||favors(s)>0,goal:()=> '첫 요리 또는 부탁 1건 완료',desc:'매일 아침 1층 주방 식료품 선반에 빵 1개 또는 허브 씨앗 2개가 놓입니다. 직접 가서 가져가세요.'},
    irrigation:{name:'빗물 저장통',pic:'iron',price:1200,cost:{timber:4,iron:2,stone:5},
      unlock:s=>s.stats.harvested>=6,goal:s=>`작물 수확 ${Math.min(6,s.stats.harvested)}/6`,desc:'맑은 아침마다 자라는 작물에 자동으로 물을 줍니다. 밭 순서대로 최대 8칸입니다.'},
    terrace:{name:'다과회 테라스',pic:'gift',price:1500,cost:{rose:2,strawberry:2,timber:4},
      unlock:s=>count(s)>=2&&favors(s)>=2,goal:s=>`시설 ${Math.min(2,count(s))}/2 · 부탁 ${Math.min(2,favors(s))}/2`,desc:`매주 뒤뜰에서 다과회를 열 수 있습니다. 저택 식구마다 친밀도 최대 +1, ${window.coin(250)}과 다음 주 우대 작물 씨앗 5개를 받습니다.`}
  };
  const menu=s=>week(s)%2?{jam:1,bread:1}:{tea:1,bread:1};
  const enough=(s,cost)=>Object.entries(cost).every(([id,n])=>(s.inventory[id]||0)>=n);
  const pay=(s,cost)=>Object.entries(cost).forEach(([id,n])=>F.removeItem(s,id,n));
  function record(s,title,text){
    s.journal.unshift({day:s.day,title,text});s.journal=s.journal.slice(0,30);
  }
  function act(s,key){
    const e=s.estate||{},fail=text=>({ok:false,text});
    if(!home(s))return fail('저택이나 뒤뜰로 돌아오세요.');
    let text,dialogue;
    if(Object.hasOwn(plans,key)){
      const p=plans[key];
      if(e[key])return fail('이미 설치했습니다.');
      if(!p.unlock(s))return fail(p.goal(s));
      if(s.gold<p.price||!enough(s,p.cost))return fail('가방의 재료와 예산을 확인하세요.');
      pay(s,p.cost);s.gold-=p.price;e[key]=true;
      text=p.name+' 설치 완료';record(s,p.name,DIARY[key]||p.desc);
    }else if(key==='bread'||key==='herb_seed'){
      if(!e.pantry)return fail('공용 찬장을 먼저 설치하세요.');
      e.pantryPick=key;text=`내일 아침부터 ${key==='bread'?'빵 1개':'허브 씨앗 2개'}를 받습니다.`;
    }else if(key==='party'){
      if(!e.terrace||s.mapId!=='garden'||e.teaWeek===week(s))return fail('다과회는 매주 한 번 뒤뜰에서 열 수 있습니다.');
      if(!enough(s,menu(s)))return fail('이번 주 다과를 준비하세요.');
      pay(s,menu(s));e.teaWeek=week(s);
      for(const id of Object.keys(F.NPC_NAMES))F.AFFINITY.award(s,id,1);
      s.gold+=250;s.stats.earned+=250;
      const gift=F.receiveItems(s,{[F.featuredCrop(s,1)+'_seed']:5});
      text=`저택 식구마다 친밀도 최대 +1 · ${window.coin(250)} · ${F.ITEMS[F.featuredCrop(s,1)+'_seed'].name} 5개${gift.text?' · '+gift.text:''}`;record(s,'뒤뜰 다과회',text);
      dialogue=week(s)%2?['빵이 한 조각도 안 남았군.','피니안|바르도 씨가 잼 맛을 좀 본다고 하시더니…….','그럼 그 접시도 직접 치우라고 전해. 내 몫은 미리 덜어 뒀겠지?']:['오늘은 차 향이 좀 다르군.','피니안|네! 아침에 제가 딴 허브를 조금 넣어 봤어요.','그래? 그럼 그 허브는 뽑아 버리지 마. 내일도 마실 테니까.'];
    }else return fail('사용할 수 없는 기능입니다.');
    s.estate=e;F.save(s);return {ok:true,text,dialogue};
  }
  function notice(s,icon){
    const id=F.featuredCrop(s),next=F.featuredCrop(s,1);
    return `<div class="market-band">${icon(id)}<div><b>이번 주 ${F.ITEMS[id].name} · ${window.priceTag(F.shippingPrice(s,id))}</b> <span>출하가 1.5배</span><br>오늘 포함 ${7-(s.day-1)%7}일 남음 · 다음 주 ${F.ITEMS[next].name}</div></div>`;
  }
  // 공용 찬장: 아침마다 고른 물건이 1층 주방 식료품 선반에 놓인다. 직접 가서 가져간다(그날 안 가져가면 다음 날 것으로 바뀐다).
  const pantryItem=s=>{const id=s.estate?.pantryPick||'bread';return [id,id==='bread'?1:2];};
  const pantryReady=s=>!!s.estate?.pantry&&s.estate.supplied!==s.day;
  function collect(s){
    if(!pantryReady(s))return null;
    const [id,n]=pantryItem(s);
    if(!(F.stow||F.addItem)(s,id,n))return {ok:false,text:'가방에 빈자리를 만든 뒤 다시 가져가세요.'};
    s.estate.supplied=s.day;F.save(s);return {ok:true,text:`공용 찬장에서 ${F.ITEMS[id].name} ${n}개를 가져왔습니다.`};
  }
  {const sleep=F.sleep;F.sleep=st=>{const r=sleep(st);
    if(r?.ok&&pantryReady(st)){const [id,n]=pantryItem(st);r.text=(r.text||'')+` 주방 식료품 선반에 ${F.ITEMS[id].name} ${n}개가 놓였습니다.`;}
    return r;};}
  function overview(s,icon=()=>''){
    const e=s.estate||{},garden=s.mapId==='garden',here=home(s);
    const btn=(key,label,ready)=>`<button class="fp-btn" data-estate="${key}" ${ready?'':'disabled'}>${label}</button>`;
    const costs=cost=>`<div class="fp-materials">${Object.entries(cost).map(([id,n])=>{
      const have=s.inventory[id]||0;
      return `<span class="${have<n?'short':''}">${icon(id)}${F.ITEMS[id].name} <b>${have}/${n}</b></span>`;
    }).join('')}</div>`;
    const controls=id=>{
      if(id==='cart')return '가방이 차면 보관함으로';
      if(id==='pantry'){const pick=e.pantryPick||'bread';return `<span class="fp-note">${e.supplied===s.day?'오늘 것은 가져감':'주방 선반에서 가져가기'}</span>${btn('bread',(pick==='bread'?'✓ ':'')+'빵 1개',pick!=='bread')}${btn('herb_seed',(pick==='herb_seed'?'✓ ':'')+'허브 씨앗 2개',pick!=='herb_seed')}`;}
      if(id==='terrace')return e.teaWeek===week(s)?'이번 주 다과회 완료':costs(menu(s))+btn('party',garden?'다과회 열기':'뒤뜰에서 개최',garden&&enough(s,menu(s)));
      return '자동 급수 중';
    };
    const crop=F.featuredCrop(s),next=F.featuredCrop(s,1),built=count(s),total=Object.keys(plans).length;
    const perks={cart:'가방이 차면 수확물·채집물을 보관함으로',pantry:'매일 아침 주방 식료품 선반에 빵 1개 또는 허브 씨앗 2개',irrigation:'맑은 아침에 작물 최대 8칸 자동 급수',
      terrace:`주 1회 · 친밀도 최대 +1 · ${window.coin(250)} · 우대 씨앗 5개`};
    return `<div class="fp fp-estate"><div class="fp-ledger">
      <div>시설 설치 <b>${built} / ${total}</b><div class="fp-steps">${Object.keys(plans).map((_,i)=>`<i class="${i<built?'on':''}"></i>`).join('')}</div></div>
      <div>부탁 완료 <b>${favors(s)}건</b></div><div>예산 <b>${window.priceTag(s.gold)}</b></div>
      <aside>${icon(crop)}<div><small>이번 주 출하가 1.5배</small><h3>${F.ITEMS[crop].name} · ${window.priceTag(F.shippingPrice(s,crop))}</h3><small>${7-(s.day-1)%7}일 남음 · 다음 주 ${F.ITEMS[next].name}</small></div></aside>
    </div><div class="fp-projects">${Object.entries(plans).map(([id,p])=>{
      const done=e[id],ready=p.unlock(s),build=here&&ready&&s.gold>=p.price&&enough(s,p.cost);
      const label=!here?'저택에서 설치':!ready?p.goal(s):s.gold<p.price?'예산 부족':!build?'재료 부족':'설치하기';
      return `<section class="${done?'installed':build?'available':''}">
        <header>${icon(p.pic)}<h3>${p.name}</h3><strong>${done?'✓ 설치 완료':window.priceTag(p.price)}</strong></header>
        <p>${perks[id]}</p><footer>${done?controls(id):costs(p.cost)+btn(id,label,build)}</footer></section>`;
    }).join('')}</div>
</div>`;
  }
  // 예전 세이브의 일지에 남은 설명서 같은 기록을 피니의 말투로 고친다.
  function tidyJournal(s){
    for(const e of s.journal||[]){
      for(const [id,p] of Object.entries(plans))if(e.title===p.name+' 설치 완료'){e.title=p.name;e.text=DIARY[id];}
      if(/시식을 마쳤습니다/.test(e.text||''))e.text=e.title+' 시식회를 열었다. 바르도 씨가 순찰용 도시락을 싸 주었다.';
      if(/^(닭장|외양간) 완성$/.test(e.title||'')&&/기릅니다/.test(e.text||''))e.text=e.title.replace(' 완성','')+(e.title.startsWith('닭장')?'을':'을')+' 지었다. 뒤뜰 남동쪽 목장에 있다.';
    }
  }
  window.EstateLife={collect,pantryReady,act,notice,overview,tidyJournal};
})();
