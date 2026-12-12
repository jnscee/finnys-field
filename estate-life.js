(()=>{
  'use strict';
  const F=window.FarmModel;
  const week=s=>Math.floor((s.day-1)/7);
  const home=s=>s.mapId==='garden'||!!F.MAPS[s.mapId]?.interior;
  const count=s=>Object.keys(plans).filter(id=>s.estate?.[id]).length;
  const favors=s=>window.Household.progress(s).completed;
  const plans={
    cart:{name:'정원 수레',pic:'timber',price:20,cost:{timber:3,fiber:2},
      unlock:s=>s.quests.prepare||F.opened(s),goal:()=> '첫 밭 의뢰 보고',desc:'뒤뜰 어디서든 이곳에서 출하 상자를 엽니다.'},
    pantry:{name:'공용 찬장',pic:'lunch',price:45,cost:{timber:2,stone:3},
      unlock:s=>s.stats.cooked>0||favors(s)>0,goal:()=> '첫 요리 또는 부탁 1건 완료',desc:'매일 빵 1개와 허브 씨앗 2개 중 하나를 받습니다.'},
    irrigation:{name:'빗물 저장통',pic:'iron',price:90,cost:{timber:4,iron:2,stone:5},
      unlock:s=>s.stats.harvested>=6,goal:s=>`작물 수확 ${Math.min(6,s.stats.harvested)}/6`,desc:'맑은 아침마다 자라는 작물에 자동으로 물을 줍니다. 밭 순서대로 최대 8칸입니다.'},
    terrace:{name:'다과회 테라스',pic:'gift',price:110,cost:{rose:2,strawberry:2,timber:4},
      unlock:s=>count(s)>=2&&favors(s)>=2,goal:s=>`시설 ${Math.min(2,count(s))}/2 · 부탁 ${Math.min(2,favors(s))}/2`,desc:'매주 뒤뜰에서 다과회를 열 수 있습니다. 전원 친밀도 +3, £192와 다음 주 우대 작물 씨앗 5개를 받습니다.'}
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
      text=p.name+' 설치 완료';record(s,text,p.desc);
    }else if(key==='bread'||key==='herb_seed'){
      if(!e.pantry||e.supplied===s.day)return fail('오늘은 더 받을 수 없습니다.');
      const n=key==='bread'?1:2;
      if(!F.addItem(s,key,n))return fail('가방에 빈자리를 만든 뒤 다시 받으세요.');
      e.supplied=s.day;text=`${F.ITEMS[key].name} ${n}개를 받았습니다.`;
    }else if(key==='party'){
      if(!e.terrace||s.mapId!=='garden'||e.teaWeek===week(s))return fail('다과회는 매주 한 번 뒤뜰에서 열 수 있습니다.');
      if(!enough(s,menu(s)))return fail('이번 주 다과를 준비하세요.');
      pay(s,menu(s));e.teaWeek=week(s);
      for(const id of Object.keys(F.NPC_NAMES))window.GardenContent?.relBonus?.(s,id,1);s.relationships[id]=Math.min(100,(+s.relationships[id]||0)+1);
      s.gold+=192;s.stats.earned+=192;
      const gift=F.receiveItems(s,{[F.featuredCrop(s,1)+'_seed']:5});
      text=`전원 친밀도 +3 · £192 · ${F.ITEMS[F.featuredCrop(s,1)+'_seed'].name} 5개${gift.text?' · '+gift.text:''}`;record(s,'뒤뜰 다과회',text);
      dialogue=week(s)%2?['빵이 한 조각도 안 남았군.','피니안|바르도 씨가 잼 맛을 좀 본다고 하시더니…….','그럼 그 접시도 직접 치우라고 전해. 내 몫은 미리 덜어 뒀겠지?']:['오늘은 차 향이 좀 다르군.','피니안|네! 아침에 제가 딴 허브를 조금 넣어 봤어요.','그래? 그럼 그 허브는 뽑아 버리지 마. 내일도 마실 테니까.'];
    }else return fail('사용할 수 없는 기능입니다.');
    s.estate=e;F.save(s);return {ok:true,text,dialogue};
  }
  function notice(s,icon){
    const id=F.featuredCrop(s),next=F.featuredCrop(s,1);
    return `<div class="market-band">${icon(id)}<div><b>이번 주 ${F.ITEMS[id].name} · ${coin(F.shippingPrice(s,id))}</b> <span>출하가 1.5배</span><br>오늘 포함 ${7-(s.day-1)%7}일 남음 · 다음 주 ${F.ITEMS[next].name}</div></div>`;
  }
  function overview(s,icon=()=>''){
    const e=s.estate||{},garden=s.mapId==='garden';
    const btn=(key,label,ready)=>`<button class="small-btn" data-estate="${key}" ${ready?'':'disabled'}>${label}</button>`;
    const costs=cost=>`<div class="project-cost">${Object.entries(cost).map(([id,n])=>`<span class="${(s.inventory[id]||0)<n?'short':''}">${icon(id)}${F.ITEMS[id].name} ${s.inventory[id]||0}/${n}</span>`).join('')}</div>`;
    const controls=id=>{
      if(id==='cart')return btn('ship',garden?'출하 상자 열기':'뒤뜰에서 이용',garden);
      if(id==='pantry')return e.supplied===s.day?'오늘 배급 완료':btn('bread','빵 1개',home(s))+btn('herb_seed','허브 씨앗 2개',home(s));
      if(id==='terrace')return e.teaWeek===week(s)?'이번 주 다과회 완료':costs(menu(s))+btn('party',garden?'다과회 열기':'뒤뜰에서 개최',garden&&enough(s,menu(s)));
      return '매일 아침 자동 급수';
    };
    return notice(s,icon)+`<div class="project-info"><b>시설 ${count(s)}/4 · 부탁 완료 ${favors(s)}건 · ${coin(s.gold)}</b>${!home(s)?'저택과 뒤뜰에서 이용할 수 있습니다.':(s.visited?.hall3||s.mapId==='hall3')?btn('bed','내 방에서 쉬기',true):'저택 3층에 다녀오면 여기서도 잠들 수 있습니다.'}</div>
    <div class="project-list">${Object.entries(plans).map(([id,p])=>{
      const done=e[id],ready=p.unlock(s);
      return `<section class="project-card ${done?'installed':''}"><h3>${icon(p.pic)}${p.name}<small>${done?'설치 완료':coin(p.price)}</small></h3><p>${p.desc}</p>
      <div>${done?controls(id):costs(p.cost)+btn(id,ready?'설치하기':p.goal(s),home(s)&&ready&&s.gold>=p.price&&enough(s,p.cost))}</div></section>`;
    }).join('')}</div>`;
  }
  window.EstateLife={act,notice,overview};
})();
