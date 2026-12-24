(function () {
  'use strict';
  const F = window.FarmModel, $ = id => document.getElementById(id), T = F.TILE;
  const names = F.NPC_NAMES;
  // 손님 대화를 쓰는 사람: 사용인(Household)으로 옮긴 스네이크는 빠진다.
  const guestOnly = npc => !!window.GardenContent?.GUESTS?.[npc] && !(window.Household?.ids?.() || []).includes(npc);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const iconPaths = {
    leaf:'<path d="M5 18C2 7 10 3 21 3c0 11-5 17-16 15Z"/><path d="m3 22 12-13"/>',
    hoe:'<path d="m6 22 9-16M9 3l11 5M8 3l-3 5 4 2 4-5"/>',
    water:'<path d="M7 10h10v11H7zM17 13l4-4 2 2-6 7M7 12H4a3 3 0 0 1 0-6h4M10 10V6h6v4M20 18l1 3M23 16v3"/>',
    seed:'<path d="M7 12h11l2 10H5zM12 12V5M12 8C5 9 4 4 5 3c5-1 8 2 7 5ZM12 7c1-5 5-6 8-5 0 4-3 7-8 5Z"/>',
    hand:'<path d="M7 12V6a2 2 0 0 1 4 0v5-7a2 2 0 0 1 4 0v7-5a2 2 0 0 1 4 0v7-3a2 2 0 0 1 4 0v7c0 6-5 8-9 7L4 16a2 2 0 0 1 3-3l3 3"/>',
    bread:'<path d="M4 12C0 5 6 2 12 2s12 3 8 10v9H4ZM8 7l2 4M13 6l2 4"/>',
    bag:'<path d="M5 7h14l2 15H3ZM8 7V5a4 4 0 0 1 8 0v2M7 14h10v5H7z"/>',
    book:'<path d="M3 3h7l2 2 2-2h7v17h-7l-2 2-2-2H3ZM12 5v17M6 8h3M15 8h3M6 12h3M15 12h3"/>',
    map:'<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17"/>',
    sound:'<path d="M3 9h4l6-5v16l-6-5H3ZM17 8c3 2 3 6 0 8M20 5c5 4 5 10 0 14"/>',
    mute:'<path d="M3 9h4l6-5v16l-6-5H3ZM17 9l6 6M23 9l-6 6"/>',
    settings:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
    save:'<path d="M4 3h15l4 4v16H3V3h1ZM7 3v7h12V3M7 23V14h12v9M15 5v3"/>',
    sword:'<path d="m5 21 4-5m-3-3 5 5m-3-3L18 3l4-1-1 4-11 11"/>',
    turnip:'<path d="M6 11c-4 6 4 10 6 12 3-3 11-7 6-12-3-3-9-3-12 0ZM12 9C6 8 5 3 6 2c5 0 7 3 6 7ZM12 9c0-6 6-8 9-6-1 4-5 6-9 6Z"/>',
    carrot:'<path d="m6 10 8 3-8 10c-3 1-3-2-2-5ZM12 11l3-8M15 12l6-6M8 9 7 3M7 15l3 2"/>',
    potato:'<path d="M8 4c6-5 15 2 14 8-1 6-5 11-12 10C0 21 0 9 8 4Z"/><path d="m7 9 1 1m7-3 1 1m-4 7 1 1m5 2 1 1"/>',
    strawberry:'<path d="M4 10c-1 7 8 14 8 14s10-8 8-14c-2-4-5-4-8-2-3-2-6-2-8 2ZM12 8V2M12 7 5 3M12 7l7-4M8 12v1M16 12v1M12 16v1"/>',
    rose:'<path d="M12 22V11m0 8 6-3M12 17l-5-3M12 3c-6-5-11 3-6 7 1 5 10 5 12 0 5-5 0-12-6-7ZM8 7c1-4 8-2 6 2-3 2-5-1-3-2"/>',
    timber:'<path d="m5 5 12-3 5 12-12 8Z"/><ellipse cx="7" cy="14" rx="4" ry="8" transform="rotate(-25 7 14)"/><path d="m10 8 10-3m-7 8 8-3"/>',
    stone:'<path d="m3 8 8-5 8 3 4 11-5 5H7l-5-7ZM3 8l10 3 6-5M13 11l5 11M13 11 7 22"/>',
    iron:'<path d="m3 9 6-6h10l4 14-5 5H4ZM3 9h13l3-6M16 9l2 13"/>',
    soup:'<path d="M2 11h20c0 7-4 11-10 11S2 18 2 11ZM7 3c-3 3 3 3 0 6M12 2c-3 3 3 3 0 6M17 3c-3 3 3 3 0 6M5 22h14"/>',
    tea:'<path d="M3 8h14v10c0 5-14 5-14 0ZM17 9h3c5 0 5 7-3 7M5 23h12M7 2c-2 2 2 3 0 4M12 1c-2 2 2 3 0 4"/>',
    jam:'<path d="M5 7h14v15H5ZM6 2h12v5H6ZM8 11h8v7H8z"/>',
    lunch:'<rect x="2" y="5" width="21" height="17" rx="3"/><path d="M2 10h21M14 10v12M5 15h6M5 18h6M17 14v5"/>',
    star:'<path d="m12 2 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z"/>'
  };
  // Items added before their pixel art exists fall back to their emoji instead of a generic leaf.
  const icon = id => !iconPaths[id] && F.ITEMS[id]?.icon && (F.ITEMS[id].type !== 'seed' || F.ITEMS[id].field) ? `<span class="emoji-icon" aria-hidden="true">${F.ITEMS[id].icon}</span>` : `<svg viewBox="0 0 26 26" aria-hidden="true">${iconPaths[id] || iconPaths.leaf}</svg>`;
  const artIndex={hoe:0,water:1,seed:2,hand:3,food:4,bread:4,turnip:5,carrot:6,strawberry:7,potato:8,herb:9,rose:10,bag:11};
  const orchardIcons={apple:0,pear:1,apple_sapling:2,pear_sapling:3};
  const goodsIndex={fiber:0,timber:1,stone:2,iron:3,soup:4,tea:5,lunch:6,jam:7,gift:8};
  const artIcon = id => {const extra=window.GardenContent?.ART?.[id];if(extra)return `<span class="item-art content-art" aria-hidden="true" style="background-image:url('assets/${extra.file}?v=7');background-size:${extra.size||(extra.sheet?'200% 200%':'100% 100%')};background-position:${extra.pos||'0 0'}"></span>`;if(orchardIcons[id]!=null){const p=orchardIcons[id];return `<span class="item-art orchard-items" aria-hidden="true" style="background-position:${p%2*100}% ${Math.floor(p/2)*100}%"></span>`;}const g=goodsIndex[id];if(g!=null)return `<span class="item-art estate-goods" aria-hidden="true" style="background-position:${(g%3)*50}% ${Math.floor(g/3)*50}%"></span>`;const i=artIndex[id];return i===undefined?icon(id):`<span class="item-art" aria-hidden="true" style="background-position:${(i%4)*100/3}% ${Math.floor(i/4)*50}%"></span>`;};
  // 특상품은 원래 아이콘에 별을 얹는다.
  const itemIcon = id => id.endsWith('_gold') && F.ITEMS[id]?.gold ? `<span class="prime-wrap gold">${itemIconBase(id.slice(0,-5))}<b class="prime-star" aria-label="최상품">${artIcon("prime_star")}</b></span>` : id.endsWith('_prime') && F.ITEMS[id] ? `<span class="prime-wrap">${itemIconBase(id.slice(0,-6))}<b class="prime-star" aria-label="특상품">${artIcon("prime_star")}</b></span>` : itemIconBase(id);
  window.itemIcon = id => itemIcon(id);
  const itemIconBase = id => id.endsWith('_seed') && window.GardenContent?.ART?.[id] ? artIcon(id) : id.endsWith('_seed') ? `<span class="seed-packet">${artIcon('seed')}${artIcon(F.ITEMS[id]?.crop)}</span>` : artIcon(id);
  const tools = [
    {id:'hoe',name:'괭이',key:'1',icon:'hoe',desc:'좌클릭 / C · 빈 밭 경작'},
    {id:'water',name:'물뿌리개',key:'2',icon:'water',desc:'좌클릭 / C · 물 주기 | 물가에서 우클릭 / X · 물 긷기'},
    {id:'seed',name:'씨앗',key:'3',icon:'seed',desc:'좌클릭 / C · 선택한 씨앗 심기'},
    {id:'hand',name:'목장갑',key:'4',icon:'hand',desc:'좌클릭 / C · 공격 | 우클릭 / X · 수확'},
    {id:'food',name:'음식',key:'5',icon:'bread',desc:'우클릭 / X · 먹기'},
    ...Array.from({length:F.QUICK_COUNT},(_,i)=>({id:'quick'+i,name:'빈 칸',key:String(i+6),icon:'',desc:'가방에서 원하는 물건을 등록하세요.'}))
  ];
  // 단축칸 순서: hotOrder()[자리] = 칸 번호(tools의 인덱스). keyOf(칸)은 그 칸이 놓인 숫자키.
  const hotOrder=()=>{const o=S.hotbarOrder,n=tools.length;if(Array.isArray(o)&&o.length===n&&[...o].sort((a,b)=>a-b).every((v,i)=>v===i))return o;return S.hotbarOrder=tools.map((_,i)=>i);};
  const keyOf=i=>hotOrder().indexOf(i)+1;
  let S = F.newGame(), started = false, tool = 'hoe', selectedSlot = 0, seed = 'turnip_seed', renderer;
  let modalType = '', modalTab = '', dialogue = null, transition = false, keys = {}, enemies = [], npcs = [], effects = [], projectiles = [];
  let lastPaintKey='',nearbyMap='',nearbyObjects=[],nearbyPortals=[];
  let lastFrame = 0, tick = 0, hudTick = 0, miniTick = 0, miniDirty = true, saveTick = 0, cooldown = 0, dodgeCooldown = 0, dodgeTime = 0, heavyCooldown = 0, invincible = 0, shake = 0, walkTime = 0, actionCooldown = 0;
  let hitStop = 0, combo = 0, comboT = 0, perfectT = 0;   // 전투 손맛: 타격 정지 · 연타 · 완벽 회피
  let joystick = {x:0,y:0}, mouseHeld = false, wheelTick = 0, lastQuestReady = '', defeatPending = false;
  function readSetting(key){
    try {
      const value=localStorage.getItem(key);
      if(value!==null && ['phantomhive-sound','phantomhive-music','phantomhive-effects','garden-compact','garden-click-effects'].includes(key) && !['on','off'].includes(value)){
        localStorage.removeItem(key);return null;
      }
      return value;
    } catch(_){return null;}
  }
  function storeSetting(key,value){try{localStorage.setItem(key,value);}catch(_){toast('설정은 이번 플레이에만 적용됩니다. 브라우저 저장 공간에 접근할 수 없습니다.','error');}}
  const pcGraphics = window.FinnyDesktop === true;
  const PRESENTATION_KEY = pcGraphics && window.location.protocol!=='finny:' ? 'finny-pc-presentation' : 'phantomhive-garden-b-presentation';
  const presentationDefaults = {version:5,fps:60,autoQuality:true,edgeBlur:pcGraphics?'strong':'off',perspective:pcGraphics,lighting:true,quality:'standard',atmosphere:'garden',zoom:1};
  // 화면 확대: 스타듀밸리처럼 75%~200%. 화면 크기에 맞춘 기본 배율에 곱한다.
  const ZOOM_MIN=.75,ZOOM_MAX=2,zoomValue=v=>{const n=Math.round((+v||1)*20)/20;return Math.max(ZOOM_MIN,Math.min(ZOOM_MAX,n));};
  const presentation = (()=>{
    const raw = readSetting(PRESENTATION_KEY);
    let value = {};
    try {
      const parsed = raw && raw.length <= 4096 ? JSON.parse(raw) : null;
      if(parsed && typeof parsed==='object' && !Array.isArray(parsed)) value=parsed;
    } catch (_) {}
    if (!Number.isInteger(value.version)) value.version=0;
    // Start the new top-down view once, including users of the old default.
    // Preserve the optional lens preference for explicit F8 switches.
    const next={...presentationDefaults,
      fps:[0,30,60,120].includes(value.fps)?value.fps:60,
      autoQuality:value.autoQuality!==false,
      // 기본값: Windows판은 원근 보기(F8)와 빛 효과를 켜고, 웹판은 둘 다 끈다. 예전 설정(버전 3 이하)은 한 번 이 기본값으로 맞추고, 그 뒤에 고른 값은 그대로 둔다.
      perspective:value.version>=4 ? value.perspective===true : pcGraphics,
      // 화면 효과 세 가지(빛·그림자 / 2.5D 원근 / 가장자리 흐림)는 따로 켜고 끈다. 빛·그림자는 웹에서도 기본으로 켠다(버전 5에서 한 번).
      edgeBlur:value.version>=5&&['off','soft','strong'].includes(value.edgeBlur)?(value.edgeBlur==='off'?'off':'strong'):presentationDefaults.edgeBlur,
      lighting:value.version>=5 ? value.lighting!==false : true,quality:value.version>=4&&value.quality==='low'?'low':'standard',
      atmosphere:value.version>=2&&value.atmosphere==='frost'?'frost':'garden',zoom:zoomValue(Number.isFinite(value.zoom)?value.zoom:1)};
    if(raw!==JSON.stringify(next)){try{localStorage.setItem(PRESENTATION_KEY,JSON.stringify(next));}catch(_){}}
    return next;
  })();
  let performanceStage=0, sampleMs=0, sampleFrames=0;
  function applyPresentation(){
    const active={...presentation};
    if(performanceStage>=1)active.edgeBlur='off';   // 가장자리 흐림은 원근과 따로 켜고 끈다
    if(performanceStage>=2)active.quality='low';
    if(performanceStage===3)active.perspective=false;
    renderer?.setPresentation?.(active);
    document.body?.classList?.toggle('fx-light',!!active.lighting&&active.quality!=='low');   // 옥토패스식 색감(채도를 낮추고 대비·따뜻함을 더함)
    lastPaintKey='';
  }
  // Use a sustained moving average. A single map load or a 30 FPS cap
  // must never cause an automatic quality downgrade.
  function adaptToMovement(interval,moving){
    if(!presentation.autoQuality || interval<=0 || interval>1500 || (!moving && interval<90)){
      sampleMs=sampleFrames=0;return;
    }
    sampleMs+=interval;sampleFrames++;
    if(sampleMs<1800 || sampleFrames<5)return;
    const slow=sampleMs/sampleFrames>45;
    sampleMs=sampleFrames=0;
    if(!slow)return;
    if(!performanceStage && presentation.perspective && presentation.edgeBlur!=='off' && presentation.quality!=='low')performanceStage=1;
    else if(performanceStage<2 && presentation.quality!=='low')performanceStage=2;
    else if(performanceStage<3 && presentation.perspective){performanceStage=3;presentation.perspective=false;storeSetting(PRESENTATION_KEY,JSON.stringify(presentation));}   // 느린 기기: 탑뷰로 바꾸고 기억한다(F8로 다시 켤 수 있다)
    else return;
    applyPresentation();
    movementTiming.count=movementTiming.cursor=0;
    toast(['','이동 중 가장자리 흐림을 껐습니다.','이동이 느려 그림자와 화면 효과를 줄였습니다.','화면이 느려 도트 탑뷰로 바꿨습니다. F8로 원근 보기를 다시 켤 수 있습니다.'][performanceStage]);
  }
  function startSpringAppearance(){presentation.atmosphere='garden';applyPresentation();storeSetting(PRESENTATION_KEY,JSON.stringify(presentation));}
  function setPresentationOption(key){
    if(key==='perspective'||key==='lighting'){presentation[key]=!presentation[key];if(key==='perspective'&&presentation.perspective)performanceStage=0;}   // 직접 다시 켜면 자동 낮춤을 처음부터
    else if(key==='fps'){
      const rates=[30,60,120,0];
      presentation.fps=rates[(rates.indexOf(presentation.fps)+1)%rates.length];
      nextFrame=0;
    }
    else if(key==='autoQuality')presentation.autoQuality=!presentation.autoQuality;
    else if(key==='edgeBlur')presentation.edgeBlur=presentation.edgeBlur==='off'?'strong':'off';
    else if(key==='quality')presentation.quality=presentation.quality==='low'?'standard':'low';
    else if(key==='atmosphere')presentation.atmosphere=presentation.atmosphere==='frost'?'garden':'frost';
    else return;
    if(key!=='fps')performanceStage=0;
    sampleMs=sampleFrames=0;movementTiming.count=movementTiming.cursor=movementTiming.last=0;
    applyPresentation();sfx('tab');storeSetting(PRESENTATION_KEY,JSON.stringify(presentation));
    if(modalType==='view')openViewSettings();else if(modalType==='settings')openSettings();
    if(key==='perspective')toast(presentation.perspective?'원근 보기':'도트 탑뷰');
  }
  function setZoom(v,quiet=false){
    const z=zoomValue(v);if(z===presentation.zoom)return;
    presentation.zoom=z;applyPresentation();storeSetting(PRESENTATION_KEY,JSON.stringify(presentation));
    for(const id of ['zoomRange','viewZoomRange']){const el=$(id);if(el)el.value=Math.round(z*100);}
    for(const id of ['zoomValue','viewZoomValue']){const el=$(id);if(el)el.textContent=Math.round(z*100)+'%';}
    if(!quiet){   // 연달아 눌러도 알림 하나에서 숫자만 바뀐다
      let badge=$('zoomBadge');
      if(!badge){badge=document.createElement('div');badge.id='zoomBadge';badge.className='toast';Object.assign(badge.style,{position:'fixed',left:'50%',top:'86px',transform:'translateX(-50%)',zIndex:60,pointerEvents:'none',transition:'opacity .25s'});document.body.append(badge);}
      badge.textContent=`화면 확대 ${Math.round(z*100)}%`;badge.style.opacity='1';
      clearTimeout(setZoom.timer);setZoom.timer=setTimeout(()=>{badge.style.opacity='0';},900);
    }
  }
  document.addEventListener('input',e=>{const el=e.target;if(el?.id==='zoomRange'||el?.id==='viewZoomRange')setZoom(el.value/100,true);});
  const zoomControl=id=>`<span class="volume-control"><input type="range" id="${id}Range" min="${ZOOM_MIN*100}" max="${ZOOM_MAX*100}" step="5" value="${Math.round(presentation.zoom*100)}" aria-label="화면 확대"><output id="${id}Value">${Math.round(presentation.zoom*100)}%</output></span>`;
  let soundOn = readSetting('phantomhive-sound') !== 'off', musicOn = readSetting('phantomhive-music') !== 'off', audioContext;
  let effectsOn = readSetting('phantomhive-effects') !== 'off', effectBus, rustleBuffer, wakingAudio;
  let compactHUD = readSetting('garden-compact')==='on';
  function showCompact(value){
    compactHUD=value;
    $('hud').classList.toggle('compact',value);
    $('hudMode').setAttribute('aria-pressed',String(value));
    $('hudMode').setAttribute('aria-label',value?'기본 화면으로 전환':'간편 화면으로 전환');
    $('hudMode').title=value?'기본 화면 (H)':'간편 화면 (H)';
  }
  showCompact(compactHUD);
  $('hudMode').onclick=()=>{
    showCompact(!compactHUD);storeSetting('garden-compact',compactHUD?'on':'off');sfx('tab');focusWorld();
  };
  let targetMarkers = true, mapBannerTimer = 0;
  let gameSession = 0, saveMenuMode = 'load', pendingSaveAction = null, pendingImport = null, importReadToken = 0, saveStatusTimer = 0;
  let moveOrder = [], pendingTool = null, pendingInteraction = null, interactionCooldown = 0, lastToolTarget = '', lastInteractionTarget = '', wheelAmount = 0;
  const hudCache = Object.create(null);
  // Keep a bounded record of moving frames. It is displayed only in settings,
  // and is never saved or sent anywhere.
  const movementTiming = { intervals:new Float32Array(180), work:new Float32Array(180), floor:new Float32Array(180), scene:new Float32Array(180), focus:new Float32Array(180), count:0, cursor:0, last:0 };
  function recordMovingFrame(time,cost,moving){
    const p=movementTiming,interval=time-p.last;
    if(moving&&p.last&&interval>0&&interval<1000){p.intervals[p.cursor]=interval;p.work[p.cursor]=cost;for(const key of ['floor','scene','focus'])p[key][p.cursor]=renderer?.frameTimings?.[key]||0;p.cursor=(p.cursor+1)%180;p.count=Math.min(180,p.count+1);}
    p.last=moving?time:0;
  }
  function performanceInfo(){
    const p=movementTiming;
    const mode=['사용자 설정','자동 조정 · 가장자리 흐림 끔','자동 경량 · 그림자 축소','자동 경량 · 평면 화면'][performanceStage];
    if(p.count<12)return '<details class="performance-info"><summary>성능 정보</summary><p>'+mode+' · 잠시 이동한 뒤 열면 최근 이동 구간의 측정값을 볼 수 있습니다.</p></details>';
    let interval=0,work=0,floor=0,scene=0,focus=0;const sorted=[];
    for(let i=0;i<p.count;i++){interval+=p.intervals[i];work+=p.work[i];floor+=p.floor[i];scene+=p.scene[i];focus+=p.focus[i];sorted.push(p.intervals[i]);}sorted.sort((a,b)=>a-b);
    return `<details class="performance-info"><summary>성능 정보</summary><p>${mode} · 최근 이동 ${p.count}프레임 · 평균 <b>${Math.round(1000*p.count/interval)} FPS</b><br>평균 프레임 간격 ${(interval/p.count).toFixed(1)} ms · 느린 구간 ${sorted[Math.floor((p.count-1)*.95)].toFixed(1)} ms<br>게임 계산·그리기 명령 평균 ${(work/p.count).toFixed(1)} ms<br>바닥 ${(floor/p.count).toFixed(1)} ms · 인물과 사물 ${(scene/p.count).toFixed(1)} ms · 가장자리 흐림 ${(focus/p.count).toFixed(1)} ms</p><small>이 브라우저에서 측정한 값입니다. 그리기 명령 처리 시간입니다. 브라우저 합성과 GPU 작업 완료 시간은 포함하지 않습니다.</small></details>`;
  }
  function hudText(id,value){const v=String(value);if(hudCache[id]!==v){$(id).textContent=v;hudCache[id]=v;}}
  function hudHTML(id,value){if(hudCache[id]!==value){$(id).innerHTML=value;hudCache[id]=value;}}
  function hudWidth(id,value){const key=id+':width';if(hudCache[key]!==value){$(id).style.width=value;hudCache[key]=value;}}
  function focusWorld(){$('world').focus({preventScroll:true});}
  function clearInput(){stopFootsteps();field?.reset();keys={};moveOrder=[];joystick={x:0,y:0};mouseHeld=false;pendingTool=null;pendingInteraction=null;lastToolTarget='';lastInteractionTarget='';interactionCooldown=0;wheelAmount=0;}
  const DIR = {down:{x:0,y:1},up:{x:0,y:-1},left:{x:-1,y:0},right:{x:1,y:0}};
  const MOVE_KEYS = {KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
  const paused = () => window.finnyPaused || !started || !!modalType || !!dialogue || transition || !!$('endingCard') || document.hidden;
  const map = () => F.MAPS[S.mapId];
  const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  const titleMusicFile = 'Stardew Valley Overture - ConcernedApe.mp3';
  const musicRoot = 'https://pub-2014991631204bdcaab8d992af01f641.r2.dev/';
  const manorMusicFile = 'Suikoden Tierkreis EXTRA OST - Disc 1 - 2   Frontier Hamlet - Super Sonic 2.mp3';
  const seasonalMusicFiles = [
    ['Spring-_It_s-A-Big-World-Outside_.mp3', 'Spring-_The-Valley-Comes-Alive_.mp3', 'Spring-_Wild-Horseradish-Jam_.mp3'],
    ['Summer (Tropicala).mp3', 'Summer-_Nature_s-Crescendo_.mp3', 'Summer-_The-Sun-Can-Bend-An-Orange-Sky_.mp3'],
    ['Fall-_The-Smell-of-Mushroom_.mp3', 'Fall-_Raven_s-Descent_.mp3', 'Fall-_Ghost-Synth_.mp3'],
    ['Winter (Ancient).mp3', 'Winter-_Nocturne-Of-Ice_.mp3']
  ];
  const newMusicSeed = () => Math.floor(Math.random() * 4294967296);
  // 기존 슬롯은 처음부터 같은 곡을 복원할 수 있게 기기의 공통 난수값으로 시작한다.
  let legacyMusicSeed;
  function initMusicSeed(state){
    if(Number.isInteger(state.musicSeed))return;
    if(legacyMusicSeed===undefined){
      const key='finny-piano-seed', value=readSetting(key);
      legacyMusicSeed=value===null?newMusicSeed():Number(value)>>>0;
      if(value===null)try{localStorage.setItem(key,String(legacyMusicSeed));}catch(_){}
    }
    state.musicSeed=legacyMusicSeed;
  }
  // 저장된 난수값으로 계절별 재생 순서를 복원한다. 축제 전용 음악은 순서에서 뺀다.
  let musicDay;
  function seasonalMusic(state){
    const {day,musicSeed}=state;
    if(musicDay?.day===day && musicDay.seed===musicSeed)return musicDay.file;
    const season=F.getSeason(state), tracks=seasonalMusicFiles[season.index];
    let n=musicSeed ^ Math.imul(day-season.day,0x9e3779b1);
    const pick=count=>{
      n=(Math.imul(n,1664525)+1013904223)>>>0;
      return Math.floor(n/4294967296*count);
    };
    const festivals=window.GardenContent?.FESTIVALS || [];
    const priorFestivals=festivals.filter(f=>f.season===season.index && f.day<season.day).length;
    const turns=season.day-priorFestivals;
    let previous, remaining=[];
    for(let d=0;d<turns;d++){
      if(!remaining.length)remaining=tracks.slice();
      // 새 묶음의 첫 곡으로 직전 곡을 뽑지 않되, 나머지 순서에는 포함한다.
      const skip=remaining.length>1 ? remaining.indexOf(previous) : -1;
      const i=pick(remaining.length-(skip>=0?1:0));
      previous=remaining.splice(skip>=0 && i>=skip ? i+1 : i,1)[0];
    }
    musicDay={day,seed:musicSeed,file:previous};
    return musicDay.file;
  }
  const characterMusic = {
    soma: 'Suikoden Tierkreis EXTRA OST - Disc 1 - 4 Intentions of the Imperial Family.m4a',
    agni: 'Suikoden Tierkreis OST - D1 - 18. Janamu Sorcery Empire.m4a',
    snake: 'Suikoden Tierkreis OST - D1 - 22. Village in the Mountains.m4a',
    meyrin: "https://pub-2014991631204bdcaab8d992af01f641.r2.dev/character/LaTale%20Music%20-%20Ancient%20Forest%20(%EA%B3%A0%EB%AA%A9%EB%82%98%EB%AC%B4%20%EC%88%B2)%20-%20Girl's%20Heart%20(%E5%B0%91%E5%A5%B3%E5%BF%83)%20(%EC%86%8C%EB%85%80%EC%8B%AC).m4a",
    bard: 'Suikoden Tierkreis EXTRA OST - Disc 1 - 3 Wandering Caravan(1).m4a',
    tanaka: "https://pub-2014991631204bdcaab8d992af01f641.r2.dev/character/LaTale%20Music%20-%20Cherry%20Lake%20(%EB%B2%9A%EB%82%98%EB%AC%B4%20%ED%98%B8%EC%88%AB%EA%B0%80)%20-%20AKAI%20ITO.m4a",
    sebastian: 'LaTale Music - The Tallest Tree - Mob Theme.m4a',
    ciel: "https://pub-2014991631204bdcaab8d992af01f641.r2.dev/character/LaTale%20Music%20-%20Cash%20Shop%20(%EC%BA%90%EC%89%AC%EC%83%B5)%20-%20Dear%2C%20HyeJin.m4a",
    lizzy: 'Suikoden Tierkreis OST - D1 - 25. The People of the Sea.m4a',
    frances: "Suikoden Tierkreis OST - D1 - 24. Porpoise's Home.m4a",
    edward: 'Suikoden Tierkreis OST - D3 - 03. Commerce and the Merchant.m4a',
    lau: 'lau-shop.mp3',
    nina: 'https://pub-c0954cee5b6a4971833a3b23234b92ba.r2.dev/Suikoden%20Tierkreis%20OST%20-%20D3%20-%2004.%20The%20Married%20Moana%20-%20Skytherius.mp3',
    grey: 'Suikoden Tierkreis OST - D2 - 10. Falamon Castle.m4a',
    phipps: 'Suikoden Tierkreis OST - D2 - 11. Nation of Falamon.m4a'
  };
  const manorTracks = ['piano/'+manorMusicFile,'character/Suikoden Tierkreis OST - D1 - 15. The Fort Where the Stars Gather.m4a'];
  const cookingTrack = 'Sandwich Making Theme Pokemon Scarlet & Violet MusicSoundtrackOST.m4a';
  const festivalTrack = 'character/Suikoden Tierkreis OST - D2 - 02. Shining Castle of Dying Wishes.m4a';
  const unavailableScenes = new Set();
  function dailyManorMusic({day,musicSeed}){
    // Select once per game date without depending on when the player enters.
    let roll=(musicSeed ^ Math.imul(day,0x9e3779b1))>>>0;
    roll=Math.imul(roll^(roll>>>16),0x85ebca6b);
    const preferred=manorTracks[((roll^(roll>>>13))>>>0)%manorTracks.length];
    if(!unavailableScenes.has(preferred))return preferred;
    return manorTracks.find(track=>!unavailableScenes.has(track))||preferred;
  }
  function musicPath(){
    if(!started)return titleMusicFile;
    if($('endingCard'))return 'Wedding Celebration - ConcernedApe.mp3';
    if(dialogue?.tutorialMusic)return 'piano/'+seasonalMusic(S);
    const area=map();
    if(area.ground==='forest')return 'In the Deep Woods - ConcernedApe.mp3';
    if(window.GardenContent?.festivalToday?.(S) && !unavailableScenes.has(festivalTrack))return festivalTrack;
    if(area.interior)return dailyManorMusic(S);
    return 'piano/'+seasonalMusic(S);
  }
  // Keep recent songs ready for a round trip. Older songs need only a timestamp.
  const musicTracks = new Map(), musicPositions = new Map();
  const MUSIC_CACHE_SIZE = 6;
  let playingMusic = null, musicRequest = null;
  const MUSIC_VOLUME_KEY='finny-music-volume';
  const savedMusicVolume=()=>{try{const raw=localStorage.getItem(MUSIC_VOLUME_KEY),v=Number(raw);
    const volume=raw?.trim() && Number.isFinite(v)?Math.max(0,Math.min(1,v)):0.45;
    if(raw!==null && raw!==String(volume))try{localStorage.setItem(MUSIC_VOLUME_KEY,String(volume));}catch{}
    return volume;}catch{return 0.45;}};
  let musicVolume=savedMusicVolume();
  // 곡마다 소리 크기 보정: 요리 음악은 녹음이 작아서 1.6배(배경 음악 크기를 넘지 않게 최대 1).
  const volFor=url=>Math.min(1,musicVolume*(String(url).includes(encodeURIComponent(cookingTrack).slice(0,20))||String(url).includes('Sandwich')?1.6:1));
  document.addEventListener('input',e=>{
    const el=e.target;if(!el||el.id!=='musicVolume')return;
    const v=Math.max(0,Math.min(1,el.value/100));
    musicVolume=v;
    for(const [url,track] of musicTracks)track.volume=volFor(url);
    try{localStorage.setItem(MUSIC_VOLUME_KEY,String(v));}catch{}
    const out=$('musicVolumeValue');if(out)out.textContent=Math.round(v*100)+'%';
  });
  const musicNotice = $('musicNotice');
  let conversationMusic = null, cookingMusicFailed = false;
  function startConversationMusic(npc){
    if(conversationMusic?.npc!==npc)conversationMusic={npc};
  }
  function musicStatus(message){
    musicNotice.textContent = message;
    musicNotice.hidden = !message;
  }
  function musicAllowed(){ return soundOn && musicOn && !document.hidden && !window.finnyPaused; }
  function musicURL(scene, folder=''){
    return scene.startsWith('https://') ? scene : musicRoot+folder+scene.split('/').map(encodeURIComponent).join('/');
  }
  // 곡이 바뀔 때 앞 곡은 천천히 줄이고 새 곡은 천천히 키운다(약 1.2초).
  const FADE_MS=700, fades=new Map();   // 줄이기 0.7초 → 키우기 0.7초
  function fadeTrack(track,url,dir,done){
    if(typeof setInterval!=='function'||typeof performance==='undefined'){track.volume=dir>0?volFor(url):0;done?.();return;}   // 시험 환경: 바로
    clearInterval(fades.get(track));
    const start=performance.now(),from=track.volume;
    const id=setInterval(()=>{
      const t=Math.min(1,(performance.now()-start)/FADE_MS),goal=dir>0?volFor(url):0;
      track.volume=Math.max(0,Math.min(1,from+(goal-from)*t));
      if(t>=1){clearInterval(id);fades.delete(track);done?.();}
    },40);
    fades.set(track,id);
  }
  function trackFor(url){
    let track=musicTracks.get(url);
    if(track){
      musicTracks.delete(url);
    }else{
      if(musicTracks.size>=MUSIC_CACHE_SIZE){
        for(const [key,old] of musicTracks){
          if(old===playingMusic)continue;
          musicTracks.delete(key);
          if(!old.ended && old.currentTime>0)musicPositions.set(key,old.currentTime);
          else musicPositions.delete(key);
          old.removeAttribute('src');
          old.load();
          break;
        }
      }
      track=new Audio();
      track.volume=volFor(url);
      track.addEventListener('error',()=>{
        if(track.error && track===musicRequest?.track)musicFailed(musicRequest);
      });
      track.src=url;
      const position=musicPositions.get(url);
      if(position)track.currentTime=position;
    }
    musicTracks.set(url,track);
    return track;
  }
  function musicFailed(request){
    if(request!==musicRequest || window.navigator?.onLine===false)return;
    const {scene,theme,cooking}=request, context=conversationMusic||dialogue;
    if(cooking)cookingMusicFailed=true;
    else if(theme && context)context.failedTheme=theme;
    else if(scene===festivalTrack || (manorTracks.includes(scene) && manorTracks.some(track=>track!==scene&&!unavailableScenes.has(track)))){
      unavailableScenes.add(scene);
    }else{
      musicStatus('음악을 불러오지 못했습니다. 화면을 누르면 다시 시도합니다.');
      return;
    }
    syncMusic();
  }
  function syncMusic(event){
    if(!dialogue&&!modalType)conversationMusic=null;
    if(modalType!=='cook')cookingMusicFailed=false;
    if(!musicAllowed()){
      musicRequest=playingMusic=null;
      for(const track of musicTracks.values())track.pause();
      musicStatus('');return;
    }
    // The game and local effects stay available without the remote soundtrack.
    if(window.navigator?.onLine===false){
      musicStatus('');
      return;
    }
    const speaker=conversationMusic?.npc??dialogue?.cast;
    const quietTutorial=dialogue?.tutorialMusic || dialogue?.noTheme || conversationMusic?.noTheme || (speaker==='sebastian' && !!window.GardenTutorial?.guiding?.(S));   // 세바스찬의 사흘 안내가 끝나면(응접실 꽃 안내까지 들으면) 테마곡을 튼다
    const file=started && !$('endingCard') && !quietTutorial ? characterMusic[speaker] : null;
    const requested=file ? musicURL(file,'character/') : '';
    const context=conversationMusic||dialogue;
    // A temporary download failure must not mute the rest of a conversation.
    // Retry once on the next trusted gesture, never in the error callback.
    if(requested && event?.isTrusted && context?.failedTheme===requested && context.retriedTheme!==requested){
      context.retriedTheme=requested;
      delete context.failedTheme;
    }
    const theme=requested===context?.failedTheme ? '' : requested;
    const cooking=started && modalType==='cook' && !cookingMusicFailed;
    const scene=cooking ? cookingTrack : theme || musicPath();
    const url=musicURL(scene);
    const previous=musicRequest;
    if(previous?.url===url && !previous.track.paused && !previous.track.error)return;
    // Cancel only an unfinished handoff. A slow download must not silence the old song.
    if(previous && previous.track!==playingMusic)previous.track.pause();
    const track=trackFor(url);
    track.loop=true;
    const request=musicRequest={url,track,scene,theme,cooking};
    if(track.error){
      if(previous?.url===url && !event?.isTrusted)return;
      const position=track.currentTime;
      track.load();
      if(position>0)track.currentTime=position;
    }
    musicStatus('');
    if(track===playingMusic && !track.paused){fadeTrack(track,url,1);return;}
    if(playingMusic && playingMusic!==track && !playingMusic.paused)track.volume=0;
    track.play().then(()=>{
      if(request!==musicRequest)return;
      const old=playingMusic;playingMusic=track;
      // 곡 바꾸기: 앞 곡을 먼저 천천히 끝까지 줄여 멈춘 뒤, 새 곡을 처음 자리에서 천천히 키운다(두 곡이 겹쳐 들리지 않게).
      if(old && old!==track){
        const oldUrl=[...musicTracks].find(([,t])=>t===old)?.[0],live=!old.paused,startAt=track.currentTime;
        if(live){
          track.volume=0;if(fades.has(track))clearInterval(fades.get(track));
          fadeTrack(old,oldUrl,-1,()=>{
            if(old!==playingMusic){old.pause();old.volume=volFor(oldUrl||'');}
            if(playingMusic!==track)return;
            try{if(Math.abs(track.currentTime-startAt)>.05)track.currentTime=startAt;}catch(_){}
            fadeTrack(track,url,1);
          });
        }else{old.pause();fadeTrack(track,url,1);}
      }
      musicStatus('');
    },error=>{
      if(request!==musicRequest || error.name==='AbortError')return;
      if(error.name==='NotAllowedError')musicStatus('화면을 누르면 음악이 시작됩니다.');
      else musicFailed(request);
    });
  }
  window.addEventListener?.('offline',()=>musicStatus(''));
  window.addEventListener?.('online',event=>{
    unavailableScenes.clear();cookingMusicFailed=false;
    const context=conversationMusic||dialogue;
    if(context){delete context.failedTheme;delete context.retriedTheme;}
    if(musicRequest?.track.error)musicRequest=null;
    syncMusic(event);
  });
  document.addEventListener('garden-ending-changed', syncMusic);
  document.addEventListener('click', syncMusic, true);
  document.addEventListener('keydown', syncMusic, true);
  function mixAudio(){
    syncMusic();
    if(audioContext) effectBus.gain.setTargetAtTime(soundOn&&effectsOn?1:0,audioContext.currentTime,.006);
  }
  // 모바일(특히 아이폰) 효과음: ① 무음 스위치가 Web Audio를 끄지 않게 재생 세션을 'playback'으로, ② 첫 터치(touchend·click) 안에서 오디오를 깨우고 빈 소리를 한 번 내서 잠금을 푼다.
  try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback';}catch(_){}
  let audioUnlocked=false;
  function unlockAudio(){
    if(audioUnlocked||!soundOn)return;
    if(!initAudio()||!audioContext)return;
    try{
      const b=audioContext.createBuffer(1,1,audioContext.sampleRate),src=audioContext.createBufferSource();
      src.buffer=b;src.connect(audioContext.destination);src.start(0);
      audioContext.resume?.().then(()=>{if(audioContext.state==='running')audioUnlocked=true;}).catch(()=>{});
      if(audioContext.state==='running')audioUnlocked=true;
    }catch(_){}
  }
  for(const ev of ['touchend','click','keydown'])document.addEventListener(ev,unlockAudio,{capture:true,passive:true});
  // 앱으로 돌아오면(다른 앱·잠금 화면 뒤) 다시 깨운다.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&audioContext&&audioContext.state!=='running'){audioUnlocked=false;}});
  function initAudio(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    // 첫 접속 때 수첩 자동 접기 등 스크립트가 누른 버튼으로 오디오가 재개를 기다리며 멈추지 않도록 한다.
    if(!Audio||!soundOn||(!effectsOn&&!musicOn)||(!audioContext&&window.navigator?.userActivation?.hasBeenActive===false))return false;
    try{
      if(!audioContext){
        audioContext=new Audio();
        effectBus=audioContext.createGain();
        effectBus.connect(audioContext.destination);
        rustleBuffer=audioContext.createBuffer(1,Math.ceil(audioContext.sampleRate*.24),audioContext.sampleRate);
        const samples=rustleBuffer.getChannelData(0);
        for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
        mixAudio();
      }
      if(!wakingAudio&&(audioContext.state==='suspended'||audioContext.state==='interrupted')){
        wakingAudio=audioContext.resume().catch(()=>{}).finally(()=>{wakingAudio=null;});
      }
      return true;
    }catch(_){return false;}
  }
  function envelope(node,bus,start,duration,volume,attack){
    const gain=audioContext.createGain();
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(volume,start+attack);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    node.connect(gain);gain.connect(bus);
  }
  function note(freq,duration,volume,delay=0,end=freq,type='sine',bus=effectBus){
    const osc=audioContext.createOscillator(), start=audioContext.currentTime+delay;
    osc.type=type;osc.frequency.setValueAtTime(freq,start);
    if(end!==freq)osc.frequency.exponentialRampToValueAtTime(end,start+duration*.6);
    envelope(osc,bus,start,duration,volume,.005);
    osc.start(start);osc.stop(start+duration+.006);
  }
  function rustle(cutoff,duration,volume,delay=0,bus=effectBus){
    const source=audioContext.createBufferSource(), filter=audioContext.createBiquadFilter();
    const start=audioContext.currentTime+delay;
    source.buffer=rustleBuffer;
    filter.type='lowpass';filter.frequency.setValueAtTime(cutoff,start);
    filter.frequency.exponentialRampToValueAtTime(cutoff*.34,start+duration);
    source.connect(filter);envelope(filter,bus,start,duration,volume,.009);
    source.start(start);source.stop(start+duration);
  }
  /* ===== 환경음 · 발소리 =====
     발밑 바닥 색으로 풀·돌길·흙·나무 마루·카펫·타일을 가려 발소리를 내고,
     비(밖은 또렷하게, 안은 창 너머로 먹먹하게)·새소리·풀벌레·숲 바람·실내 난롯불 소리를 깔아 둔다.
     모두 효과음 볼륨을 따르고, 배경 음악과는 따로 움직인다. */
  const amb={rain:null,patT:0,dripT:1,stepT:0,birdT:2,bugT:1,windT:4,fireT:1,surf:new Map(),key:''};
  function ambOK(){return soundOn&&effectsOn&&audioContext&&audioContext.state==='running'&&!document.hidden;}
  function classify(r,g,b,inside){
    const mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?(mx-mn)/mx:0;
    if(inside){if(r>g*1.6&&r>b*1.4&&sat>.4)return 'carpet';if(sat<.2)return 'tile';if(r>=g&&g>=b)return 'wood';return 'tile';}
    if(g>r*1.04&&g>=b*.95&&sat>.14)return 'grass';
    if(sat<.17)return 'stone';
    if(r>=g&&g>=b)return 'dirt';
    return 'grass';
  }
  function surfaceAt(){
    const map=F.MAPS[S.mapId];if(!map)return 'grass';
    const T=F.TILE,tx=Math.floor(S.player.x/T),ty=Math.floor(S.player.y/T);
    if(F.activePlots(S).length){const pl=F.activePlots(S).find(q=>q.x===tx&&q.y===ty);if(pl)return 'dirt';}
    const key=S.mapId+':'+tx+':'+ty;if(amb.surf.has(key))return amb.surf.get(key);
    let kind=map.interior?'wood':'grass';
    try{
      // 피니안 그림과 그림자를 피해 발 둘레 여러 점을 읽고 다수결로 정한다.
      // 메인 화면을 직접 읽으면 브라우저가 화면 가속을 꺼 버릴 수 있어, 작은 보조 캔버스로 옮겨서 읽는다.
      const cv=renderer.canvas,k=cv.width/(renderer.width||cv.width),vote={},seen=[],pts=[[-30,6],[30,6],[-24,20],[24,20],[0,28],[-36,-4],[36,-4]];
      if(!amb.probe){amb.probe=document.createElement('canvas');amb.probe.width=pts.length;amb.probe.height=1;amb.pctx=amb.probe.getContext('2d',{willReadFrequently:true});}
      pts.forEach(([ox,oy],i)=>{const q=renderer.worldToScreen(S.player.x+ox,S.player.y+oy);amb.pctx.drawImage(cv,Math.round(q.x*k),Math.round(q.y*k),1,1,i,0,1,1);});
      const px=amb.pctx.getImageData(0,0,pts.length,1).data;
      for(let i=0;i<pts.length;i++){const c=classify(px[i*4],px[i*4+1],px[i*4+2],!!map.interior);vote[c]=(vote[c]||0)+1;seen.push([px[i*4],px[i*4+1],px[i*4+2],c]);}
      kind=Object.entries(vote).sort((a,b)=>b[1]-a[1])[0][0];amb.last=seen;
    }catch(_){}
    if(amb.surf.size>4000)amb.surf.clear();amb.surf.set(key,kind);return kind;
  }
  // 대화와 메뉴에서는 update() 자체가 쉬므로 입력을 비울 때 발소리도 즉시 끊는다.
  // 이미 예약된 합성음과 빗물 튀는 소리까지 보행 전용 출력에서만 분리한다.
  function stopFootsteps(){
    if(!amb.stepBus)return;
    amb.stepBus.disconnect();
    if(amb.step){amb.step.src.stop();amb.step=null;}
    amb.stepBus=null;amb.stepT=0;amb.surfT=0;
  }
  function footstep(kind,wet){
    const thud=(freq,dur,vol,delay,end,type)=>note(freq,dur,vol,delay,end,type,amb.stepBus);
    const scuff=(freq,dur,vol,delay)=>rustle(freq,dur,vol,delay,amb.stepBus);
    const v=.9+Math.random()*.2;
    switch(kind){
      case 'grass':scuff(2600*v,.09,.034);scuff(5200*v,.05,.012,.02);break;
      case 'stone':thud(190*v,.035,.035,0,150,'triangle');scuff(4800*v,.03,.02);break;
      case 'dirt':thud(105*v,.05,.04,0,80,'sine');scuff(1100*v,.07,.03);break;
      case 'wood':thud(150*v,.06,.05,0,110,'triangle');thud(330*v,.02,.012,.01);break;
      case 'carpet':scuff(700*v,.06,.025);thud(90*v,.04,.02);break;
      case 'tile':thud(240*v,.03,.032,0,200,'triangle');thud(820*v,.015,.01,.005);break;
    }
    if(wet&&kind!=='wood'&&kind!=='carpet'&&kind!=='tile')scuff(4200*v,.07,.016,.01);
  }
  // 빗소리: 아미가 준 녹음(rain-sound.js)을 아주 작게 반복한다. 비가 처음 올 때 한 번만 불러온다.
  // 발소리 녹음(step-sounds.js): 걷는 동안 바닥에 맞는 소리를 은은하게 반복한다. 불러오기 전에는 합성 발소리를 쓴다.
  function stepBank(){
    if(amb.stepBank||amb.stepLoading||!audioContext)return amb.stepBank;
    amb.stepLoading=true;
    const decode=()=>{const src=window.STEP_SOUNDS||{},out={};Promise.all(Object.entries(src).map(([k,url])=>{const bin=atob(url.split(',')[1]),bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return audioContext.decodeAudioData(bytes.buffer).then(b=>{out[k]=b;});})).then(()=>{amb.stepBank=out;}).catch(()=>{});};
    if(window.STEP_SOUNDS)decode();else{const sc=document.createElement('script');sc.src='step-sounds.js?v=3';sc.onload=decode;document.head.append(sc);}
    return null;
  }
  const STEP_GAIN={dirt:.09,grass:.07,shoe:.055,stone:.065,rug:.08};
  function stepSurface(kind,inside){return kind==='dirt'?'dirt':kind==='carpet'?'rug':inside||kind==='wood'||kind==='tile'?'shoe':kind==='stone'?'stone':'grass';}   // 바깥 돌길은 돌길 소리
  function stepLoop(kind,run){
    const bank=stepBank();if(!bank)return false;
    const t=audioContext.currentTime,cur=amb.step;
    if(cur&&cur.kind!==kind){
      cur.g.gain.setTargetAtTime(.0001,t,.025);
      cur.src.stop(t+.12);
      amb.step=null;
    }
    if(!bank[kind])return false;
    if(!amb.step){const src=audioContext.createBufferSource(),lp=audioContext.createBiquadFilter(),g=audioContext.createGain();src.buffer=bank[kind];src.loop=true;lp.type='lowpass';lp.frequency.value=14000;g.gain.value=.0001;src.connect(lp);lp.connect(g);g.connect(amb.stepBus);src.start(0,Math.random()*bank[kind].duration);amb.step={kind,src,g,lp};}
    amb.step.src.playbackRate.setTargetAtTime(run?1.08:.86,t,.1);
    amb.step.g.gain.setTargetAtTime((STEP_GAIN[kind]||.22)*(run?1:.8),t,.08);
    return true;
  }
  function stairSound(){const b=stepBank()?.stairs;if(!b)return;const src=audioContext.createBufferSource(),g=audioContext.createGain();src.buffer=b;g.gain.value=.035;src.connect(g);g.connect(effectBus);src.start();}
  function rainLoop(on,inside){
    if(!amb.rain&&on&&!amb.rainLoading){
      amb.rainLoading=true;
      const start=()=>{try{const b64=String(window.RAIN_SOUND||'').split(',')[1];if(!b64)return;const bin=atob(b64),bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
        audioContext.decodeAudioData(bytes.buffer).then(buf=>{const src=audioContext.createBufferSource(),lp=audioContext.createBiquadFilter(),g=audioContext.createGain();
          src.buffer=buf;src.loop=true;lp.type='lowpass';lp.frequency.value=12000;g.gain.value=.0001;src.connect(lp);lp.connect(g);g.connect(effectBus);src.start(0,Math.random()*buf.duration);amb.rain={src,lp,g};}).catch(()=>{});}catch(_){}};
      if(window.RAIN_SOUND)start();else{const sc=document.createElement('script');sc.src='rain-sound.js?v=1';sc.onload=start;document.head.append(sc);}
    }
    if(!amb.rain)return;
    const t=audioContext.currentTime;
    amb.rain.g.gain.setTargetAtTime(on?(inside?.035:.075):.0001,t,.8);
    amb.rain.lp.frequency.setTargetAtTime(inside?900:12000,t,.4);   // 안에서는 창 너머로 먹먹하게
  }
  function chirp(){const base=2300+Math.random()*1300,n=2+Math.floor(Math.random()*3);for(let i=0;i<n;i++)note(base*(1+i*.04),.07,.007,i*.11,base*(1.25+Math.random()*.2),'sine');}
  function crickets(){const f=4100+Math.random()*500;for(let i=0;i<3;i++)note(f,.03,.0035,i*.06,f,'sine');}
  window.GardenAudio={surface:()=>{amb.surf.clear();return surfaceAt();},samples:()=>amb.last};
  function updateFootsteps(dt,inside,wet){
    if(!S.player.moving||paused()||cutscene){stopFootsteps();return;}
    if(!amb.stepBus){amb.stepBus=audioContext.createGain();amb.stepBus.connect(effectBus);}
    const run=!(keys.ShiftLeft||keys.ShiftRight||keys.KeyR);
    amb.surfT=(amb.surfT||0)-dt;
    if(amb.surfT<=0){
      amb.raw=surfaceAt();amb.surfKind=stepSurface(amb.raw,inside);amb.surfT=.15;
    }
    const recorded=stepLoop(amb.surfKind,run);
    amb.stepT-=dt;
    if(amb.stepT<=0){
      if(!recorded)footstep(amb.raw,wet);
      else if(wet)rustle(4200,.07,.01,.01,amb.stepBus);
      amb.stepT=run?.3:.42;
    }
  }
  function ambience(dt){
    if(!started||!ambOK()){
      stopFootsteps();
      if(amb.rain&&audioContext)amb.rain.g.gain.setTargetAtTime(.0001,audioContext.currentTime,.2);
      return;
    }
    const map=F.MAPS[S.mapId]||{},inside=!!map.interior,rain=S.weather==='rain',m=S.minutes,night=m>=1140||m<300;
    rainLoop(rain,inside);
    updateFootsteps(dt,inside,rain&&!inside);
    if(!inside&&!rain){
      if(!night&&m>=330){amb.birdT-=dt;if(amb.birdT<=0){chirp();amb.birdT=3+Math.random()*8;}}
      if(night){amb.bugT-=dt;if(amb.bugT<=0){crickets();amb.bugT=.7+Math.random()*1.2;}}
    }
    if(!inside&&(S.mapId==='woods'||S.mapId==='camp'||map.wild)){amb.windT-=dt;if(amb.windT<=0){rustle(700+Math.random()*400,1.4,rain?.009:.0065);amb.windT=5+Math.random()*7;}}
    if(inside&&m>=1050){amb.fireT-=dt;if(amb.fireT<=0){rustle(2400+Math.random()*2000,.025,.004);amb.fireT=.25+Math.random()*.9;}}
  }
  const toolPitch=[392,440,523.25,587.33,659.25,784,880,1046.5,1174.66,1318.5];
  function playCue(type){
    const chime=(notes,gap=.055,volume=.038)=>notes.forEach((hz,i)=>note(hz,.205,volume,i*gap));
    switch(type){
      case 'hen':
        [0,.095,.23].forEach((t,i)=>{note(570+i*35,.084,.075,t,245,'triangle');rustle(1700,.045,.05,t);});break;
      case 'cow': case 'sheep': case 'cat': {
        const [low,high,end,length,vowel] = type==='cow'?[89,119,72,.78,410]:
          type==='sheep'?[185,242,165,.56,890]:[410,720,325,.49,1440];
        const start=audioContext.currentTime, voice=audioContext.createOscillator(), mouth=audioContext.createBiquadFilter();
        voice.type='sawtooth';voice.frequency.setValueAtTime(low,start);
        voice.frequency.exponentialRampToValueAtTime(high,start+length*.31);
        voice.frequency.exponentialRampToValueAtTime(end,start+length);
        const tremolo=audioContext.createOscillator(), depth=audioContext.createGain();
        tremolo.frequency.value=type==='sheep'?13:5;depth.gain.value=type==='sheep'?15:3;
        tremolo.connect(depth);depth.connect(voice.frequency);
        mouth.type='lowpass';mouth.Q.value=2;mouth.frequency.setValueAtTime(vowel*.64,start);
        mouth.frequency.exponentialRampToValueAtTime(vowel*1.45,start+length*.4);
        mouth.frequency.exponentialRampToValueAtTime(vowel*.64,start+length);
        voice.connect(mouth);envelope(mouth,effectBus,start,length,.094,.055);
        tremolo.start(start);voice.start(start);voice.stop(start+length);tremolo.stop(start+length);break;
      }
      case 'cook':
        rustle(6300,.23,.085);rustle(4900,.18,.053,.14);
        [0,.09,.16].forEach((t,i)=>note(275+i*44,.07,.041,t,440+i*54));
        note(1320,.18,.034,.25,1280);note(1980,.19,.014,.25);break;
      case 'sizzle':   // 팬 위에서 지글지글 + 보글보글
        for(let i=0;i<7;i++)rustle(5600+(i%3)*500,.24,.05,i*.18);
        [0,.22,.41,.63,.86,1.05].forEach((t,i)=>note(170+(i%3)*45,.06,.03,t,240+(i%2)*60,'sine'));break;
      case 'click': note(760,.046,.044,0,580,'triangle');rustle(3150,.028,.032);break;
      case 'piano': chime([329.63,392,493.88],.09,.06);break;
      case 'rest':
        rustle(1200,.28,.018);
        [392,329.63].forEach((hz,i)=>note(hz,.30,.029,i*.10,hz*.99));
        break;
      case 'sleep':
        rustle(1500,.4,.023);
        [392,329.63,261.63].forEach((hz,i)=>note(hz,.55,.028,i*.15,hz*.98,'sine'));
        break;
      case 'rested':
      case 'wake': {
        // 회복할 때 빠르게 올라가는 네 음과 길게 울리는 마지막 종소리.
        const step=type==='wake' ? .085 : .075;
        [523.25,659.25,783.99,987.77,1046.5].forEach((hz,i)=>{
          const t=i*step, last=i===4;
          note(hz,last ? .72 : .19,last ? .068 : .056,t,hz,'triangle');
          note(hz*2,last ? .35 : .10,.014,t);
        });
        note(659.25,.52,.026,4*step);
        note(783.99,.52,.022,4*step);
        break;
      }
      case 'open': rustle(4100,.11,.028);note(305,.105,.053,0,524);note(784,.155,.033,.046);break;
      case 'close': note(544,.09,.039,0,371);note(294,.112,.034,.041,247);break;
      case 'tab': rustle(3600,.075,.029);note(701,.083,.033,0,880);break;
      case 'tool': {
        const pitch=toolPitch[selectedSlot];
        note(pitch*.88,.10,.042,0,pitch);note(pitch/2,.065,.022,0,pitch*.43,'triangle');break;
      }
      case 'talk': note(460,.083,.027,0,573,'triangle');note(751,.094,.016,.036,665);break;
      case 'confirm': chime([523.25,659.25,987.77],.061);note(1318.5,.32,.012,.122);break;
      case 'error': note(270,.09,.035,0,215,'triangle');note(205,.115,.025,.071,163);break;
      case 'door': rustle(1600,.14,.061);note(245,.15,.057,0,135,'triangle');note(370,.22,.027,.094,440);break;
      case 'coin': note(1046,.113,.035);note(1568,.197,.026,.06);note(2093,.135,.014,.064);break;
      case 'gift': chime([659,988,1175]);break;
      case 'food': rustle(4500,.096,.065);note(318,.11,.049,0,224);note(601,.15,.026,.09,790);break;
      case 'water':
        rustle(6100,.23,.06);rustle(3800,.16,.042,.13);note(740,.086,.024,.22,530);
        note(411,.10,.035,0,723);note(590,.115,.028,.042,982);note(382,.098,.026,.093,574);break;
      case 'harvest': rustle(4300,.12,.07);note(322,.094,.06,0,590);chime([659.25,880,1046.5],.044,.03);break;
      case 'quest': chime([523.25,659.25,784,1046.5],.082);note(1568,.4,.012,.246);break;
      case 'accept':   // 띠리리링~: 물건이나 의뢰를 받았을 때
        [1046.5,1318.5,1568,2093,1568,2093,2637].forEach((hz,i)=>note(hz,.13,.03,i*.052,hz,'sine'));
        note(2637,.5,.016,.37,2637);note(1318.5,.45,.012,.37,1318.5,'triangle');break;
      // 낚시 손맛
      case 'plop': note(420,.09,.05,0,180,'sine');rustle(2400,.12,.04,.02);break;
      case 'bite': note(1320,.07,.055);note(1760,.14,.055,.08);note(2093,.18,.03,.16);break;
      case 'splash': rustle(5200,.26,.075);rustle(2600,.2,.05,.05);note(300,.12,.045,0,150);note(880,.08,.03,.04,1320);break;
      case 'reel': note(880,.035,.022,0,1175,'triangle');break;
      case 'reelbad': note(240,.05,.02,0,200,'triangle');break;
      case 'catch': rustle(5600,.3,.07);chime([659.25,783.99,1046.5,1318.5],.07,.055);note(1568,.5,.022,.3);note(2093,.5,.014,.36);break;
      case 'snap': note(330,.12,.045,0,196,'triangle');note(196,.22,.04,.1,123);break;
      case 'hoe': rustle(3600,.07,.055,.105);rustle(1250,.08,.045,.15);rustle(2400,.145,.095);note(185,.132,.094,0,69,'triangle');note(94,.112,.044,.034,63);break;
      case 'seed': note(215,.057,.035,.09,140,'triangle');rustle(2300,.062,.044);note(480,.107,.042,0,681);note(864,.121,.029,.043,1032);break;
      case 'woodHit':
      case 'woodBreak': {
        // 짧은 나뭇결 소리, 속이 빈 줄기의 낮은 울림. 마지막엔 쪼개져 떨어지는 소리.
        const v=.95+Math.random()*.1;
        rustle(3200,.042,.092);
        note(355*v,.086,.093,0,298*v,'triangle');
        note(158*v,.145,.113,.004,124*v);
        note(806*v,.050,.033,.003,663*v);
        if(type==='woodBreak'){
          for(const t of [.032,.061,.107])rustle(5100,.043,.082,t);
          note(196,.125,.064,.065,86,'triangle');
          rustle(930,.21,.119,.163);note(109,.20,.108,.17,54);
        }
        break;
      }
      case 'stoneHit':
      case 'stoneBreak': {
        // 돌이 맞부딪히는 단단한 첫음과 짧은 잔향. 부서질 때는 작은 조각이 튄다.
        const v=.97+Math.random()*.06;
        rustle(8900,.036,.102);
        note(465*v,.066,.084,0,292*v,'triangle');
        note(1270*v,.115,.070);
        note(2087*v,.084,.041);
        note(3420*v,.049,.021);
        if(type==='stoneBreak'){
          rustle(5400,.19,.089,.025);
          [1920,1080,2350,850].forEach((hz,i)=>{
            const t=[.038,.077,.131,.202][i];
            note(hz*v,.065,.049-i*.007,t);
            rustle(7500,.041,.061-i*.009,t);
          });
        }
        break;
      }
      case 'hit': note(140,.08,.08,0,94,'triangle');note(65,.1,.08,.02);break;
      case 'hurt': note(153,.17,.049,0,73,'triangle');break;
      case 'dodge': rustle(2700,.18,.046);note(240,.08,.025,0,330,'triangle');break;
      default: note(548,.094,.042,0,684);note(274,.054,.024,0,209,'triangle');
    }
  }
  // A single action may close a panel, award an item and open another.
  // Play only its most relevant cue, never a generic click on top of it.
  const cuePriority={woodHit:6,woodBreak:7,stoneHit:6,stoneBreak:7,catch:8,snap:8,bite:7,splash:7,plop:5,reel:3,reelbad:3,sizzle:7,accept:7.5,cow:7,hen:7,sheep:7,cat:7,cook:7,rest:8,rested:8,sleep:8,wake:8,click:1,tab:2,close:2,open:3,talk:3,error:6,confirm:6,quest:7};
  const cueDelay={reel:95,reelbad:220,tool:46,tab:54,error:240,talk:74,quest:500,confirm:240,harvest:126};
  const lastCue=Object.create(null);
  let queuedCue=null, lastSound=-Infinity, cueRequests=0;
  // 물건을 받으면 띠리리링. 대화·창(보상·편지·가게 밖)에서 받은 것만. 수확·채집·구매처럼 제 소리가 있는 일은 그 소리를 둔다.
  const OWN_CUE=new Set(['harvest','coin','cook','sizzle','food','hoe','seed','water','hit','woodHit','woodBreak','stoneHit','stoneBreak','tool','gift','accept','quest']);
  let lastOwnCue=-1e9,dlgEndAt=-1e9,recvTimer=0;
  function noteReceive(){
    if(!started||!S)return;
    const now=performance.now();
    const ctx=modalType?!['bag','shop','cook','workbench','shipping','seeds','saves'].includes(modalType):(!!dialogue||now-dlgEndAt<700);
    if(!ctx)return;
    clearTimeout(recvTimer);
    recvTimer=setTimeout(()=>{if(performance.now()-lastOwnCue>450)sfx('accept');},110);
  }
  window.GardenReceive=noteReceive;
  window.finnySfx=t=>sfx(t);
  {const add0=F.addItem;F.addItem=(s,id,n=1,...rest)=>{const ok=add0(s,id,n,...rest);if(ok&&s===S)noteReceive();return ok;};}
  function sfx(type){
    if(OWN_CUE.has(type))lastOwnCue=performance.now();
    if(!soundOn||!effectsOn||document.hidden||!initAudio())return;
    cueRequests++;
    if(queuedCue){
      if((cuePriority[type]??4)>(cuePriority[queuedCue]??4))queuedCue=type;
      return;
    }
    queuedCue=type;
    const requested=performance.now();
    (wakingAudio||Promise.resolve()).then(()=>{
      const cue=queuedCue,now=performance.now();queuedCue=null;
      if(!soundOn||!effectsOn||document.hidden||audioContext.state!=='running'||now-requested>260)return;
      if(now-(lastCue[cue]??-Infinity)<(cueDelay[cue]??64))return;
      if(now-lastSound<35&&(cuePriority[cue]??4)<6)return;
      lastCue[cue]=lastSound=now;
      document.body.dataset.cue=cue;   // 마지막 효과음(점검용)
      playCue(cue);
    });
  }
  const smallScreen=matchMedia('(max-width:690px), (max-height:550px)');
  const touchUI = () => !!window.GardenTutorial?.touch?.();
  const smallUI = () => smallScreen.matches || touchUI();
  const pendingToasts=[];
  let feedbackTimer;
  function hideFeedback(){
    clearTimeout(feedbackTimer);
    $('modalFeedback').hidden=true;
  }
  function toast(text,kind=''){
    if(!text)return;
    if(kind==='error'&&(started||audioContext||modalType))sfx('error');
    if(modalType){
      hideFeedback();
      const output=$('modalFeedback');
      output.textContent=text;
      output.hidden=false;
      output.className=kind;
      feedbackTimer=setTimeout(hideFeedback,Math.min(8000,2400+text.length*40));
      return;
    }
    const stack=$('toastStack');
    if(smallUI()&&stack.childElementCount&&kind!=='error'){
      if(pendingToasts.length===3)pendingToasts.shift();
      pendingToasts.push([text,kind]);
      return;
    }
    const el=document.createElement('div');
    el.className='toast '+kind;el.textContent=text;
    stack.append(el);
    while(stack.childElementCount>4)stack.firstChild.remove();
    setTimeout(()=>{
      el.classList.add('out');
      setTimeout(()=>{
        el.remove();
        if(!stack.childElementCount&&pendingToasts.length)toast(...pendingToasts.shift());
      },200);
    },smallUI()?3000:3400);
  }
  // 시스템 안내: 대사와 구분되는 색의 띠로, 의뢰를 받았을 때 등에 잠깐 띄운다.
  let noticeTimer=0;
  function systemNotice(head,title,detail='',sound='accept',ms=3200){
    let el=$('systemNotice');if(!el){el=document.createElement('div');el.id='systemNotice';el.setAttribute('role','status');document.body.append(el);}
    el.innerHTML=`<span class="sn-head">${esc(head)}</span><b>${esc(title)}</b>${detail?`<small>${esc(detail)}</small>`:''}`;
    el.classList.remove('show');void el.offsetWidth;el.classList.add('show');
    clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('show'),ms);
    if(sound)sfx(sound);
  }
  window.systemNotice=systemNotice;
  // 새 기능 쪽지: 수첩에 붙인 메모처럼 왼쪽에 잠시 붙어 있다. 누르거나 12초 뒤 사라진다.
  let tipTimer=0;
  function showTip(t){
    if(!t?.rows?.length)return;
    let el=$('tipCard');if(!el){el=document.createElement('aside');el.id='tipCard';el.setAttribute('role','status');el.addEventListener('click',()=>el.classList.remove('show'));document.body.append(el);}
    el.innerHTML=`<span class="tc-head">새로 생긴 일</span><b class="tc-title">${esc(t.title)}</b><ul>${t.rows.map(([k,v])=>`<li><kbd>${esc(k)}</kbd><span>${esc(v)}</span></li>`).join('')}</ul><small>눌러서 닫기</small>`;
    el.classList.remove('show');void el.offsetWidth;el.classList.add('show');sfx('accept');
    clearTimeout(tipTimer);tipTimer=setTimeout(()=>el.classList.remove('show'),12000);
  }
  window.showTip=showTip;
  function saved(show=false){
    const r=F.save(S);
    if(!r.ok){toast(r.text,'error');return r;}
    if(show)showSavedStatus('자동 저장 완료');
    return r;
  }
  function showSavedStatus(message){clearTimeout(saveStatusTimer);$('saveStatus').textContent=message;$('saveStatus').classList.add('show');saveStatusTimer=setTimeout(()=>$('saveStatus').classList.remove('show'),2000);}
  function applyResult(r,options={}){if(!r)return;if(r.text&&!options.silent)toast(r.text,r.ok?'good':'error');if(r.ok){sfx(options.sound||r.sound||'click');updateHUD();checkQuestNotice();}return r.ok;}
  // Bounded pool: no old follow/attack/radius/text properties survive reuse.
  const effectPool=[];
  function recycleEffect(e){for(const k of Object.keys(e))delete e[k];if(effectPool.length<32)effectPool.push(e);}
  function addEffect(kind,x,y,extra={}){
    if(effects.length>=32){const i=effects.findIndex(e=>e.kind!=='warning');if(i>=0)recycleEffect(effects.splice(i,1)[0]);else return;}
    effects.push(Object.assign(effectPool.pop()||{}, {kind,x,y,age:0,maxAge:kind==='text'?1.05:.6},extra));
  }
  function faceToward(dx,dy){if(Math.abs(dx)>Math.abs(dy))S.player.face=dx>0?'right':'left';else if(dy)S.player.face=dy>0?'down':'up';}
  function movementInput(){
    let x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joystick.x,y=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+joystick.y;
    const length=Math.hypot(x,y);if(length>1){x/=length;y/=length;}
    return{x,y,length:Math.min(1,length)};
  }
  function movementHeld(){
    for(const code of moveOrder)if(keys[code])return true;
    return Math.hypot(joystick.x,joystick.y)>.05;
  }
  function faceMovement(input=movementInput()){
    if(input.length<=.05)return;
    // A short direction tap must turn before a tool click in the same frame.
    // On diagonals, the most recently pressed active direction keeps priority.
    for(let i=moveOrder.length-1;i>=0;i--){const key=moveOrder[i],face=MOVE_KEYS[key],d=DIR[face];if(keys[key]&&d&&(d.x*input.x>0||d.y*input.y>0)){S.player.face=face;return;}}
    const d=DIR[S.player.face]||DIR.down;
    if(Math.abs(Math.abs(input.x)-Math.abs(input.y))<.1&&(d.x*input.x>0||d.y*input.y>0))return;
    faceToward(input.x,input.y);
  }
  function resetRuntime(){
    for(const button of groundButtons.values())button.remove();
    groundButtons.clear();
    // Keep the eastern beds clear of the quest card. The journal stays available.
    $('hud').querySelector('.quest-panel').classList.toggle('hidden', S.mapId==='greenhouse');
    buddies=[];
    if(S)window.GardenContent?.applyOutfit?.(S);
    nearbyMap='';lastPaintKey='';movementTiming.last=0;
    portalArmed=false;portalPush=0;for(const e of effects)recycleEffect(e);effects.length=0;projectiles=[];clearInput();miniDirty=true;cooldown=0;dodgeTime=0;invincible=.8;S.player.moving=false;S.player.attackT=0;
    selectedSlot=Math.max(0,Math.min(tools.length-1,S.activeSlot||0));syncSelectedTool();
    window.GardenContent?.schedule?.(S);schedulePhase=Math.floor(S.minutes/10);
    const m=map();
    transitGone.clear();
    npcs=m.objects.filter(o=>o.kind==='npc'&&!partyIds().includes(o.id)).map(o=>{const p=o.arrival?{x:o.x*T,y:o.y*T}:offPlot({x:o.x*T,y:o.y*T});return {...o,type:'npc',name:o.label,x:p.x,y:p.y,homeX:p.x,homeY:p.y,face:'down',walkTime:0,moving:false};});
    enemies=[...(m.spawns||[]),...(window.GardenContent?.extraSpawns?.(S,S.mapId)||[])].filter(e=>!S.defeated[`${S.mapId}:${e.id}`]&&!(e.boss&&(e.bossFlag?S.flags[e.bossFlag]:S.flags.campCleared))).map((e,i)=>({...e,poacher:['deepwoods','ruins'].includes(S.mapId),kind:e.type,x:e.x*T,y:e.y*T,homeX:e.x*T,homeY:e.y*T,maxHp:e.hp,hitT:0,attackT:0,attackCooldown:1+i*.25,phase:0,face:'down',dead:false}));
    enemies.forEach(e=>window.GardenContent?.spawnTweak?.(S,e));
    updateHUD(true);
  }
  function beginGame(state){
    if(!state)return;
    pendingToasts.length=0;
    $('toastStack').replaceChildren();
    if(cutscene){window.removeEventListener('keydown',cutscene.skip,true);window.removeEventListener('pointerdown',cutscene.skip,true);cutscene.fade.classList.add('out');cutscene=null;document.body.classList.remove('cutscene');}
    unavailableScenes.clear();
    window.GardenContent.initGuestSeed(state);
    initMusicSeed(state);
    clearTimeout(nightTimer);nightPending=false;tutorialIdle=0;storyIdle=0;$('dayTransition')?.classList.remove('show');
    gameSession++;importReadToken++;pendingSaveAction=null;pendingImport=null;dialogue=null;transition=false;
    $('dialogue').classList.add('hidden');$('fade').classList.remove('show','resting','overnight');closeModal();
    bagItem='';S=state;tick=0;saveTick=0;hudTick=0;miniTick=0;walkTime=0;shake=0;lastQuestReady='';defeatPending=false;
    window.GardenStory?.init(S);
    if(!S.flags.introSeen)window.GardenTutorial?.start(S);
    cooldown=0;dodgeCooldown=0;dodgeTime=0;heavyCooldown=0;actionCooldown=0;lastFrame=performance.now();
    window.GardenChop?.sync(S);
    window.GardenContent.ensure(S);
    // 화단 위처럼 설 수 없는 곳에 저장됐으면 가장 가까운 자리로, 그래도 없으면 시작 위치로 옮긴다.
    if(!F.canStand(S.mapId,S.player.x,S.player.y)){const near=F.nearestStand?.(S.mapId,S.player.x,S.player.y);if(near){S.player.x=near.x;S.player.y=near.y;}else{const start=F.newGame();S.mapId=start.mapId;S.player.x=start.player.x;S.player.y=start.player.y;}}
    started=true;restartFrames();initAudio();mixAudio();sfx('confirm');$('startScreen').classList.add('hidden');$('hud').classList.remove('hidden');resetRuntime();showArea();focusWorld();
    if(S.toolDrop)toast(`가방에 못 넣은 도구 ${S.toolDrop.items.length}개가 ${F.MAPS[S.toolDrop.map].name}에 있습니다. 가방을 비우고 주워 주세요.`);
    const startTutorial=()=>{S.flags.introSeen=true;saved();showDialogue('sebastian',window.GardenTutorial?.intro(S)||[
      '피니. 오늘부터 뒤뜰의 밭을 맡아 주세요. 주방에서 쓸 채소를 조금 길러 볼 생각입니다.',
      '피니안|네! 아, 그럼 저기 울타리 안을 전부 갈아엎으면 될까요?',
      '……우선 세 칸만, 부탁합니다. 순무를 심고 매일 물을 주면 이틀 뒤에는 수확할 수 있을 겁니다.',
      '밭일을 마치면 숲을 둘러봐도 좋습니다. 담장 근처에 수상한 자들이 보이더군요. 무리하지 말고, 돌아와서 보고하세요.'
    ],()=>{
      toast(touchUI()?'괭이를 고른 뒤 피니 바로 아래의 밭 세 칸을 손끝으로 쓸어 주세요.':'괭이로 가까운 밭 세 칸을 클릭하거나 드래그하세요.');
    },[],{tutorialMusic:true});};
    if(!S.flags.introSeen){if(S.mapId==='garden'&&S.day===1)playOpening(startTutorial);else startTutorial();}
    else saved(true);
  }
  let nightTimer=0,nightPending=false,tutorialIdle=0,storyIdle=0;
  // 새 게임 도입 장면: 화면이 서서히 밝아지면, 세바스찬이 저택 뒷문으로 나오고 피니가 뒤따라 나와
  // 밭 앞에 선 다음에 튜토리얼 대화가 시작된다. 클릭이나 아무 키로 건너뛸 수 있다.
  let cutscene=null;
  function playOpening(done){
    const fade=$('introFade')||Object.assign(document.createElement('div'),{id:'introFade'});
    if(!fade.parentNode)$('game').append(fade);
    fade.classList.remove('out');void fade.offsetWidth;
    const home=map().objects.find(o=>o.id==='sebastian')||{id:'sebastian',kind:'npc',label:'세바스찬',portrait:'sebastian',role:'집사',color:'#28313b'};
    let seb=npcs.find(n=>n.id==='sebastian');
    if(!seb){seb={...home,type:'npc',name:home.label,face:'down',walkTime:0,moving:false};npcs.push(seb);}
    const actors=[
      {e:seb,path:[[20.7,8.45],[20.7,11.02],[15.2,11.02]],delay:1.7,face:'left'},
      {e:S.player,path:[[20.55,8.2],[20.7,11.16],[13.95,11.16]],delay:2.5,face:'right'}
    ].map(a=>({...a,leg:0,done:false}));
    for(const a of actors){a.e.x=a.path[0][0]*T;a.e.y=a.path[0][1]*T;a.e.face='down';a.e.moving=false;}
    const lines=[[2.9,S.player,'세바스찬 씨, 어디 가요?'],[4.1,seb,'따라오시면 압니다, 피니.']];
    document.body.classList.add('cutscene');$('hud').classList.add('hidden');
    cutscene={t:0,actors,lines,done,fade,doorSound:false,end:0};
    const skip=e=>{if(!cutscene||dialogue||modalType)return;e.preventDefault();e.stopImmediatePropagation();};   // 걷는 장면은 끝까지 보여 준다: 입력은 막기만 하고 건너뛰지 않는다
    cutscene.skip=skip;
    window.addEventListener('keydown',skip,true);window.addEventListener('pointerdown',skip,true);
    setTimeout(()=>{if(cutscene)fade.classList.add('out');},800);
  }
  function openingStep(dt){
    const c=cutscene;c.t+=dt;invincible=0;   // 걷는 장면에서는 무적 깜빡임을 끈다(장면 중에는 무적 시간이 줄지 않아 계속 깜빡였다)
    if(!c.doorSound&&c.t>1.4){c.doorSound=true;sfx('door');}
    for(const l of c.lines)if(!l.shown&&c.t>=l[0]){l.shown=true;addEffect('say',l[1].x,l[1].y-132,{text:l[2],maxAge:2.4,follow:l[1],lift:132});sfx('talk');}
    for(const a of c.actors){
      if(a.done||c.t<a.delay){a.e.moving=false;continue;}
      if(a.follow&&!a.follow.done&&Math.hypot(a.e.x-a.follow.e.x,a.e.y-a.follow.e.y)<58){a.e.moving=false;continue;}   // 앞사람을 앞지르지 않는다
      const [tx,ty]=a.path[a.leg+1],dx=tx*T-a.e.x,dy=ty*T-a.e.y,dist=Math.hypot(dx,dy),step=Math.min(dist,118*dt);
      if(dist<.5){a.leg++;if(a.leg>=a.path.length-1){a.done=true;a.e.moving=false;a.e.face=a.face;}continue;}
      a.e.x+=dx/dist*step;a.e.y+=dy/dist*step;a.e.moving=true;a.e.face=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
      if(a.e===S.player)walkTime+=dt*1000*.8;else a.e.walkTime=(a.e.walkTime||0)+step*8.7;
    }
    if(c.actors.every(a=>a.done)){c.end+=dt;if(c.end>.55)finishOpening(false);}
    else if(c.t>25)finishOpening(true);   // 끝나지 않으면 25초 뒤 도착한 것으로
  }
  // 첫날 밭 준비 보고 직후: 세바스찬이 앞장서고 피니가 따라 물품 창고 앞까지 걷는다. 도착하면 씨앗 사는 법을 듣는다.
  function walkToShop(){
    const shop=map().objects.find(o=>o.kind==='shop');
    let seb=npcs.find(n=>n.id==='sebastian');
    if(S.mapId!=='garden'||!shop||!seb||!F.outdoorPath){teach('shop');return;}
    const goal=F.nearestStand('garden',shop.x*T,(shop.y+1.1)*T)||{x:shop.x*T,y:(shop.y+1.1)*T};
    const sebGoal=F.nearestStand('garden',goal.x+46,goal.y)||goal;
    const route=(from,to)=>{const p=F.outdoorPath('garden',{x:from.x,y:from.y},to)||[to];return [[from.x/T,from.y/T],...p.map(q=>[q.x/T,q.y/T])];};
    // 세바스찬이 앞장서고, 피니안은 세바스찬이 간 길을 그대로 뒤따른다(앞지르지 않게 한 걸음 뒤에서 멈춰 기다린다).
    const sebPath=route(seb,sebGoal),toSeb=route(S.player,seb);
    const actors=[
      {e:seb,path:sebPath,delay:.2,face:'left'},
      {e:S.player,path:[...toSeb,...sebPath.slice(1,-1),[goal.x/T,goal.y/T]],delay:1.1,face:'right'}
    ].map(a=>({...a,leg:0,done:a.path.length<2}));
    actors[1].follow=actors[0];
    const lines=[[.3,seb,'따라오세요, 피니.'],[1.2,S.player,'네!']];
    const fade=document.createElement('div');
    document.body.classList.add('cutscene');$('hud').classList.add('hidden');
    cutscene={t:0,actors,lines,done:()=>{F.save(S);teach('shop');},fade,doorSound:true,end:0};
    const skip=e=>{if(!cutscene||dialogue||modalType)return;e.preventDefault();e.stopImmediatePropagation();};   // 걷는 장면은 끝까지 보여 준다: 입력은 막기만 하고 건너뛰지 않는다
    cutscene.skip=skip;
    window.addEventListener('keydown',skip,true);window.addEventListener('pointerdown',skip,true);
  }
  function finishOpening(skipped){
    const c=cutscene;if(!c)return;cutscene=null;
    window.removeEventListener('keydown',c.skip,true);window.removeEventListener('pointerdown',c.skip,true);
    if(skipped)for(const a of c.actors){const [x,y]=a.path.at(-1);a.e.x=x*T;a.e.y=y*T;a.e.face=a.face;}
    for(const a of c.actors)a.e.moving=false;
    S.player.moving=false;walkTime=0;c.fade.classList.add('out');
    document.body.classList.remove('cutscene');$('hud').classList.remove('hidden');showArea();
    c.done();
  }
  function teach(id,done){
    const lines=window.GardenTutorial?.explain(S,id);
    if(!lines?.length)return false;
    showTutorialStep({id,lines},done);return true;
  }
  function showTutorialStep(step,done){
    const scene=window.GardenTale?.lessonScene?.(S,step.id);
    const lines=[...(scene?.lines||[]),...step.lines];
    if(step.id==='shop' && S.day===1 && S.quests.prepare)lines.push(...(window.GardenTutorial.explain(S,'bed')||[]));
    closeModal();
    if(scene)window.GardenTale.finish(S,scene.id);
    else F.save(S);
    const finish=()=>{
      if(step.id==='flowers'){schedulePhase=-1;miniDirty=true;}
      done?.();
    };
    showDialogue('sebastian',lines,finish,[],{tutorialMusic:true});
  }
  function afterReport(who,quest){
    if(quest==='prepare' && window.GardenTutorial?.shopTourDue(S)){walkToShop();return;}
    openNPC(who);
  }
  function tutorialStep(dt){
    if(paused()||S.player.moving||field?.dragging||keys.KeyC||keys.KeyX||mouseHeld){tutorialIdle=0;return;}
    if((tutorialIdle+=dt)<.55)return;tutorialIdle=0;
    // 저장 후 창고까지 걷는 도중에 종료했다면 도착 전에는 수업을 들은 것으로 표시하지 않는다.
    if(window.GardenTutorial?.shopTourDue(S)){walkToShop();return;}
    const step=window.GardenTutorial?.poll(S);
    if(step)showTutorialStep(step);
  }
  // 사용인이 맡은 안내(바르도·타나카·스네이크)를 들려준다. then: 끝난 뒤 할 일.
  function playLesson(npc,lesson,then){
    if(lesson.id==='fishing'){const c=window.GardenContent?.ensure?.(S);if(c&&!c.rod){c.rod=S.day;window.GardenContent.ensure(S);toast(S.inventory.fishing_rod?'낚싯대를 받았습니다. 뒤뜰 연못과 숲 연못에서 낚시할 수 있습니다.':'가방이 가득 차 낚싯대를 보관함에 넣었습니다.','good');}}
    F.save(S);startConversationMusic(npc);
    showDialogue(npc,lesson.lines,()=>{
      const f=window.Household?.favor?.(S,npc);
      updateHUD(true);
      if(f?.tutorial&&!f.done){
        const title=`${names[npc]} · ${f.title}`,progress=`${f.label} ${f.qty}/${f.n}`;
        if(f.active)systemNotice('의뢰를 받았습니다',title,progress+' · 붕어를 타나카 씨에게 가져다주세요.');
        else systemNotice('연습 의뢰가 들어왔습니다',title,progress+' · 말을 걸어 「의뢰」에서 맡을 수 있습니다.');
      }
      then?.();
    },[],{sceneTitle:lesson.title,tutorialMusic:true});
  }
  // 그 사람이 있는 방에 들어가면 저절로: 첫 인사 → 그날의 안내 → 친밀도 이야기·일화.
  let autoEventWait=0,autoEventAt=-1e9;
  function roomAt(x,y){const r=(map().rooms||[]).find(r=>x>=r.x*T&&x<=(r.x+r.w)*T&&y>=r.y*T&&y<=(r.y+r.h)*T);return r?r.id:'';}
  function sharesRoom(n){
    const here=roomAt(S.player.x,S.player.y),d=Math.hypot(n.x-S.player.x,n.y-S.player.y);
    if(map().rooms?.length&&here)return here===roomAt(n.x,n.y);
    return d<240;
  }
  // 일과표의 목적지가 아니라 현재 방에 도착한 사용인과 동행을 센다.
  function peopleHere(room){
    return [...npcs,...buddies].filter(n=>!n.gone&&!n.leaving&&!n.arrival?.departing&&
      (room ? roomAt(n.x,n.y)===room : sharesRoom(n))).map(n=>n.id);
  }
  function pendingEvent(id){
    const H=window.Household,G=window.GardenContent;
    if(H?.canWelcome?.(S,id))return {kind:'welcome'};
    const lesson=window.GardenTutorial?.npcLessonDue?.(S,id);if(lesson)return {kind:'lesson'};
    const tl=window.GardenTale?.pendingFor?.(S,id);if(tl)return {kind:'tale',tale:tl};
    const ev=(G?.npcScenes?.(S,id)||[]).find(x=>x.bond||/^(친밀도 이야기|일화|안내) · /.test(x.title));if(ev)return {kind:'scene',ev};
    if(H?.sceneReady?.(S,id))return {kind:'story'};
    return null;
  }
  function autoEventStep(dt,time){
    if((autoEventWait-=dt)>0)return;autoEventWait=.4;
    if(!started||cutscene||transition||paused()||!S.quests?.prepare||time-autoEventAt<2500)return;
    // 사용인이 알려 줄 일(농기구·낚시·목장)은 곁에 가면 인사보다 먼저, 바로 시작한다. 다른 자동 장면은 6초 간격.
    const near=npcs.filter(n=>n.id&&!n.arrival?.departing&&sharesRoom(n));
    const teacher=near.find(n=>window.GardenTutorial?.npcLessonDue?.(S,n.id));
    if(!teacher&&time-autoEventAt<6000)return;
    for(const n of teacher?[teacher]:near){
      const p=teacher?(window.Household?.canWelcome?.(S,n.id)?{kind:'welcome'}:{kind:'lesson'}):pendingEvent(n.id);if(!p)continue;
      if(p.kind==='scene'||p.kind==='story'||p.kind==='tale')continue;   // 일화·이야기는 저절로 나오지 않는다: 머리 위 「…」를 보고 말을 걸면 본다(playPending)   // 첫인사가 남았으면 인사부터 하고 곧바로 이어서 알려 준다
      autoEventAt=time;S.player.moving=false;clearInput();faceToward(n.x-S.player.x,n.y-S.player.y);
      if(p.kind==='welcome'){const lines=window.Household.welcome(S,n.id);F.save(S);showDialogue(n.id,lines,null,[]);return;}
      if(p.kind==='lesson'){const lesson=window.GardenTutorial.lessonFor(S,n.id);if(lesson)playLesson(n.id,lesson,focusWorld);return;}
    }
  }
  // 말을 걸었을 때: 기다리던 일화·이야기가 있으면 메뉴보다 먼저 보여 준다.
  function playPending(id){
    const p=pendingEvent(id);if(!p||(p.kind!=='scene'&&p.kind!=='story'&&p.kind!=='tale'))return false;
    if(p.kind==='tale'){showTale(p.tale);return true;}
    if(p.kind==='scene'){const r=p.ev.start();if(!r?.ok){if(r?.text)toast(r.text,'error');return false;}updateHUD(true);miniDirty=true;sfx('quest');showDialogue(id,r.lines||[],()=>{if(r.tip)showTip(r.tip);if(r.text)toast(r.text,'good');focusWorld();},[],{sceneTitle:r.sceneTitle});return true;}
    const r=window.Household.act(S,id,'scene');if(!r?.ok)return false;updateHUD(true);sfx('quest');showDialogue(id,r.dialogue||[],()=>{if(r.text)toast(r.text,'good');focusWorld();},[]);return true;
  }
  function showStory(scene,returnJournal=false){
    if(!scene?.lines?.length)return false;
    const session=gameSession,state=S;
    const finish=()=>{if(session!==gameSession||state!==S)return;if(!scene.replay){window.GardenStory.finish(S,scene.id);saved();}if(returnJournal)openJournal('story');};
    const cancel=()=>{if(session!==gameSession||state!==S)return;if(!scene.replay){window.GardenStory.defer(S);saved();}if(returnJournal)openJournal('story');};
    closeModal();showDialogue(scene.npc,scene.lines,finish,[],{sceneTitle:scene.title,cancel});return true;
  }
  function storyStep(dt){
    if(paused()||S.player.moving||field?.dragging||keys.KeyC||keys.KeyX||mouseHeld){storyIdle=0;return;}
    if((storyIdle+=dt)<.9)return;storyIdle=0;
    const scene=window.GardenStory?.poll(S);if(scene){showStory(scene);return;}
    const tale=window.GardenTale?.poll(S);if(tale&&!(tale.lead&&npcs.some(n=>n.id===tale.lead&&!n.gone)))showTale(tale);   // 주인공이 곁에 있는 장면은 저절로 열지 않는다: 그 사람 머리 위 「…」를 보고 말을 걸면 본다
  }
  function showTale(scene,back=false){
    if(!scene?.lines?.length)return false;
    const session=gameSession,state=S;
    const finish=()=>{if(session!==gameSession||state!==S)return;if(!scene.replay){const text=window.GardenTale.finish(S,scene.id);saved();updateHUD(true);if(text)toast(text,'good');}if(back)openJournal('tale');};
    const cancel=()=>{if(session!==gameSession||state!==S)return;if(!scene.replay)window.GardenTale.defer(S,scene.id);if(back)openJournal('tale');};
    closeModal();showDialogue(scene.npc,scene.lines,finish,[],{sceneTitle:scene.title,cancel});return true;
  }
  // 장소 안내: 위치만 짧게. 아이콘 · 층 · 이름을 한 줄의 촘촘한 띠로.
  const AREA_ICON={greenhouse:'🪴',garden:'🌿',woods:'🌲',camp:'⛺',forecourt:'⛲'};
  function showArea(){
    clearTimeout(mapBannerTimer);const banner=$('areaBanner'),m=map();
    const room=m.interior?F.getRoom?.(S)?.name:'';
    banner.innerHTML=`<i class="ab-ico">${AREA_ICON[m.id]||(m.interior?'🏛️':m.wild?'🌲':'📍')}</i>${m.floor?`<em class="ab-floor">${m.floor}F</em>`:''}<strong>${esc(m.shortName||m.name)}</strong>${room&&room!==(m.shortName||m.name)?`<small>${esc(room)}</small>`:''}`;
    banner.classList.remove('hidden');banner.style.animation='none';void banner.offsetWidth;banner.style.animation='';mapBannerTimer=setTimeout(()=>banner.classList.add('hidden'),2600);
  }
  async function switchMap(id,spawn){
    if(transition || (id==='greenhouse' && !S.flags.greenhouseRestored))return;
    {const pre=window.GardenContent?.beforeMap?.(S,id,spawn);if(pre?.spawn)spawn=pre.spawn;}/* 검은 숲 미궁: 층을 만들고 들어갈 자리 */sfx('door');const session=gameSession;transition=true;clearInput();$('fade').classList.add('show');await Promise.all([new Promise(r=>setTimeout(r,380)),prepareMap(id)]);if(session!==gameSession)return;
    const firstVisit=!S.visited?.[id];
    S.mapId=id;syncMusic();S.player.x=spawn.x;S.player.y=spawn.y;S.player.face=spawn.face||(map().interior?'up':'right');S.visited=S.visited||{};S.visited[id]=true;resetRuntime();saved();$('fade').classList.remove('show');transition=false;showArea();
    if(firstVisit&&id==='greenhouse'){
      toast('온실에서는 사계절 내내 재배할 수 있어요. 비가 와도 물을 주세요.','good');
    }
    if(id==='woods'&&!S.flags.firstForestSeen){S.flags.firstForestSeen=true;toast(touchUI()?'‘공격’과 ‘괴력’으로 싸우고, 바닥에 표시가 뜨면 ‘회피’를 누르세요.':'순찰 · 4 맨손 선택 후 좌클릭 / C 공격 · K 괴력 충격 · Space 회피','good');toast(touchUI()?'수첩에서 가방을 열어 음식을 드세요.':'E로 가방을 열어 음식을 사용할 수 있습니다.');}
    // 남쪽 개간지: 밭을 하나도 만들지 않은 동안에는 들어올 때마다 괭이질을 알려 준다(잔디에 괭이질해야 하는 것을 모르는 분이 많았다).
    if(id==='farmland'&&!(window.GardenLand?.tilledCount?.(S)>0))toast(touchUI()?'괭이를 골라 빈 잔디를 누르면 밭이 됩니다. 잡초와 돌이 있는 자리는 먼저 치우세요.':'1번 괭이를 들고 빈 잔디에 좌클릭 / C를 하면 밭이 됩니다. 잡초와 돌이 있는 자리는 먼저 치우세요.','good');
    if(id==='camp'&&!S.flags.firstCampSeen){S.flags.firstCampSeen=true;showDialogue('finnian',['이 안쪽에 숨어 있었구나. 저택 쪽으로는 못 가게 해야겠어.']);}
  }
  function showDialogue(npc,lines,done,choices=[],extra={}){
    dialogue={npc,cast:npc,lines:(Array.isArray(lines)?lines:[lines]).filter(Boolean),index:0,done,choices,...extra};
    { // 여러 사람이 주고받는 대화(사용인끼리·손님과·시엘과)에서는 사람마다 테마가 바뀌지 않게 그날의 저택 음악을 그대로 튼다.
      const who=new Set([npc]);for(const l of dialogue.lines){const sp=typeof l==='string'?(/^([a-z_]+)\|/.exec(l)||[])[1]:l?.speaker;if(sp)who.add(sp);}
      who.delete('finnian');if(who.size>1||extra.ensemble)dialogue.noTheme=true;
    }
    $('dialogue').dataset.phase='line';
    if(!dialogue.lines.length){dlgEndAt=performance.now();dialogue=null;done?.();syncMusic();return;}
    clearInput();S.player.moving=false;
    // The world is paused through every line, choice and nested menu.
    // Replan only when simulation resumes, even after an Escape or a gift.
    const speaker=npcs.find(n=>n.id===npc);
    if(speaker&&!speaker.arrival)speaker.resumeWalk=true;
    $('dialogue').classList.remove('hidden');
    $('dialoguePortrait').className='stage-right portrait '+npc;
    renderDialogue();
  }
  const dialogueSegments=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ko',{granularity:'grapheme'}):null;
  function finishDialogueLine(){
    const typing=dialogue?.typing;
    if(!typing)return false;
    clearTimeout(typing.timer);
    dialogue.typing=null;
    $('dialogueText').textContent=typing.text;
    $('dialogueText').removeAttribute('aria-busy');
    $('dialogueNext').firstChild.data=typing.label;
    return true;
  }
  function typeDialogueLine(text){
    const box=$('dialogueText'),button=$('dialogueNext');
    box.scrollTop=0;
    if(motionPreference?.matches||text.length<2){
      box.textContent=text;
      box.removeAttribute('aria-busy');
      return;
    }
    const letters=dialogueSegments?Array.from(dialogueSegments.segment(text),s=>s.segment):Array.from(text);
    const typing=dialogue.typing={text,label:button.firstChild.data};
    button.firstChild.data='전체 보기 ';
    // 뒤에 올 글자까지 공간을 잡아 두면 단어가 완성될 때 줄바꿈이 튀지 않는다.
    const shown=document.createTextNode(''),rest=document.createElement('span');
    rest.style.visibility='hidden';
    box.setAttribute('aria-busy','true');
    box.replaceChildren(shown,rest);
    let i=0,visibleRange;
    function reveal(){
      if(dialogue?.typing!==typing)return;
      const letter=letters[i++];
      if(i===letters.length){finishDialogueLine();return;}
      shown.appendData(letter);
      rest.textContent=text.slice(shown.length);
      // 좁은 화면에서 대화창보다 긴 대사만 새로 나타난 줄까지 스크롤한다.
      if(!visibleRange&&box.scrollHeight>box.clientHeight)visibleRange=document.createRange();
      if(visibleRange){
        visibleRange.selectNodeContents(shown);
        const overflow=visibleRange.getBoundingClientRect().bottom-box.getBoundingClientRect().bottom;
        if(overflow>0)box.scrollTop+=Math.ceil(overflow/(renderer?.displayScale||1))+3;
      }
      const delay=/[.!?…。！？\n]/.test(letter)?180:/[,，]/.test(letter)?100:/\s/.test(letter)?16:36;
      typing.timer=setTimeout(reveal,delay);
    }
    reveal();
  }
  function renderDialogue(){
    const {npc,lines,index,choices}=dialogue;
    // 문자열 대사의 머리말: '피니안|…' 말고도 'snake|…'·'edward|…'처럼 말하는 사람의 id를 붙인 것도 받는다.
    const raw=lines[index],text0=typeof raw==='string'?raw:String(raw.text||''),pre=typeof raw==='string'?/^([a-z_]+)\|/.exec(text0):null,preId=pre&&(names[pre[1]]||window.GardenContent?.GUESTS?.[pre[1]]||pre[1]==='finnian')?pre[1]:'';
    const text=preId?text0.slice(preId.length+1):text0,speaker=typeof raw==='object'?raw.speaker:text.startsWith('피니안|')?'finnian':preId||npc;
    const left=speaker==='finnian',voice=left?'피니안':names[speaker]||window.GardenContent?.GUESTS?.[speaker]?.name||window.GardenContent?.FOES?.[speaker]?.name||'대화';
    if(!left)dialogue.cast=speaker;
    syncMusic();
    $('dialoguePortrait').className='stage-right portrait '+dialogue.cast+(window.GardenContent?.mapFace&&!window.GardenContent.mapFace(dialogue.cast)?' noart':'');
    $('dialogue').dataset.side=dialogue.cast==='finnian'?'solo':left?'left':'right';
    $('dialogue').dataset.beat=$('dialogue').dataset.beat==='a'?'b':'a'; // 대사가 바뀔 때마다 말하는 사람이 한 번 폴짝
    $('dialogueName').textContent=voice;
    const speakerId=dialogue.meal?dialogue.cast:dialogue.npc;
    const score=S.relationships?.[speakerId]??S.content?.guests?.[speakerId]?.rel;
    $('dialogueMeta').innerHTML=score==null?'':window.heartRow(score);
    $('dialogueChoices').innerHTML='';
    $('dialogueNext').innerHTML=`${index+1===lines.length?(choices.length?'계속':dialogue.sceneTitle?'장면 마치기':dialogue.done?'계속':'닫기'):'계속'} <kbd>X</kbd>`;
    const emote=window.GardenEmote?.pick(speaker,text.replace(/^피니안\|/,''),typeof raw==='object'?raw.emo:undefined)||{emo:'',text:text.replace(/^피니안\|/,'')};
    window.GardenEmote?.apply($('stageFinnian'),left?emote.emo:'');
    window.GardenEmote?.apply($('dialoguePortrait'),left?'':emote.emo);
    typeDialogueLine(emote.text);
    sfx('talk');
  }
  function presentChoices(){
    finishDialogueLine();
    if (dialogue.greeting) {
      const note=window.GardenContent?.heardGreeting?.(S,dialogue.greeting);
      dialogue.greeting=null;
      if(note)toast(note,'good');
    }
    dialogue.picking=true;
    $('dialogue').dataset.phase='choices';
    $('dialogueChoices').innerHTML=dialogue.choices.map((c,i)=>{
      if(c.fitting && Object.hasOwn(window.GardenContent.OUTFITS,c.fitting.key)){
        const {key,counts}=c.fitting;
        const pieces=counts.map(t=>`<span>${esc(t)}</span>`).join('');
        return `<button data-reply="${i}" class="tailor${c.pending?' pending':''}"><img alt="" src="assets/ciel-${key}-portrait.webp?v=1"><span><b>${esc(c.text)}</b><small>${pieces}</small></span></button>`;
      }
      const badge=c.event&&c.ready?'새 이야기':c.ready?'완료 가능':c.fresh?'새 의뢰':'';
      // 의뢰 칸: 맡을 일·이야기가 있으면 색을 달리하고 개수를 보여 준다(「지금 뭐 하고 있어요?」 같은 늘 있는 항목은 세지 않는다).
      return `<button data-reply="${i}" class="${badge?'ready':c.pending?'pending':''}${c.count?' has-tasks':''}">${badge?`<i class="choice-badge">${badge}</i>`:''}${esc(c.text)}${c.count?`<em class="choice-count">${c.count}</em>`:''}</button>`;
    }).join('');
    $('dialogueChoices').scrollTop=0;$('dialogueChoices').firstElementChild?.focus();
  }
  function chooseReply(i){
    if(!dialogue?.picking)return;
    const {npc,choices,done}=dialogue,choice=choices[i];if(!choice)return;
    if(choice.run){dlgEndAt=performance.now();dialogue=null;$('dialogue').classList.add('hidden');choice.run();syncMusic();return;}
    const r=window.Household.act(S,npc,choice.action,true);
    if(!r.ok){toast(r.text,'error');return;}
    updateHUD();miniDirty=true;sfx(r.sound||'talk');
    showDialogue(npc,r.dialogue||r.text,done);
  }
  // 오른쪽 클릭 = 뒤로 가기. 선택지에서는 '뒤로가기'(없으면 '대화 마치기')를 고르고, 창에서는 Esc처럼 닫는다.
  function goBack(){
    if(dialogue&&$('dialogue').dataset.phase==='choices'&&Array.isArray(dialogue.choices)){
      const list=dialogue.choices;let i=list.findIndex(c=>/뒤로가기/.test(c.text||''));
      if(i<0)i=list.findIndex(c=>/대화 마치기|이제 돌아가도|그만두기|닫기/.test(c.text||''));
      if(i>=0){chooseReply(i);return true;}
      const done=dialogue.cancel||dialogue.done;dlgEndAt=performance.now();dialogue=null;$('dialogue').classList.add('hidden');sfx('close');done?.();syncMusic();if(!modalType)focusWorld();return true;
    }
    if(!dialogue&&modalType){closeModal();return true;}
    return false;
  }
  window.addEventListener('pointerdown',e=>{if(e.button!==2||!started)return;
    if(modalType==='bag'&&e.target.closest('.quick-row [data-pos]'))return; // 단축칸 우클릭은 등록 해제
    if(!dialogue&&modalType==='shipping'&&e.target.closest('.sb-grid [data-ship-one]'))return; // 한 개 출하는 contextmenu에서만 처리
    if((dialogue&&$('dialogue').dataset.phase==='choices')||(!dialogue&&modalType)){e.preventDefault();e.stopPropagation();goBack();}},true);
  window.addEventListener('contextmenu',e=>{if(started&&(dialogue||modalType))e.preventDefault();},true);
  $('dialogueChoices').onclick=e=>{
    e.stopPropagation?.();
    const b=e.target.closest('[data-reply]');if(b)chooseReply(+b.dataset.reply);
  };
  $('dialogue').onclick=e=>{
    if(!dialogue||e.target.closest('button')||e.target.closest('#dialogueChoices'))return;
    nextDialogue();
  };
  function nextDialogue(){
    if(!dialogue)return;
    if(dialogue.picking)return;
    if(finishDialogueLine())return;
    if(dialogue.index===dialogue.lines.length-1 && dialogue.choices.length){presentChoices();return;}
    if(++dialogue.index<dialogue.lines.length){renderDialogue();return;}
    const done=dialogue.done;dlgEndAt=performance.now();dialogue=null;$('dialogue').classList.add('hidden');done?.();syncMusic();
    if(!modalType&&!dialogue)focusWorld();
  }
  function claimLines(r){
    if(!r.dialogue)return r.text;
    const lines=[...r.dialogue];
    if(r.quest==='firstHarvest')lines[1]='피니안|그럼 바르도 씨한테도 전해 줘야지. 다음엔 당근도 해 보겠다고요!';
    if(r.quest==='firstHarvest')lines.push('마침 주방에서도 일주일에 한 번 시식상을 차리기로 했습니다. 피니가 기른 채소를 조금 남겨 바르도에게 가져다주시겠어요?');
    if(r.quest==='greenhouse')lines[1]='피니안|유리가 반짝반짝해요! 이제 겨울에도 다과회에 쓸 딸기를 기를 수 있겠어요!';
    if(r.quest==='prepare')lines.push(...(window.GardenTutorial?.explain(S,'report')||[]));
    const credit=F.estateCredit(S);
    if(F.QUESTS[r.quest]?.giver==='세바스찬' && credit===2)lines.push('피니, 순찰하러 나가는 날은 바르도에게 식량을 받아 가세요. 주방에는 제가 일러 두겠습니다.');
    if(F.QUESTS[r.quest]?.giver==='세바스찬' && credit===4 && S.flags.trailReported)lines.push('피니, 약속한 취사 도구를 숲으로 보내 두었습니다. 뒷숲에서 의뢰 일지를 열어 사용하세요.');
    F.save(S);return lines;
  }
  function openGuest(id,skip=false){
    if(modalType)closeModal();
    const g=window.GardenContent.guest(S,id);if(!g)return;
    startConversationMusic(id);
    const wrap=(c,parentMenu)=>({text:c.text,fitting:c.fitting,ready:c.ready||(c.menu&&c.menu.some(m=>m.ready)),pending:c.pending,run:()=>{
      if(c.end)return focusWorld();
      if(c.gift)return openGiftPicker(id);
      if(c.menu){
        const showMenu=()=>{
          const back=c.fitting ? parentMenu : ()=>openGuest(id,true);
          showDialogue(id,c.prompt,null,[...c.menu.map(item=>wrap(c.stay?{...item,stay:true}:item,showMenu)),{text:'뒤로가기',run:back}]);
          presentChoices();
        };
        showMenu();
        return;
      }
      const r=c.start();
      if(!r.ok){toast(r.text,'error');openGuest(id,true);return;}
      if(r.choices?.length){   // 질문 뒤에 대답을 고른다(이야기 나누기 · 물어보기)
        if(r.text)toast(r.text,'good');updateHUD(true);
        showDialogue(id,r.lines,null,[...r.choices.map(x=>wrap({text:x.title,start:x.start,stay:c.stay},parentMenu)),...(c.back?[{text:'뒤로가기',run:()=>openGuest(id,true)}]:[])]);
        return;
      }
      updateHUD(true);miniDirty=true;sfx(r.short?'error':'quest');
      if(c.invite && partyIds().includes(id)){
        showDialogue(id,r.lines,()=>{focusWorld();if(r.text)toast(r.text);},[],{sceneTitle:r.sceneTitle});
        return;
      }
      showDialogue(id,r.lines,()=>{if(r.accepted){focusWorld();systemNotice('의뢰를 받았습니다',r.accepted[0],r.accepted[1]);return;}if(r.text)toast(r.text,r.short?'error':'good');if(r.ending)window.GardenContent.playEnding(S);else if(c.stay&&parentMenu)parentMenu();else openGuest(id,true);},[],{sceneTitle:r.sceneTitle});   // 물어보기는 답을 들은 뒤 다시 물어보기 목록으로
    }});
    // 방문객도 첫 메뉴는 이야기 나누기 / 의뢰 / 대화 마치기 세 가지.
    const talk=g.choices.find(c=>c.text==='이야기 나누기'),end=g.choices.find(c=>c.end),tasks=g.choices.filter(c=>c!==talk&&c!==end),top=[];
    const last=Array.isArray(g.hello)?g.hello[g.hello.length-1]:g.hello;
    if(talk)top.push(talk);
    if(id==='snake'&&(S.quests?.prepare||F.opened(S))&&!partyIds().includes(id)&&window.GardenContent.inviteCompanion){
      const invite=window.GardenContent.inviteCompanion(S,id);
      top.push({text:invite.title,start:invite.start,invite:true});
    }
    const ask=window.GardenContent.guestAskMenu?.(S,id);if(ask)top.push(ask);   // 손님에게도 물어보기
    const now=window.GardenContent.guestNow?.(S,id);if(now)top.push(now);   // 지금 뭐 하고 있어요?(의뢰가 아니므로 첫 메뉴에 둔다)
    if(tasks.length)top.push({text:'의뢰',prompt:last,menu:tasks,count:taskCount(tasks),ready:tasks.some(c=>c.ready),fresh:tasks.some(c=>c.fresh)});
    top.push({text:giftMenuLabel(id),gift:true});
    if(end)top.push(end);
    showDialogue(id,g.hello,null,top.map(item=>wrap(item)),{greeting:skip?null:last});
    if(skip)presentChoices();
  }
  function reportToButler(id){
    if(id!=='sebastian')return false;
    const report=window.GardenTale?.firstReport?.(S);
    return report&&showTale(report);
  }
  function talkNPC(npc){
    if(reportToButler(npc))return;
    if(window.GardenNpcLife?.talk?.(npc)){startConversationMusic(npc);return;}   // 이벤트 중인 사람(머리 위 ! 말풍선)
    if(playPending(npc)){startConversationMusic(npc);return;}   // 기다리던 일화·이야기(머리 위 …)
    if(guestOnly(npc))return openGuest(npc);
    F.interactNPC(S,npc);updateHUD();
    // 처음 말을 건 사용인이라면 인사부터 한다.
    const hi=window.Household?.welcome?.(S,npc);
    if(hi){F.save(S);startConversationMusic(npc);showDialogue(npc,hi,()=>talkNPC(npc),[]);return;}
    // 오늘 이 사람이 맡은 안내(바르도·타나카·스네이크)가 있으면 먼저 듣는다.
    const lesson=window.GardenTutorial?.lessonFor?.(S,npc);
    if(lesson){playLesson(npc,lesson,()=>npcConversation(npc,true));return;}
    npcConversation(npc);
  }
  const boxScenes=[
    ['상자를 열어 보기','sebastian',['피니안|장작 밑에 정말 상자가 있었어요! 세바스찬 씨, 안에서 달그락거려요.','흔들지 마세요, 피니. ……다행히 봉투는 멀쩡하군요. 백딸기 씨앗입니다.','피니안|제가 찾아냈으니까 첫 열매도 제가 가져올게요. 어느 포기인지 팻말을 꽂아 둘래요!']],
    ['첫 백딸기 건네기','bard',['피니안|바르도 씨, 첫 열매예요! 하얘서 덜 익었나 했는데, 꼭지에서 딸기 냄새가 나요.','이리 줘 봐. 반은 그대로 두고 반은 살짝 졸이자. 같은 열매를 써야 불에 올린 차이를 알지.']],
    ['백딸기 시식하기','bard',['자, 이쪽은 생으로 썬 거고 저쪽은 한 숟갈 졸인 거야. 피니, 네가 먼저 골라 봐.','피니안|생으로 먹은 쪽이요! 졸인 건 더 단데, 아까 밭에서 맡은 냄새가 없어졌어요.','그 말을 그대로 도련님께 드리자고. 빈 접시만 가져가진 말고. 어이, 그 한 조각은 남겨 둬라!']],
    ['시식 결과 보고하기','ciel',['피니안|도련님, 상자에서 찾은 씨앗으로 기른 백딸기예요. 두 가지로 맛봤는데, 이쪽을 드셨으면 좋겠어요.','왜지? 졸인 쪽이 오래 두기에는 편할 텐데.','피니안|네. 그런데 졸이면 빨간 딸기로 만든 거랑 구별이 안 갔어요. 생으로 드셔야 이걸 기른 보람이 있어요.','향이 먼저 나네. 첫 견본은 생과로 보내자. 상회에 도착할 때까지 이 향이 남는지 확인해 줘.','피니안|네! 그럼 다음엔 밭에서 딴 시간이랑 상자 연 시간도 같이 적어 둘게요.']]
  ];
  // 장면 결과를 대사로 보여 준다. 결과에 choices가 있으면 마지막 줄 뒤에 고를 수 있다.
  // 스네이크가 닭장·외양간을 짓는 장면: 화면이 어두워지고 망치 소리 → 두 시간 뒤 목장 터에서 다 지어진 모습 → 마무리 대사.
  async function playBuild(npc,b){
    if(transition)return;
    const session=gameSession,fade=$('fade'),wait=ms=>new Promise(r=>setTimeout(r,ms));
    let r=null;transition=true;clearInput();
    try{
      fade.classList.add('show');await Promise.all([wait(440),prepareMap('garden')]);if(session!==gameSession)return;
      const dawn=$('dayTransition');$('dawnHeading').textContent='뚝딱, 뚝딱……';$('dawnDate').textContent=(b.title||'짓는 중')+' · 두 시간 뒤';dawn.classList.add('show');
      for(const cue of ['woodHit','woodHit','stoneHit','woodHit','woodHit','woodHit','woodBreak']){sfx(cue);await wait(340);if(session!==gameSession)return;}
      r=window.GardenContent.action(S,'ranch','build',b.id);
      if(r?.ok){F.advanceMinutes(S,120);S.mapId='garden';syncMusic();S.player.x=b.door[0]*T;S.player.y=(b.door[1]+1.1)*T;S.player.face='up';S.visited=S.visited||{};S.visited.garden=true;resetRuntime();saved();}
      lastPaintKey='';updateHUD(true);miniDirty=true;await wait(260);if(session!==gameSession)return;
      $('dayTransition').classList.remove('show');fade.classList.remove('show');await wait(440);
    }finally{if(session===gameSession){$('dayTransition').classList.remove('show');fade.classList.remove('show');clearInput();transition=false;}}
    if(session!==gameSession)return;
    if(!r?.ok){if(r?.text)toast(r.text,'error');return;}
    for(let i=0;i<6;i++)addEffect(i%2?'sparkle':'dust',b.door[0]*T+(i-2.5)*26,(b.door[1]-1.2)*T-(i%3)*18,{maxAge:.9+i*.08});
    shake=5;sfx('quest');showArea();
    showDialogue(npc,b.lines||[],()=>{toast(r.text,'good');checkQuestNotice();focusWorld();},[],{sceneTitle:b.title});
  }
  function playScene(npc,r,fromTable=false){
    if(r.build&&!fromTable){const b=r.build;showDialogue(npc,r.lines||[],()=>playBuild(npc,b),[],{sceneTitle:r.sceneTitle});return;}
    const done=()=>{if(r.text)toast(r.text,'good');if(fromTable)return focusWorld();if(r.ending)window.GardenContent.playEnding(S);else if(r.panel)openPanel(r.panel);
      else if(r.reopen){const ev=(window.GardenContent?.npcScenes(S,npc)||[]).find(e=>e.title===r.reopen),x=ev?.start();if(x?.ok&&x.lines?.length){playScene(npc,x);presentChoices();}else openNPC(npc);}   // 같은 목록으로 돌아간다
      else{openNPC(npc);if(r.backTo){const c=dialogue?.choices?.find(c=>c.text===r.backTo);if(c){c.run();}}}};   // 한 단계 위 목록으로
    if(!r.lines?.length){done();return;}
    const picks=(r.choices||[]).map(c=>({text:c.title,run:()=>{const x=c.start();if(!x.ok){toast(x.text,'error');if(fromTable)focusWorld();else openNPC(npc);return;}updateHUD(true);miniDirty=true;playScene(npc,x,fromTable);}}));
    showDialogue(npc,r.lines,picks.length?null:done,picks,{sceneTitle:r.sceneTitle,meal:!!r.meal});
  }
  function npcConversation(npc,skipLine=false){
    startConversationMusic(npc);
    const greeting=window.Household.greeting(S,npc), choices=[];
    const stage=S.flags.boxStage||0;
    const scene=stage===0?0:stage===2?1:stage===3 && S.day>=S.flags.boxDinner?2:stage===4?3:-1;
    const row=boxScenes[scene];
    if(S.flags.trailReported && row?.[1]===npc && (stage!==2 || S.inventory.box_sample))
      choices.push({text:row[0],run:()=>{
        const r=F.boxTrial(S,npc);
        if(!r.ok){toast(r.text,'error');openNPC(npc);return;}
        updateHUD(true);showDialogue(npc,row[2],()=>openNPC(npc),[],{sceneTitle:'흰 열매의 쓰임새'});
      }});
    for(const ev of window.GardenContent?.npcScenes(S,npc)||[])choices.push({text:ev.title,social:!!ev.social,event:!ev.social&&!REPEAT.test(ev.title)&&ev.mark===undefined,fresh:ev.mark==='?',ready:ev.ready??(ev.mark!==undefined?ev.mark==='!':(!ev.social&&!REPEAT.test(ev.title))),run:()=>{
      const r=ev.start();
      if(!r.ok){toast(r.text,'error');openNPC(npc);return;}
      updateHUD(true);miniDirty=true;sfx('quest');playScene(npc,r);
    }});
    const returnToMenu=()=>openNPC(npc);
    if(greeting.choices.length)choices.push({text:'이야기 나누기',run:()=>{
      saved(); // 답변 전에 다시 불러와도 오늘의 질문을 유지한다.
      showDialogue(npc,greeting.text.split('\n').pop(),returnToMenu,greeting.choices);
    }});
    const panel=document.createElement('div');panel.innerHTML=npcContents(npc);
    const actions=Array.from(panel.querySelectorAll('button:enabled')).filter(b=>!b.dataset.house?.startsWith('reply'));
    const gifts=actions.filter(b=>b.dataset.house?.startsWith('gift:'));
    const asChoice=b=>{
      const [key,value]=Object.entries(b.dataset)[0];
      const title=b.closest('article')?.querySelector('h3')?.firstChild?.textContent.trim();
      const label=(key==='commission'||key==='tasting'||(key==='house'&&['accept','finish'].includes(value)))?
        (key==='tasting'?F.ITEMS[value].name:title||'부탁')+' · '+b.textContent.trim():b.textContent.trim();
      const ready=key==='commission'?!!F.getQuestStatus(S,value).ready:key==='house'&&value==='finish'?!!window.Household.favor(S,npc)?.ready:undefined;
      return {text:label,ready:ready===true,pending:ready===false,run:()=>{
        // 인물 정보 창은 화면에 띄우지 않는다. 같은 버튼을 바로 실행하고, 아무 일도 없으면 메뉴로 돌아온다.
        openNPCDetails(npc);
        const live=Array.from($('modalContent').querySelectorAll('button:enabled')).find(el=>el.dataset[key]===value);
        if(live)live.click();
        if(modalType==='npc')openNPC(npc);
      }};
    };
    choices.push(...actions.filter(b=>!gifts.includes(b)).map(asChoice));
    // 첫 메뉴는 세 가지로 줄인다: 이야기 나누기 / 의뢰(나머지 전부) / 대화 마치기.
    const hello=window.Household.hello(S,npc),talk=choices.find(c=>c.text==='이야기 나누기'),direct=choices.filter(c=>['씨앗과 물품','요리하기','저택 기여'].includes(c.text)),social=choices.filter(c=>c.social),events=choices.filter(c=>c.event),tasks=choices.filter(c=>c!==talk&&!direct.includes(c)&&!c.social&&!c.event),top=[...events];   // 이야기 이벤트(낚싯대 빌리기 같은 것)는 첫 메뉴에 바로 보인다
    if(talk)top.push(talk);
    { const nowAt=tasks.findIndex(c=>/^지금 뭐 하고/.test(c.text));if(nowAt>=0)top.push(...tasks.splice(nowAt,1)); }   // 「지금 뭐 하고 있어요?」는 의뢰가 아니므로 첫 메뉴에 둔다
    if(social.length)top.push({text:'함께하기',run:()=>{showDialogue(npc,hello,null,[...social,{text:'뒤로가기',run:returnToMenu}]);presentChoices();}});
    top.push(...direct); // 상점과 요리는 첫 메뉴에서 바로 연다
    top.push({text:giftMenuLabel(npc),run:()=>openGiftPicker(npc)});
    // 스네이크도 다른 사람과 같다: 부탁이 없으면 「부탁 확인」을 따로 띄우지 않는다.
    if(tasks.length)top.push({text:'의뢰',count:taskCount(tasks),ready:tasks.some(c=>c.ready),fresh:tasks.some(c=>c.fresh),run:()=>{showDialogue(npc,hello,null,[...tasks,{text:'뒤로가기',run:returnToMenu}]);presentChoices();}});
    top.push({text:'대화 마치기',run:focusWorld});
    showDialogue(npc,hello,null,top,{greeting:skipLine?null:hello});
    if(skipLine)presentChoices();
  }
  function openNPC(npc){if(modalType)closeModal();npcConversation(npc,true);
  }
  function closeModal(){hideFeedback();delete $('modal').dataset.panel;const quitting=modalType==='quit'||modalType==='quitHelp',wasCooking=modalType==='cook';if(modalType==='fishing')window.GardenContent?.stopFishing();if(modalType==='panel')window.GardenContent?.panelClose?.(S,panelId);dragEnd();rackClear=rackSwap=false;rackFrom=-1;if(modalType)sfx('close');modalType='';modalTab='';pendingSaveAction=null;pendingImport=null;importReadToken++;$('modal').classList.add('hidden');clearInput();if(started)focusWorld();else $(quitting?'quitGameBtn':'continueBtn').focus();if(wasCooking)syncMusic();
    // A panel may hand off to another NPC screen in the same action.
    if(conversationMusic)queueMicrotask(syncMusic);
  }
  // 돈을 쓰는 창(가게·작업대·씨앗·도감·사업·목장)에는 제목 옆에 지금 예산을 보여 준다.
  const MONEY_VIEWS=new Set(['shop','workbench','seeds']),MONEY_PANELS=new Set(['seedbook','biz','ranch','missions']);
  function modalCoin(){
    const head=$('modal')?.querySelector('.modal-card>header');if(!head||!S)return;
    let el=$('modalCoin');
    const show=started&&!!modalType&&(MONEY_VIEWS.has(modalType)||(modalType==='panel'&&MONEY_PANELS.has($('modal').dataset.panel)));
    if(!show){el?.remove();return;}
    if(!el){el=document.createElement('span');el.id='modalCoin';el.className='modal-coin';el.title='정원 예산';head.insertBefore(el,$('closeModal'));}
    const t=window.farthingNumber(S.gold);if(el.dataset.v!==t){el.dataset.v=t;el.innerHTML=`<span class="coin"></span><b>${esc(t)}</b>`;}
  }
  function openModal(type,title,content,tabs=[]){
    queueMicrotask(modalCoin);
    if(type!=='panel')delete $('modal').dataset.panel;
    if(modalType!==type)hideFeedback();
    if(smallUI()){
      pendingToasts.length=0;
      $('toastStack').replaceChildren();
      $('areaBanner').classList.add('hidden');
    }
    const cookingChanged=type!==modalType&&(type==='cook'||modalType==='cook');if(type!==modalType)sfx(modalType?'tab':'open');modalType=type;clearInput();$('modal').dataset.view=type;$('modalTitle').textContent=title;$('modalContent').innerHTML=content;$('modalContent').scrollTop=0;$('modalTabs').innerHTML=tabs.map(t=>`<button data-tab="${esc(t.id)}" class="${modalTab===t.id?'active':''}">${esc(t.name)}</button>`).join('');$('modal').classList.remove('hidden');$('modalContent').scrollTop=0;$('closeModal').focus();if(cookingChanged)syncMusic();}   // 숨긴 채로는 스크롤을 못 돌려서, 보인 뒤 한 번 더
  function contributionCard(place){
    const credit=F.estateCredit(S), flags=S.flags;
    let note='세바스찬에게 업무 두 건을 보고하면 주방에서 순찰 식량을 받을 수 있습니다.';
    if(credit>=2)note=!flags.patrolPacked?'저택 1층 주방의 바르도에게 첫 순찰용 빵을 받으세요.':
      !flags.seedLabel?'뒤뜰 동쪽 길로 나가 뒷숲 입구에서 오솔길을 따라 첫 장작더미를 조사하세요.':
      !flags.trailReported?'삼나무 상자의 표찰을 세바스찬에게 가져가세요.':
      credit<4?'표찰 보고 완료. 업무 네 건을 보고하면 뒷숲에서 취사할 수 있습니다.':'뒷숲에서 의뢰 일지를 열면 챙겨 온 재료로 요리할 수 있습니다.';
    let action='';
    if(place==='bard' && credit>=2)action=`<button class="small-btn" data-duty="supply" ${flags.supplyDay===S.day?'disabled':''}>${flags.supplyDay===S.day?'오늘 식량 수령 완료':'오늘의 순찰 식량 받기'}</button>`;
    if(place==='sebastian' && flags.seedLabel && !flags.trailReported)action='<button class="small-btn" data-duty="report">주운 표찰 보여 주기</button>';
    if(place==='journal' && credit>=4 && flags.trailReported && S.mapId==='woods')action='<button class="small-btn" data-duty="cook">야외 취사</button>';
    if(flags.trailReported){
      const stage=flags.boxStage||0;
      note+=' '+['세바스찬과 회수한 상자를 열어 보세요.',`상자의 백딸기 씨앗을 채소밭에 심고 ${F.CROPS.white_strawberry.days}일간 물을 주세요.`,'첫 열매를 주방의 바르도에게 건네세요.','시식 예정일은 '+flags.boxDinner+'일째입니다. 당일 또는 이후 바르도에게 말을 거세요.','시엘에게 시식 결과를 보고하세요.','생과 견본 보고 완료.'][stage];
    }
    return `<section class="list-card"><div class="row"><h3>종자 상자의 행방</h3><span class="tag">업무 보고 ${credit}건</span></div><p>${note}</p>${action}</section>`;
  }
  function tastingCard(inKitchen=false){
    if(!F.opened(S))return '';
    const {menu,entries,daysLeft,served,ready}=F.tastingStatus(S);
    const deadline=daysLeft===0?'오늘 저녁':daysLeft+'일 뒤 저녁';
    const rows=entries.map(({id,paid,need})=>{
      const button=inKitchen && paid<need?` <button class="small-btn" data-tasting="${id}" ${!S.inventory[id]?'disabled':''}>가진 만큼 맡기기</button>`:'';
      return `<div class="row"><span>${itemIcon(id)} ${F.ITEMS[id].name} · 맡김 ${paid}/${need}</span>${button}</div>`;
    }).join('');
    return `<section class="list-card"><div class="row"><h3>주방 시식회 · ${menu.name}</h3><span class="tag">${deadline}</span></div><p>${menu.note}</p>${rows}<p>${ready?'준비 완료. 시식일에 잠을 자면 결과를 확인합니다.':'저택 1층 바르도에게 재료를 나누어 맡기세요. 이번 주를 넘겨도 맡긴 재료는 보관됩니다.'}</p><small>시식 ${served}회 · 완료 보상은 순찰용 도시락과 바르도 친밀도 +5${served?'':' · 첫 시식에서 도시락 조리법 습득'}</small></section>`;
  }
  function npcContents(id){
    const bagService=id==='meyrin'?upgradeCard(F.UPGRADES.satchel):id==='bard'?contributionCard(id)+tastingCard(true):id==='sebastian'?contributionCard(id):'';
    return window.Household.panel(S,id,itemIcon)+bagService;
  }
  function openNPCDetails(id){
    if(window.Household){modalTab=id;openModal('npc',names[id]+' · 대화와 의뢰',npcContents(id));return;}
    modalTab=id;const relation=Math.min(100,S.relationships[id]||0);const qs=Object.keys(F.QUESTS).filter(q=>(id==='sebastian'?q!=='greenhouse':id==='tanaka'&&q==='greenhouse')&&F.getQuestStatus(S,q).active&&!S.quests[q]);
    const gifts=Object.keys(S.inventory).filter(k=>S.inventory[k]>0&&giftable(k));
    let content=`<div class="npc-row"><div class="portrait ${id}"></div><div><h3>${names[id]}</h3><p>친밀도 ${S.relationships[id]||0}</p><div class="relationship-bar"><i style="width:${relation}%"></i></div></div></div>`;
    qs.forEach(q=>{const st=F.getQuestStatus(S,q);content+=`<div class="list-card"><div class="row"><h3>${esc(st.title)}</h3><span class="tag">${st.ready?'보고 가능':'진행 중'}</span></div><p>${esc(st.description)}</p><div class="progress-copy">${esc(st.progress)}</div><p>보상 · ${esc(st.reward)}</p><button class="small-btn" data-claim="${q}" ${st.ready?'':'disabled'}>완료 보고하기</button></div>`;});
    if(id==='bard')content+='<div class="big-actions"><button data-open="cook">주방에서 요리하기</button></div>';
    content+=`<h3 style="margin-top:24px">선물</h3><p>하루에 한 번, 직접 기른 것이나 준비한 음식을 건넬 수 있습니다.</p>`;
    if(!canGift(id))content+='<div class="notice">지금은 선물을 건넬 수 없습니다.</div>';
    else if(gifts.length)content+=`<div class="inventory-grid">${gifts.map(k=>itemCard(k,S.inventory[k],`<button class="small-btn" data-gift="${id}:${k}">선물하기</button>`)).join('')}</div>`;
    else content+='<div class="notice">선물할 작물이나 음식이 없습니다.</div>';
    openModal('npc',names[id]+' · 대화와 의뢰',content);
  }
  function itemCard(id,qty,actions=''){const it=F.ITEMS[id];if(!it)return'';return `<div class="item-card"><div class="item-icon" style="color:${it.color||'#d9dba7'}">${itemIcon(id)}</div><span class="qty">${qty?`×${qty}`:''}</span><strong>${esc(it.name)}</strong><small>${esc(it.description||'')}</small>${actions?`<div class="item-actions">${actions}</div>`:''}</div>`;}
  const itemGroups={tool:'도구',weapon:'무기',seed:'씨앗',sapling:'묘목',crop:'수확물',forage:'채집물',fish:'물고기',animal:'목장',goods:'가공품',food:'음식',material:'재료'};
  const sortNames=['종류순','많은 순','출하 단가순'];
  let bagOrder=Math.max(0,sortNames.indexOf(readSetting('garden-bag-sort'))), bagItem='';
  function shortDate(offset){
    const date=F.getSeason({day:S.day+offset});
    return `${date.year!==F.getSeason(S).year?'내년 ':''}${date.name} ${date.day}일`;
  }
  function assigned(id){
    return hotOrder().flatMap((i,pos)=>slotInfo(i).item===id?[pos+1]:[]);
  }
  function pocketDetail(id){
    const it=F.ITEMS[id],qty=S.inventory[id],slots=assigned(id),c=F.CROPS[it.crop||it.prime||id];
    let facts='', actions='',note=it.description;
    if(it.type==='seed'&&c){
      facts=`<li>재배 <b>${c.days}일</b></li><li>기본가 <b>${window.priceTag(c.sell)}</b></li>`;
      note=`오늘 심고 매일 물을 주면 <em>${shortDate(c.days)}</em>에 수확합니다.${c.regrow?` 이후 ${c.regrow}일마다 다시 열립니다.`:''}`;
      actions=`<button class="primary" data-seed="${id}">${keyOf(2)}번에 들기</button>`;
    }else if(it.field){
      facts=`<li>구입가 <b>${window.priceTag(it.price)}</b></li>`;actions=`<button class="primary" data-seed="${id}">${keyOf(2)}번에 들기</button>`;
    }else if(it.type==='weapon'){
      const lv=Math.floor(+S.content?.combat?.wlv?.[id]||0);facts=`<li>공격력 <b>+${it.attack||0}${lv?` · 강화 +${lv}`:''}</b></li><li>출하 <b>${window.priceTag(F.shippingPrice(S,id))}</b></li>`;
    }else if(it.type==='tool'){
      facts='<li>쓰임 <b>손에 들고 쓰는 도구</b></li><li>출하 <b>할 수 없음</b></li>';
      if(id==='hoe'){
        const {cols,rows,count}=F.hoeSize(S.upgrades);
        note=`한 번에 최대 ${count}칸 · 가로 ${cols}칸 × 세로 ${rows}칸 · 기력 ${F.HEAVY_RP}`;
      }
    }else if(it.type==='sapling'){
      facts='<li>첫 수확 <b>7일</b></li><li>다시 수확 <b>3일</b></li>';note=touchUI()?'남쪽 과수원의 빈 자리에 다가가 ‘사용’을 누르세요.':'남쪽 과수원의 빈 자리에 다가가 우클릭하거나 X를 눌러 심습니다. 물을 줄 필요가 없습니다.';
    }else{
      const qty=availableToShip(id),base=F.shippingPrice(S,id);
      facts=`<li>기본 단가 <b>${window.priceTag(base)}</b></li><li>출하 가능액 <b>${window.priceTag(qty*base+window.GardenVariety.shippingBonusFor(S,id,qty))}</b></li>`;
      if(it.type==='food'){
        const p=S.player;
        note=`체력 +${it.hp} · 기력 +${it.rp} 회복<br>현재 체력 ${Math.ceil(p.hp)}/${p.maxHp} · 기력 ${Math.floor(p.rp)}/${p.maxRp}`;
        actions=`<button class="primary" data-food-select="${id}">${keyOf(4)}번에 들기</button><button data-eat="${id}" ${p.hp>=p.maxHp&&p.rp>=p.maxRp?'disabled':''}>먹기</button>`;
      }else if(id==='turnip'&&!S.quests.firstHarvest)note='첫 납품에 순무 3개가 필요합니다.';
    }
    return `<div class="pocket-head"><div class="pocket-art">${itemIcon(id)}</div><div><span>${itemGroups[it.type]}${slots.length?' · '+slots.join(' / ')+'번':''}</span><h3>${esc(it.name)} <small>×${qty}</small></h3></div></div>
    <ul class="pocket-facts">${facts}</ul><p>${note}</p>
    ${actions||holdable(id)?`<div class="pocket-use">${actions}<button data-register="${id}">퀵슬롯 등록</button></div>`:''}`;
  }
  let rackSwap=false,rackFrom=-1,rackClear=false;
  function clearHotbarItem(i){
    if(!F.clearHotbarSlot(S,i))return false;
    if(i===selectedSlot){field?.cancelStroke();pendingTool=null;lastToolTarget='';}
    syncSelectedTool();updateHUD(true);sfx('close');
    if(modalType==='bag'){
      const pos=keyOf(i)-1;
      openBag(modalTab);
      pocketHost.querySelector(rackClear?'[data-rackclear]':`[data-pos="${pos}"]`)?.focus({preventScroll:true});
    }
    const result=saved();
    if(result.ok&&!modalType)toast(`${keyOf(i)}번 칸을 비웠습니다. 물건은 가방에 있습니다.`);
    return true;
  }
  function pocketRack(){
    // 단축칸 1~9를 지금 순서대로 한 줄에. 칸끼리 끌어 놓으면 자리를 바꾸고, 가방 물건을 끌어 놓으면 그 칸에 넣는다.
    const cells=hotOrder().map((i,pos)=>{
      const key=pos+1,mark=`${selectedSlot===i?' on':''}${rackSwap&&rackFrom===pos?' picked':''}`,common=`draggable="${!rackClear}" data-pos="${pos}"`;
      if(rackClear){
        const slot=slotInfo(i),label=`${key}번 ${slot.name}${slot.item?' 등록 해제':''}`;
        return `<button ${common} ${i<5?`data-hot="${i}"`:`data-rack="${i-5}"`} ${slot.item?'':'disabled'} title="${esc(label)}" aria-label="${esc(label)}"><i>${key}</i>${slot.iconHTML}</button>`;
      }
      if(i<5){
        const slot=slotInfo(i);
        return `<button class="hot${mark}${slot.empty?' empty':''}" ${common} data-hot="${i}" title="${key}번 · ${esc(slot.name)}" aria-label="${key}번 ${esc(slot.name)}"><i>${key}</i>${slot.empty?'':slot.iconHTML}${slot.count!=null?`<b>${slot.count}</b>`:''}</button>`;
      }
      const slot=slotInfo(i);
      return `<button class="${mark.trim()}" ${common} data-rack="${i-5}" title="${key}번 · ${esc(slot.name)}" aria-label="${key}번 ${esc(slot.name)}"><i>${key}</i>${slot.empty?'+':slot.iconHTML}${slot.count!=null?`<b>${slot.count}</b>`:''}</button>`;
    }).join('');
    const hint=rackSwap?(rackFrom<0?'옮길 칸을 누르세요':'바꿀 자리를 누르세요'):rackClear?'':touchUI()?'물건을 고른 뒤 원하는 칸을 누르세요':'드래그로 등록 · 우클릭으로 해제';
    return `<div class="pocket-rack${rackSwap?' swapping':rackClear?' clearing':''}"><div><b>단축칸 1~9</b><span>${hint}</span>
      <button class="rack-swap" data-rackclear="1" aria-pressed="${rackClear}">${rackClear?'완료':'칸 비우기'}</button>
      <button class="rack-swap" data-rackswap="1" aria-pressed="${rackSwap}">${rackSwap?'완료':'순서 바꾸기'}</button></div>
      ${rackClear?'<p class="rack-guide" role="status">비울 칸을 누르세요. 물건은 가방에 남아요.</p>':''}<div class="quick-row">${cells}</div>
      <div class="rack-tools"><small>1~9번 어느 칸에나 등록할 수 있어요. 해제한 물건은 가방에 남습니다.</small><button data-rackreset="1">처음 순서로</button></div></div>`;
  }
  function swapHot(a,b){
    const o=hotOrder();if(a===b||o[a]==null||o[b]==null)return;
    [o[a],o[b]]=[o[b],o[a]];updateHUD(true);saved();sfx('tool');openBag(modalTab);
  }
  function registerPocket(i,id){
    if(modalType!=='bag'||modalTab==='storage'||!F.setHotbarSlot(S,i,id))return false;
    field?.cancelStroke();pendingTool=null;lastToolTarget='';
    bagItem=id;syncSelectedTool();updateHUD(true);saved();sfx('tool');
    openBag(modalTab);
    pocketHost.querySelector(`[data-pos="${keyOf(i)-1}"]`)?.focus({preventScroll:true});
    return true;
  }
  let carried=null;
  const pocketHost=$('modalContent');
  pocketHost.addEventListener('contextmenu',e=>{
    const cell=e.target.closest('.quick-row [data-pos]');
    if(cell&&modalType==='bag'&&!rackSwap){e.preventDefault();clearHotbarItem(hotOrder()[+cell.dataset.pos]);}
  });
  let carriedPos=-1, touchDrag=null, carriedQty=0;
  // Only a real pocket can leave the bag. The shortcut strip always just reorders.
  const dropHint=document.createElement('div');
  dropHint.id='groundDropHint';
  function carryStack(entry){
    carried=entry?.dataset.pocket||null;
    carriedQty=Number(entry?.dataset.qty)||0;
    if(!carried)return;
    dropHint.textContent=`${F.ITEMS[carried].name} ×${carriedQty} · 바닥에 놓기`;
    $('modal').append(dropHint);
  }
  function outsideBag(el){
    return carried && modalType==='bag' && modalTab!=='storage' &&
      (el===document.body||el===document.documentElement||el===dropHint||el===$('modal')||el?.matches?.('#modal > .modal-shade'));
  }
  function dropOutside(){
    const id=carried,qty=carriedQty;
    dragEnd();
    if(!id||rackClear||modalType!=='bag'||modalTab==='storage')return;
    const r=F.dropItem(S,id,qty);
    if(!r.ok){toast(r.text,'error');return;}
    pendingTool=null;field?.cancelStroke();syncSelectedTool();updateHUD(true);
    openBag(modalTab);sfx('tool');
    if(saved().ok)toast(r.text);
  }
  document.addEventListener('dragover',e=>{
    if(!carried)return;
    const outside=outsideBag(e.target);
    dropHint.classList.toggle('ready',outside);
    if(outside){highlightCell(null);e.preventDefault();e.dataTransfer.dropEffect='move';}
  });
  document.addEventListener('drop',e=>{
    if(!outsideBag(e.target))return;
    e.preventDefault();dropOutside();
  });
  const rackCell=el=>el?.closest?.('.quick-row [data-pos],.pockets [data-front]');
  function dragEnd(){
    carried=null;carriedPos=-1;carriedQty=0;
    dropHint.remove();dropHint.classList.remove('ready');
    touchDrag?.ghost?.remove();touchDrag=null;
    pocketHost.querySelector('.drop-to')?.classList.remove('drop-to');
  }
  function highlightCell(cell){
    const prev=pocketHost.querySelector('.drop-to');
    if(prev!==cell){prev?.classList.remove('drop-to');cell?.classList.add('drop-to');}
  }
  function dropOnCell(cell){
    const id=carried,from=carriedPos;
    dragEnd();
    if(!cell||modalType!=='bag'||rackClear)return;
    const pos=Number(cell.dataset.pos??cell.dataset.front);
    if(from>=0)swapHot(from,pos);
    else if(id)registerPocket(hotOrder()[pos],id);
  }
  pocketHost.addEventListener('dragstart',e=>{
    if(modalType!=='bag')return;
    if(rackClear||touchDrag||modalTab==='storage'){e.preventDefault();return;}
    const cell=e.target.closest('.quick-row [data-pos]'),id=e.target.closest('[data-pocket]')?.dataset.pocket;
    if(!cell&&(!id||!holdable(id)||!S.inventory[id])){e.preventDefault();return;}
    carriedPos=cell?+cell.dataset.pos:-1;
    carryStack(cell?null:e.target.closest('[data-pocket]'));
    e.dataTransfer.effectAllowed=cell?'move':'copyMove';
    e.dataTransfer.setData('text/plain',cell?'slot':F.ITEMS[id].name);
  });
  pocketHost.addEventListener('dragover',e=>{
    if(!carried&&carriedPos<0)return;
    const cell=rackCell(e.target);
    highlightCell(cell);
    if(!cell)return;
    e.preventDefault();e.dataTransfer.dropEffect=carriedPos>=0?'move':'copy';
  });
  pocketHost.addEventListener('dragleave',e=>{
    if(!pocketHost.contains(e.relatedTarget))highlightCell(null);
  });
  pocketHost.addEventListener('dragend',dragEnd);
  pocketHost.addEventListener('drop',e=>{
    if(!carried&&carriedPos<0)return;
    e.preventDefault();dropOnCell(rackCell(e.target));
  });
  // Native HTML drag-and-drop is unavailable on some touchscreens. Keep taps and scrolling outside icons intact.
  pocketHost.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'||!e.isPrimary||e.button!==0||modalType!=='bag'||rackClear||modalTab==='storage')return;
    const entry=e.target.closest('.pocket[draggable="true"],.quick-row [data-pos]');
    if(!entry)return;
    touchDrag={pid:e.pointerId,x:e.clientX,y:e.clientY,entry};
  });
  pocketHost.addEventListener('pointermove',e=>{
    const d=touchDrag;
    if(!d||e.pointerId!==d.pid)return;
    if(!d.ghost){
      if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)return;
      carryStack(d.entry);carriedPos=carried?-1:Number(d.entry.dataset.pos);
      pocketHost.setPointerCapture(e.pointerId);
      d.ghost=document.createElement('div');d.ghost.className='pocket-drag-icon';
      d.ghost.innerHTML=carried?itemIcon(carried):slotInfo(hotOrder()[carriedPos]).iconHTML;document.body.append(d.ghost);
    }
    d.ghost.style.transform=`translate(${e.clientX-24}px,${e.clientY-56}px)`;
    const el=document.elementFromPoint(e.clientX,e.clientY);
    dropHint.classList.toggle('ready',outsideBag(el));
    highlightCell(rackCell(el));
  });
  pocketHost.addEventListener('pointerup',e=>{
    if(touchDrag?.pid!==e.pointerId)return;
    if(!touchDrag.ghost){dragEnd();return;}
    e.preventDefault();
    const el=document.elementFromPoint(e.clientX,e.clientY);
    if(outsideBag(el))dropOutside();else dropOnCell(rackCell(el));
  });
  pocketHost.addEventListener('pointercancel',e=>{if(touchDrag?.pid===e.pointerId)dragEnd();});
  let bagPos=-1, pocketChosen=false;
  function bagTip(){
    const n=F.bagCapacity(S),lv=S.upgrades.satchel||0,u=F.UPGRADES.satchel;
    return `<div class="expansion-tip">${artIcon('bag')}<div>${n===40?'가방 최대 확장 완료':`<b>메이린에게 부탁해 ${n+10}칸으로 확장</b><br>${window.priceTag(u.cost*(lv+1))} · ${Object.entries(u.materials).filter(([,n])=>n>0).map(([k,n])=>`${F.ITEMS[k]?.name||k} ${(S.inventory[k]||0)}/${n*(lv+1)}`).join(' · ')}`}</div></div>`;
  }
  function storageButtons(id){
    const here=modalTab==='storage',qty=(here?S.storage:S.inventory)?.[id]||0;
    const action=here?'꺼내기':'맡기기',max=here?Math.min(qty,F.roomFor(S,id)):qty;
    return `<div class="pack-move"><span>가방 ${S.inventory[id]||0} · 보관함 ${S.storage?.[id]||0}</span><div>
      <button data-transfer="${id}:1" ${max<1?'disabled':''}>1개 ${action}</button>
      ${max>1?`<button data-transfer="${id}:${max}">${max===qty?'모두':max+'개'} ${action}</button>`:''}</div>${max<1?'<small>먼저 가방에 자리를 만드세요.</small>':''}</div>`;
  }
  function bagDetail(id){
    if(!id)return `<div class="bag-empty">${artIcon('bag')}<p>${modalTab==='storage'?'가방에서 물건을 골라 맡길 수 있습니다. 가방에 다 담지 못한 보상도 여기로 옵니다.':'아직 담긴 물건이 없습니다.'}</p></div>`;
    if(modalTab==='storage')return `<div class="pocket-head"><div class="pocket-art">${itemIcon(id)}</div><div><span>보관함</span><h3>${F.ITEMS[id].name} ×${S.storage[id]}</h3></div></div><p>${F.ITEMS[id].description}</p>${window.GardenVariety?.detail?.(S,id,'c0')||''}${storageButtons(id)}`;
    return pocketDetail(id)+(window.GardenVariety?.detail?.(S,id,'bag')||'')+storageButtons(id);
  }
  // 만든 무기는 가방 칸을 차지하지 않지만 가방 화면 위쪽에 따로 보여 주고, 여기서 바로 손에 든다.
  function weaponStrip(){
    const G=window.GardenContent,own=(G?.WEAPONS||[]).filter(w=>G.ensure(S).weapons?.[w[0]]);if(!own.length)return '';
    const cur=G.weaponId(S);
    return `<div class="weapon-strip"><h4>무기 <small>${assigned('hand')[0]?`${assigned('hand')[0]}번 칸으로 공격`:'J로 공격 · 빈 칸을 고르면 손에 듭니다'}</small></h4><div>${own.map(w=>`<button class="weapon-chip ${cur===w[0]?'on':''}" data-wequip="${cur===w[0]?'none':w[0]}" title="${esc(w[6]||'')}">${artIcon(w[0])}<span><b>${esc(w[1])}</b><small>공격력 +${w[2]}</small></span><em>${cur===w[0]?'들고 있음':'손에 들기'}</em></button>`).join('')}</div></div>`;
  }
  function selectGloves(){
    const index=hotOrder().find(i=>F.hotbarItem(S,i)==='hand');
    if(index!=null)selectTool(tools[index].id,false);
    else updateHUD(true);
  }
  // 요리창: 1회·연속 버튼에 마우스를 올리면(또는 고르면) 아래 「다 되면」 시각을 그 버튼 기준으로 바꿔 보여 준다.
  {const cwEnd=(e,leave)=>{const c=document.querySelector('#modal .cw-clock b');if(!c)return;const b=leave?null:e.target.closest?.('[data-cw-end]');c.textContent=b?b.dataset.cwEnd:c.closest('.cw-clock').dataset.base;};
    document.addEventListener('mouseover',e=>{if(e.target.closest?.('#modal .cw-act'))cwEnd(e);});document.addEventListener('focusin',e=>{if(e.target.closest?.('#modal .cw-act'))cwEnd(e);});
    document.addEventListener('mouseout',e=>{if(e.target.closest?.('#modal .cw-act')&&!e.relatedTarget?.closest?.('[data-cw-end]'))cwEnd(e,true);});}
  function equipWeapon(id){
    const r=window.GardenContent.action(S,'weapon','equip',id);applyResult(r,{sound:r.ok?'tool':'error'});if(!r.ok)return;
    closeModal();selectGloves();
    if(id!=='none'){const p=S.player;p.actionKind='punch';p.actionSub='';p.actionFace=p.face;p.attackT=.34;p.attackDur=.34;p.attackHeavy=false;hopFinny(.7);const d=DIR[p.face];addEffect('slash',p.x+d.x*34,p.y+d.y*34,{face:p.face,maxAge:.25});sfx('tool');}
    updateHUD(true);
  }
  function openBag(tab='all'){
    pocketChosen=false;
    const samePage=modalType==='bag'&&tab===modalTab;
    const scroll=samePage?pocketHost.scrollTop:0;
    if(!samePage){rackClear=rackSwap=false;rackFrom=-1;}
    modalTab=tab;
    const stored=tab==='storage',inv=stored?S.storage||{}:S.inventory;
    const items=Object.keys(F.ITEMS).filter(id=>inv[id]>0&&(stored||tab==='all'||F.ITEMS[id].type===tab));
    const order=Object.keys(itemGroups),price=id=>F.ITEMS[id].type==='seed'?0:F.shippingPrice(S,id);
    items.sort((a,b)=>bagOrder===1?inv[b]-inv[a]:bagOrder===2?price(b)-price(a):order.indexOf(F.ITEMS[a].type)-order.indexOf(F.ITEMS[b].type));
    const stacks=stored?items.map(id=>({id,qty:inv[id]})):tab==='all'?F.bagLayout(S,items):F.bagStacks(S,items);
    if(!items.includes(bagItem))bagItem=items.includes(slotInfo(selectedSlot).item)?slotInfo(selectedSlot).item:items[0];
    if(stacks[bagPos]?.id!==bagItem)bagPos=stacks.findIndex(row=>row.id===bagItem);
    const used=F.bagUsed(S),cap=F.bagCapacity(S),total=Object.values(S.storage||{}).reduce((a,b)=>a+b,0);
    const pockets=stacks.map(({id,qty},i)=>{
      const first=tab==='all'&&i<tools.length;
      if(!id)return `<span class="free-pocket vacant" data-front="${i}" aria-label="${i+1}번 빈 칸">${i+1}</span>`;
      const it=F.ITEMS[id],slot=first?i+1:tab==='all'||stored?null:assigned(id)[0];
      return `<button class="pocket" ${first?`data-front="${i}"`:''} draggable="${!stored&&holdable(id)}" data-index="${i}" data-pocket="${id}" data-qty="${qty}" aria-pressed="${bagPos===i}" aria-label="${it.name} ${qty}개${slot!=null?' · '+slot+'번':''}" title="${it.name} ×${qty}"><span class="pocket-piece">${itemIcon(id)}${slot!=null?`<i>${slot}</i>`:''}${it.type==='tool'||it.type==='weapon'?'':`<b>${qty}</b>`}</span><span>${it.name.replace(' 씨앗','').replace('정원사의 ','')}</span></button>`;
    }).join('');
    // 비워 둔 단축칸은 용량을 차지하지 않는다. 나머지 물건은 두 번째 줄부터 정렬한다.
    const extras=tab==='all'?'<span class="free-pocket" aria-hidden="true"></span>'.repeat(Math.max(0,cap-stacks.length))+'<span class="locked-pocket" aria-hidden="true" title="메이린에게 가방 확장을 부탁하면 열립니다"></span>'.repeat(Math.max(0,40-Math.max(cap,stacks.length))):'';
    const html=`<div class="satchel"><section><div class="pocket-top"><span class="${used===cap?'packed':''}">${stored?`보관 중 ${total}개`:`가방 ${used} / ${cap}칸`} · ${window.priceTag(S.gold)}</span><button data-reorder="next" title="종류순, 많은 순, 출하 단가순으로 전환">${sortNames[bagOrder]} <span aria-hidden="true">↕</span></button></div>
    <div class="pockets">${pockets}${extras}${!extras&&!pockets?'<span class="pack-none">'+(stored?'보관 중인 물건이 없습니다.':itemGroups[tab]+' 없음')+'</span>':''}</div>
    ${stored?'<p class="modal-footer-note">보관한 물건은 가방으로 꺼낸 뒤 사용할 수 있습니다.</p>':pocketRack()}</section>
    <section class="pack-right"><section id="pocketDetail" aria-live="polite">${bagDetail(bagItem)}</section>${bagTip()}${!stored?(window.GardenContent?.gearBag?.(S,itemIcon)||''):''}${stored?`<div class="bag-note">가방 ${used} / ${cap}칸</div>`:''}</section></div>`;
    openModal('bag','피니안의 가방',html,[{id:'all',name:'전체'},...Object.entries(itemGroups).map(([id,name])=>({id,name})),{id:'storage',name:`보관함${total?' · '+total:''}`}]);
    if(samePage)pocketHost.scrollTop=scroll;
    if(bagPos>0){const el=$('modalContent').querySelector(`[data-index="${bagPos}"]`),box=el?.closest('.pockets');if(el&&box)box.scrollTop=Math.max(0,el.offsetTop-box.offsetTop-8);}   // 가방 칸 목록 안에서만 스크롤
  }
  function pickPocket(btn){
    if(!btn||!btn.dataset.pocket)return;
    const old=$('modalContent').querySelector('[data-pocket][aria-pressed="true"]');
    old?.setAttribute('aria-pressed','false');
    pocketChosen=true;
    btn.setAttribute('aria-pressed','true');bagItem=btn.dataset.pocket;bagPos=+btn.dataset.index;
    $('pocketDetail').innerHTML=bagDetail(bagItem);sfx('tab');
  }
  function pocketKeys(e){
    if(modalType!=='bag')return false;
    if(e.code==='Delete'&&e.target.matches('.quick-row [data-pos]')&&!rackSwap){
      e.preventDefault();if(!e.repeat)clearHotbarItem(hotOrder()[+e.target.dataset.pos]);return true;
    }
    if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.code)){
      const list=[...$('modalContent').querySelectorAll('.pockets>[data-index],.pockets>.vacant')];
      if(!list.length)return false;
      e.preventDefault();
      const cols=list.filter(el=>el.offsetTop===list[0].offsetTop).length;
      const step={ArrowLeft:-1,ArrowRight:1,ArrowDown:cols,ArrowUp:-cols}[e.code];
      let next=bagPos+step;
      while(list[next]?.classList.contains('vacant'))next+=step;
      const target=list[next];
      if(target){target.focus();pickPocket(target);}return true;
    }
    return false;
  }
  function openSeeds(){
    modalTab='';
    openModal('seeds','씨앗 고르기',`<div class="seed-catalog">${S.inventory.box_seed?`<button data-seed="box_seed">${itemIcon('box_seed')}<strong>상자의 백딸기 씨앗</strong><small>시식용 · ${F.CROPS.white_strawberry.days}일</small></button>`:''}${Object.values(F.CROPS).filter(c=>F.itemUnlocked(S,c.id+'_seed')).map(c=>{
      const id=c.id+'_seed',qty=S.inventory[id]||0;
      return `<button data-seed="${id}" ${qty?'':'disabled'} aria-pressed="${S.selectedSeed===id}">${itemIcon(id)}<strong>${c.name} <b>×${qty}</b></strong><small>${c.days}일${c.regrow?` · 재수확 ${c.regrow}일`:''}</small><small>${qty?shortDate(c.days)+' 수확':'창고에서 '+window.priceTag(c.price)}</small></button>`;
    }).join('')}</div><p class="modal-footer-note">오늘 심고 매일 물을 줬을 때의 수확일입니다. 씨앗을 고르면 ${keyOf(2)}번에 듭니다.</p>`);
  }
  function plotStatus(p){
    const c=F.CROPS[p.crop];
    if(!c)return p.tilled?'bare':'idle';
    if(p.growth>=c.days)return 'ready';
    return F.plotWet(S,p)?'wet':'dry';
  }
  function fieldBook(){
    const counts={ready:0,dry:0,wet:0,bare:0,idle:0},dates=new Map();
    const labels={ready:'수확 가능',dry:'물 필요',wet:'물 충분',bare:'파종 가능',idle:'경작 전'};
    for(const p of F.allPlots(S)){
      const status=plotStatus(p);counts[status]++;
      const c=F.CROPS[p.crop];if(!c)continue;
      const d=Math.max(0,c.days-p.growth);
      if(!dates.has(d))dates.set(d,{});
      const row=dates.get(d);row[c.id]=(row[c.id]||0)+1;
    }
    const plotsByBed=[];
    const addBed=(label,list,cols,free=false)=>{
      if(!list.length)return;
      const cells=list.map(p=>{
        if(!p)return '<span class="outside"></span>';
        const c=F.CROPS[p.crop],status=plotStatus(p),desc=(c?c.name+' · ':'')+labels[status];
        return `<span class="${status}" role="img" aria-label="${desc}" title="${desc}">${c?itemIcon(c.id):''}</span>`;
      }).join('');
      plotsByBed.push({label,cols,cells,free,n:list.filter(Boolean).length});
    };
    const {starter,extension,flowers}=F.GARDEN_BEDS;
    const bed=(label,source,[x,y,w,h])=>addBed(label,source.filter(p=>p.x>=x&&p.x<x+w&&p.y>=y&&p.y<y+h).sort((a,b)=>a.y-b.y||a.x-b.x),w);
    bed('뒤뜰 채소밭',S.plots,starter);bed('확장 채소밭',S.plots,extension);bed('꽃 재배 화단',S.plots,flowers);
    if(S.flags.greenhouseRestored)F.MAPS.greenhouse.beds.forEach((b,i)=>bed('온실 '+(i?'동쪽':'서쪽'),S.greenhousePlots,b));
    const land=(S.landPlots||[]).filter(p=>p.tilled||p.crop);
    if(land.length){
      const xs=land.map(p=>p.x),ys=land.map(p=>p.y),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x+1;
      const cells=Array(w*(Math.max(...ys)-y+1)).fill(null);
      for(const p of land)cells[(p.y-y)*w+p.x-x]=p;
      addBed('남쪽 개간지',cells,w,true);
    }
    const harvest=[...dates].sort(([a],[b])=>a-b).map(([d,row])=>`<div class="fp-harvest"><strong>${d?shortDate(d):'오늘'}</strong><div>${Object.entries(row).map(([id,n])=>`<span>${itemIcon(id)}${F.CROPS[id].name} <b>${n}칸</b></span>`).join('')}</div></div>`).join('');
    return `<div class="fp fp-field" data-folio>
      <div class="fp-counts">${['dry','wet','ready','bare'].map((k,i)=>`<div class="${k}">${itemIcon(['water','turnip','carrot','turnip_seed'][i])}<span>${labels[k]}</span><b>${counts[k]}</b></div>`).join('')}</div>
      <div class="fp-farm"><section class="fp-bedbook">
        <nav class="fp-switch">${plotsByBed.map(({label},i)=>`<button data-leaf-tab="${i}" aria-pressed="${!i}">${label}</button>`).join('')}</nav>
        ${plotsByBed.map(({cols,cells,n,free},i)=>`<div data-leaf-body="${i}" ${i?'hidden':''}><div class="fp-plotmap${free?' free':''}" style="--cols:${cols}">${cells}</div><small>전체 ${n}칸</small></div>`).join('')}
      </section><section class="fp-yields"><h3>${window.msIcon('calendar_month')}수확 예정</h3>
      ${harvest||'<div class="fp-empty">수확 예정인 작물이 없습니다.</div>'}
      <footer><button class="fp-btn" data-open="map">${icon('map')} 지도</button>${F.activePlots(S).length?'<button class="fp-btn warm" data-open="seeds">씨앗 고르기</button>':''}</footer></section></div></div>`;
  }
  function frontHint(obj,plot){
    const key=(k,text)=>`<kbd>${k}</kbd> ${text}`;
    if(isPickup(obj))return key('C / 좌클릭',esc(obj.label||'줍기'));
    if(!plot&&tool==='water'&&facingWater())return key('C / 좌클릭',`물 긷기 (${Math.round(+S.can||0)}/${F.canCapacity?.(S)||''})`);
    if(obj?.kind==='greenhouse'&&S.flags.greenhouseRestored)return key('X / 우클릭','온실 들어가기');
    if(obj?.kind==='orchard'){const t=F.treeStatus(S,obj.id);return key('X / 우클릭',t.ready?t.name+' 열매 수확':t.tree?t.name+' 돌보기':'과수 자리 살피기');}
    if(obj?.fishing)return tool==='rod'?key('C / 좌클릭',esc(obj.label)):'낚싯대를 들면 낚시할 수 있어요';
    if(obj&&obj.action!=='inspectCrop'&&obj.kind!=='plot')return key('X / 우클릭',esc(obj.label||obj.name)+(obj.kind==='npc'?' 대화':''));
    if(!obj&&!plot&&window.GardenDebris){const d=DIR[S.player.face]||DIR.down,db=window.GardenDebris.facing(S,S.player.x+d.x*34,S.player.y+d.y*34);if(db)return key('좌클릭 / C',db.label);}
    if(!plot)return '';
    const p=plot.plot,c=F.CROPS[p.crop],status=plotStatus(p);
    if(status==='ready')return key('X / 우클릭',c.name+' 수확');
    if(tool==='food'||tool==='empty'||tool==='gift')return '';
    if(status==='idle'){
      if(tool==='hoe')return key('C / 좌클릭','땅 갈기');
      const [slot]=assigned('hoe');
      return slot?key(String(slot),'괭이 들기'):'가방에서 괭이를 꺼내세요';
    }
    if(status==='bare'){
      if(tool==='water'&&!p.watered)return key('C / 좌클릭','물 주기');
      const id=tool==='seed'?seed:S.selectedSeed;
      if(!S.inventory[id])return '씨앗을 골라 주세요';
      return tool==='seed'?key('C / 좌클릭',(F.CROPS[F.ITEMS[id].crop]?.name?F.CROPS[F.ITEMS[id].crop].name+' 심기':F.ITEMS[id].name+' 쓰기')):key(String(keyOf(2)),F.ITEMS[id].name+' 들기');
    }
    if(status==='wet')return `${c.name} · 물 충분 · 수확까지 ${c.days-p.growth}일`;
    return tool==='water'?key('C / 좌클릭',c.name+' 물 주기'):key(String(keyOf(1)),c.name+' · 물뿌리개 들기');
  }
  // 상점: 이번 계절 씨앗 / 씨앗 전체(계절별) / 묘목 / 농사 도구 / 음식. 카드마다 계절·재배 일수·출하가를 한눈에.
  const SHOP_TABS=[['now','이번 계절'],['seed','씨앗 전체'],['tree','묘목'],['tool','농사 도구'],['food','음식']];
  const SEASON_NAMES=['봄','여름','가을','겨울'];
  function shopCropOf(id){const C=F.CROPS;return C[id.replace(/_seed$/,'')]||Object.values(C).find(c=>c.seed===id)||null;}
  function shopKind(id){const it=F.ITEMS[id];if(it.type==='food')return 'food';if(it.type==='sapling')return 'tree';if(!shopCropOf(id))return 'tool';return 'seed';}
  function openShop(tab='now'){
    if(teach('shop',()=>openShop(tab)))return;
    if(!SHOP_TABS.some(x=>x[0]===tab))tab='now';
    modalTab=tab;
    const season=F.getSeason(S).index,all=Object.keys(F.ITEMS).filter(id=>F.ITEMS[id].price&&F.itemUnlocked(S,id));
    const inSeason=id=>{const c=shopCropOf(id);return !c?.seasons||c.seasons.includes(season);};
    const pick=k=>all.filter(id=>k==='now'?shopKind(id)==='seed'&&inSeason(id):shopKind(id)===k);
    const badge=(cls,text)=>`<span class="sh-tag ${cls}">${text}</span>`;
    const card=id=>{const it=F.ITEMS[id],c=shopCropOf(id),own=S.inventory[id]||0,crop=c&&F.ITEMS[c.item||id.replace(/_seed$/,'')];
      const off=c&&!inSeason(id),sc=c?(c.seasons?'s'+c.seasons[0]:'all'):(it.type==='food'?'food':'tool');
      const stat=(label,value)=>`<div><dt>${label}</dt><dd>${value}</dd></div>`;
      const stats=c?[stat('재배',`${c.days}일`),stat(c.regrow?'다시':'수확',c.regrow?`${c.regrow}일`:`${c.yield>1?c.yield+'개':'1번'}`),crop?.sell?stat('출하',window.priceTag(crop.sell)):'']:[it.hp?stat('체력',`+${it.hp}`):'',it.rp?stat('기력',`+${it.rp}`):'',!it.hp&&!it.rp?`<p class="sh-desc">${esc(it.description||'')}</p>`:''];
      const when=c?(c.seasons?c.seasons.map(i=>SEASON_NAMES[i]).join('·'):'사계절'):it.type==='food'?'음식':it.type==='sapling'?'묘목':'도구';
      const buy=n=>`<button class="sh-btn" data-buy="${id}:${n}" ${S.gold<it.price*n?'disabled':''}>${n===1?window.priceTag(it.price):`×${n}`}</button>`;
      return `<article class="sh-tile ${sc} ${off?'off':''}" title="${esc(it.description||'')}"><span class="sh-when">${when}</span>${own?`<span class="sh-own">${own}</span>`:''}<div class="sh-icon">${itemIcon(id)}</div><h3>${esc(it.name.replace(/ 씨앗$/,''))}</h3><dl class="sh-stats">${stats.join('')}</dl>${off?'<small class="sh-note">온실 전용</small>':''}<div class="sh-buy">${buy(1)}${it.type==='seed'||it.type==='food'?buy(5):''}</div></article>`;};
    let body='';
    if(tab==='seed'){
      const groups=[...SEASON_NAMES.map((n,i)=>[n,id=>shopCropOf(id)?.seasons?.[0]===i]),['사계절',id=>!shopCropOf(id)?.seasons]];
      const list=pick('seed');
      body=groups.map(([name,f])=>{const g=list.filter(f);return g.length?`<h3 class="sh-group">${name}${name===SEASON_NAMES[season]?' <em>지금</em>':''}</h3><div class="sh-grid">${g.map(card).join('')}</div>`:'';}).join('');
    }else{const list=pick(tab);body=list.length?`<div class="sh-grid">${list.map(card).join('')}</div>`:'<p class="sh-empty">지금은 살 수 있는 물건이 없습니다.</p>';}
    const counts=Object.fromEntries(SHOP_TABS.map(([k])=>[k,pick(k).length]));
    openModal('shop','물품 창고',`${tab==='now'?window.EstateLife?.notice(S,itemIcon)||'':''}<div class="sh-top"><span class="sh-coin">정원 예산 <b>${window.priceTag(S.gold)}</b></span><small>${SEASON_NAMES[season]} ${F.getSeason(S).day}일 · 세바스찬이 준비해 둔 씨앗과 물품입니다.</small></div>
      <nav class="ck-tabs">${SHOP_TABS.map(([k,n])=>`<button data-shoptab="${k}" aria-pressed="${k===tab}">${n}<em>${counts[k]}</em></button>`).join('')}</nav>${body}`);
  }
  function availableToShip(id){
    return Math.max(0,(S.inventory[id]||0)-(id==='turnip'&&!S.quests.firstHarvest?3:0));
  }
  // 출하 상자: 스타듀밸리처럼 위에는 상자와 오늘 넣은 물건, 아래에는 가방 칸.
  // 좌클릭 = 그 칸을 통째로 넣기, 우클릭 = 1개만 넣기.
  let lastShipped=null, shipSingle=false;
  function shipFromCell(button,qty){
    if(modalType!=='shipping'||dialogue||button.disabled||!pocketHost.contains(button))return;
    const id=button.dataset.shipOne;
    if(!id||!Number.isSafeInteger(qty)||qty<1||qty>availableToShip(id))return;
    // 직전에 넣은 것은 도로 꺼낼 수 있게, 넣기 전 상태를 통째로 기억해 둔다(품종 레벨 장부 포함).
    const before=JSON.stringify({inventory:S.inventory,shipping:S.shipping,hotbar:S.hotbar,variety:S.content?.variety});
    if(applyResult(F.ship(S,id,qty),{sound:'coin'})){lastShipped=id;shipUndo={id,qty,before,after:shipStamp()};}
    openShipping();
  }
  let shipUndo=null;
  const shipStamp=()=>JSON.stringify({inventory:S.inventory,shipping:S.shipping});
  // 가방과 상자가 넣은 직후 그대로일 때만 되돌린다. 그사이 가방을 건드렸으면 되돌릴 수 없다.
  const canUnship=()=>!!shipUndo&&shipUndo.after===shipStamp();
  function unshipLast(){
    if(modalType!=='shipping'||dialogue)return;
    if(!canUnship()){shipUndo=null;toast('방금 넣은 물건만 도로 꺼낼 수 있습니다.');openShipping();return;}
    const b=JSON.parse(shipUndo.before),name=F.ITEMS[shipUndo.id]?.name||shipUndo.id,qty=shipUndo.qty;
    S.inventory=b.inventory;S.shipping=b.shipping;if(b.hotbar)S.hotbar=b.hotbar;if(b.variety&&S.content)S.content.variety=b.variety;
    shipUndo=null;lastShipped=null;F.save(S);updateHUD();
    toast(`${name} ${qty}개를 도로 가방에 넣었습니다.`);
    openShipping();
  }
  // 칸을 다시 그린 뒤 이전 칸에서 발생한 이벤트가 출하를 반복하지 않도록 상위 요소에 한 번만 연결한다.
  pocketHost.addEventListener('contextmenu',e=>{
    if(modalType!=='shipping')return;
    const button=e.target.closest('.sb-grid [data-ship-one]');
    if(!button)return;
    e.preventDefault();
    if(!touchUI()&&e.pointerType!=='touch'&&e.button===2)shipFromCell(button,1);
  });
  function openShipping(){
    if(teach('shipping',openShipping))return;
    if(modalType!=='shipping')shipSingle=touchUI();
    modalTab='';
    const {base,bonus,total:income}=F.shippingQuote(S);
    const stacks=F.bagStacks(S),cap=F.bagCapacity(S),shipped=Object.entries(S.shipping).filter(([,v])=>v>0);
    const cells=[];
    for(let i=0;i<cap;i++){
      const st=stacks[i];
      if(!st){cells.push('<div class="sb-cell empty"></div>');continue;}
      const it=F.ITEMS[st.id],ok=it?.sell&&it.type!=='seed',n=ok?Math.min(st.qty,availableToShip(st.id)):0,price=ok?F.shippingPrice(S,st.id):0;
      cells.push(`<button class="sb-cell ${n?'':'locked'}" ${n?`data-ship="${st.id}:${shipSingle?1:n}" data-ship-one="${st.id}"`:'disabled'} title="${esc(it?.name||st.id)}${ok?` · 1개 ${window.coin(price)}`:''}${ok&&!n?' · 납품용 보류':!ok?' · 출하할 수 없음':''}">${itemIcon(st.id)}<em>${st.qty}</em>${ok?`<small>${window.priceTag(price)}</small>`:''}</button>`);
    }
    const last=lastShipped&&S.shipping[lastShipped]?lastShipped:shipped.at(-1)?.[0];
    openModal('shipping','출하 상자',`${window.EstateLife?.notice(S,itemIcon)||''}
      <div class="sb-top">
        <div class="sb-bin ${last?'full':''}"><div class="sb-lid"></div><div class="sb-box">${last?`<span class="sb-last">${itemIcon(last)}</span>`:''}</div>${canUnship()?`<button class="sb-undo" data-unship="1" title="방금 넣은 ${esc(F.ITEMS[shipUndo.id]?.name||'')} ${shipUndo.qty}개를 도로 가방에 넣습니다">도로 꺼내기</button>`:''}</div>
        <div class="sb-info"><small>내일 아침 받을 대금${bonus?` · 기본 ${window.coin(base)} + 품종 보너스 ${window.coin(bonus)}`:''}</small><b class="balance">${window.priceTag(income)}</b>
          <div class="sb-today">${shipped.length?shipped.map(([k,v])=>`<span>${itemIcon(k)}<em>${v}</em></span>`).join(''):'<i>아직 넣은 물건이 없습니다</i>'}</div></div>
      </div>
      <div class="sb-help">${touchUI()?`<div class="sb-mode" aria-label="출하 수량"><button data-ship-mode="one" aria-pressed="${shipSingle}">한 개씩</button><button data-ship-mode="stack" aria-pressed="${!shipSingle}">한 칸 전부</button></div>`:'<span><kbd>좌클릭</kbd> 한 칸 통째로</span><span><kbd>우클릭</kbd> 1개만</span>'}<span class="sb-warn">방금 넣은 것만 도로 꺼낼 수 있습니다</span></div>
      <div class="sb-grid">${cells.join('')}</div>`);
  }
  function costText(cost){return Object.entries(cost).map(([id,n])=>`<span class="${(S.inventory[id]||0)<n?'missing':''}">${itemIcon(id)}${F.ITEMS[id]?.name||id} ${S.inventory[id]||0}/${n}</span>`).join(' · ');}
  // 요리: 제작창처럼 왼쪽 분류 · 가운데 그림 칸 · 오른쪽 자세히 보기.
  // 아는 조리법은 그림으로, 못 배운 조리법은 같은 칸에 그림자로 둔다. 요리하면 시간이 흐른다.
  const COOK_TABS=[['all','전체','ui_cutlery'],['can','지금 가능','ui_check'],['meal','식사','tomato_soup'],['fish','생선 요리','grilled_fish'],['sweet','빵·디저트','apple_pie'],['drink','차·음료','rose_tea'],['keep','저장식·가공품','blueberry_jam'],['locked','배울 조리법','ui_book']];
  const px=id=>`<span class="px-ic">${artIcon(id)}</span>`;
  const COOK_KIND=r=>{const it=F.ITEMS[r.id]||{},n=r.name||'',ing=Object.keys(r.ingredients||{});
    if(it.type==='goods'||/잼$|피클|절임|소스|병조림|치즈$/.test(n))return 'keep';
    if(ing.some(k=>F.ITEMS[k]?.type==='fish'))return 'fish';
    if(/차$|짜이|코디얼|라떼|주스/.test(n))return 'drink';
    if(/파이|타르트|케이크|스콘|셔벗|콩포트|푸딩|쿠키|군밤|군고구마|크럼블|트라이플|멜바|설탕절임|빵$|빵\b|포리지/.test(n))return 'sweet';
    return 'meal';};
  const cookMinutes=r=>F.cookMinutes(S,r);
  const clockText=m=>{m=Math.max(0,Math.min(1440,m));const h=Math.floor(m/60),mm=String(m%60).padStart(2,'0');return `${h}:${mm}`;};
  let cookSel='';
  // 작업대는 지정한 물품만, 요리는 가방 속 특상·최상까지 센다.
  const nearbyCount=k=>window.GardenContent?.chestPull?.nearCount(S,k)||0;
  const owned=k=>(S.inventory[k]||0)+nearbyCount(k);
  const ingredientCount=k=>F.owned(S,k)+nearbyCount(k);
  const hasIngredients=r=>Object.entries(r.ingredients).every(([k,n])=>ingredientCount(k)>=n);
  // 요리는 주방 화덕 앞에서만 한다(수첩이나 다른 곳에서는 조리법만 본다).
  let cookAtStove=false;
  const nearStove=()=>map().objects.some(o=>o.kind==='stove'&&Math.hypot(o.x*T-S.player.x,o.y*T-S.player.y)<T*3.2);
  function openCook(at){
    if(at===true){checkedMeals=null;checkKitchenMeals();}
    if(at!==undefined)cookAtStove=!!at;
    const stoveOK=cookAtStove||nearStove();
    const tab=COOK_TABS.some(t=>t[0]===modalTab)?modalTab:'all';
    const all=Object.values(F.RECIPES),known=all.filter(r=>F.recipeVisible(S,r)),locked=all.filter(r=>!F.recipeVisible(S,r)&&r.learn).sort((a,b)=>(a.learn.heart||0)-(b.learn.heart||0));
    const lateFor=r=>S.minutes+cookMinutes(r)>=1440;
    // 재료 부족이면 항목이 없고, 재료는 충분하지만 완성품을 담을 수 없으면 0회다.
    const capacity=new Map(known.filter(hasIngredients).map(r=>[r,F.cookCapacity(S,r)]));
    const can=r=>capacity.get(r)>0&&S.player.rp>=r.rp&&!lateFor(r);
    const inTab=r=>tab==='all'||(tab==='can'?can(r):COOK_KIND(r)===tab);
    const list=tab==='locked'?[]:known.filter(inTab).sort((a,b)=>can(b)-can(a)||a.name.localeCompare(b.name,'ko'));
    const shadows=tab==='locked'||tab==='all'?locked:[];
    const count=id=>id==='locked'?locked.length:id==='all'?known.length:id==='can'?known.filter(can).length:known.filter(r=>COOK_KIND(r)===id).length;
    if(!F.RECIPES[cookSel]||!(list.some(r=>r.id===cookSel)||shadows.some(r=>r.id===cookSel)))cookSel=(list.find(can)||list[0]||shadows[0])?.id||'';
    const TEACH={sebastian:'세바스찬',tanaka:'타나카',meyrin:'메이린',bard:'바르도'};
    const josaWa=w=>((w.charCodeAt(w.length-1)-0xac00)%28)?'과':'와';
    const close=r=>(S.relationships?.[r.learn?.teacher]||0)>=(r.learn?.heart||0);
    const tile=r=>{const k=F.recipeVisible(S,r);const st=!k?'shadow':can(r)?'ready':capacity.has(r)?'tired':'short';
      return `<button class="cw-tile ${st} ${r.id===cookSel?'on':''}" data-cooksel="${r.id}" title="${k?esc(r.name):'？？？'}">${k?itemIcon(r.id):`<span class="cw-q">${px('ui_question')}</span>`}${st==='ready'?`<i class="cw-ok">${px('ui_check')}</i>`:''}<span class="cw-name">${k?esc(r.name):'？？？'}</span></button>`;};
    const r=F.RECIPES[cookSel];
    let detail='<div class="cw-empty">왼쪽에서 조리법을 고르세요.</div>';
    if(r&&F.recipeVisible(S,r)){
      const it=F.ITEMS[r.id]||{},mins=cookMinutes(r),late=lateFor(r);
      const rows=Object.entries(r.ingredients).map(([k,n])=>{const have=ingredientCount(k),ok=have>=n;return `<li class="${ok?'ok':'no'}">${itemIcon(k)}<span>${esc(F.ITEMS[k]?.name||k)}</span><b>${Math.min(have,99)} / ${n}</b><i>${px(ok?'ui_check':'ui_cross')}</i></li>`;}).join('');
      const why=!stoveOK?'주방 화덕에서 요리할 수 있어요':!capacity.has(r)?'재료가 모자랍니다':!capacity.get(r)?'가방에 자리가 부족합니다':S.player.rp<r.rp?'기력이 모자랍니다':late?'오늘은 너무 늦었습니다':'';
      const count=Math.min(capacity.get(r)||0, Math.floor((1439-S.minutes)/mins), r.rp?Math.floor(S.player.rp/r.rp):Infinity);
      const batch=stoveOK&&count>=2?`<button class="small-btn cw-batch" data-craft="${r.id}" data-servings="${count}" data-cw-end="${clockText(S.minutes+mins*count)}">${count}회 연속 · ${mins*count}분 · 기력 ${r.rp*count}</button>`:'';
      detail=`<div class="cw-hero">${itemIcon(r.id)}<div><h3>${esc(r.name)}</h3><p>${esc((it.description||'').replace(/^체력 \d+ · 기력 \d+ 회복\.\s*/,''))}</p></div></div>
        <div class="cw-stats">${it.hp?`<span class="hp">${px('ui_heart')}체력 +${it.hp}</span>`:''}${it.rp?`<span class="rp">${px('ui_energy')}기력 +${it.rp}</span>`:''}${it.type==='goods'?'<span class="gd">선물·출하용</span>':''}<span class="cost">${px('ui_energy')}기력 −${r.rp}</span><span class="time">${px('ui_clock')}${mins}분</span></div>
        <h4>재료</h4><ul class="cw-ings">${rows}</ul>
        <div class="cw-act"><button class="primary cw-go" data-craft="${r.id}" data-cw-end="${clockText(S.minutes+mins)}" ${why?'disabled':''}>${why||`요리하기 · ${mins}분`}</button>${batch}
        <p class="cw-clock" data-base="${clockText(S.minutes+mins)}">지금 ${clockText(S.minutes)} → 다 되면 <b>${clockText(S.minutes+mins)}</b></p></div>`;
    }else if(r){
      const who=TEACH[r.learn?.teacher]||'누군가';
      const rest=(r.learn?.hint||'').split(' · ').filter(x=>!/친밀도/.test(x)).join(' · ');
      detail=`<div class="cw-hero"><span class="cw-q big">${px('ui_question')}</span><div><h3>${close(r)?esc(r.name):'？？？'}</h3><p>아직 배우지 않은 조리법입니다.</p></div></div>
        <div class="cw-lock"><b>${who}</b><span>${close(r)?(rest?`단서 · ${esc(rest)}`:`${who}에게 말을 걸어 보세요.`):`${who}${josaWa(who)} 더 친해지면 알려 줄지도 모릅니다.`}</span></div>`;
    }
    openModal('cook','요리',`<div class="cw">
      <div class="cw-top"><div class="ck-rp"><b>기력 ${Math.floor(S.player.rp)} / ${S.player.maxRp}</b><i style="width:${Math.round(S.player.rp/S.player.maxRp*100)}%"></i></div><span class="cw-now">${px('ui_clock')}${clockText(S.minutes)}</span><small>아는 조리법 ${known.length} / ${all.length}</small></div>
      <nav class="cw-cats">${COOK_TABS.map(([id,name,ic])=>`<button data-cooktab="${id}" aria-pressed="${id===tab}"><span class="cw-ic">${px(ic)}</span><span>${name}</span><em>${count(id)}</em></button>`).join('')}</nav>
      <div class="cw-grid">${list.map(tile).join('')}${shadows.map(tile).join('')}${!list.length&&!shadows.length?'<p class="cw-none">이 분류에 맞는 조리법이 없습니다.</p>':''}</div>
      <aside class="cw-detail">${detail}</aside></div>`);
  }
  // 요리 연출: "요리 중…" 창과 지글지글 소리 → 완성 그림과 함께 결과를 보여 준다.
  let cooking=false;
  function cookingFx(id,count=1){
    const r=F.RECIPES[id];if(cooking||!r)return;
    if(S.minutes+cookMinutes(r)>=1440){toast('오늘은 너무 늦었습니다. 내일 요리하세요.','error');return;}
    if(S.player.rp<r.rp||!F.cookCapacity(S,r)){openCook();return;}
    const session=gameSession,minutes=cookMinutes(r);
    cooking=true;const box=document.querySelector('#modal .modal-card')||$('modal');
    const el=document.createElement('div');el.className='cooking-fx';
    el.innerHTML=`<div class="cf-card"><div class="cf-pot"><i></i><i></i><i></i><span class="cf-pan"></span></div><b class="cf-say">요리 중<em>.</em><em>.</em><em>.</em></b><small>${esc(r.name)} · ${count}회 · ${minutes*count}분</small><div class="cf-bar"><i></i></div></div>`;
    box.append(el);sfx('sizzle');
    setTimeout(()=>{
      if(session!==gameSession || modalType!=='cook' || !el.isConnected){el.remove();cooking=false;return;}
      const res=F.cookBatch(S,id,count);
      if(res?.ok)updateHUD(true);
      if(res?.ok){const out=Object.keys(r.output||{})[0]||id;el.classList.add('done');el.querySelector('.cf-pot').innerHTML=`<span class="cf-dish">${itemIcon(out)}</span>`;el.querySelector('.cf-say').textContent='완성!';}
      applyResult(res,{sound:'cook',silent:!!res?.ok});if(res?.ok&&res.text)toast(res.text,'good');
      setTimeout(()=>{el.remove();cooking=false;if(modalType==='cook')openCook();},res?.ok?900:0);
    },1500);
  }
  function openOrchard(id){
    const location=F.MAPS[S.mapId]?.objects.find(o=>o.id===id&&o.kind==='orchard');
    if(!location||Math.hypot(S.player.x-location.x*F.TILE,S.player.y-location.y*F.TILE)>F.TILE*2.5){toast('나무 자리 가까이에서 살펴보세요.');return;}
    if(teach('orchard',()=>openOrchard(id)))return;
    modalTab=id;
    const st=F.treeStatus(S,id),slot=S.orchard.find(t=>t.id===id);
    // 과수원 자리 카드: 그림 · 상태 한 줄 · 사실 칩 · 할 일. (수첩의 일반 안내 줄과 다르게 이 자리만의 카드)
    const chip=(label,value,cls='')=>`<span class="oc-chip ${cls}"><small>${label}</small><b>${value}</b></span>`;
    const facts=t=>`<div class="oc-chips">${chip('첫 열매',`${t.days}일`)}${chip('다시 열림',`${t.regrow}일마다`)}${chip('한 번에',`${t.yield}개`)}${chip('물','필요 없음')}</div>`;
    let content='';
    if(!S.flags.orchardUnlocked){
      const need=F.QUESTS.orchardStart?.costs||{timber:6,stone:4};
      const rows=Object.entries(need).map(([k,n])=>{const have=owned(k);return `<li class="${have>=n?'ok':''}">${itemIcon(k)}<span>${F.ITEMS[k]?.name||k}</span><b>${Math.min(have,n)} / ${n}</b></li>`;}).join('');
      content=`<div class="orchard-card locked"><div class="oc-art"><span class="oc-hole"></span><span class="oc-sign">빈 자리</span></div>
        <div class="oc-body"><p class="oc-quote"><b>세바스찬</b>새 일에 조금 더 익숙해지면 과수원도 맡기겠습니다. 재료가 모이면 자리를 마련해 두지요.</p>
        <h4>모을 것</h4><ul class="oc-need">${rows}</ul>
        <button class="primary" data-open="journal">할 일에서 보기</button></div></div>`;
    }else if(!st.tree){
      content=`<div class="orchard-card"><div class="oc-art"><span class="oc-hole"></span><span class="oc-sign">빈 자리</span></div>
        <div class="oc-body"><p class="oc-lead">묘목을 한 그루 고르세요.</p>
        <div class="oc-saplings">${Object.entries(F.TREES).map(([species,t])=>{const n=S.inventory[t.sapling]||0;return `<button class="oc-sap" data-plant-tree="${id}:${species}" ${n?'':'disabled'}>${itemIcon(t.sapling)}<b>${t.name}</b><small>${n?`가진 묘목 ${n}개`:'묘목 없음 · 물품 창고'}</small></button>`;}).join('')}</div>
        ${facts(F.TREES.apple)}</div></div>`;
    }else{
      const t=F.TREES[st.tree],fx=F.treeFacts?.(S,id)||{season:'',yield:t.yield,regrow:t.regrow,harvests:0,prime:0,gold:0,next:0};
      const total=slot.lastHarvestDay?t.regrow:t.days,done=Math.max(0,Math.min(total,total-st.daysRemaining)),stageName={sapling:'어린 묘목',young:'자라는 나무',mature:'다 자란 나무'}[st.stage]||'';
      const tile=(emoji,value,label)=>`<li><i>${emoji}</i><b>${value}</b><small>${label}</small></li>`;
      content=`<div class="orchard-card ${st.ready?'ready':''}"><div class="oc-art tree">${itemIcon(t.fruit)}<span class="oc-sign">${stageName}</span></div>
        <div class="oc-body"><h3>${t.name}</h3>
        <div class="oc-count ${st.ready?'ready':''}">${st.ready?'<b>열매가 익었어요!</b>':`<b>${st.daysRemaining}</b><span>일 뒤에 열매</span>`}</div>
        <div class="oc-bar"><i style="width:${st.ready?100:st.daysRemaining>total?4:Math.round(done/total*100)}%"></i></div>
        <ul class="oc-tiles">${tile('🗓️',fx.season||'사계절','열매 맺는 철')}${tile('🍎',fx.yield+'개','한 번에')}${tile('🔁',fx.regrow+'일마다','다시 열림')}${tile('💧','필요 없음','물 주기')}</ul>
        <ul class="oc-stats"><li><small>거둔 횟수</small><b>${fx.harvests}번</b></li><li><small>특상</small><b>${fx.prime}%</b></li><li><small>최상</small><b>${fx.gold}%</b></li></ul>
        ${fx.next?`<p class="oc-note">⭐ ${fx.next}번 거두면 열매가 하나 늘어납니다 (${Math.min(fx.harvests,fx.next)} / ${fx.next})</p>`:''}
        <button class="primary" data-pick-tree="${id}" ${st.ready?'':'disabled'}>${st.ready?'열매 수확':'자라는 중'}</button></div></div>`;
    }
    openModal('orchard',slot?.custom?'과일나무 · '+(F.TREES[slot.tree]?.name||''):'과수원 · '+(S.orchard.findIndex(t=>t.id===id)+1)+'번 자리',content);
  }
  function upgradeCard(u){
    const lv=S.upgrades[u.id]||0;
    let description=u.description;
    if(u.id==='hoe'||u.id==='wideHoe'){
      const now=F.hoeSize(S.upgrades).count;
      const next=F.hoeSize({...S.upgrades,[u.id]:lv+1}).count;
      description=`한 번에 최대 ${now}칸${lv<u.maxLevel?' → '+next+'칸':''} · 기력 ${u.id==='hoe'?F.HEAVY_RP:1}. ${u.id==='hoe'?'세로로 한 칸씩 더 갑니다.':'양옆도 함께 갑니다.'}`;
    }
    const cost=u.cost*(lv+1),materials=Object.fromEntries(Object.entries(u.materials).map(([k,n])=>[k,n*(lv+1)]));
    const can=lv<u.maxLevel&&(u.id==='satchel'||S.gold>=cost&&Object.entries(materials).every(([k,n])=>owned(k)>=n));   // 가방은 모자라도 눌러서 메이린에게 필요한 재료를 듣는다
    return `<div class="list-card"><div class="row"><h3>${u.id==='satchel'?artIcon('bag')+'가방 '+F.bagCapacity(S)+'칸'+(lv<2?' → '+(F.bagCapacity(S)+10)+'칸':''):u.name} ${lv&&u.id!=='satchel'?`+${lv}`:''}</h3><span class="tag">${lv}/${u.maxLevel}</span></div><p>${description}</p>${lv<u.maxLevel?`<div class="recipe-cost">${window.priceTag(cost)} · ${costText(materials)}</div><button class="small-btn" data-upgrade="${u.id}" data-icon-html="${esc(itemIcon({satchel:'bag',hoe:'hoe',water:'water',fists:'hand',bag:'g_apron',wideHoe:'hoe',wideWater:'water'}[u.id]||'hoe'))}" ${can?'':'disabled'}>${u.id==='satchel'?'메이린에게 가방 확장 부탁하기':'개량하기'}</button>`:'<span class="tag complete">개량 완료</span>'}</div>`;
  }
  function openWorkbench(){modalTab='';openModal('workbench','정원사의 작업대',`<div class="notice">정원 예산 <b class="balance">${window.priceTag(S.gold)}</b> · 재료와 예산을 사용해 도구를 개량합니다.</div>${window.GardenContent?.chestBench?.(S,itemIcon)||''}${window.GardenContent?.weaponBench?.(S,itemIcon)||''}${window.GardenContent?.trapBench?.(S,itemIcon)||''}${Object.values(F.UPGRADES).filter(u=>u.id!=='satchel').map(upgradeCard).join('')}`);}
  function questRatio(id){if(S.quests[id])return 1;switch(id){case'prepare':return(Math.min(3,S.stats.tilled)+Math.min(3,S.stats.planted)+Math.min(3,S.stats.watered))/9;case'firstHarvest':return Math.min(3,S.inventory.turnip||0)/3;case'patrol':return Math.min(3,S.stats.enemiesDefeated)/3;case'camp':return S.flags.campCleared?1:0;case'greenhouse':{
      const {costs,goldCost}=F.QUESTS.greenhouse;
      const ratios=Object.entries(costs).map(([item,n])=>Math.min(1,(S.inventory[item]||0)/n));
      if(goldCost)ratios.push(Math.min(1,S.gold/goldCost));
      const progress=ratios.reduce((a,b)=>a+b,0)/ratios.length;
      return progress===1?1:Math.min(.99,progress);
    }default:{const costs=F.QUESTS[id]?.costs||{};return Object.entries(costs).reduce((sum,[k,n])=>sum+Math.min(n,S.inventory[k]||0),0)/(Object.values(costs).reduce((a,b)=>a+b,0)||1);}}}
  function journalHint(){
    const step=window.GardenTutorial?.firstWeek(S);
    if(step)return step.detail;
    if(!S.quests.prepare)return F.getQuestStatus(S,'prepare').ready?'밭 오른쪽에 있는 세바스찬에게 보고하세요.':'괭이로 세 칸을 갈고 순무 씨앗과 물뿌리개로 같은 칸을 쓸어 주세요.';
    if(!S.quests.firstHarvest){
      if(F.owned(S,'turnip')>=3)return '세바스찬에게 순무 3개를 건네세요.';
      const field=S.plots.filter(p=>p.crop==='turnip');
      if(field.some(p=>p.growth>=F.CROPS.turnip.days))return touchUI()?'익은 순무를 향해 ‘사용’을 누르세요.':'익은 순무를 우클릭해서 수확하세요.';
      if(field.some(p=>!F.plotWet(S,p)))return touchUI()?'물뿌리개를 고르고 마른 순무밭을 손끝으로 쓸어 주세요.':'오늘 물을 주지 않은 순무가 있습니다. 물뿌리개를 들고 밭을 드래그하세요.';
      if(field.length+F.owned(S,'turnip')<3)return '납품할 순무를 조금 더 심어 주세요. 씨앗은 밭 남쪽, 작업대 옆 물품 창고에 있습니다.';
      return S.estate?.cart?'순무가 자라는 동안 저택 1층에서 사용인들의 부탁을 들어 보세요.':'뒤뜰 남서쪽에서 목재를, 연못 아래 풀밭에서 식물 섬유를 주워 수레를 만드세요. 잠은 저택 3층에서 잡니다.';
    }
    return '의뢰는 담당자에게 보고하세요. 저택 사람들의 부탁과 시설 정비는 별도로 진행할 수 있습니다.';
  }
  // 의뢰 화면: 보고 가능 → 진행 중 순서로 카드 한 장씩. 단계는 체크 칩, 보상은 꼬리표로 보여 준다.
  function questBoard(){
    const all=Object.keys(F.QUESTS).map(id=>({id,...F.getQuestStatus(S,id)}));
    const ready=all.filter(q=>q.ready&&!q.claimed),doing=all.filter(q=>q.active&&!q.ready&&!q.claimed),done=all.filter(q=>q.claimed),locked=all.length-ready.length-doing.length-done.length;
    // 수주한 사용인 부탁은 HUD와 같은 수량을 표시하고, 직접 만나서 전달한다.
    for(const id of window.Household?.ids?.()||[]){
      const f=window.Household.favor(S,id);
      if(!f?.active||f.done)continue;
      (f.ready?ready:doing).unshift({favor:true,ratio:f.qty/f.n,title:f.title,ready:f.ready,
        description:f.desc,progress:`${f.label} ${f.qty}/${f.n}`,giver:names[id],reward:coin(f.reward)});
    }
    const ratio=q=>q.favor?q.ratio:questRatio(q.id);
    const chips=text=>String(text||'').split(' · ').filter(Boolean).map(part=>{const m=part.match(/(\d+)\s*\/\s*(\d+)/),ok=m&&+m[1]>=+m[2];return `<li class="${ok?'ok':''}"><i>${ok?'✓':''}</i>${esc(part)}</li>`;}).join('');
    const tags=text=>String(text||'').split(' · ').filter(Boolean).map(t=>`<span>${esc(t)}</span>`).join('');
    const card=q=>`<article class="q-card ${q.ready?'ready':''}"><header><h3>${esc(q.title)}</h3><span class="q-state">${q.ready?'보고 가능':Math.round(ratio(q)*100)+'%'}</span></header>
      <p>${esc(q.description)}</p><ul class="q-steps">${chips(q.progress)}</ul><div class="journal-meter"><i style="width:${ratio(q)*100}%"></i></div>
      <footer><span class="q-giver">${esc(q.giver)}</span><div class="q-reward">${tags(q.reward)}</div>${q.favor?'<small>직접 찾아가서 보고</small>':`<button class="small-btn" data-track="${q.id}" ${S.trackedQuest===q.id?'disabled':''}>${S.trackedQuest===q.id?'추적 중':'화면에 표시'}</button>`}</footer></article>`;
    const group=(name,list)=>list.length?`<h4 class="q-group ${name==='보고 가능'?'ready':''}"><span>${name}</span><b>${list.length}</b></h4><div class="q-list">${list.map(card).join('')}</div>`:'';
    return `<div class="q-board">
      <div class="q-count"><span class="ready"><b>${ready.length}</b>보고 가능</span><span><b>${doing.length}</b>진행 중</span><span><b>${done.length}</b>완료</span></div>
      ${window.GardenContent?.dailyCard?.(S)||''}${window.GardenContent?.tributeCard?.(S)||''}${window.GardenContent?.royalCard?.(S)||''}${group('보고 가능',ready)}${group('진행 중',doing)}${!ready.length&&!doing.length?'<div class="empty-state">지금 맡은 의뢰가 없습니다.</div>':''}
      ${locked>0?`<p class="q-locked"><span>아직 열리지 않은 의뢰 ${locked}개</span></p>`:''}
      ${(()=>{const favs=window.Household?.doneLog?.(S)||[],by={};for(const f of favs)(by[f.id]||=[]).push(f);const n=done.length+favs.length;if(!n)return '';
        const row=(t,sub)=>`<li><i>✓</i><span><b>${esc(t)}</b><small>${esc(sub)}</small></span></li>`,box=(name,n,rows)=>`<section><h5 class="q-done-who"><span>${esc(name)}</span><b>${n}</b></h5><ul>${rows}</ul></section>`;
        const ppl=Object.entries(by).map(([id,list])=>box(F.NPC_NAMES[id]||window.GardenContent?.GUESTS?.[id]?.name||id,list.length,list.map(f=>f.old?row(f.title,''):row(f.title.replace(/^연습 · /,''),`${F.getSeason({day:f.day}).name} ${F.getSeason({day:f.day}).day}일 · ${coin(f.gold)}`)).join(''))).join('');
        return `<details class="q-done"><summary>완료한 의뢰 ${n}개</summary><div class="q-done-grid">${done.length?box('저택 업무',done.length,done.map(q=>row(q.title,q.reward)).join('')):''}${ppl}</div></details>`;})()}
      <details class="q-more"><summary>종자 상자와 시식</summary>${contributionCard('journal')}${tastingCard()}</details></div>`;
  }
  // 예전 저장에는 작성자가 없어서 의뢰 제목과 첫 호칭을 함께 확인한다.
  function journalEntry(j){
    const fromButler=j.author==='세바스찬'||(!j.author&&/^피니[,，]/.test(j.text)&&
      Object.values(F.QUESTS).some(q=>q.name===j.title&&q.giver==='세바스찬'));
    return `<article class="${fromButler?'butler-note':'garden-note'}">
      <div><h3>${esc(j.title)}</h3><p>${esc(j.text)}</p>${fromButler?'<span class="note-signature">세바스찬</span>':''}</div></article>`;
  }
  function journalByDay(){
    window.EstateLife?.tidyJournal?.(S);
    if(!S.journal.length)return '<div class="empty-state">아직 남긴 기록이 없습니다.</div>';
    const groups=new Map();
    for(const entry of S.journal){
      const day=Math.max(1,Math.floor(entry.day)||1);
      if(!groups.has(day))groups.set(day,[]);
      groups.get(day).push(entry);
    }
    return `<ol class="j-timeline">${[...groups].sort(([a],[b])=>b-a).map(([day,entries])=>
      `<li><time>${day}일째</time>${entries.map(journalEntry).join('')}</li>`).join('')}</ol>`;
  }
  function selectLeaf(folio,key){
    const tabs=[...folio.querySelectorAll('[data-leaf-tab]')];
    if(!tabs.some(t=>t.dataset.leafTab===key))return;
    for(const t of tabs)t.setAttribute('aria-pressed',String(t.dataset.leafTab===key));
    for(const body of folio.querySelectorAll('[data-leaf-body]'))body.hidden=body.dataset.leafBody!==key;
  }
  function openEstate(){
    modalTab='';delete $('modal').dataset.jtab;
    openModal('contribution','저택 기여',window.EstateLife.overview(S,itemIcon));
  }
  function openJournal(tab='quests'){
    if(tab==='estate')return openEstate();
    const last=modalType==='journal'&&modalTab===tab?$('modalContent').querySelector('[data-leaf-tab][aria-pressed=true]')?.dataset.leafTab:null;
    modalTab=tab;$('modal').dataset.jtab=tab;let html='';
    if(tab==='quests')html=questBoard();
    if(tab==='story')html='<div class="story-intro"><p>팬텀 사의 식품 사업에 쓸 시험 작물을 피니가 기릅니다.</p><button class="small-btn" data-story-intro="1">도입 다시 보기</button></div>'+(window.GardenStory?.journal(S)||'');
    if(tab==='field')html=fieldBook();
    if(tab==='skills')html=`<div class="fp fp-skills" data-folio><div class="fp-levels"><span><b>${S.player.level}</b>피니안 레벨</span><span><b>${(S.player.attack||25)+(window.GardenContent?.growth?.attackBonus(S)||0)+(window.GardenContent?.weaponPower?.(S)||0)}</b>공격력 · ${window.GardenContent?.weaponName?.(S)||'맨손'}</span><span><b>${S.stats.enemiesDefeated}</b>제압한 침입자</span></div><div class="fp-split">${window.GardenContent.growth?window.GardenContent.growth.skillCards(S,itemIcon):''}${window.GardenContent.perkPanel?.(S)||''}</div></div>`;
    if(['calendar','book','ranch','bundles','saga','mail','feats','tale'].includes(tab))html=window.GardenContent.tab(S,tab,itemIcon);
    if(tab==='people'&&window.Household)html=window.Household.journal(S);
    else if(tab==='people')html=Object.keys(names).map(id=>`<div class="list-card"><div class="npc-row"><div class="portrait ${id}"></div><div style="flex:1"><h3>${names[id]}</h3><p>${id==='sebastian'?'뒤뜰에서 밭과 순찰을 살핍니다.':id==='bard'?'저택 1층 주방에서 재료를 기다리고 있습니다.':id==='ciel'?'저택 2층 서재에서 업무를 봅니다.':id==='meyrin'?'저택 1층 홀을 정리하며 일하고 있습니다.':'1층 북관 연회 식당에서 차를 마십니다.'}</p><div class="relationship-bar"><i style="width:${Math.min(100,S.relationships[id]||0)}%"></i></div><small class="progress-copy">친밀도 ${S.relationships[id]||0}</small></div></div></div>`).join('');
    if(tab==='memories')html=journalByDay();
    // 큰 탭 아래에 작은 탭을 둔다. 큰 탭의 id는 그 묶음의 첫 화면이다.
    const groups=[['할 일',[['quests','의뢰'],['saga','본편'],['story','이야기'],['tale','수첩'],['bundles','납품 목록']]],['달력',[['calendar','달력']]],['농장',[['field','작물'],['ranch','목장']]],['사람들',[['people','저택 사람들']]],['기록',[['memories','기록'],['skills','숙련'],['book','도감'],['mail','편지']]],['업적',[['feats','업적']]]];
    const gi=Math.max(0,groups.findIndex(([,list])=>list.some(([id])=>id===tab))),sub=groups[gi][1];
    const subnav=sub.length>1?`<nav class="j-sub" aria-label="${groups[gi][0]}">${sub.map(([id,name])=>`<button data-jtab="${id}" class="${id===tab?'active':''}" aria-pressed="${id===tab}">${name}</button>`).join('')}</nav>`:'';
    openModal('journal',document.body.classList.contains('ui-simple')?groups[gi][0]:'일지',`${subnav}<div class="j-page j-${tab}">${html}</div>`,groups.map(([name,list])=>({id:list[0][0],name})));
    const folio=$('modalContent').querySelector('[data-folio]');
    if(folio&&last!=null)selectLeaf(folio,last);
    $('modalTabs').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('active',i===gi));
  }
  function openMap(){modalTab='';const desc={greenhouse:'뒤뜰 서쪽의 온실입니다. 양쪽 밭에서 사계절 내내 작물을 기를 수 있습니다. 비가 와도 물을 주세요. 남쪽 문으로 나갑니다.',deepwoods:'뒷숲 북동쪽 오솔길 너머입니다. 길가에서 목재, 철광석과 제철 채집물을 구할 수 있습니다.',ruins:'깊은 숲 동쪽 끝의 폐허. 밀렵단 두목이 숨어 있습니다.',garden:'작물을 기르고, 물품을 구입하고, 도구를 손보는 곳. 동쪽 길은 뒷숲으로 이어집니다.',upperGallery:'본관 북쪽 문에서 지도실로 들어갑니다. 객실 회랑 양쪽에 손님들의 객실이 있습니다.',staffGallery:'가운데는 사용인 휴게 홀입니다. 서쪽에는 세면실과 목욕실, 동쪽에는 재봉실과 다림질실이 있습니다.',forecourt:'북쪽 승하차장에서 남쪽 돌길을 따라 정문으로 들어갑니다. 손님들은 귀가할 때도 이곳에서 마차를 탑니다.',grandHall:'정문에서 들어오면 왼쪽은 대응접실, 오른쪽은 연주실입니다. 안쪽은 왼편이 연회 식당, 오른편이 겨울 살롱입니다. 남쪽 문은 본관으로 이어집니다.',hall:'북서쪽은 주방과 세탁실, 북동쪽은 은식기실입니다. 뒤뜰 후문 양쪽에 식료품 포장실과 정원 관리실이 있습니다. 중앙 복도 북쪽에서 왼쪽 계단은 2층, 정면 문은 북관으로 이어집니다.',hall2:'계단 홀 왼쪽은 1층, 오른쪽은 3층으로 이어집니다. 업무 장부는 서재, 농사 참고서는 서고에서 확인합니다.',hall3:'사용인들의 방과 린넨실이 있는 3층입니다. 피니안의 방에서 작업복을 확인하고 잠을 잡니다.',woods:'침입자들의 흔적과 다양한 재료가 있는 숲. 동쪽 끝에 숨겨진 길이 있습니다.',camp:'정찰꾼들이 이용하는 거점. 충분히 준비하고 침입조 대장을 찾아보세요.'};openModal('map','저택과 주변의 지도',`<div class="notice">현재 위치 · ${map().name}<br>저택 문·계단·지역 출입구 앞에서 우클릭 또는 X로 이동합니다.</div><div class="map-layout">${Object.keys(F.MAPS).map(id=>`<div class="map-card ${S.mapId===id?'current':''}"><h3>${F.MAPS[id].shortName}</h3><p>${desc[id]||''}</p><small>${S.mapId===id?'지금 있는 곳':id==='camp'&&!S.flags.campUnlocked?'순찰 보고 후 개방':id==='forecourt'?'저택 북쪽 · 마차 승하차장':id==='garden'?'저택 남쪽 · 밭과 온실':id==='hall'?'뒤뜰 북쪽의 저택 문':id==='greenhouse'?'뒤뜰 서쪽':F.MAPS[id].interior?`저택 중앙 계단 · ${F.MAPS[id].floor}층`:id==='woods'?'뒤뜰 동쪽 오솔길':'뒷숲 동쪽 오솔길'}</small></div>`).join('')}</div>`);window.EstateMap?.mount($('modalContent'),F,S,npcs,desc,sfx);}
  function openHelp(){
    modalTab='';
    const groups=touchUI()?[
      ['이동과 대화','#34694f',[['왼쪽 원','끌어서 이동'],['사용','가까운 사람과 대화 · 수확 · 출입']]],
      ['밭일','#628346',[['아래 도구칸','괭이 · 씨앗 · 물뿌리개 선택'],['밭 쓸기','발밑과 주변 여덟 칸에 도구 사용']]],
      ['수첩','#826043',[['할 일','의뢰 진행과 첫 주 안내'],['정원 편집','뒤뜰·남쪽 개간지에서 시설을 놓고 옮기기']]],
      ['순찰','#96614b',[['공격','길게 눌러 연속 공격'],['괴력','기력을 써서 주변 공격'],['돌','전투 숙련 3부터 사용'],['회피','위험 표시에서 벗어나기']]]
    ]:[
      ['기본 조작','#34694f',[
        ['WASD / 방향키','이동'],['Shift / R','누르는 동안 걷기'],
        ['좌클릭 / C','도구 · 줍기 · 풀숲'],['우클릭 / X','대화 · 출입 · 먹기']
      ]],
      ['밭일','#628346',[
        ['1~9 / 휠','단축칸 선택'],['Tab','씨앗 바꾸기'],['좌클릭 드래그','여러 칸에 도구 사용']
      ]],
      ['메뉴','#826043',[
        ['E','가방'],['F','일지'],['M','지도'],['Esc','창 닫기 · 멈춤 메뉴']
      ]],
      ['꾸미기 · 화면','#5b7a8a',[
        ['B','정원 편집(뒤뜰·남쪽 개간지) · 상자·기계·화단 놓기'],['1 · 2 · 3','편집: 놓기 · 옮기기 · 거두기'],['Ctrl+Z','편집 되돌리기'],['- / +','화면 축소 · 확대']
      ]],
      ['순찰','#96614b',[
        ['J','공격'],['K','괴력 충격'],['U','돌 던지기(전투 숙련 3)'],['Space','회피']
      ]]
    ];
    openModal('help','조작 안내',`<div class="help-page hp2"><div class="hk-grid">${groups.map(([name,color,rows])=>
      `<section style="--hk:${color}"><h3>${name}</h3><ul>${rows.map(([key,action])=>
        `<li><kbd>${key}</kbd><span>${action}</span></li>`).join('')}</ul></section>`).join('')}</div></div>`);
  }
  function updateWebFrame(){
    if(!document.documentElement.classList.contains('web-fullscreen')){
      document.documentElement.classList.add('web-fullscreen');
    }
    refreshDisplay();
    const button = document.querySelector('[data-web-fullscreen]');
    if(button) button.textContent = document.fullscreenElement ? '전체화면 종료' : '전체화면으로';
  }
  document.addEventListener('fullscreenchange', updateWebFrame);
  function webFullscreenControl(){
    if(location.protocol === 'finny:' || !document.fullscreenEnabled) return '';
    return '<div class="setting-line"><span>전체화면</span><button data-web-fullscreen>'+ (document.fullscreenElement?'전체화면 종료':'전체화면으로') +'</button></div>';
  }
  document.addEventListener('click', async event=>{
    if(!event.target.closest?.('[data-web-fullscreen]')) return;
    try{
      if(document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{toast('이 브라우저에서 전체화면으로 전환할 수 없습니다.');}
  });
  function frameControls(){
    const limit=presentation.fps?presentation.fps+' FPS':'제한 없음';
    const mode=['지속적으로 느려질 때만 효과를 줄입니다.','가장자리 흐림 꺼짐','경량 효과 적용 중','경량 평면 화면 적용 중'][performanceStage];
    return `<div class="setting-line"><span><b>프레임 제한</b><small>30 · 60 · 120 · 제한 없음 순으로 전환합니다.</small></span><button data-presentation="fps" aria-label="프레임 제한 ${limit}">${limit}</button></div>
    <div class="setting-line"><span><b>저사양 자동 최적화</b><small>${presentation.autoQuality?mode:'선택한 화면 품질을 유지합니다.'}</small></span><button data-presentation="autoQuality" aria-pressed="${presentation.autoQuality}">${presentation.autoQuality?'켜짐':'꺼짐'}</button></div>`;
  }
  function presentationControls(){return `<div class="view-settings">${frameControls()}<div class="setting-line"><span><b>배경 음악 크기</b><small>이 기기에 기억해 둡니다</small></span><span class="volume-control"><input type="range" id="musicVolume" min="0" max="100" step="5" value="${Math.round(musicVolume*100)}" aria-label="배경 음악 크기"><output id="musicVolumeValue">${Math.round(musicVolume*100)}%</output></span></div><div class="setting-line"><span><b>화면 확대</b><small>75~200% · 키보드 - / + 로도 조절</small></span>${zoomControl('viewZoom')}</div><div class="setting-line"><span><b>② 2.5D 원근 보기</b><small>켜면 비스듬히 내려다보는 입체 화면 · 끄면 도트 탑뷰 · F8</small></span><button data-presentation="perspective" aria-pressed="${presentation.perspective}">${presentation.perspective?'켜짐':'꺼짐'}</button></div><div class="setting-line"><span><b>① 빛 · 그림자</b><small>햇빛·등불 빛과 시간대에 따른 그림자 · 탑뷰에서도 적용</small></span><button data-presentation="lighting" aria-pressed="${presentation.lighting}">${presentation.lighting?'켜짐':'꺼짐'}</button></div><div class="setting-line"><span><b>③ 가장자리 흐림</b><small>${presentation.quality==='low'?'가벼움에서는 자동으로 꺼집니다.':'화면 위아래를 흐리게 해서 깊어 보이게 · 피니안은 선명하게'}</small></span><button data-presentation="edgeBlur" aria-pressed="${presentation.edgeBlur!=='off'}" ${presentation.quality==='low'?'disabled':''}>${presentation.quality==='low'||presentation.edgeBlur==='off'?'꺼짐':'켜짐'}</button></div><div class="setting-line"><span><b>화면 품질</b><small>가벼움은 표시 효과를 줄입니다.</small></span><button data-presentation="quality">${presentation.quality==='low'?'가벼움':'일반'}</button></div><div class="setting-line"><span><b>정원 색감</b><small>서리색은 외형 미리보기입니다. 날짜·작물 성장은 바뀌지 않습니다.</small></span><button data-presentation="atmosphere">${presentation.atmosphere==='frost'?'서리색 미리보기':'봄 정원'}</button></div></div>`;}
  function openViewSettings(){modalTab='';openModal('view','화면 설정',`<p class="notice">정원·외곽과 저택 1~3층의 시점과 조명을 조절합니다. 새 게임은 봄 1일의 초록 정원에서 시작합니다.</p>${webFullscreenControl()}${presentationControls()}<div class="view-footer"><kbd>F8</kbd><span>플레이 중 원근 바로 전환</span><button class="small-btn" data-command="close">게임 화면으로</button></div>`);}
  function openSettings(){modalTab='';
    const M=window.msIcon||(()=>''),vol=Math.round(musicVolume*100);
    const toggle=(key,name,v)=>`<button class="fp-toggle" data-setting="${key}" aria-pressed="${v}">${name}<i>${v?'켜짐':'꺼짐'}</i></button>`;
    const link=(attr,icon,name)=>`<button class="fp-link" ${attr}>${M(icon)}${name}${M('chevron_right','tip')}</button>`;
    openModal('settings','설정',`<div class="fp fp-options">
      <section class="fp-sound"><h3>${M('volume_up')}소리</h3>
        <div class="fp-range"><label for="musicVolume">배경 음악 크기</label><span class="volume-control"><input type="range" id="musicVolume" min="0" max="100" step="5" value="${vol}"><output id="musicVolumeValue" for="musicVolume">${vol}%</output></span></div>
        ${toggle('sound','전체 소리',soundOn)}${toggle('music','배경 음악',musicOn)}${toggle('effects','효과음',effectsOn)}
      </section>
      <section class="fp-screen"><h3>${M('desktop_windows')}화면과 조작</h3>
        <div class="fp-range"><label for="zoomRange">화면 확대</label>${zoomControl('zoom')}</div>
        ${toggle('clickEffects','클릭 효과',clickEffects)}${toggle('markers','조작 대상 표시',targetMarkers)}
        ${link('data-open="view"','tune','화면 세부 설정')}
      </section>
      <nav class="fp-files">${started?link('data-open="saves"','save','저장하기'):''}${link('data-open="loads"','folder_open','불러오기')}${started?link('data-command="export"','download','내보내기'):''}${link('data-open="help"','help','조작 안내')}${started?link('data-command="title"','home','시작 화면으로'):''}</nav>
      <div class="fp-notes">${performanceInfo()}
      <details><summary>게임 정보</summary><p>놀러와요 피니의 밭 · 《흑집사》 비공식 팬게임<br>기록 글씨 · 그리운 뱅이 (그리운) · KCC손기정체 (한국저작권위원회, 공유마당, CC BY)</p></details></div></div>`);}

  function saveSummary(s){
    const season=F.getSeason(s),minutes=s.minutes||0;
    return `${season.year}년 ${season.name} ${season.day}일 · ${String(Math.floor(minutes/60)%24).padStart(2,'0')}:${String(Math.floor(minutes%60)).padStart(2,'0')}`;
  }
  function playTimeText(ms){const m=Math.floor((+ms||0)/60000),h=Math.floor(m/60);return h?`${h}시간 ${m%60}분`:`${m}분`;}
  function savedDate(value){
    if(!value||!Number.isFinite(Date.parse(value)))return '저장 시각 없음';
    return new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Seoul'}).format(new Date(value));
  }
  const slotIcon=name=>window.msIcon?.(name)||'';
  function saveSlotInfo(s){
    const season=F.getSeason(s),m=s.minutes||0;
    const clock=`${String(Math.floor(m/60)%24).padStart(2,'0')}:${String(Math.floor(m%60)).padStart(2,'0')}`;
    const stat=(label,value)=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`;
    return `<div class="slot-portrait" aria-hidden="true"><div class="portrait finnian face"></div><span>Lv. ${esc(s.level)}</span></div>
      <div class="slot-when">
        <strong class="slot-date">${season.year}년 차 <em class="season-${season.index}">${esc(season.name)}</em> ${season.day}일</strong>
        <span class="slot-clock">${slotIcon('schedule')}${clock}</span>
        <span class="slot-location">${slotIcon('location_on')}${esc(F.MAPS[s.mapId]?.shortName||'뒤뜰 정원')}</span>
      </div>
      <dl class="slot-stats" aria-label="진행 정보">
        ${stat('소지금',coin(s.gold))}${stat('플레이 시간',playTimeText(s.playMs))}
        ${stat('완료 의뢰',`${s.questsDone} / ${Object.keys(F.QUESTS).length}`)}${stat('재배 중',`${s.cropCount}칸`)}
      </dl>`;
  }
  function slotCard(record,mode,readonly=false,latest=false){
    const ready=record.status==='ready',empty=record.status==='empty',auto=record.id==='auto';
    const current=started&&!auto&&S.saveSlotId===record.id;
    const label=esc(record.label),id=record.id,kind=auto?'load':mode;
    const action={load:'불러오기',save:'여기에 저장',new:'새 게임 시작',import:'가져오기'}[kind];
    const glyph={load:'play_arrow',save:'save',new:'potted_plant',import:'folder_open'}[kind];
    let actions='';
    if(!readonly && record.status!=='unavailable' && (ready||kind!=='load')){
      actions=`<div class="save-slot-actions">
        <button class="primary" data-slot-${kind}="${id}" aria-label="${label} ${action}">${slotIcon(glyph)}${action}</button>
        ${ready?`<button class="small-btn" data-slot-export="${id}" aria-label="${label} 파일 내보내기">${slotIcon('download')}파일 내보내기</button>`:''}
      </div>`;
    }
    const message=empty?(auto?'아직 자동 저장이 없습니다.':'빈 슬롯'):record.status==='corrupt'?'저장 내용을 읽을 수 없습니다.':'저장 공간에 접근할 수 없습니다.';
    const origin=auto&&record.summary?.saveSlotId?`<span class="slot-origin">슬롯 ${record.summary.saveSlotId}</span>`:'';
    const body=ready?saveSlotInfo(record.summary):`<p class="slot-message">${empty?slotIcon('potted_plant'):''}${message}</p>`;
    return `<article class="save-slot-card ${ready?'filled':empty?'empty':'corrupt'} ${current?'current':''} ${auto?'autosave':''}" aria-labelledby="slot-name-${id}">
      <div class="slot-head"><div class="slot-identity">
        <h3 id="slot-name-${id}">${auto?label:`슬롯 ${id}`}</h3>
        ${current?'<span class="slot-flag">현재 슬롯</span>':''}
        ${latest?'<span class="slot-flag">최근 저장</span>':''}
        ${ready?`<span class="slot-level">레벨 ${esc(record.summary.level)}</span>`:''}
      </div>
      ${ready?`<div class="slot-saved">${record.recovered?'<strong>이전 자동 저장으로 복구</strong>':''}
        <span>저장 시각 <time datetime="${esc(record.savedAt)}">${esc(savedDate(record.savedAt))}</time></span>${origin}
      </div>`:''}</div>
      ${body}${actions}
    </article>`;
  }
  function openSaveMenu(mode=started?'save':'load'){
    if(transition){toast('지역 이동이 끝난 뒤 저장 메뉴를 열어 주세요.');return;}
    if(mode==='save'&&!started)mode='load';if(mode==='import'&&!pendingImport)mode='load';
    if(!started && (mode==='new' || mode==='load')) prepareWorld();
    saveMenuMode=mode;pendingSaveAction=null;modalTab='';
    if(mode!=='import')pendingImport=null;
    const records=F.getSaveSlots(),manual=records.filter(r=>r.type==='manual'),auto=records.find(r=>r.id==='auto');
    const title={save:'저장할 슬롯 선택',load:'저장된 게임 불러오기',new:'새 게임 · 슬롯 선택',import:'가져올 슬롯 선택'}[mode];
    const visible=auto&&mode!=='new'&&mode!=='import'?[...manual,auto]:manual;
    const latest=visible.filter(r=>r.status==='ready').sort((a,b)=>Date.parse(b.savedAt)-Date.parse(a.savedAt))[0];
    const tab=(id,name)=>`<button data-save-mode="${id}" aria-pressed="${mode===id}" class="${mode===id?'active':''}">${name}</button>`;
    const tabs=`<div class="save-menu-tabs" role="group" aria-label="저장 메뉴">${started?tab('save','저장'):''}${tab('load','불러오기')}${started?'':tab('new','새 게임')}</div>`;
    const summary=started?`<div class="save-summary"><span class="save-current-badge">현재 진행</span><strong>${esc(saveSummary(S))}</strong><span>Lv. ${S.player.level} · ${coin(S.gold)} · ${esc(F.getRoom(S)?.name||map().shortName)}</span></div>`:'';
    openModal('saves',title,`${tabs}
      ${mode==='import'?`<p class="notice">가져올 파일 · ${esc(pendingImport.name)}</p>`:''}
      ${mode==='new'?'<label class="skip-tutorial"><input id="skipTutorial" type="checkbox">튜토리얼 건너뛰고 바로 밭으로</label>':''}
      ${summary}
      <div class="save-slot-list">${visible.map(r=>slotCard(r,mode,false,r===latest)).join('')}</div>
      <div class="save-import-row"><button class="small-btn" data-command="import">${slotIcon('folder_open')}저장 파일 가져오기</button>
        ${started?`<button class="small-btn" data-command="export">${slotIcon('download')}현재 진행 내보내기</button>`:''}
      </div><input id="saveImport" class="hidden" type="file" accept="application/json,.json">`);
  }
  function requestSlotAction(kind,id){
    if(transition)return;
    id=id==='auto'?'auto':Number(id);
    const record=F.getSaveSlots().find(r=>r.id===id);
    if(!record||record.status==='unavailable'){toast('이 저장 슬롯을 사용할 수 없습니다.','error');return;}
    if(kind!=='load'&&id==='auto')return;
    if(kind==='save'&&!started)return;if(kind==='import'&&!pendingImport)return;
    const snapshot=kind==='load'?F.loadSlot(id):null;
    if(kind==='load'&&!snapshot){toast('저장 내용을 불러오지 못했습니다.','error');openSaveMenu('load');return;}
    const action={kind,id,snapshot,record,skipTutorial:kind==='new' && !!$('skipTutorial')?.checked,imported:kind==='import'?pendingImport.state:null,returnMode:saveMenuMode};
    if((kind==='load'&&started)||(kind!=='load'&&record.status!=='empty'))confirmSlotAction(action);
    else commitSlotAction(action);
  }
  function confirmSlotAction(action){
    pendingSaveAction=action;modalTab='';
    const loading=action.kind==='load';
    openModal('saveconfirm',loading?'이 저장을 불러올까요?':`저장 슬롯 ${action.id}에 덮어쓸까요?`,`<div class="save-confirm"><p class="notice">${loading?'현재 플레이를 아래 저장 시점으로 바꿉니다. 보관할 진행이 있다면 먼저 수동 슬롯에 저장하세요.':action.kind==='new'?'이 슬롯의 기존 내용을 새 게임으로 교체합니다.':action.kind==='import'?'이 슬롯의 기존 내용을 가져온 파일로 교체합니다.':'이 슬롯의 기존 내용을 현재 진행으로 교체합니다.'}</p>${slotCard(action.record,'load',true)}<div class="big-actions"><button class="primary" data-command="confirm-slot">${loading?'불러오기':'덮어쓰기'}</button><button data-command="cancel-slot">취소</button></div></div>`);
  }
  // Start fetching the common garden sheets while the player chooses a slot.
  // Indoor and forest art wait for the first visit, including direct save loads.
  function prepareWorld(){
    if(!renderer){
      renderer=new window.WorldRenderer($('world'),F,{deferMaps:true});
      renderer.measurePerformance=true;
      applyPresentation();fitHud();
    }
    return renderer.ready;
  }
  function prepareMap(id){
    const m=F.MAPS[id];
    return Promise.all([prepareWorld(),m?.interior && renderer.prepareInterior(),
      ['woods','camp','deepwoods','ruins','farmland'].includes(id) && renderer.prepareForage(id),
      (m?.wild || m?.spawns?.length) && renderer.prepareCombat()]);
  }
  async function commitSlotAction(action){
    if(transition)return;
    if(action.kind!=='save'){
      transition=true;
      const loading=$('loading');
      loading.textContent='지도와 인물을 준비하고 있습니다…';
      loading.classList.remove('hidden');
      try {
        await prepareMap(action.snapshot?.mapId || action.imported?.mapId || 'garden');
      } catch(error) {
        console.error(error);
        renderer=null;
        toast('지도를 불러오지 못했습니다. 다시 시도해 주세요.','error');
        return;
      } finally {
        loading.classList.add('hidden');
        transition=false;
      }
    }
    if(action.kind==='load'){beginGame(action.snapshot);toast(action.record.recovered?'이전 자동 저장에서 복구했습니다.':action.id==='auto'?'자동 저장을 불러왔습니다.':`슬롯 ${action.id}에서 불러왔습니다.`,'good');return;}
    const latest=F.getSaveSlots().find(r=>r.id===action.id);
    if(!latest||latest.status==='unavailable'){toast('저장 공간에 접근할 수 없습니다.','error');return;}
    if(latest.savedAt!==action.record.savedAt||latest.status!==action.record.status){action.record=latest;confirmSlotAction(action);return;}
    const next=action.kind==='save'?S:action.kind==='new'?F.newGame():F.normalize(JSON.parse(JSON.stringify(action.imported)));
    if(!next){toast('가져온 저장 내용을 확인할 수 없습니다.','error');return;}
    if(action.kind==='new')next.musicSeed=newMusicSeed();
    if(action.kind==='new'||action.kind==='import')window.GardenContent.initGuestSeed(next,action.kind==='new');
    if(action.kind==='new' && action.skipTutorial){
      next.tutorial={enabled:false,seen:{}};
      window.GardenStory?.init(next);
      next.flags.introSeen=true;
    }
    const result=F.saveSlot(next,action.id);
    if(!result.ok){toast(result.text,'error');return;}
    if(action.kind==='save'){
      sfx('confirm');pendingSaveAction=null;saved();updateHUD(true);showSavedStatus(`슬롯 ${action.id} 저장 완료`);openSaveMenu('save');toast(`슬롯 ${action.id}에 저장했습니다.`,'good');
    }else{if(action.kind==='new')startSpringAppearance();beginGame(next);showSavedStatus(`슬롯 ${action.id} 저장 완료`);if(action.kind!=='new')toast(`슬롯 ${action.id}에 가져왔습니다.`,'good');}
  }
  function refreshStartScreen(){
    const hasSave=F.getSaveSlots().some(r=>r.status==='ready');
    $('continueBtn').classList.toggle('preferred',hasSave);
    $('newGameBtn').classList.toggle('preferred',!hasSave);
  }
  function returnToTitle(force=false){
    if(transition)return;
    const r=started?saved():{ok:true};
    if(!r.ok&&!force){openModal('leaveconfirm','자동 저장 실패',`<p class="notice">${esc(r.text)} 현재 진행을 파일로 내보낸 뒤 시작 화면으로 돌아갈 수 있습니다.</p><div class="big-actions"><button data-command="export">현재 진행 내보내기</button><button data-command="title-force">저장 없이 돌아가기</button><button data-command="close">게임으로 돌아가기</button></div>`);return;}
    gameSession++;started=false;stopFrames();mixAudio();dialogue=null;pendingImport=null;pendingSaveAction=null;clearInput();$('dialogue').classList.add('hidden');closeModal();$('hud').classList.add('hidden');$('startScreen').classList.remove('hidden');refreshStartScreen();$('continueBtn').focus();
  }
  function openPause(){
    if(transition||!started)return;modalTab='';
    const M=window.msIcon||(()=>''),row=(attr,icon,name,cls='')=>`<button class="pz-row ${cls}" ${attr}>${M(icon)}<span><b>${name}</b></span></button>`;
    openModal('pause','잠깐 멈춤',`<div class="pause-menu">
      ${row('data-command="close"','play_arrow','계속하기','primary')}
      ${row('data-open="saves"','save','저장하기')}
      ${row('data-open="settings"','settings','설정')}
      ${row('data-command="title"','home','시작 화면으로','leave')}
      <p class="pz-time">${esc(saveSummary(S))}</p></div>`);
  }
  // 피니안 머리 위 한마디(말풍선). 잠긴 길 앞에서: "너무 멀리 가지 말자!" + 여는 조건은 작은 알림으로.
  let finnyLine=null;
  function finnySay(text,ms=2600){finnyLine={text,until:performance.now()+ms};}
  window.finnySay=finnySay;
  function lockedPath(p){
    if(dialogue)return;clearInput();S.player.moving=false;   // 말풍선은 HUD에 가려질 수 있어 대화창+스탠딩으로 보여 준다
    showDialogue('finnian',['피니안|너무 멀리 가지 말자!']);   // 언제·어떻게 열리는지는 미리 알려 주지 않는다
  }
  window.GardenContent?.extend?.({layers(s){
    if(!finnyLine||!S||s!==S)return [];
    const left=finnyLine.until-performance.now();if(left<=0){finnyLine=null;return [];}
    const P=S.player,text=finnyLine.text,fade=Math.min(1,left/300);
    return [{x:P.x,y:P.y+430,draw:g=>{
      g.save();g.globalAlpha=fade;g.font="15px 'Garden Round','Apple SD Gothic Neo',sans-serif";
      const w=g.measureText(text).width+24,h=30,x=P.x-w/2,y=P.y-160;   // 「X · 깊은 숲」 같은 표시보다 위
      g.fillStyle='rgba(255,252,240,.97)';g.strokeStyle='#6d5430';g.lineWidth=2;
      g.beginPath();g.roundRect?g.roundRect(x,y,w,h,12):g.rect(x,y,w,h);g.fill();g.stroke();
      g.beginPath();g.moveTo(P.x-6,y+h-1);g.lineTo(P.x,y+h+8);g.lineTo(P.x+6,y+h-1);g.closePath();g.fill();g.stroke();
      g.fillStyle='#3b2a1c';g.textAlign='center';g.textBaseline='middle';g.fillText(text,P.x,y+h/2+1);g.restore();}}];
  }});
  function openBed(){if(teach('bed',openBed))return;modalTab='';const ready=F.allPlots(S).filter(p=>plotStatus(p)==='dry').length;const shipping=F.shippingQuote(S).total;openModal('bed','수면',`<div class="day-summary"><div class="day-leaf">❧</div><h3>다음 날로 이동</h3><p>잠을 자면 다음 날 아침이 됩니다.<br>체력과 기력이 모두 회복되고, 물을 준 작물이 자랍니다.</p><div class="notice">${ready&&S.weather!=='rain'?`아직 물을 주지 않은 작물 <b>${ready}칸</b>이 있습니다.<br>`:'물 주기 완료.<br>'}내일 정산될 출하 대금 ${window.priceTag(shipping)}</div><button class="primary" data-command="sleep">수면</button></div>`);}
  let panelId='';
  function openPanel(id){
    const p=window.GardenContent.panel(S,id,itemIcon);if(!p)return;
    panelId=id;modalTab='';openModal('panel',p.title,p.html);$('modal').dataset.panel=id;
    window.GardenContent.panelMounted($('modalContent'),S,id,()=>{if(modalType==='panel'&&panelId===id){updateHUD(true);openPanel(id);}});
  }
  function openRanch(){modalTab='';openModal('ranch','닭장과 외양간',window.GardenContent.ranchTab(S,itemIcon));}
  function openFishing(obj){
    if(window.GardenContent.ensure(S).rod&&tool!=='rod'){   // 낚시는 낚싯대를 손에 들어야만 할 수 있다
      const [at]=assigned('fishing_rod');
      showDialogue('finnian',[at?`피니안|낚싯대를 들어야 낚시를 할 수 있어! ${at}번 칸의 낚싯대를 들자.`:'피니안|낚싯대를 들어야 낚시를 할 수 있어! 가방에서 낚싯대를 단축칸에 등록하자.']);return;}
    if(!window.GardenContent.ensure(S).rod){showDialogue('finnian',['피니안|연못에 물고기가 잔뜩 있어! 낚싯대만 있으면 좋을 텐데…….',F.opened(S)?'피니안|타나카 씨라면 창고에 있는 걸 아실지도 몰라. 말을 걸어 봐야지!':'피니안|타나카 씨라면 아실 텐데, 순무 납품부터 끝내고 여쭤봐야겠다.']);return;}
    S.player.face=obj.fishing==='woods'?'left':'right';hopFinny(1.1);
    modalTab='';openModal('fishing',obj.label,'<div class="fishing-game"></div>');
    const box=$('modalContent').firstElementChild;
    const done=r=>{
      updateHUD(true);applyResult(r,{sound:r.ok?'harvest':'error'});
      if(modalType!=='fishing')return;
      // 결과: 큰 그림 · 이름 · 한 줄 · 큰 버튼 둘(위쪽 초록 알림 줄은 낚시 화면에서 숨긴다: 같은 말이 두 번 나오지 않게)
      const perfect=r.ok&&/완벽/.test(r.text),size=(r.text.match(/[\d.]+\s?cm/)||[''])[0];
      box.innerHTML=`<div class="fishing-result fr2 ${r.ok?'ok':'miss'}"><div class="fishing-catch">${r.ok?itemIcon(r.item):'💦'}</div>
        <div class="fr-text"><small>${r.ok?'낚았다!':'아쉬워요'}</small><h3>${esc(r.ok?F.ITEMS[r.item].name:'놓쳤습니다')}</h3>
        <p>${r.ok?`${size?`<span class="fr-chip">📏 ${esc(size)}</span>`:''}${perfect?'<span class="fr-chip gold">⭐ 완벽하게 낚았어요</span>':''}`:esc(r.text)}</p></div>
        <div class="fishing-row"><button class="primary" data-fish-again="1">다시 던지기</button><button data-command="close">그만하기</button></div></div>`;
      box.querySelector('[data-fish-again]').focus();
    };
    box.addEventListener('click',e=>{if(e.target.closest('[data-fish-again]'))window.GardenContent.fishingUI(box,S,obj.fishing,done);});
    if(!window.GardenContent.fishingUI(box,S,obj.fishing,done))return;
  }
  function openWardrobe(){
    const levels=S.upgrades,p=S.player,wear=F.UPGRADES.bag,lv=levels.bag||0;
    const dots=(id)=>`<span class="wd-level" aria-label="개량 ${levels[id]||0}단계">${Array.from({length:F.UPGRADES[id].maxLevel},(_,i)=>`<i class="${i<levels[id]?'on':''}"></i>`).join('')}</span>`;
    const cost=lv>=wear.maxLevel?'최대 개량 완료':`<strong>다음 개량</strong><b>${window.priceTag(wear.cost*(lv+1))}</b>${Object.entries(wear.materials).map(([id,n])=>`<span>${itemIcon(id)} ${F.ITEMS[id].name} × ${n*(lv+1)}</span>`).join('')}`;
    const gear=[
      ['hoe','hoe','괭이',`한 번에 ${F.hoeSize(levels).count}칸`],
      ['water','water','물뿌리개',`용량 ${F.canCapacity(S)}칸`],
      ['fists','hand','목장갑',`공격력 ${p.attack}`]
    ];
    openModal('wardrobe','작업복 보관함',`<div class="fp fp-closet" data-folio>
      <aside><div class="wd-glass"><i data-leaf-body="front" role="img" aria-label="정원사의 작업복 앞모습"></i><i data-leaf-body="back" role="img" aria-label="정원사의 작업복 뒷모습" hidden></i></div>
      <nav class="fp-switch"><button data-leaf-tab="front" aria-pressed="true">앞모습</button><button data-leaf-tab="back" aria-pressed="false">뒷모습</button></nav></aside>
      <div class="wd-shelves">
        <section><h3>${wear.name}<span>개량 ${lv} / ${wear.maxLevel} ${dots('bag')}</span></h3>
          <div class="wd-stats"><div>최대 체력 <b>${p.maxHp}</b></div><div>최대 기력 <b>${p.maxRp}</b></div></div>
          <footer>${cost}</footer>
        </section>
        <div class="wd-gear">${gear.map(([id,pic,title,note])=>`<article>${itemIcon(pic)}<b>${title}</b>${dots(id)}<small>${note}</small></article>`).join('')}</div>
        <div class="wd-tag">${window.msIcon?.('location_on')||''}개량 · 뒤뜰 농기구 작업대</div>
      </div></div>`);
  }
  function diningTableView(){
    const G=window.GardenContent, meal=G.tableMeal(S), p=S.player;
    const food=Object.keys(S.inventory).filter(id=>S.inventory[id]>0&&F.ITEMS[id]?.type==='food');
    const gains=(hp,rp)=>`<span class="dt-gains"><span>${px('ui_heart')}체력 +${hp}</span><span>${px('ui_energy')}기력 +${rp}</span></span>`;
    const faces=meal?`<span class="dt-faces" role="img" aria-label="${meal.participants.map(buddyName).join(', ')}">${meal.participants.map(id=>`<span class="portrait ${id}" title="${buddyName(id)}"></span>`).join('')}</span>`:`<span class="dt-faces" aria-hidden="true">${px('ui_cutlery')}</span>`;
    const hours=t=>clockText(t.from)+' – '+clockText(t.to);
    const together=meal?`<button class="dt-invite" data-table-meal="1" aria-label="다 같이 ${meal.period} 먹기" aria-describedby="dt-benefits">
        ${faces}<span class="dt-intro" id="dt-benefits"><strong>사용인 식탁</strong><span class="dt-time">${px('ui_clock')}${hours(meal)}</span>
        ${gains(meal.recovery,meal.recovery)}</span>
        <span class="dt-join">${px('ui_cutlery')}다 같이 ${meal.period} 먹기<span aria-hidden="true"></span></span>
      </button>`:`<div class="dt-schedule">${faces}<strong>사용인 식탁</strong>${G.tableSchedule(S).map(t=>`<span class="dt-hour${t.done?' done':''}"><b>${t.period}</b>${t.done?px('ui_check')+'식사 완료':hours(t)}</span>`).join('')}</div>`;
    const meter=(id,name,value,max)=>`<span class="dt-stat ${id}">${px('ui_'+id)}${name}<span class="dt-track"><i style="width:${Math.min(100,Math.max(0,value/max*100))}%"></i></span><b>${Math.ceil(value)}<small> / ${max}</small></b></span>`;
    return `<div class="fp fp-dining">${together}
      <div class="dt-bag"><h3>가방 속 음식</h3>${meter('heart','체력',p.hp,p.maxHp)}${meter('energy','기력',p.rp,p.maxRp)}</div>
      ${food.length?`<div class="dt-menu">${food.map(id=>{
        const it=F.ITEMS[id],full=p.hp>=p.maxHp&&p.rp>=p.maxRp;
        return `<article><span class="dt-food">${itemIcon(id)}</span><div class="dt-info"><h3>${esc(it.name)} <small>×${S.inventory[id]}</small></h3>
          ${gains(it.hp,it.rp)}</div><button class="dt-eat" data-eat="${id}" aria-label="${esc(it.name)} 먹기" ${full?'disabled':''}>${full?'회복 완료':'먹기'}</button></article>`;
      }).join('')}</div>`:'<div class="fp-empty">가방에 음식이 없습니다.</div>'}
    </div>`;
  }
  function openInterior(obj){
    modalTab='';let content='';
    if(obj.id==='pantry'){
      {const got=window.EstateLife?.collect?.(S);if(got){toast(got.text,got.ok?'good':'error');if(got.ok){sfx('harvest');updateHUD(true);}}}   // 공용 찬장(저택 기여)에 놓인 오늘 몫
      const ingredients=[...new Set(Object.values(F.RECIPES).filter(r=>F.recipeVisible(S,r)).flatMap(r=>Object.keys(r.ingredients)))];
      content=`<p class="notice">현재 가지고 있는 요리 재료입니다. 재료와 기력을 사용해 주방 레인지에서 요리할 수 있습니다.</p><div class="inventory-grid">${ingredients.map(id=>itemCard(id,String(F.owned(S,id)))).join('')}</div><div class="big-actions"><button data-open="cook">요리 목록</button></div>`;
    }else if(obj.id==='bookshelf'){
      content=`<p class="notice">물을 준 날에 작물이 자랍니다. 비가 오는 날에는 자동으로 물이 공급됩니다.</p>${Object.values(F.CROPS).map(c=>`<div class="list-card"><div class="row"><h3>${c.name}</h3><span class="tag">성장 ${c.days}일</span></div><p>씨앗 ${coin(c.price)} · 기본 출하가 ${coin(c.sell)}${c.regrow?` · 수확 후 ${c.regrow}일마다 다시 수확`:''}</p></div>`).join('')}`;
    }else if(obj.id==='studyLedger'){
      const active=Object.keys(F.QUESTS).map(id=>F.getQuestStatus(S,id)).filter(q=>q.active&&!q.claimed);
      content=`<p class="notice">진행 중인 저택 업무입니다. 의뢰를 마치면 담당 인물에게 직접 보고하세요.</p>${active.length?active.map(q=>`<div class="list-card"><div class="row"><h3>${esc(q.title)}</h3><span class="tag">${q.ready?'보고 가능':'진행 중'}</span></div><p>${esc(q.description)}</p><p class="progress-copy">${esc(q.progress)}</p></div>`).join(''):'<div class="empty-state">진행 중인 의뢰가 없습니다.</div>'}<div class="big-actions"><button data-open="journal">전체 일지</button></div>`;
      if(S.quests?.rareTrial)content=`<div class="big-actions"><button class="primary" data-open="panel:biz">팬텀 사 사업 장부 열기</button></div>`+content;/* 5단계 */
    }else if(obj.id==='diningTable'){
      content=diningTableView();
    }else if(obj.id==='wardrobe'){
      return openWardrobe();
    }else if(obj.rest){
      // 휴식: 작은 쉼터 카드(의자 그림 · 지금 기력 → 쉰 뒤 기력 · 큰 버튼)
      const rest=F.benchRestStatus(S),rp=Math.ceil(S.player.rp),max=S.player.maxRp,gain=rest.ok?Math.round(rest.recovered):0,pct=v=>Math.max(0,Math.min(100,v/max*100));
      content=`<div class="rest-card"><div class="rc-art" aria-hidden="true">🪑<span>☕</span></div>
        <p class="rc-lead">잠깐 앉아서 숨을 돌릴까요?</p>
        <div class="rc-bar"><i class="now" style="width:${pct(rp)}%"></i><i class="gain" style="left:${pct(rp)}%;width:${pct(gain)}%"></i></div>
        <p class="rc-num"><b>기력 ${rp}</b>${gain?` → <b class="up">${rp+gain}</b>`:''} <small>/ ${max}</small></p>
        <p class="rc-note">${rest.ok?'30분이 지나갑니다 · 하루에 몇 번이든 쉴 수 있어요':esc(rest.text)}</p>
        <div class="big-actions"><button data-command="close">그냥 일어나기</button><button class="primary" data-command="bench-rest" ${rest.ok?'':'disabled'}>${rest.ok?`쉬기 · 기력 +${gain}`:'쉴 필요 없어요'}</button></div></div>`;
      openModal('rest',obj.label.replace(' · 낮 휴식',''),content);return;
    }
    if(content)openModal('interior',obj.label,content);
  }
  function endNight(){
    if(transition||nightPending||dialogue)return;
    nightPending=true;const session=gameSession;
    const go=()=>{clearTimeout(nightTimer);nightPending=false;sleepNow(true);};
    showDialogue('sebastian',[window.GardenTutorial?.NIGHT_LINE||'피니. 들어가서 잘 시간입니다.'],go);
    const notice=dialogue;nightTimer=setTimeout(()=>{
      if(gameSession===session&&dialogue===notice){finishDialogueLine();nextDialogue();}
    },4200);
  }
  // 암전 중에만 시각과 체력을 갱신하고, 새 장면을 그린 뒤 조작을 돌려준다.
  async function playRest(overnight){
    const session=gameSession,fade=$('fade'),dawn=$('dayTransition');
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    const reduced=motionPreference?.matches;
    const fadeMs=reduced?100:overnight?780:380;
    transition=true;
    try{
      closeModal();
      if(overnight){
        dialogue=null;$('dialogue').classList.add('hidden');syncMusic();
      }
      fade.style.setProperty('--rest-duration',fadeMs+'ms');
      fade.classList.add('resting', 'show');
      if(overnight)fade.classList.add('overnight');
      sfx(overnight?'sleep':'rest');
      await wait(fadeMs+40);
      if(session!==gameSession)return;
      const result=overnight?F.sleep(S):F.restAtBench(S);
      if(overnight){
        await prepareMap(S.mapId);
        if(session!==gameSession)return;
        syncMusic();resetRuntime();
        const date=F.getSeason(S);
        $('dawnHeading').textContent=S.weather==='rain'?'비 오는 아침':'아침';
        $('dawnDate').textContent=`${date.name} ${date.day}일`;
        dawn.classList.add('show');
      }
      lastPaintKey='';updateHUD(true);
      await wait(overnight?(reduced?650:960):(reduced?130:210));
      if(session!==gameSession)return;
      dawn.classList.remove('show');
      fade.classList.remove('show');
      if(overnight||result.ok)sfx(overnight?'wake':'rested');
      await wait(fadeMs+40);
      if(session===gameSession)return result;
    }finally{
      if(session===gameSession){
        dawn.classList.remove('show');
        fade.classList.remove('show','resting','overnight');
        clearInput();transition=false;
      }
    }
  }
  async function restOnBench(){
    if(transition||!['interior','rest'].includes(modalType))return;
    const status=F.benchRestStatus(S);
    if(!status.ok){applyResult(status);return;}
    const r=await playRest(false);
    if(!r)return;
    toast(r.text,r.ok?'good':'error');
    if(r.ok)checkQuestNotice();
  }
  async function sleepNow(forced=false){
    if(transition)return;
    clearTimeout(nightTimer);nightPending=false;
    const r=await playRest(true);
    if(!r)return;
    defeatPending=false;showArea();
    // 잘 때마다 저장: 자동 저장에 더해, 고른 저장 슬롯이 있으면 그 슬롯에도 덮어쓴다.
    {showSavedStatus('저장하고 있습니다…');F.save(S);const w=S.saveSlotId?F.saveSlot(S,S.saveSlotId):{ok:true};
      if(w?.ok!==false){saved();setTimeout(()=>showSavedStatus(S.saveSlotId?`슬롯 ${S.saveSlotId}에 저장했습니다`:'저장했습니다'),700);}else toast(w.text||'저장하지 못했습니다.','error');}
    const morning=()=>openMorning(r,forced);
    if(!teach('morning',morning))morning();
  }
  function morningWeather(kind){
    const label=({rain:'비',storm:'폭풍',snow:'눈',wind:'바람',fog:'안개'})[kind]||'맑음';
    const cloud='<path d="M17 43C3 43 2 25 17 24C21 8 42 10 44 23C64 21 64 43 51 43Z" fill="#f7fcff" stroke="#829aaf" stroke-width="2.5"/>';
    const mark={
      rain:'<path d="M21 48l-3 8m16-8-3 8m16-8-3 8"/>',
      storm:'<path d="M35 28 22 48h11l-3 12 15-20H34l6-12Z" fill="#ffdc5d" stroke="#db9225" stroke-width="2"/>',
      snow:'<path d="M18 51h1m15 4h1m12-5h1"/>',
      fog:'<path d="M13 50h25m-12 7h23"/>',
      wind:'<path d="M5 34h38q17 0 12-13M13 44h23q14 0 11 10"/>'
    };
    const sun='<circle cx="32" cy="32" r="18" fill="#ffcf50" stroke="#e99b32"/><path d="M32 3v5m0 48v5M3 32h5m48 0h5M11 11l4 4m34 34 4 4M11 53l4-4m34-34 4-4" stroke="#f9b539"/>';
    return `<div class="day-sky"><svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="#508ab3" stroke-linecap="round" stroke-width="4">${mark[kind]?cloud+mark[kind]:sun}</svg><b>${label}</b></div>`;
  }
  function openMorning(r,forced=false){
    const date=F.getSeason(S), ic=window.msIcon||(()=>''),p=S.player;
    const sky=F.hooks.sky?.(S.day,S)||(S.weather==='rain'?'rain':'clear');
    const [luck,reading]=window.GardenContent?.luckToday?.(S)||[0,''];
    const rank=luck>=.06?5:luck>0?4:luck===0?3:luck>-.04?2:1;
    const bars=(label,v,max)=>`<div class="day-stat"><span>${label}</span><b>${Math.ceil(v)} / ${max}</b><i><em style="width:${Math.max(0,Math.min(100,v/max*100))}%"></em></i></div>`;
    const ready={},dry={};
    for(const plot of F.allPlots(S)){
      const status=plotStatus(plot), tally=status==='ready'?ready:status==='dry'?dry:null;
      if(tally)tally[plot.crop]=(tally[plot.crop]||0)+1;
    }
    const count=items=>Object.values(items).reduce((a,b)=>a+b,0);
    const tile=(kind,label,value,items,icon)=>`<div class="${kind}">
      <div class="day-head"><i>${icon}</i><span>${label}<b>${value}</b></span></div>
      <div class="day-batch">${Object.entries(items).filter(([,n])=>n>0).map(([id,n])=>
        `<span title="${esc(F.ITEMS[id]?.name||id)} ×${n}">${itemIcon(id)}<em>×${n}</em></span>`).join('')||'<small>—</small>'}</div></div>`;
    const stolen=S.content?.thief?.day===S.day?(S.content.thief.n||1):0;
    const topics=[
      ['방문','groups',/찾아옵니다/],['저택','home',/소동|생일|시식|주방에 보관/],['편지','menu_book',/편지/],
      ['목장','potted_plant',/목장|먹이를/],['밭','potted_plant',/이슬|뽑아 갔|쫓아냈|스프링클러|저장통|씨앗|물을/],
      ['순찰','my_location',/뒷숲|습격|번견/],['주문','star',/왕실 주문/],['일정','calendar_month',/날입니다|축제/]
    ];
    const notes=[forced?'저택으로 돌아와 쉬었습니다.':'',stolen?`작물 ${stolen}개를 도둑맞았습니다.`:'',
      r.irrigated?`빗물 저장통이 ${r.irrigated}칸에 물을 줬습니다.`:'',...(r.notes||[]),r.tastingReport]
      .filter(t=>t&&!(reading&&t.startsWith('타나카의 찻잎 점 ·')));
    const news=notes.map(note=>{
      const [label,icon]=topics.find(t=>t[2].test(note))||['소식','checklist'];
      const text=note.replace(' 일지의 기록에서 읽을 수 있습니다.','');
      return `<li><span>${ic(icon)}${label}</span><div>${esc(text)}</div></li>`;
    }).join('');
    openModal('morning','아침 알림',`<div class="fp fp-morning">
      <header>
        <div class="day-page"><small>${date.year}년 · ${date.name}</small><strong>${date.day}<em>일</em></strong></div>
        ${morningWeather(sky)}
      </header>
      ${''/* 아침에는 날짜·날씨·출하 대금·찻잎 점·오늘 소식만 알린다(2026-12-15). 체력·기력과 수확·물 주기 칸 수는 뺐다. */}
      <div class="fp-results fp-one">
        ${tile('paid','출하 대금',window.farthingNumber(r.income||0),r.shipped||{},'<em aria-label="파딩">¼d</em>')}
      </div>
      <div class="day-notices">
        ${news?`<ul>${news}</ul>`:''}
        ${reading?`<aside><div class="day-tea"><i aria-hidden="true"></i><div><h3>타나카의 찻잎 점</h3>
          <div class="day-luck" aria-label="오늘의 운 ${rank}단계">${[1,2,3,4,5].map(n=>`<i class="${n<=rank?'lit':''}">${ic('star')}</i>`).join('')}<b>${['','매우 낮음','낮음','보통','좋음','아주 좋음'][rank]}</b></div>
        </div></div><p>${esc(reading)}</p></aside>`:''}
      </div>
      <button class="fp-btn" data-command="close">오늘 일과 시작하기 ${ic('chevron_right')}</button></div>`);
  }
  function slotInfo(index){
    const base=tools[index],item=F.hotbarItem(S,index),it=S.inventory[item]>0?F.ITEMS[item]:null;
    if(!it)return {...base,item:null,name:'빈 칸',iconHTML:'',count:null,empty:true,desc:'가방에서 원하는 물건을 등록하세요.'};
    if(it.type==='weapon')return {...base,item,name:it.name,iconHTML:itemIcon(item),count:null,empty:false,desc:`좌클릭 / C · ${it.name}로 공격 (공격력 +${it.attack||0}) | 우클릭 / X · 수확`};
    const desc=it.starter?tools[it.slot].desc:item==='fishing_rod'?'낚시터 앞에서 좌클릭 / C · 낚시':
      it.type==='seed'?'좌클릭 / C · 씨앗 심기':it.type==='food'?'우클릭 / X · 먹기 · 인물 앞에서는 선물':
      giftable(item)?'인물 앞에서 우클릭 / X · 선물':it.description;
    return {...base,item,name:it.name,iconHTML:itemIcon(item),count:item==='water'?S.can:it.type==='tool'||it.type==='weapon'?null:S.inventory[item],empty:false,desc};
  }
  function giftMenuLabel(npc){
    const status=window.GardenContent.giftStatus(S,npc);
    return status.today?'선물 · 오늘 완료':status.weekly?'선물 · 주 2회 완료':'선물하기';
  }
  const canGift=npc=>window.GardenContent.giftStatus(S,npc).allowed;
  const giftable=id=>F.GIFT_TYPES.includes(F.ITEMS[id]?.type),holdable=id=>Object.hasOwn(F.ITEMS,id);
  // 단축칸 위치와 관계없이 현재 손에 든 선물을 판별한다.
  const heldGift=()=>{const id=slotInfo(selectedSlot).item;return id&&giftable(id)?id:null;};
  // 선물하기: 가방에서 건넬 물건을 고른다. 좋아하는 것이 알려진 경우 표시한다.
  let giftTarget='';
  function openGiftPicker(npc){
    const guest=guestOnly(npc)&&window.GardenContent.GUESTS[npc],name=guest?guest.name:F.NPC_NAMES[npc];
    const known=window.GardenContent.knownTastes?.(S,npc)||{},TN=window.GardenContent.TIER_NAME||{},rank={love:0,like:1,neutral:2,dislike:3},likes=Object.keys(known).filter(k=>known[k]==='love'||known[k]==='like');   // 직접 건네 본 것만 안다
    const knownTier=k=>known[window.GardenContent.tasteItem(k)];
    const items=Object.entries(S.inventory).filter(([k,q])=>q>0&&giftable(k)).sort((a,b)=>((rank[knownTier(a[0])]??1.5)-(rank[knownTier(b[0])]??1.5))||F.ITEMS[a[0]].name.localeCompare(F.ITEMS[b[0]].name,'ko'));
    giftTarget=npc;
    const G=window.GardenContent,status=G.giftStatus(S,npc),done=!status.allowed;
    const next=done?G.nextGiftDay(S,npc):null;
    const label=status.today?'오늘 선물 완료':status.weekly?'이번 주 2회 완료':status.birthday?'오늘은 생일이에요':'오늘 선물할 수 있어요';
    const rule=guest?'하루 한 번, 일주일에 두 번까지 선물할 수 있어요.':
      `하루 한 번, 일주일에 두 번까지 선물할 수 있어요. 생일에는 주간 한도와 관계없이 한 번 선물할 수 있고, 친밀도 변화는 ${G.BIRTHDAY_MULTIPLIER}배예요.`;
    const note=done?`${next.name} ${next.day}일부터 다시 선물할 수 있어요.`:rule;
    const score=S.relationships?.[npc]??S.content?.guests?.[npc]?.rel;
    const f=window.GardenContent?.mapFace?.(npc),D=76;
    let face=`<i class="gift-face blank">${esc((name||'?').slice(0,1))}</i>`;
    if(f){const [src,w,h,cx,cy,size]=f,k=D/size;face=`<i class="gift-face" style="background-image:url('${src}');background-size:${(w*k).toFixed(1)}px ${(h*k).toFixed(1)}px;background-position:${(D/2-cx*k).toFixed(1)}px ${(D/2-cy*k).toFixed(1)}px"></i>`;}
    const TAG={love:'♥♥ 아주 좋아함',like:'♥ 좋아함',neutral:'보통',dislike:'싫어함'};
    const card=([k,q])=>`<button class="gift-card ${knownTier(k)?'t-'+knownTier(k):''}" data-gift-pick="${esc(k)}" ${done?'disabled':''}><span class="gift-bow" aria-hidden="true"></span><span class="gift-art">${itemIcon(k)}</span><b>${esc(F.ITEMS[k].name)}</b><small>${q}개 있음</small>${knownTier(k)?`<em>${TAG[knownTier(k)]||TN[knownTier(k)]}</em>`:''}</button>`;
    const body=items.length?`<div class="gift-grid">${items.map(card).join('')}</div>`:'<p class="gift-empty">건넬 수 있는 물건이 없습니다. 작물이나 음식, 꽃을 가방에 넣어 오세요.</p>';
    const head=`<div class="gift-head">${face}<div class="gift-who"><b>${esc(name)}</b>${score!=null&&window.heartRow?window.heartRow(score):''}</div><span class="gift-status ${done?'done':''}">${label}</span></div>`;
    openModal('gift',`${name}에게 선물하기`,`${head}<p class="gift-note">${note}${!done&&likes.length?' 좋아하는 물건이 앞에 있습니다.':''}</p>${body}`);
  }
  // 같은 행 안에 아이콘·이름 / 진행 막대 / 보유량과 목표량을 맞춘다.
  function questMeter(label,have,total,item='',money=false){
    const current=Math.min(total,Math.max(0,have||0)),complete=current>=total;
    const format=n=>money?window.farthingNumber(n):String(n);
    const art=money?'<i class="coin"></i>':item?itemIcon(item):'';
    return `<div class="task-meter${complete?' full':''}${money?' cost':''}">
      <span class="task-resource">${art?`<span class="task-art" aria-hidden="true">${art}</span>`:''}${esc(label)}</span>
      <span class="task-track" aria-hidden="true"><i style="width:${total>0?100*current/total:0}%"></i></span>
      <span class="task-numbers"><b>${esc(format(current))}</b>/${esc(format(total))}</span>
    </div>`;
  }
  function questMaterials(costs,goldCost){
    const materials=Object.entries(costs).map(([id,n])=>questMeter(F.ITEMS[id]?.name||id,F.owned(S,id),n,id));
    if(goldCost)materials.push(questMeter('수리비',Math.floor(S.gold),goldCost,'',true));
    return materials.join('');
  }
  function questEntry(who,title,body,ready,detail=''){
    return `<section class="task-entry${ready?' ready':''}">
      <div class="task-heading"><strong>${esc(title)}</strong><span class="task-giver">${ready?'✓ ':''}${esc(who)}</span></div>
      ${detail?`<p id="questDesc">${esc(detail)}</p>`:''}${body}
    </section>`;
  }
  function mainTask(qid,guide){
    if(!qid)return '<p id="questDesc">모든 의뢰 완료</p>';
    const st=F.getQuestStatus(S,qid);
    const detail=guide?.detail||(st.ready?`${st.giver}에게 완료 보고`:st.description);
    const goals=st.costs?questMaterials(st.costs,st.goldCost):
      qid==='prepare'?questMeter('경작',S.stats.tilled,3,'hoe')+questMeter('파종',S.stats.planted,3,'seed')+questMeter('물 주기',S.stats.watered,3,'water'):
      qid==='patrol'?questMeter('침입자 제압',S.stats.enemiesDefeated,3):
      `<div class="task-note">${esc(st.progress)}</div>`;
    return questEntry(st.giver,st.title,goals,st.ready,detail);
  }
  // 추적 의뢰 아래에 맡은 부탁과 수주한 의뢰를 표시한다.
  function questExtra(qid){
    const rows=[],G=window.GardenContent;
    for(const q of Object.keys(F.QUESTS)){
      if(q===qid||S.quests[q])continue;
      const st=F.getQuestStatus(S,q);
      if(st.active&&st.costs)rows.push(questEntry(st.giver,st.title,questMaterials(st.costs,st.goldCost),st.ready));
    }
    for(const id of window.Household?.ids?.()||[]){
      const f=window.Household.favor(S,id);
      if(f?.active&&!f.done)rows.push(questEntry(F.NPC_NAMES[id],f.title,questMeter(f.label,f.qty,f.n,f.it?f.key:''),f.ready));
    }
    for(const [id,g] of Object.entries(G?.GUESTS||{})){
      if(!guestOnly(id))continue;
      const st=G.ensure(S).guests?.[id],rq=st?.asked&&g.requests?.[st.req||0];
      if(!rq)continue;
      const ready=Object.entries(rq.want).every(([k,n])=>F.owned(S,k)>=n);
      rows.push(questEntry(g.name,rq.title,questMaterials(rq.want),ready));
    }
    for(const m of G?.missionRows?.(S)||[]){
      const body=m.goal?questMeter(m.goal.label,m.goal.have,m.goal.total):`<div class="task-note">${esc(m.need)}</div>`;
      rows.push(questEntry('시엘',m.title,body,m.ok));
    }
    return rows.join('');
  }
  function giveHeld(npc,id){
    const guest=guestOnly(npc);
    const r=guest?window.GardenContent.guestGift(S,npc,id):window.Household.act(S,npc,'gift:'+id,true);
    if(!r.ok){if(r.refuse){sfx('error');showDialogue(npc,[r.refuse],null,[]);return true;}if(/이미 선물/.test(r.text))return false;sfx('error');toast(r.text,'error');return true;}
    syncSelectedTool();updateHUD(true);miniDirty=true;sfx('gift');toast(r.text,'good');
    showDialogue(npc,r.dialogue||[],null,[]);
    return true;
  }
  function syncSelectedTool(){
    F.cleanHotbar?.(S);
    const slot=slotInfo(selectedSlot);
    const it=F.ITEMS[slot.item];
    tool=slot.empty?'empty':it.starter?slot.item:it.type==='weapon'?'hand':it.type==='seed'?'seed':it.type==='food'?'food':
      slot.item==='fishing_rod'?'rod':giftable(slot.item)?'gift':'item';
    seed=tool==='seed'?slot.item:null;
  }
  function selectTool(id,notifyEmpty=true){
    const index=tools.findIndex(t=>t.id===id);if(index<0)return;
    field?.cancelStroke();selectedSlot=index;S.activeSlot=index;syncSelectedTool();actionCooldown=0;pendingTool=null;lastToolTarget='';updateHUD(true);sfx('tool');focusWorld();
    if(tool==='empty'&&notifyEmpty)toast('빈 퀵슬롯입니다. 가방에서 원하는 물건을 등록하세요.');
  }
  function openQuickSlots(itemId){
    const item=F.ITEMS[itemId];if(!item||!holdable(itemId))return;
    modalTab='';
    const cells=hotOrder().map((i,pos)=>{
      const slot=slotInfo(i),key=pos+1;
      const clear=slot.item?`<button data-clear-slot="${i}:${itemId}" aria-label="${key}번 등록 해제">해제</button>`:'';
      return `<div><button data-assign="${i}:${itemId}"><b>${key}</b>${slot.empty?'<strong>+</strong>':slot.iconHTML}<span>${esc(slot.name)}</span></button>${clear}</div>`;
    });
    openModal('slotAssign','퀵슬롯 등록',`<div class="assign-note">${itemIcon(itemId)} <strong>${esc(item.name)}</strong> 등록할 칸을 고르세요.</div><div class="slot-sheet">${cells.join('')}</div><p class="modal-footer-note">등록을 해제해도 물건은 가방에 남습니다.</p>`);
  }
  function activePlot(action=tool){
    const plots=F.activePlots(S);
    if(!plots.length)return null;
    const p=S.player,d=DIR[p.face]||DIR.down,tx=Math.floor(p.x/T)+d.x,ty=Math.floor(p.y/T)+d.y;
    let i=plots.findIndex(q=>q.x===tx&&q.y===ty);
    // 개간지의 경작 전 칸은 잔디로 다룬다(괭이질은 useTool에서 새로 연다).
    // 스프링클러가 놓인 칸은 갈지 않은 칸이어도 밭으로 다뤄야 괭이로 거둘 수 있다(전에는 잔디로 쳐서 철거가 안 됐다).
    if(i>=0&&F.MAPS[S.mapId]?.farm&&!plots[i].tilled&&!plots[i].crop&&!S.content?.sprinklers?.['ld:'+i])i=-1;
    // Keyboard and mobile controls work from the edge, nearest unfinished tile first.
    if(S.mapId==='garden' && (i<0 || plots[i].zone==='flowers')){
      const [x,y,w,h]=F.GARDEN_BEDS.flowers;
      const along=d.y ? tx>=x && tx<x+w : ty>=y && ty<y+h;
      if(along && tx>=x-1 && tx<=x+w && ty>=y-1 && ty<=y+h){
        for(let j=0;j<=(d.y?h:w);j++){
          const col=tx+d.x*j,row=ty+d.y*j;
          const k=plots.findIndex(q=>q.x===col&&q.y===row&&q.zone==='flowers');
          if(k<0)continue;
          const q=plots[k];
          if(!F.canReachPlot(S,q))break;
          if(i<0)i=k;
          if(action==='hoe'?!q.tilled:action==='seed'?q.tilled&&!q.crop:
             action==='water'?q.tilled&&!q.watered:q.crop&&q.growth>=F.CROPS[q.crop].days){i=k;break;}
        }
      }
    }
    return i>=0?{index:i,plot:plots[i],x:(plots[i].x+.5)*T,y:(plots[i].y+.5)*T,kind:'plot'}:null;
  }
  // 피니안 침대: 상호작용 점을 실제 침대(피니안과 바르도의 방, 왼쪽 침대) 바로 앞 바닥으로. 가구를 옮겨도 가장 가까운 침대를 따라간다.
  function fixBedSpot(){
    const m=F.MAPS.hall3,o=m?.objects?.find(x=>x.kind==='bed');if(!o||o.fixed)return;
    const beds=(m.solids||[]).filter(b=>/^bed$/i.test(b.kind||''));if(!beds.length)return;
    const b=beds.reduce((a,c)=>Math.hypot(c.x+c.w/2-o.x,c.y-o.y)<Math.hypot(a.x+a.w/2-o.x,a.y-o.y)?c:a);
    o.x=b.x+b.w/2;o.y=b.y+b.h+.2;o.fixed=true;
    // 침대 양옆에서도 잘 수 있게: 설 수 있는 바닥이면 옆에도 상호작용 점을 둔다.
    for(const [id,x] of [['bedLeft',b.x-.32],['bedRight',b.x+b.w+.32]]){
      const y=b.y+b.h*.5;
      if(!m.objects.some(q=>q.id===id)&&F.canStand('hall3',x*T,y*T,0))m.objects.push({id,kind:'bed',x,y,label:o.label});
    }
  }
  // 모든 벤치·소파·의자(식당 의자 제외)와 정원 찻상 옆 의자에서 앉아 쉴 수 있게: 앉는 자리 앞 바닥에 휴식 점을 둔다(한 번).
  const SEAT_NAME=k=>/^gardenBench$/.test(k)?'정원 벤치':/bench/i.test(k)?'벤치':/sofa/i.test(k)?'소파':/chaise/i.test(k)?'긴 의자':/salonChair/.test(k)?'안락의자':'의자';
  function addSeats(){
    if(addSeats.done)return;addSeats.done=true;
    for(const [mid,m] of Object.entries(F.MAPS)){
      if(!m.objects||!m.solids)continue;
      const spots=[];
      for(const o of m.solids){
        const k=o.kind||'';
        if(k==='teaTable'){const y=o.y+o.h*.55;spots.push([o.x-.45,y,'정원 찻상 의자'],[o.x+o.w+.45,y,'정원 찻상 의자']);continue;}
        if(!/bench|sofa|chaise|seat|chair/i.test(k)||/diningChair|workbench/i.test(k))continue;
        spots.push([o.x+o.w/2,o.y+o.h+.35,SEAT_NAME(k)]);
      }
      let n=0;
      for(const [x,y,name] of spots){
        if(!F.canStand(mid,x*T,y*T,8))continue;
        if(m.objects.some(q=>(q.rest||q.kind==='bed'||q.kind==='npc'||q.kind==='portal')&&Math.hypot(q.x-x,q.y-y)<1.4))continue;   // 이미 쉬는 자리·사람·문 바로 옆이면 두지 않는다
        m.objects.push({id:`seat-${mid}-${n++}`,kind:'inspect',rest:true,x,y,label:`${name} · 낮 휴식`});
      }
    }
    nearbyMap='';
  }
  // 두 침대 발치의 궤짝. 보관함 c0을 공유하며 침대 옆의 수면 지점은 비워 둔다.
  function bedroomChests(m){
    const room=m.rooms.find(r=>r.id==='servantsRoom');
    if(!room)return [];
    return m.solids.filter(o=>o.kind==='trunk'&&o.x>=room.x&&o.x<room.x+room.w&&o.y>=room.y&&o.y<room.y+room.h)
      .map((o,i)=>({id:'bedroomChest'+i,kind:'inspect',label:'공용 보관함',panel:'chest-c0',
        x:(o.x+o.w/2)*T,y:(o.y+o.h+.25)*T}));
  }
  // 마우스는 발밑 좌표와 그림 높이를 함께 본다. 근처에 겹친 물건이 있어도 누른 쪽이 우선이다.
  function pointerScore(cursor,o){
    const p=renderer.worldToScreen(o.x,o.y),z=p.scale||renderer.scale||1;
    const dx=Math.abs(cursor.x-(renderer.iActive?0:renderer.bShiftX||0)-p.x)/z;
    const dy=(cursor.y-(renderer.iActive?0:renderer.bShiftY||0)-p.y)/z;
    if(o.care){
      const height=o.size>40?35:23;
      return dx<=o.size/2+3&&dy>=-height-4&&dy<=6?Math.hypot(dx,dy+height/2):Infinity;
    }
    const portal=o.kind==='portal',npc=o.kind==='npc'||o.type==='npc',bush=o.act?.[0]==='forage';
    const half=portal?Math.max(40,o.w*T/2):o.id==='diningTable'?110:npc?28:bush?25:36;
    const height=portal||npc?90:bush?42:68;
    if(dx>half||dy < -height||dy>(portal?Math.max(22,o.h*T/2):18))return Infinity;
    return Math.hypot(dx,dy+height*.35);
  }
  // Static nearby objects already share a map-change cache. Bucket the same
  // entries and keep original iteration order for equal-score interactions.
  let nearbyGrid=new Map();
  const NEAR_CELL=128;
  function rebuildNearbyGrid(){
    nearbyGrid=new Map();
    nearbyObjects.forEach((o,i)=>{
      const key=Math.floor(o.x/NEAR_CELL)+','+Math.floor(o.y/NEAR_CELL);
      let bucket=nearbyGrid.get(key);if(!bucket)nearbyGrid.set(key,bucket=[]);
      bucket.push(i);
    });
  }
  function nearbyCandidates(x,y){
    const ids=[];
    for(let cy=Math.floor((y-80)/NEAR_CELL);cy<=Math.floor((y+80)/NEAR_CELL);cy++)
      for(let cx=Math.floor((x-80)/NEAR_CELL);cx<=Math.floor((x+80)/NEAR_CELL);cx++){
        const bucket=nearbyGrid.get(cx+','+cy);if(bucket)for(const i of bucket)ids.push(i);
      }
    ids.sort((a,b)=>a-b);
    return ids;
  }
  function nearby(cursor=null,pressed=null){
    fixBedSpot();addSeats();
    if(nearbyMap!==S.mapId){nearbyMap=S.mapId;nearbyObjects=map().objects.filter(o=>o.kind!=='npc'&&!o.live).map(o=>({...o,x:o.x*T,y:o.y*T}));if(S.mapId==='hall3')nearbyObjects.push(...bedroomChests(map()));nearbyPortals=map().portals.map(p=>({...p,left:p.x*T,top:p.y*T,right:(p.x+p.w)*T,bottom:(p.y+p.h)*T,x:(p.x+p.w/2)*T,y:(p.y+p.h/2)*T,kind:'portal'}));rebuildNearbyGrid();}
    const d=DIR[S.player.face]||DIR.down;let best=null,bestDistance=0,bestScore=Infinity;
    const consider=(o,dist)=>{
      // 안내를 누른 순간에도 거리와 실내 벽을 다시 검사한다.
      if(pressed && (pressed.id!=null ? pressed.id!==o.id : pressed.kind!==o.kind||pressed.x!==o.x||pressed.y!==o.y))return;
      const ahead=(o.x-S.player.x)*d.x+(o.y-S.player.y)*d.y;
      // 정면 한 칸의 돌봄 대상은 발밑을 지나는 동물에 가려지지 않는다.
      const facingCare=o.care&&dist<60&&ahead>dist*.8;
      const score=pressed?0:cursor?pointerScore(cursor,o):dist-ahead*.35-(facingCare?40:0);
      if(score<bestScore){best=o;bestDistance=dist;bestScore=score;}
    };
    const inReach=(o,dist)=>!!cursor||dist<=34||((o.x-S.player.x)*d.x+(o.y-S.player.y)*d.y)/(dist||1)>=-.1;
    for(const n of npcs){const dist=distance(S.player,n);   // 막 도착했거나 떠나는 길인 손님에게도 말을 걸 수 있다
     if(dist<87&&inReach(n,dist)&&interiorInteractionPath(n))consider(n,dist);}
    for(const o of ranchSpots()){
      const dist=distance(S.player,o);
      if(dist<80&&inReach(o,dist))consider(o,dist);
    }
    // Objects added at runtime (ranch doors, wandering animals) are read fresh because they move or appear after the cache.
    for(const o of map().objects){
      if(!o.live || (o.act?.[0]==='forage' && S.content?.foraged?.[o.act[1]]===S.day))continue;
      const obj={...o,x:o.x*T,y:o.y*T},dist=distance(S.player,obj);
      if(dist<80&&inReach(obj,dist))consider(obj,dist);
    }
    for(const i of nearbyCandidates(S.player.x,S.player.y)){const o=nearbyObjects[i];if(o.kind==='gather'&&S.gathered[`${S.mapId}:${o.id}`])continue;const dist=distance(S.player,o);if(dist<80&&inReach(o,dist)&&interiorInteractionPath(o))consider(o,dist);}
    for(const p of nearbyPortals){const dx=Math.max(p.left-S.player.x,0,S.player.x-p.right),dy=Math.max(p.top-S.player.y,0,S.player.y-p.bottom),dist=Math.hypot(dx,dy);if(dist<52)consider(p,dist+20);}
    return best?{...best,kind:best.kind||(best.type==='npc'?'npc':npcs.includes(best)?'npc':best.kind),distance:bestDistance}:null;
  }
  function interiorInteractionPath(target){
    if(!map().interior&&S.mapId!=='hall')return true;
    const dx=target.x-S.player.x,dy=target.y-S.player.y,steps=Math.ceil(Math.hypot(dx,dy)/12);
    for(let i=1;i<=steps;i++)if(!F.canStand(S.mapId,S.player.x+dx*i/steps,S.player.y+dy*i/steps,0))return false;
    return true;
  }
  function interactionTarget(){
    const plot=activePlot('harvest'),crop=plot&&F.CROPS[plot.plot.crop];
    // Harvest the front tile deliberately, even when an NPC walks alongside it.
    if(crop&&plot.plot.growth>=crop.days)return{...plot,action:'harvest',label:crop.name+' 수확'};
    return nearby()||(crop?{...plot,action:'inspectCrop',label:crop.name}:null);
  }
  function interactionHintTarget(){
    const target=interactionTarget();
    if(!target||field?.pointing&&target.kind==='plot')return null;
    return {...target,work:isPickup(target)||(target.fishing&&tool==='rod')};
  }
  function interactionKey(target){return target?`${S.mapId}:${target.kind}:${target.id??target.index}:${target.action||''}`:'';}
  function toolTargetKey(){const p=activePlot();return `${S.mapId}:${selectedSlot}:${tool}:${tool==='seed'?seed:slotInfo(selectedSlot).item||''}:${p?p.index:S.player.face}`;}
  // 행동할 때 피니안이 통통 튄다(스타듀밸리처럼). 걸을 때는 튀지 않는다.
  function hopFinny(power=1){window.FinnyHop=performance.now();window.FinnyHopPower=power;}
  // 나무는 도끼 없이 맨손으로 밀고 뽑는다(괴력 설정). 주먹 동작으로 보여 주고, assets/finnian-pull.webp가 있으면 그 그림을 쓴다.
  function startPull(){hopFinny(1.2);const p=S.player;p.actionKind='punch';p.actionSub='pull';p.actionFace=p.face;p.attackT=.36;p.attackDur=.36;p.attackHeavy=true;}
  function startWork(kind){hopFinny(1);
    const p=S.player;
    p.actionKind=kind;p.actionFace=p.face;p.attackT=.34;
  }
  function farmFeedback(r,plot,act){
    if(!r.ok)return false;
    sfx(act);
    if(r.tiles)for(const {x,y} of r.tiles)addEffect('dust',(x+.5)*T,(y+.5)*T);
    else addEffect(act==='water'?'water':act==='harvest'?'sparkle':act==='seed'?'sprout':'dust',plot.x,plot.y);
    if(act==='harvest'){toast(r.text,'good');addEffect('text',plot.x,plot.y-24,{text:`+1 ${F.ITEMS[r.item]?.name||''}`,color:'#f6e6a9'});}
    startWork(act);miniDirty=true;updateHUD();checkQuestNotice();return true;
  }
  // 채집·수확·벌목·잔해 정리는 손에 든 물건보다 먼저 처리한다. 한 번 누를 때 한 번만 실행한다.
  const groundButtons=new Map();
  function pickGround(d){
    if(paused()||!d)return;
    const r=F.pickUpItem(S,d);
    if(!r.ok){toast(r.text,'error');return;}
    pendingTool=null;pendingInteraction=null;
    syncSelectedTool();startWork('harvest');sfx('harvest');updateHUD(true);positionGroundItems();
    if(saved().ok)toast(r.text,'good');
  }
  function positionGroundItems(){
    const list=S.groundItems||[];
    for(const [d,el] of groundButtons){
      if(!F.sameGround(S,d)||!list.includes(d)){el.remove();groundButtons.delete(d);}
    }
    for(const d of list){
      if(!F.sameGround(S,d))continue;
      const p=renderer.worldToScreen(d.x,d.y);
      let el=groundButtons.get(d);
      if(!p||p.x< -64||p.x>renderer.width+64||p.y< -64||p.y>renderer.height+90){
        if(el){el.remove();groundButtons.delete(d);}
        continue;
      }
      if(!el){
        el=document.createElement('button');el.type='button';el.className='ground-item';
        el.onclick=()=>pickGround(d);
        el.oncontextmenu=e=>e.preventDefault();
        groundButtons.set(d,el);$('hud').append(el);
      }
      if(el.dataset.qty!==String(d.qty)){
        el.dataset.qty=d.qty;
        el.innerHTML=`<span class="floating-piece">${itemIcon(d.id)}${d.qty>1?`<b class="ground-count">${d.qty}</b>`:''}</span>`;
        el.title=`${F.ITEMS[d.id].name} ×${d.qty} 줍기`;
        el.setAttribute('aria-label',el.title);
      }
      const left=p.x/renderer.width*100+'%',top=p.y/renderer.height*100+'%';
      if(el.style.left!==left)el.style.left=left;
      if(el.style.top!==top)el.style.top=top;
    }
  }
  let toolBundle=null;
  function pickBundle(){
    if(paused())return;
    const r=F.pickUpTools(S);
    if(r.ok){syncSelectedTool();startWork('harvest');sfx('harvest');updateHUD(true);}
    toast(r.text,r.ok?'good':'error');positionBundle();
  }
  function positionBundle(){
    const d=S?.toolDrop;
    if(!renderer||!d||d.map!==S.mapId){if(toolBundle){toolBundle.remove();toolBundle=null;}return;}
    if(!toolBundle){
      toolBundle=document.createElement('button');toolBundle.id='toolBundle';toolBundle.type='button';
      toolBundle.onclick=pickBundle;$('hud').append(toolBundle);
    }
    const key=d.items.join(',');
    if(toolBundle.dataset.items!==key){
      toolBundle.dataset.items=key;
      toolBundle.innerHTML=d.items.map(itemIcon).join('')+'<span>줍기</span>';
      toolBundle.setAttribute('aria-label',d.items.map(id=>F.ITEMS[id].name).join(', ')+' 줍기');
    }
    const p=renderer.worldToScreen(d.x,d.y);
    toolBundle.style.left=p.x/renderer.width*100+'%';
    toolBundle.style.top=p.y/renderer.height*100+'%';
  }
  // 바닥 물건과 채집물은 도구 입력으로만 처리한다. 상자는 열기 동작이다.
  function isPickup(obj){return obj?.care==='pickup'||obj?.kind==='gather'||obj?.act?.[0]==='forage';}
  function stopWorkInput(){delete keys.KeyC;mouseHeld=false;pendingTool=null;pendingInteraction=null;}
  function commonWork(pointer=false){
    if(!pointer){
      const drop=F.nearestGroundItem(S);
      if(drop){stopWorkInput();pickGround(drop);return true;}
    }
    if(F.canReachTools(S)&&F.bagUsed(S)<F.bagCapacity(S)){stopWorkInput();pickBundle();return true;}
    const front=pointer?null:interactionTarget();
    if(isPickup(front)||front?.action==='harvest'||(front?.kind==='orchard'&&F.treeStatus(S,front.id)?.ready)){
      stopWorkInput();
      if(isPickup(front))collect(front);else interact(false,front);
      return true;
    }
    if((!pointer&&activePlot())||!frontWork())return false;
    stopWorkInput();return true;
  }
  function eatHeld(){
    if(tool!=='food'||actionCooldown>0||paused())return;
    stopWorkInput();
    const result=F.consume(S,slotInfo(selectedSlot).item);
    if(result.ok){hopFinny(.8);actionCooldown=.5;syncSelectedTool();}
    applyResult(result,{sound:'food'});
  }
  function useTool(repeat=false,pointer=false){
    if(paused())return false;
    field?.updateFacing?.();
    // 마우스는 pointerAction에서 이미 누른 대상을 검사했다.
    if(!repeat&&!pointer&&commonWork())return true;
    if(tool==='food'||tool==='gift'||tool==='item')return false;
    const targetKey=toolTargetKey(),wait=tool==='hand'?cooldown:actionCooldown;
    if(wait>0){if(!repeat&&wait<=.2)pendingTool={life:.22,slot:selectedSlot,targetKey,pointer};return false;}
    pendingTool=null;
    if(tool==='rod'){if(repeat)return false;const front=interactionTarget();if(front?.fishing){openFishing(front);return true;}return false;}   // 낚싯대를 들고 낚시터 앞에서 좌클릭
    if(tool==='hand'){attack();return true;}
    if(repeat&&(tool==='empty'||lastToolTarget===targetKey))return false;
    lastToolTarget=targetKey;
    if(tool==='empty'){if(!repeat){sfx('error');toast('빈 퀵슬롯입니다. 가방에서 원하는 물건을 등록하세요.');}return false;}
    const plot=activePlot();
    // 물뿌리개를 물가(연못·물받이·세면대)에 대고 쓰면 물을 긷는다.
    // 물 긷기는 상호작용(우클릭 / X)이다. 물가에서 좌클릭 / C를 누르면 방법만 알려 준다.
    if(tool==='water'&&!plot&&facingWater()){if(!repeat)toast(matchMedia('(pointer:coarse)').matches?'물가에서 「사용」을 누르면 물을 길을 수 있습니다.':'물가에서 우클릭 / X로 물을 길을 수 있습니다.');return false;}
    // 남쪽 개간지: 빈 잔디에 괭이를 쓰면 그 칸이 새 밭이 된다(farm-land.js).
    let target=plot,claimed=null;
    if(!target&&tool==='hoe'&&window.GardenLand&&F.MAPS[S.mapId]?.farm){
      const d=DIR[S.player.face]||DIR.down,tx=Math.floor(S.player.x/T)+d.x,ty=Math.floor(S.player.y/T)+d.y,t=window.GardenLand.tillable(S,tx,ty);
      if(!t.ok){if(!repeat){sfx('error');toast(t.why);}return false;}
      claimed=window.GardenLand.claim(S,tx,ty);
      if(claimed)target={index:claimed.index,plot:F.activePlots(S)[claimed.index],x:(tx+.5)*T,y:(ty+.5)*T,kind:'plot'};
    }
    if(!target){if(!repeat){sfx('error');toast(F.MAPS[S.mapId]?.farm?'바라보는 앞 칸을 괭이로 먼저 갈아 주세요.':'바라보는 방향의 바로 앞 칸에 밭이 있어야 합니다.');}return false;}
    const r=F.farmAction(S,target.index,tool,seed);
    if(!r.ok&&claimed)window.GardenLand.unclaim(S,claimed);
    if(farmFeedback(r,target,tool)){actionCooldown=tool==='seed'?.14:.18;return true;}
    if(!repeat)toast(r.text,'error');return false;
  }
  // 앞에 있는 잔해나 나무를 치운다(C 또는 좌클릭). 치웠으면 true.
  function debrisCue(kind,done){
    if(['stone','rock','ore'].includes(kind))return done?'stoneBreak':'stoneHit';
    if(kind==='log')return done?'woodBreak':'woodHit';
    if(kind==='branch')return 'woodHit';
    return 'harvest';
  }
  function clearDebris(db){
    faceToward(db.x*T-S.player.x,db.y*T-S.player.y);const r=window.GardenDebris.hit(S,db);if(r.ok){startWork('harvest');const soft=['weed','fern','shroom','berry','herbp'].includes(db.k);sfx(debrisCue(db.k,r.done));addEffect(soft?'sparkle':'dust',db.x*T,db.y*T);if(r.done)addEffect('text',db.x*T,db.y*T-24,{text:r.text.replace(/^[^.!]*[.!] ?/,'+ '),color:'#f6e6a9'});miniDirty=true;updateHUD(true);saved();}toast(r.text,r.ok?'good':'error');return true;
  }
  function frontWork(){
    const d=DIR[S.player.face],db=window.GardenDebris?.facing(S,S.player.x+d.x*34,S.player.y+d.y*34);
    if(db)return clearDebris(db);
    if(window.GardenChop){const tree=window.GardenChop.facing(S,S.player.x+d.x*40,S.player.y+d.y*40);if(tree){const r=window.GardenChop.hit(S,tree);if(r.ok){startPull();sfx(r.fell?'woodBreak':'woodHit');addEffect('shockwave',(tree.x+tree.w/2)*T,(tree.y+tree.h)*T,{maxAge:.35,color:'#c79a5a',radius:r.fell?90:40});if(r.fell){renderer?.bSceneCache?.delete(S.mapId);renderer?.bShadowCache?.clear?.();lastPaintKey='';}updateHUD(true);saved();}toast(r.text,r.ok?'good':'error');return true;}}
    return false;
  }
  function touchAnimal(obj){
    const cat=obj.id==='gardenCat';
    const animal=S.content?.ranch?.animals[obj.animal];
    if(!cat&&!animal)return;
    const voice=cat?'cat':animal.kind;
    sfx(voice);
    if(animal?.pettedDay===S.day){if(window.GardenRanch&&animal.id)openPanel('animal-'+animal.id);return;}   // 3단계: 오늘 쓰다듬었으면 돌보기 창
    const r=cat?window.GardenContent.action(S,...obj.act):window.GardenContent.ranchAct(S,'pet',String(obj.animal));
    if(r.text)toast(r.text,r.ok?'good':'');
    updateHUD(true);
    if(r.panel)openPanel(r.panel);
  }
  function ranchSpots(){
    return S.mapId==='garden'&&window.GardenRanch?.careSpots?window.GardenRanch.careSpots(S):[];
  }
  function careAt(obj){
    const r=window.GardenRanch.act(S,obj.care,obj.house,obj.item);
    const sound=({feedHome:'seed',water:'water',clean:'hoe',pickup:'harvest'})[obj.care];
    if(r.ok){
      startWork(sound);
      addEffect(sound==='water'?'water':sound==='hoe'?'dust':'sparkle',obj.x,obj.y-10);
    }
    applyResult(r,{sound});
  }
  function animalAtPointer(e){
    if(S.mapId!=='garden')return null;
    const box=$('world').getBoundingClientRect();
    const px=(e.clientX-box.left)*renderer.width/box.width-(renderer.bShiftX||0);
    const py=(e.clientY-box.top)*renderer.height/box.height-(renderer.bShiftY||0);
    const cursor={x:px+(renderer.bShiftX||0),y:py+(renderer.bShiftY||0)};
    if(ranchSpots().some(o=>Number.isFinite(pointerScore(cursor,o))))return null;
    let match=null,front=-Infinity;
    for(const o of map().objects){
      if(o.animal==null&&o.id!=='gardenCat')continue;
      const x=o.x*T,y=o.y*T;
      if(Math.hypot(x-S.player.x,y-S.player.y)>=80)continue;
      const p=renderer.worldToScreen(x,y),scale=p.scale||renderer.scale||1;
      const kind=S.content?.ranch?.animals[o.animal]?.kind;
      const height=window.GardenContent?.ANIMALS?.[kind]?.h||(kind==='cow'?74:kind==='sheep'?52:34);
      if(y>front&&Math.abs(px-p.x)<height*.48*scale&&py>=p.y-height*scale&&py<=p.y+4*scale){match=o;front=y;}
    }
    return match;
  }
  // 물가 판정: 보는 방향 앞이 물이거나, 방향과 상관없이 물가 바로 곁(약 한 칸 반)에 서 있으면 된다(모바일 패드로는 방향을 딱 맞추기 어렵다).
  function facingWater(){const d=DIR[S.player.face]||DIR.down;return !!F.nearWater?.(S,S.player.x+d.x*34,S.player.y+d.y*34)||!!F.nearWater?.(S,S.player.x,S.player.y,72);}
  function refillHere(){const d=DIR[S.player.face]||DIR.down,r=F.refillCan(S);if(r.ok){hopFinny(.6);actionCooldown=.4;sfx('water');addEffect('water',S.player.x+d.x*34,S.player.y+d.y*34);toast(r.text,'good');updateHUD(true);}else toast(r.text);return r.ok;}
  function collect(obj){
    stopWorkInput();
    faceToward(obj.x-S.player.x,obj.y-S.player.y);
    if(obj.care)return careAt(obj);
    if(obj.act?.[0]==='forage'){
      const r=window.GardenContent.action(S,...obj.act);
      if(r.ok){startWork('harvest');addEffect('sparkle',obj.x,obj.y-14);}
      applyResult(r,{sound:'harvest'});updateHUD(true);return;
    }
    if(obj.kind==='gather'){const r=F.gather(S,obj.id);if(r.ok)startWork('harvest');applyResult(r,{sound:'hoe'});if(r.ok)addEffect('text',obj.x,obj.y-25,{text:`+${r.amount} ${F.ITEMS[r.item].name}`,color:'#e9eab5'});if(r.clue)showDialogue('finnian',['어? 이건 나무껍질이 아니네. 끈을 꿴 자국이 있어.','글씨가 반쯤 지워졌는데…… 팬텀 사? 세바스찬 씨께 보여 드려야겠다!']);return;}
  }
  function interact(repeat=false,clicked=null){
    if(dialogue){if(!repeat)nextDialogue();return;}if(paused())return;
    field?.updateFacing?.();
    // 물뿌리개를 든 채 물가(연못·물받이·세면대)를 보고 상호작용하면 물을 긷는다.
    if(!clicked&&tool==='water'&&!activePlot()&&facingWater()){if(!repeat)refillHere();return;}
    const obj=clicked||interactionTarget(),targetKey=interactionKey(obj);
    if(isPickup(obj))return;
    if(obj&&!repeat)hopFinny(.6);
    if(!obj&&!repeat){
      const near=buddyFacing();
      if(near)talkBuddy(near);else eatHeld();
      return;
    }
    if(interactionCooldown>0){if(!repeat&&obj)pendingInteraction={life:.2,targetKey};return;}
    pendingInteraction=null;
    if(repeat&&(!obj||obj.kind!=='plot'||obj.action!=='harvest'||lastInteractionTarget===targetKey))return;
    if(obj?.kind==='plot'){
      const r=F.farmAction(S,obj.index,'harvest');lastInteractionTarget=targetKey;
      if(farmFeedback(r,obj,'harvest'))interactionCooldown=.16;else if(!repeat){sfx('error');toast(r.text);}return;
    }
    if(obj){
      interactionCooldown=.16;lastInteractionTarget=targetKey;
      faceToward(obj.x-S.player.x,obj.y-S.player.y);
      if(obj.care)return careAt(obj);
      if(obj.kind==='npc'){
        talkNPC(obj.id);return;   // 물건을 들고 있어도 바로 건네지 않는다. 선물은 대화 메뉴의 「선물하기」로만(2026-12-19).
      }
      if(obj.kind==='portal'){if(obj.requiredFlag&&!S.flags[obj.requiredFlag])lockedPath(obj);else if(!portalChoice(obj))switchMap(obj.to,obj.spawn);return;}
      if(obj.kind==='shop')return openShop();if(obj.kind==='ship')return openShipping();if(obj.kind==='workbench')return openWorkbench();if(obj.kind==='stove')return openCook(true);if(obj.kind==='bed')return openBed();
      if(obj.kind==='orchard'){const st=F.treeStatus(S,obj.id);if(st.ready){const r=F.harvestTree(S,obj.id);applyResult(r,{sound:'harvest'});if(r.ok){startWork('harvest');miniDirty=true;addEffect('sparkle',obj.x,obj.y-35);}return;}return openOrchard(obj.id);}
      if(obj.fishing)return openFishing(obj);
      if(obj.ranchHouse)return window.GardenRanch?openPanel('ranch-'+obj.ranchHouse):openRanch();
      if(obj.panel)return openPanel(obj.panel);
      if(obj.id==='gardenCat'){touchAnimal(obj);return;}
      if(obj.act){const r=window.GardenContent.action(S,...obj.act);if(r.text)applyResult(r,{sound:obj.act[1]==='piano'?'piano':'gift'});updateHUD(true);nearbyMap='';if(r.panel)openPanel(r.panel);else if(r.lines)showDialogue(r.speaker||'finnian',r.lines,null,[],{sceneTitle:r.sceneTitle});return;}
      if(obj.animal!=null){touchAnimal(obj);return;}
      if(obj.kind==='inspect')return openInterior(obj);
      if(obj.kind==='greenhouse'){
        if(S.flags.greenhouseRestored)return switchMap('greenhouse',F.MAPS.greenhouse.entry);
        const st=F.getQuestStatus(S,'greenhouse');
        if(st.ready){
          const r=F.claimQuest(S,'greenhouse');
          applyResult(r,{sound:'quest'});miniDirty=true;
          if(r.ok)showDialogue('tanaka',claimLines(r));
        }else showDialogue('finnian',[st.active?`온실을 고치려면 조금 더 모아야겠어. ${st.progress}`:'이 온실도 다시 쓸 수 있으면 좋겠다. 우선 맡은 밭부터 가꿔 보자.']);
        return;
      }
      if(obj.kind==='chest'){const r=F.openChest(S,obj.id);applyResult(r,{sound:'harvest'});if(r.ok)addEffect('sparkle',obj.x,obj.y);return;}
    }
    // 앞에 아무것도 없으면 아무 일도 일어나지 않는다(경고를 띄우지 않는다).
  }
  function mobileUse(){
    if(dialogue){nextDialogue();return;}
    if(F.nearestGroundItem(S)||F.canReachTools(S)){if(commonWork())return;}
    const target=interactionTarget();
    if(tool==='water'&&facingWater()&&!activePlot()&&target?.kind!=='npc'){refillHere();return;}   // 모바일: 물뿌리개를 든 채 물가에서 「사용」 = 물 긷기(사람 앞에서는 말 걸기)
    if(isPickup(target))collect(target);
    else if(target&&target.action!=='inspectCrop')interact(false,target);
    else if(tool==='food')eatHeld();
    else useTool();
  }
  function featCheck(){if(!started||!S?.quests?.prepare||dialogue||modalType||cutscene)return;const ft=window.GardenContent?.featNotice?.(S);if(ft)systemNotice('업적 달성!',ft.name,`${ft.goal} · 수첩 → 업적에서 보상 받기`);}
  setInterval(()=>{try{featCheck();}catch(e){}},4000);
  setInterval(()=>{try{if(started&&S&&!transition)updateHUD();}catch(e){}},1500);
  // 손님이 떠나는 날: 떠날 채비를 할 즈음(돌아갈 시간 한 시간 전) 대화창과 스탠딩으로 작별 인사를 한다(어디에 있든 한 번).
  setInterval(()=>{try{
    if(!started||!S||transition||dialogue||modalType||cutscene||!F.opened(S))return;
    const G=window.GardenContent;if(!G?.guestStay)return;
    const bye=S.content.bye||(S.content.bye={});
    for(const [id,g] of Object.entries(G.GUESTS||{})){
      if(g.resident||bye[id]===S.day)continue;
      const st=G.guestStay(id,S.day);if(!st||!(st.mode==='leave'||st.mode==='day')||(g.gate&&!g.gate(S)))continue;
      if(S.minutes<g.hours[1]-60||S.minutes>=g.hours[1])continue;
      bye[id]=S.day;
      const lines=(G.BYE?.[id]||['이만 돌아가 볼게. 또 올게!']).map(text=>({speaker:id,text}));
      const sayBye=st.mode==='leave'?[...lines,{speaker:'finnian',text:'조심히 가세요! 또 놀러 오세요!'}]:[...lines];
      showDialogue(id,sayBye,null,[],{sceneTitle:`${g.name} · 돌아가는 날`});return;
    }
  }catch(e){}},2500);
  // 시간이 지나 새로 나타나야 하는 적(예: 밤 8시 이후 뒤뜰 습격)은 맵에 들어올 때만이 아니라 그 자리에 있어도 나타난다.
  setInterval(()=>{try{
    if(!started||!S||transition||dialogue||modalType||cutscene)return;
    if(S.mapId!=='garden'&&S.flags.raidCall!==S.day&&window.GardenContent?.raidTonight?.(S)){S.flags.raidCall=S.day;sfx('error');systemNotice?.('습격!','뒤뜰 남쪽 담장','담장 쪽에 인기척이 있습니다 · 뒤뜰로 가서 막아 내세요!');}
    // 손님이 도착하면 한 번 알린다(도착하는 날 · 오는 시각이 되면). 여럿이 같이 오면 한 번에.
    {const G=window.GardenContent,seen=(S.content.guestCame||={});if(G?.GUESTS&&F.opened(S)){
      const came=Object.entries(G.GUESTS).filter(([id,g])=>!g.resident&&seen[id]!==S.day&&G.guestStay?.(id,S.day)?.k===0&&(!g.gate||g.gate(S))&&S.minutes>=g.hours[0]&&S.minutes<g.hours[1]&&G.whereNow?.(S,id));
      if(came.length){for(const [id] of came)seen[id]=S.day;
        const names=came.map(([,g])=>g.name),first=came[0],pick=(id,g)=>g.hello?.[(S.day+id.length)%g.hello.length]||'';
        // 저택과 뒤뜰에 있을 때는 스탠딩과 대사창으로 인사한다. 숲에 나가 있으면(전투 중일 수 있다) 위쪽 알림으로만.
        const away=!!map().wild||['woods','camp','deepwoods','ruins','maze'].includes(S.mapId);
        if(away||!came.some(([id,g])=>pick(id,g)))systemNotice('손님이 오셨습니다',names.join(' · '),`「${pick(...first)}」 · ${G.whereNow(S,first[0]).split(' · ')[0]}`,'tab',7000);
        else showDialogue(first[0],came.filter(([id,g])=>pick(id,g)).map(([id,g])=>({speaker:id,text:pick(id,g)})),null,[],{sceneTitle:`손님이 오셨습니다 · ${G.whereNow(S,first[0]).split(' · ')[0]}`,ensemble:came.length>1});}}}
    const extra=window.GardenContent?.extraSpawns?.(S,S.mapId)||[];
    const fresh=extra.filter(e=>e.defender&&!S.defeated[`${S.mapId}:${e.id}`]&&!enemies.some(x=>x.id===e.id));
    if(!fresh.length)return;
    fresh.forEach((e,i)=>{const n={...e,kind:e.type,x:e.x*T,y:e.y*T,homeX:e.x*T,homeY:e.y*T,maxHp:e.hp,hitT:0,attackT:0,attackCooldown:1+i*.25,phase:0,face:'down',dead:false};window.GardenContent?.spawnTweak?.(S,n);enemies.push(n);});
    renderer?.prepareCombat?.();
    sfx('error');systemNotice?.('습격!','담장을 넘은 침입자',`남쪽 담장 쪽에 침입자 ${fresh.length}명 · 막아 내세요!`);
  }catch(e){}},2000);   // 대화 밖에서 바뀐 부탁 진행도도 오른쪽 의뢰 칸에 곧 반영
  function checkQuestNotice(){{const seen=S.flags.questSeen||(S.flags.questSeen={}),first=!S.flags.questSeenInit;for(const q of Object.keys(F.QUESTS)){const st=F.getQuestStatus(S,q);if(st.active&&!S.quests[q]&&!seen[q]){seen[q]=S.day;if(!first&&S.quests.prepare)systemNotice('새 의뢰가 들어왔습니다',`${st.giver} · ${st.title}`,st.progress||st.description);}}S.flags.questSeenInit=true;}const ready=Object.keys(F.QUESTS).filter(q=>F.getQuestStatus(S,q).ready).join(',');if(ready&&ready!==lastQuestReady){toast('의뢰 조건 달성. 해당 인물에게 보고하세요.','good');sfx('quest');}lastQuestReady=ready;}
  function moveEntity(e,dx,dy){if(!dx&&!dy)return;const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/8)),sx=dx/steps,sy=dy/steps;for(let i=0;i<steps;i++){if(sx&&F.canStand(S.mapId,e.x+sx,e.y,10))e.x+=sx;if(sy&&F.canStand(S.mapId,e.x,e.y+sy,10))e.y+=sy;}}
  // 무기 기술·출혈 같은 추가 피해를 한 군데서 넣는다(combat-plus.js가 부른다).
  function strike(e,dmg,o={}){
    if(!e||e.dead)return false;dmg=Math.max(1,Math.round(dmg));e.hp-=dmg;e.flash=.12;if(!o.quiet)e.hitT=.16;
    if(o.push){const dx=e.x-S.player.x,dy=e.y-S.player.y,dist=Math.hypot(dx,dy)||1,k=o.push*(e.boss?.25:1);moveEntity(e,dx/dist*k,dy/dist*k);}
    addEffect('text',e.x,e.y-30-(o.lift||0),{text:String(dmg),color:o.color||'#ffdc83',maxAge:.8});if(!o.quiet)addEffect('hit',e.x,e.y-16,{maxAge:.3});
    if(e.hp<=0)defeatEnemy(e);return true;
  }
  function attack(heavy=false){
    if(paused()||cooldown>0||(heavy&&heavyCooldown>0))return;
    const heavyRp=window.GardenContent?.growth?.heavyCost(S)??F.ACTION_RP;
    if(heavy&&!F.payRP(S,heavyRp)){toast(`괴력 충격에는 기력 ${heavyRp}이 필요합니다.`,'error');return;}
    cooldown=heavy?.85:.34*(window.GardenContent?.weaponQuick?.(S)||1);hopFinny(heavy?1.3:.7);S.player.actionKind='punch';S.player.attackT=heavy?.4:.2;S.player.attackDur=S.player.attackT;S.player.attackHeavy=!!heavy;S.player.actionSub='';if(heavy){heavyCooldown=window.GardenContent?.growth?.heavyWait(S)??4;shake=7;addEffect('shockwave',S.player.x,S.player.y,{maxAge:.65,color:'#e9d098',radius:160});}else{const d=DIR[S.player.face];addEffect('slash',S.player.x+d.x*34,S.player.y+d.y*34,{face:S.player.face,maxAge:.25});}sfx('hit');
    const d=DIR[S.player.face];let hits=0,crit=false;
    if(!heavy){combo=comboT>0?combo+1:1;comboT=.7;}const finisher=!heavy&&combo>=3;if(finisher){combo=0;comboT=0;addEffect('shockwave',S.player.x+d.x*40,S.player.y+d.y*40,{maxAge:.35,color:'#fff0c4',radius:70});}
    const counter=perfectT>0;if(counter)perfectT=0;
    const power=()=>(S.player.attack||25)+(window.GardenContent?.buffValue?.(S,'power')||0)+(window.GardenContent?.growth?.attackBonus(S)||0)+(window.GardenContent?.weaponPower?.(S)||0);
    function basicHit(e,dx,dy,dist){
      const damage=power()*(heavy?1.8:1)*(window.GardenContent?.weaponHit?.(S)||1)*(finisher?1.5:1)*(counter?1.8:1);
      const isCrit=counter||Math.random()<.08;
      const guard=heavy||finisher||counter?1:(window.GardenContent?.foeGuard?.(e)||1);
      const dmg=(isCrit&&!counter?damage*1.5:damage)*guard;
      if(guard<1)addEffect('text',e.x,e.y-52,{text:'막음',color:'#b9c4d6',maxAge:.6});
      if(isCrit)crit=true;
      e.hp-=dmg;e.flash=.12;e.hitT=.16;
      if(!e.boss||heavy){e.attackT=0;e.phase=0;e.attackCooldown=Math.max(e.attackCooldown,.65);}
      const push=(heavy?55:finisher?42:21)*(e.boss?.25:1)*(window.GardenContent?.weaponPush?.(S)||1);
      moveEntity(e,dx/(dist||1)*push,dy/(dist||1)*push);
      addEffect('text',e.x,e.y-30,{text:String(Math.round(dmg))+(isCrit?'!':''),color:isCrit?'#ff8a6b':heavy||finisher?'#ffdc83':'#fff0c4',maxAge:isCrit?1:.8});
      addEffect('hit',e.x,e.y-16,{maxAge:.3});
      hits++;
      if(e.hp<=0)defeatEnemy(e);else if(Math.random()<.55)foeSay(e,'hurt');
    }
    // 3타는 기술이 밀거나 당기기 전에 기본타 대상과 방향만 확정한다.
    const pending=finisher?[]:null;
    for(const e of enemies){
      if(e.dead)continue;
      const dx=e.x-S.player.x,dy=e.y-S.player.y,dist=Math.hypot(dx,dy),dot=(dx*d.x+dy*d.y)/(dist||1);
      if(dist<(heavy?158*(window.GardenContent?.weaponWide?.(S)||1):84)&&(heavy||dot>-.2)){
        if(finisher)pending.push({e,dx,dy,dist});
        else basicHit(e,dx,dy,dist);
      }
    }
    if(finisher){
      window.GardenContent?.weaponArt?.({S,enemies,dir:d,strike,addEffect,moveEntity,base:power()});
      // 기술 피해와 보상 처리가 끝난 뒤 살아 있는 대상에만 기본타를 적용한다.
      for(const {e,dx,dy,dist} of pending)if(!e.dead)basicHit(e,dx,dy,dist);
    }
    if(hits){shake=heavy?8:finisher||crit?5:3;hitStop=heavy?.09:finisher||crit?.07:.045;if(crit)sfx('quest');}
    // 사람을 치면: 맞은 사람이 한마디 한다(같은 사람은 잠깐 동안 한 번만).
    {const now=performance.now();for(const n of [...npcs,...buddies]){if(!n?.id||n.arrival?.departing)continue;const dx=n.x-S.player.x,dy=n.y-S.player.y,dist=Math.hypot(dx,dy),dot=(dx*d.x+dy*d.y)/(dist||1);
      if(dist<(heavy?158:72)&&(heavy||dot>.2)&&now-(ouchAt[n.id]||0)>1400){ouchAt[n.id]=now;const l=OUCH[n.id]||['아야! 왜 때려요!'],k=(ouchN[n.id]=(ouchN[n.id]||0)+1);
        addEffect('say',n.x,n.y-132,{text:l[(k-1)%l.length],maxAge:2.1});addEffect('dust',n.x,n.y-30);n.flinch=.3;sfx('hit');}}}
    updateHUD();
  }
  const ouchAt={},ouchN={};
  const OUCH={
    sebastian:['……피니. 방금 저를 치신 건가요?','장갑이 더러워졌군요. 피니 탓입니다.','훈련이 필요하시면 말로 하시죠.'],
    bard:['아야! 왜 때려?!','야! 나 불 앞이야!','이 녀석, 힘 좀 빼!'],
    meyrin:['꺄악! 왜 때리십니까요?!','아야야, 안경 날아갈 뻔했습니다요!','저 아무것도 안 깼습니다요!'],
    tanaka:['호호호…… 아이고 허리야.','호호호. 젊은이는 힘이 넘치는군요.','호호호. 하마터면 차를 쏟을 뻔했군요.'],
    ciel:['……피니안. 지금 뭐 한 거야?','아파! 당주를 치는 정원사가 어디 있어!','세바스찬! ……아니, 됐어.'],
    snake:['스네이크도 아프니까 살살 해, 라고 에밀리가 말했어.','왜 때려, 라고 오스카가 물었어.','물어 버릴 거야. 농담이야, 라고 키츠가 말했어.'],
    lizzy:['꺄! 피니, 왜 때려!','리본이 풀렸잖아!'],frances:['……좋은 주먹이군. 다시 해 보겠나?','자세가 틀렸어. 다시.'],
    soma:['아야! 왜 때려, 피니!','아그니! 피니가 때렸어!'],agni:['소마 님이 아니라 다행입니다.','좋은 힘입니다, 피니안 님.'],
    phipps:['……소년. 방금 그건 못 본 걸로 하지.','소매가 터졌다. ……꿰매 주지.'],grey:['오, 한판 하자는 거냐고~?','아프잖아~! 백작한테 이를 거야.'],
    nina:['어머! 옷에 주름 가잖아!','정원사 소년! 이건 실크라고!'],lau:['아야. ……방금 뭐였지?','이런, 손이 맵군.']
  };
  function defeatEnemy(e){
    foeSay(e,'down',true);
    e.dead=true;S.defeated[`${S.mapId}:${e.id}`]=true;S.stats.enemiesDefeated++;for(const line of window.GardenContent?.partyWin?.(S,!!(e.boss||e.elite),Math.random())||[])toast(line,'good');F.gainSkill(S,'combat',e.boss?40:e.elite?15:6);window.GardenContent?.growth?.onDefeat(S);const xp=e.boss?100:25;S.player.xp+=xp;
    const loot=F.receiveItems(S,e.boss?{iron:3}:e.type==='raider'?{fiber:2,iron:1}:{fiber:2});
    if(loot.text)toast(loot.text);
    {const more=window.GardenContent?.defeated?.(S,e);if(more)toast(more,'good');}
    while(S.player.xp>=F.levelXp(S.player.level)){S.player.xp-=F.levelXp(S.player.level);S.player.level++;S.player.maxHp+=8;S.player.hp=Math.min(S.player.maxHp,S.player.hp+35);S.player.attack+=2;toast(`피니안 Lv. ${S.player.level} · 최대 체력과 공격력이 올랐습니다.`,'good');sfx('quest');}
    addEffect('sparkle',e.x,e.y,{maxAge:.8});toast(`${e.name} 제압`,'good');
    if(e.bossFlag)S.flags[e.bossFlag]=true;
    if(e.boss&&!e.bossFlag){S.flags.campCleared=true;const session=gameSession;setTimeout(()=>{if(session===gameSession&&started&&!dialogue&&!modalType)showDialogue('finnian',['이제 저택으로 가는 길은 조용해졌네. 저 상자도 살펴보고 돌아가자.','세바스찬 씨에게 보고하고… 오늘 밭에 물을 줬던가?']);},600);sfx('quest');}
    saved();updateHUD(true);checkQuestNotice();
  }
  // 기술: 돌 던지기(U) — 바라보는 쪽 가장 가까운 침입자에게 돌을 던진다(combat.js가 조건과 피해를 정한다)
  let throwAt=0;
  function throwStone(){
    if(paused()||performance.now()-throwAt<1000)return;const r=window.GardenContent?.throwSkill?.(S);if(!r)return;if(!r.ok){toast(r.text,'error');return;}throwAt=performance.now();
    const d=DIR[S.player.face];let best=null,bd=1e9;for(const e of enemies){if(e.dead)continue;const dx=e.x-S.player.x,dy=e.y-S.player.y,dist=Math.hypot(dx,dy),dot=(dx*d.x+dy*d.y)/(dist||1);if(dist<r.range&&dot>.85&&dist<bd){bd=dist;best=e;}}
    hopFinny(.6);addEffect('dust',S.player.x+d.x*40,S.player.y+d.y*40-20,{maxAge:.3});sfx('hit');
    if(best){best.hp-=r.damage;best.hitT=.16;addEffect('text',best.x,best.y-30,{text:String(r.damage),color:'#ffe9a8'});addEffect('dust',best.x,best.y-20);foeSay(best,'hurt');if(best.hp<=0&&!best.dead)defeatEnemy(best);}
    updateHUD();
  }
  function dodge(){if(paused()||dodgeCooldown>0)return;dodgeTime=.22;dodgeCooldown=.8;invincible=.32;sfx('dodge');
    // 적이 내리치기 직전에 피하면 완벽 회피: 다음 한 방이 반격(1.8배)
    if(enemies.some(e=>!e.dead&&e.phase===1&&e.attackT>0&&e.attackT<.32&&Math.hypot(e.x-S.player.x,e.y-S.player.y)<(e.boss?130:95))){perfectT=1.5;invincible=.5;addEffect('text',S.player.x,S.player.y-70,{text:'완벽 회피!',color:'#9fe6c0',maxAge:1});}addEffect('dust',S.player.x,S.player.y,{maxAge:.35});}
  function damagePlayer(amount,from){
    if(invincible>0||defeatPending)return;amount=Math.max(1,Math.round(amount*(window.GardenContent?.guardRate?.(S)??1)));window.GardenContent?.onHurt?.(S,from);S.player.hp=Math.max(0,S.player.hp-amount);invincible=.85;shake=6;sfx('hurt');addEffect('text',S.player.x,S.player.y-36,{text:`−${amount}`,color:'#ffb395'});
    if(from){const d=distance(S.player,from);moveEntity(S.player,(S.player.x-from.x)/(d||1)*24,(S.player.y-from.y)/(d||1)*24);}updateHUD();
    if(S.player.hp<=0){defeatPending=true;const session=gameSession;setTimeout(()=>{if(session===gameSession&&started)showDialogue('sebastian',['꽤 무리를 하셨군요, 피니.','오늘은 돌아가서 쉬세요. 밭은 내일 다시 살펴보면 됩니다.'],()=>sleepNow(true));},100);}
  }
  // 적 대사: 발견했을 때, 공격할 때, 맞았을 때, 쓰러질 때 말풍선으로 한마디. 한꺼번에 떠들지 않게 간격을 둔다.
  const FOE_LINES={
    scout:{spot:['어이, 정원사 꼬맹이다!','담장 넘은 거 들켰나?','꼬맹이 하나쯤이야!','조용히 처리해!'],attack:['비켜!','받아라!','이얍!','꼬맹이 주제에!'],hurt:['크윽, 뭐야 이 힘은?!','아야! 장난 아닌데?!','저 꼬맹이 괴물이야!','윽, 팔이…!'],down:['으아아, 퇴각!','다, 다시는 안 와…!','괴물 정원사가 있다니…','항복! 항복이야!']},
    raider:{spot:['정원사 따위가 막겠다고?','물건만 챙기면 돼, 방해하지 마!','저 녀석이 소문의 그 정원사냐?'],attack:['부숴 버려!','이거나 먹어라!','덤벼!'],hurt:['크헉, 몽둥이가 부러졌어?!','이 녀석, 사람 맞아?!','윽, 맨손으로…?!'],down:['두, 두목한테 알려야…!','이런 저택인 줄 몰랐다고…','철수! 철수다!']},
    poacher:{spot:['밀렵 구역에 꼬마가?','사냥감이 하나 늘었군.','팬텀하이브 놈이다!'],attack:['덫에 걸려라!','도망 못 가!','꼼짝 마!'],hurt:['사냥감이 반격을?!','이 녀석 뭐야!','총, 총이 휘었어!'],down:['두목한테 알려야…!','다시는 이 숲에 안 와…','사냥은 끝이다…']},
    elite:{spot:['네가 소문의 정원사냐.','이번엔 쉽지 않을 거다.'],attack:['봐주지 않는다!','이걸 피해 봐라!'],hurt:['제법이군…!','큭, 힘이 장난 아니야.'],down:['……소문이 사실이었군.','이 저택, 대체 뭐야…']},
    boss:{spot:['여기까지 오다니, 배짱 좋군.','팬텀하이브의 개 같은 놈들!','꼬맹이 하나 보냈다고?'],attack:['부숴 주마!','이걸로 끝이다!','물러서라!'],hurt:['제법이군…!','이 괴물 같은 꼬맹이가!','크윽…!'],down:['이, 이럴 수가…!','팬텀하이브… 기억해 두마…','정원사한테 지다니…']}
  };
  let foeTalkAt=0;
  function foeSay(e,kind,force=false){
    const now=performance.now();if(!force&&(now-foeTalkAt<1200||now-(e.talkAt||0)<3200))return;
    const set=FOE_LINES[e.boss?'boss':e.elite?'elite':e.poacher?'poacher':e.type]||FOE_LINES.scout,list=set[kind];if(!list)return;
    e.talkN=(e.talkN||0)+1;foeTalkAt=e.talkAt=now;
    addEffect('say',e.x,e.y-(e.boss?150:128),{text:list[(e.talkN+(e.id||'').length)%list.length],maxAge:kind==='down'?2.2:1.8,follow:kind==='down'?null:e,lift:e.boss?150:128});
  }
  function updateEnemies(dt){
    for(const e of enemies){if(e.dead)continue;e.hitT=Math.max(0,e.hitT-dt);e.flash=Math.max(0,(e.flash||0)-dt);e.attackCooldown-=dt;e.attackT=Math.max(0,e.attackT-dt);const aim=enemyTarget(e),dx=aim.x-e.x,dy=aim.y-e.y,dist=Math.hypot(dx,dy);e.face=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
      if(window.GardenContent?.foeTick?.(e,dt,{S,dist:Math.hypot(S.player.x-e.x,S.player.y-e.y),damagePlayer,addEffect,moveEntity,foeSay,strike}))continue;   /* 기절·출혈·특수 침입자(combat-plus.js) */
      if(e.phase===1){if(e.attackT<=0){if(Math.hypot(S.player.x-e.x,S.player.y-e.y)<(e.boss?110:70))damagePlayer(e.attack,e);for(const m of [...buddies])if(Math.hypot(m.x-e.x,m.y-e.y)<(e.boss?110:70))hurtBuddy(m,e.attack);e.phase=0;e.attackCooldown=e.boss?1.35:1.4;}continue;}
      if(e.hitT>0 && e.wind?.kind!=='zone')continue;
      if(e.pattern&&window.GardenContent?.bossAI?.(e,{S,dt,damagePlayer,addEffect,moveEntity,foeSay,spawn:x=>enemies.push({...x,kind:x.type,homeX:x.x,homeY:x.y,maxHp:x.hp,hitT:0,attackT:0,attackCooldown:1,phase:0,face:'down',dead:false})}))continue;/* 보스 패턴(combat.js) */
      if(dist<(e.boss?330:265)){
        if(!e.spotted){e.spotted=true;foeSay(e,'spot');if(e.bossFlag){const L=window.GardenContent?.bossIntro?.(S,e);if(L)L.forEach((l,i)=>setTimeout(()=>{const me=l.who==='finnian',who=me?S.player:e;addEffect('say',who.x,who.y-(me?128:150),{text:l.text,maxAge:2.6,follow:who,lift:me?128:150});},i*2300));}}
        e.moving=dist>48;
        if(dist>(e.boss?64:44)){let speed=e.speed;if(e.boss&&e.hp<e.maxHp*.5)speed*=1.5;moveEntity(e,dx/(dist||1)*speed*dt,dy/(dist||1)*speed*dt);}
        if(dist<(e.boss?99:65)&&e.attackCooldown<=0){if(Math.random()<.4)foeSay(e,'attack');e.phase=1;e.attackT=e.boss?.7:.55;e.attackCooldown=2;addEffect('warning',e.x,e.y,{maxAge:e.attackT,radius:e.boss?105:65,color:'#f1a16e'});}
      }else{e.moving=false;if(distance(e,{x:e.homeX,y:e.homeY})>8){const hx=e.homeX-e.x,hy=e.homeY-e.y,hd=Math.hypot(hx,hy);moveEntity(e,hx/hd*e.speed*.4*dt,hy/hd*e.speed*.4*dt);}}
    }
  }
  let schedulePhase=-1,leaveSaid=-1e9;
  // 동행(룬팩토리 4 방식): 두 명까지 함께 다닌다. 각자 체력이 있고, 침입자의 공격에 맞으며, 체력이 다하면 저택으로 돌아간다.
  let buddies=[];
  const buddyName=id=>names[id]||window.GardenContent?.GUESTS?.[id]?.name||id;
  const buddyStat=id=>window.GardenContent.buddyStat(S,id);
  window.GardenParty={people:()=>npcs.map(n=>({id:n.id,x:Math.round(n.x),y:Math.round(n.y),walking:!!n.travel||!!n.arrival?.moving})),list:()=>started&&S?buddies.map(m=>{const p=party().find(x=>x.id===m.id),st=buddyStat(m.id);return {id:m.id,x:m.x,y:m.y,hp:p?.hp??st.hp,max:st.hp,level:st.level};}):[]};
  // 침입자는 피니안과 동행 가운데 가장 가까운 사람을 노린다.
  const enemyTarget=e=>{let best=S.player,d=Math.hypot(S.player.x-e.x,S.player.y-e.y);for(const m of buddies){const q=Math.hypot(m.x-e.x,m.y-e.y);if(q<d){d=q;best=m;}}return best;};
  function party(){const so=S?.content?.social;if(!so)return [];if(so.buddy){so.party=[...(so.party||[]),{...so.buddy}];so.buddy=null;}return (so.party||[]).filter(p=>p.day===S.day);}
  const partyIds=()=>party().map(p=>p.id);
  function leaveParty(id,text){const so=S.content.social;so.party=(so.party||[]).filter(p=>p.id!==id);buddies=buddies.filter(x=>x.id!==id);lastPaintKey='';if(text)toast(text);saved();}
  function placeBuddy(m,sx,sy){
    const {x,y}=S.player;
    for(const [dx,dy] of [[sx,sy],[-sx,sy],[0,44],[0,-44],[0,0]]){
      if(!F.canStand(S.mapId,x+dx,y+dy,10))continue;
      m.x=x+dx;m.y=y+dy;break;
    }
    m.detour=null;m.stalled=0;m.strike=null;
  }
  function followBuddy(m,slot,dt,sx,sy){
    const player=S.player,ox=m.x,oy=m.y;
    const gap=distance(m,player);
    if(gap>520||!F.canStand(S.mapId,ox,oy,10)){
      placeBuddy(m,sx,sy);m.moving=false;return;
    }
    if(m.strike){m.moving=false;return;}
    const x=player.x+(slot?30:-30), y=player.y+(slot?34:0);
    const offset=F.canStand(S.mapId,x,y,10);
    let goal=offset?{x,y}:player,stop=offset?40:48;
    if(gap<58)m.detour=null;
    if(m.detour){
      const path=m.detour;
      while(path.length&&distance(m,path[0])<4)path.shift();
      if(path.length){goal=path[0];stop=0;}else m.detour=null;
    }
    const d=distance(m,goal);
    if(d>stop+.01){
      const k=Math.min(d-stop,250*dt)/d;
      moveEntity(m,(goal.x-ox)*k,(goal.y-oy)*k);
    }
    const mx=m.x-ox,my=m.y-oy,step=Math.hypot(mx,my);
    m.moving=step>.01;
    if(m.moving){
      m.walkTime+=step*6;
      m.face=Math.abs(mx)>Math.abs(my)?mx>0?'right':'left':my>0?'down':'up';
    }
    m.stalled=!m.moving&&gap>78?(m.stalled||0)+dt:0;
    if(m.stalled>.18&&!m.detour)m.detour=npcTravel(m,player).path;
    if(m.stalled>.85)placeBuddy(m,sx,sy);
  }
  function buddyStep(dt){
    const list=party(),K=window.GardenContent?.BUDDY||{},josa=window.GardenContent._.josa;
    if(!list.length){buddies=[];return;}
    if(S.minutes>=1200){for(const p of list)leaveParty(p.id,`${buddyName(p.id)}${josa(buddyName(p.id),'이','가')} 저택으로 돌아갔습니다.`);return;}
    buddies=buddies.filter(x=>list.some(p=>p.id===x.id));
    list.forEach((p,slot)=>{
      const k=K[p.id];if(!k)return;let m=buddies.find(x=>x.id===p.id);const sx=slot?40:-58,sy=slot?44:6;
      if(!m||m.mapId!==S.mapId){
        let o=null;for(const mp of Object.values(F.MAPS)){o=(mp.objects||[]).find(x=>x.kind==='npc'&&x.id===p.id);if(o)break;}
        // A resident on a guest schedule may not have a current map marker.
        if(!o&&p.id==='snake')o={id:p.id,kind:'npc',label:buddyName(p.id)};
        if(!o)return;
        m={...o,following:true,type:'npc',name:o.label,x:S.player.x+sx,y:S.player.y+sy,homeX:S.player.x,homeY:S.player.y,face:'down',walkTime:0,moving:false,mapId:S.mapId,cool:0};
        placeBuddy(m,sx,sy);buddies=buddies.filter(x=>x.id!==p.id).concat(m);npcs=npcs.filter(n=>n.id!==p.id);
      }
      if(m.strike){
        m.strike.age+=dt;
        if(m.strike.hit&&m.strike.age>=m.strike.duration)m.strike=null;
      }
      followBuddy(m,slot,dt,sx,sy);
      m.cool-=dt;
      if(m.strike){
        if(m.strike.age<m.strike.hitAt||m.strike.hit)return;
        m.strike.end={x:m.strike.target.x,y:m.strike.target.y};
        m.strike.hit=true;
      }else if(m.cool>0)return;
      let best=m.strike?.target,near=k.range;
      if(!m.strike)for(const e of enemies){if(e.dead)continue;const q=Math.hypot(e.x-m.x,e.y-m.y);if(q<near){near=q;best=e;}}
      if(!best||best.dead)return;
      if(!m.strike){
        const dx=best.x-m.x,dy=best.y-m.y,len=Math.hypot(dx,dy)||1;
        m.face=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
        // Each move has one contact frame. Keep the cooldown measured from its start.
        const hitAt={meyrin:.32,bard:.43,tanaka:.30,sebastian:.32,snake:.49}[p.id]||.32;
        m.strike={age:0,dx:dx/len,dy:dy/len,target:best,launch:.20,hitAt,duration:hitAt+.18};
        m.moving=false;m.cool=k.every;return;
      }
      const power=buddyStat(p.id).damage,hit=e=>{e.hp-=power;e.hitT=.16;addEffect('text',e.x,e.y-30,{text:String(power),color:'#ffe9a8'});if(e.hp<=0&&!e.dead)defeatEnemy(e);};
      if(k.area){for(const e of [...enemies])if(!e.dead&&Math.hypot(e.x-best.x,e.y-best.y)<k.area)hit(e);addEffect('shockwave',best.x,best.y,{maxAge:.5,color:'#ffb36b',radius:k.area});}
      else{hit(best);addEffect('hit',best.x,best.y-20,{maxAge:.22});}
      sfx('hit');if(Math.random()<.2)toast(`${buddyName(p.id)}: ${k.lines[Math.floor(Math.random()*k.lines.length)]}`);
    });
  }
  // 침입자의 공격이 닿는 자리에 있으면 동행도 다친다.
  function hurtBuddy(m,amount){
    const p=party().find(x=>x.id===m.id),k=window.GardenContent?.BUDDY?.[m.id];if(!p||!k)return;
    p.hp=Math.max(0,(p.hp??buddyStat(m.id).hp)-amount);addEffect('text',m.x,m.y-34,{text:`-${amount}`,color:'#ff9a8a'});
    if(p.hp<=0){const so=S.content.social;so.rested={...(so.rested||{}),[m.id]:S.day};leaveParty(m.id,`${buddyName(m.id)}${window.GardenContent._.josa(buddyName(m.id),'이','가')} 다쳐서 저택으로 돌아갔습니다. 오늘은 다시 부를 수 없습니다.`);}
  }
  // 동행 중인 사람을 바라보고 X를 누르면 말을 걸 수 있다(이야기하기 / 돌려보내기).
  function buddyFacing(){const d=DIR[S.player.face];return buddies.find(m=>{const dx=m.x-S.player.x,dy=m.y-S.player.y,q=Math.hypot(dx,dy);return q<96&&(dx*d.x+dy*d.y)/(q||1)>.5;})||null;}
  function talkBuddy(m){
    if(reportToButler(m.id))return;
    const id=m.id,k=window.GardenContent?.BUDDY?.[id],p=party().find(x=>x.id===id);if(!k||!p)return;
    const st=buddyStat(id),gear=Object.entries(window.GardenContent.GEAR).filter(([item,v])=>(S.inventory[item]||0)>0&&!st.gear[v[4]]);
    showDialogue(id,k.chat[Math.floor(Math.random()*k.chat.length)],null,[
      {text:`계속 같이 가요 (Lv.${st.level} · 체력 ${Math.ceil(p.hp??st.hp)} / ${st.hp})`,run:focusWorld},
      ...gear.map(([item,v])=>({text:`${v[0]} 건네기`,run:()=>{const r=window.GardenContent.equipBuddy(S,id,item);toast(r.text,r.ok?'good':'error');updateHUD(true);focusWorld();}})),
      {text:'이제 돌아가도 돼요',run:()=>{leaveParty(id,'');showDialogue(id,k.leave,focusWorld);}}
    ]);
  }
  // 사람(NPC)은 밭 칸에 들어가지 않는다(농사에 방해되지 않게). 벽·가구는 canStand가 막는다.
  let plotCells=null,plotKey='';
  function npcPlotBlocked(x,y){
    const list=F.activePlots?.(S)||[],key=S.mapId+':'+list.length;
    if(plotKey!==key){plotKey=key;plotCells=new Set(list.filter(p=>Number.isFinite(p?.x)).map(p=>p.x+','+p.y));}
    return plotCells.size>0&&plotCells.has(Math.floor(x/T)+','+Math.floor(y/T));
  }
  const npcOK=(x,y)=>F.canStand(S.mapId,x,y,10)&&!npcPlotBlocked(x,y);
  // 밭 칸 위에 자리가 잡히면 가장 가까운 밭 밖 자리로 옮긴다.
  function offPlot(p){
    if(!npcPlotBlocked(p.x,p.y))return p;
    for(let r=T*.5;r<T*6;r+=T*.5)for(let a=0;a<16;a++){const x=p.x+Math.cos(a*Math.PI/8)*r,y=p.y+Math.sin(a*Math.PI/8)*r;if(npcOK(x,y))return {x,y};}
    return p;
  }
  function localWalk(n,leaving){
    // Search short, unobstructed strides near the scheduled work station.
    // A neighbour already inside the clearance radius can always step away.
    const away=Math.atan2(n.y-S.player.y,n.x-S.player.x);
    const start=leaving?away+Math.PI/2:(n.walkTurn||n.id.charCodeAt(0)) * 2.4;
    n.walkTurn=(n.walkTurn||n.id.charCodeAt(0))+1;
    const gap=Math.min(32,distance(n,S.player));
    for(const length of [44,30,18]){
      for(let i=0;i<12;i++){
        const angle=start+i*Math.PI*5/6,dx=Math.cos(angle),dy=Math.sin(angle);
        const x=n.x+dx*length,y=n.y+dy*length;
        if(Math.hypot(x-n.homeX,y-n.homeY)>58)continue;
        if(npcs.some(other=>other!==n&&Math.hypot(x-other.x,y-other.y)<30))continue;
        let clear=true;
        const count=Math.ceil(length/5);
        for(let j=1;j<=count;j++){
          const px=n.x+dx*length*j/count,py=n.y+dy*length*j/count;
          if(Math.hypot(px-S.player.x,py-S.player.y)<gap||!npcOK(px,py)){clear=false;break;}
        }
        if(clear)return {x,y};
      }
    }
    return null;
  }
  // ── 사람들의 길찾기 ──
  let npcWhere={};
  const transitGone=new Set();   // 다른 층으로 가는 길에 문에 닿아 화면에서 사라진 사람(다음 층에 나타날 때까지 숨긴다)
  // 타일 격자에서 너비 우선으로 길을 찾는다. 길이 없으면 곧장 가는 한 구간만 돌려준다.
  // 사람마다 다른 길로: 다른 사람이 지금 걷는(또는 방금 정한) 길과 서 있는 자리 근처는 비용을 높이고,
  // 사람마다 고르는 길 취향(몇 칸 묶음마다 다른 작은 비용)을 더해 모두가 한 통로로만 몰리지 않게 한다.
  class MinHeap{constructor(){this.a=[];}get size(){return this.a.length;}
    push(p,v){const a=this.a;a.push([p,v]);let i=a.length-1;while(i){const j=(i-1)>>1;if(a[j][0]<=a[i][0])break;[a[i],a[j]]=[a[j],a[i]];i=j;}}
    pop(){const a=this.a,top=a[0],last=a.pop();if(a.length){a[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<a.length&&a[l][0]<a[m][0])m=l;if(r<a.length&&a[r][0]<a[m][0])m=r;if(m===i)break;[a[i],a[m]]=[a[m],a[i]];i=m;}}return top;}}
  let laneLog=[];
  function laneCost(who,size){
    const now=performance.now();laneLog=laneLog.filter(e=>now-e.t<20000&&e.map===S.mapId);
    const hot=new Map(),mark=(x,y,w)=>{const cx=Math.floor(x/size),cy=Math.floor(y/size);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const k=(cy+j)*4096+(cx+i);hot.set(k,Math.max(hot.get(k)||0,w));}};
    const trace=(pts,w)=>{for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/(size/2))||1;for(let k=0;k<=n;k++)mark(a.x+(b.x-a.x)*k/n,a.y+(b.y-a.y)*k/n,w);}};
    for(const n of npcs){if(n.id===who||n.gone)continue;
      if(n.travel?.path&&!n.travel.jump)trace([n,...n.travel.path.slice(n.travel.i)],3);else mark(n.x,n.y,6);}
    for(const e of laneLog)if(e.who!==who&&!npcs.some(n=>n.id===e.who&&n.travel))trace(e.path,3);
    let h=7;for(const ch of String(who||''))h=(h*31+ch.charCodeAt(0))|0;
    const pref=(x,y)=>{let v=(Math.floor(x/(size*5))*73856093^Math.floor(y/(size*5))*19349663^h)>>>0;v=Math.imul(v^v>>>15,2246822507)>>>0;return ((v>>>7)%4)*.5;};
    return (x,y)=>(hot.get(Math.floor(y/size)*4096+Math.floor(x/size))||0)+(who?pref(x,y):0);
  }
  function npcTravel(from,to,retry=false,who=from?.id){
    const res=npcTravelRaw(from,to,retry,who);
    // 칸 단위로 꺾인 길을 펴 준다: 앞쪽 꺾이는 곳까지 막힘 없이 곧게 갈 수 있으면 사이 꺾임을 뺀다.
    if(res?.path?.length>2&&!res.jump){const r=res.outdoors?10:9,see=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/6);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(!F.canStand(S.mapId,x,y,r)||npcPlotBlocked(x,y))return false;}return true;};
      const pts=[{x:from.x,y:from.y},...res.path],out=[];let i=0;
      while(i<pts.length-1){let j=Math.min(pts.length-1,i+8);while(j>i+1&&!see(pts[i],pts[j]))j--;out.push(pts[j]);i=j;}
      res.path=out;}
    if(who&&res?.path&&!res.jump)laneLog=laneLog.filter(e=>e.who!==who).concat({who,map:S.mapId,t:performance.now(),path:[{x:from.x,y:from.y},...res.path]});
    return res;
  }
  function npcTravelRaw(from,to,retry,who){
    if(S.mapId==='garden'||S.mapId==='forecourt')
      {to=offPlot(to);return {path:F.outdoorPath(S.mapId,from,to,{avoid:true,block:npcPlotBlocked,cost:laneCost(who,T/3)}),i:0,stuck:0,outdoors:true,end:{x:to.x,y:to.y}};}
    // 반 칸(24px) 단위로 찾는다: 저택의 좁은 문(한 칸보다 좁거나 칸 경계에 걸친 문)도 지나갈 수 있게.
    const m=map(),S2=T/2,W=m.w*2,H=m.h*2,key=(x,y)=>y*W+x,cx=v=>Math.max(0,Math.min(W-1,Math.floor(v/S2))),cy=v=>Math.max(0,Math.min(H-1,Math.floor(v/S2)));
    const sx=cx(from.x),sy=cy(from.y),tx=cx(to.x),ty=cy(to.y),open=(x,y)=>(x===tx&&y===ty)||(x===sx&&y===sy)||(F.canStand(S.mapId,(x+.5)*S2,(y+.5)*S2,9)&&!npcPlotBlocked((x+.5)*S2,(y+.5)*S2));
    // 가장 싼 길(칸마다 1 + 다른 사람 길·취향 비용)을 찾는다.
    const extra=laneCost(who,S2),hx=k=>Math.abs(k%W-tx)+Math.abs(Math.floor(k/W)-ty),prev=new Map([[key(sx,sy),-1]]),dist=new Map([[key(sx,sy),0]]),heap=new MinHeap();heap.push(hx(key(sx,sy)),key(sx,sy));let found=false;
    for(let guard=0;heap.size&&guard<60000;guard++){const [f,k]=heap.pop(),d=dist.get(k);if(f>d+hx(k)+1e-9)continue;const x=k%W,y=Math.floor(k/W);if(x===tx&&y===ty){found=true;break;}
      for(const [ax,ay] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+ax,ny=y+ay;if(nx<0||ny<0||nx>=W||ny>=H||!open(nx,ny))continue;const nk=key(nx,ny),nd=d+1+extra((nx+.5)*S2,(ny+.5)*S2);
        if(dist.has(nk)&&dist.get(nk)<=nd)continue;dist.set(nk,nd);prev.set(nk,k);heap.push(nd+hx(nk),nk);}}
    const path=[];
    if(found){let k=key(tx,ty);const cells=[];while(k!==-1&&k!==key(sx,sy)){cells.unshift({x:(k%W+.5)*S2,y:(Math.floor(k/W)+.5)*S2});k=prev.get(k);}cells.pop();
      // 같은 방향으로 이어지는 칸은 꺾이는 곳만 남겨 걸음이 부드럽게.
      for(let i=0;i<cells.length;i++){const a=cells[i-1],b=cells[i],c=cells[i+1];if(!a||!c||Math.sign(b.x-a.x)!==Math.sign(c.x-b.x)||Math.sign(b.y-a.y)!==Math.sign(c.y-b.y))path.push(b);}}
    else{
      // 길이 없으면(출발점이나 도착점이 가구에 걸림) 가까운 바닥에서 다시 찾는다. 그래도 없으면 벽을 뚫고 걷지 않고 조용히 자리를 옮긴다.
      if(!retry){const a=F.nearestStand?.(S.mapId,from.x,from.y),b=F.nearestStand?.(S.mapId,to.x,to.y);if(a&&b&&(Math.hypot(a.x-from.x,a.y-from.y)>1||Math.hypot(b.x-to.x,b.y-to.y)>1)){const r=npcTravel(a,b,true,who);if(!r.jump){r.path.unshift({x:a.x,y:a.y});r.path.push({x:to.x,y:to.y});return r;}}}
      return {path:[{x:to.x,y:to.y}],i:0,stuck:0,jump:true};
    }
    path.push({x:to.x,y:to.y});
    return {path,i:0,stuck:0};
  }
  // 지금 있는 층에서 목적지 층으로 가려면 지나야 하는 첫 문·계단의 자리.
  function portalHops(target){const seen=new Set([S.mapId]),queue=[[S.mapId,0]];for(let i=0;i<queue.length;i++){const [id,d]=queue[i];if(id===target)return d;for(const p of F.MAPS[id]?.portals||[]){if(!p.to||seen.has(p.to))continue;seen.add(p.to);queue.push([p.to,d+1]);}}return 1;}
  let npcPending=[];
  function portalToward(target){
    const seen=new Set([S.mapId]),queue=[[S.mapId,null]];
    for(let i=0;i<queue.length;i++){const [id,first]=queue[i];if(id===target&&first)return {x:(first.x+first.w/2)*T,y:(first.y+first.h/2)*T};
      for(const p of F.MAPS[id]?.portals||[]){if(!p.to||seen.has(p.to)||!F.MAPS[p.to])continue;seen.add(p.to);queue.push([p.to,first||p]);}}
    return null;
  }
  // 머리 위 표시: 보고·납품할 수 있으면 "!", 새 의뢰나 이벤트가 있으면 "?".
  const REPEAT=/지금 뭐 하고|저녁|함께 시간|동행|물어보기|시식/;
  // 의뢰 칸의 숫자: 지금 할 수 있는 것만 센다(새로 맡을 부탁 · 보고·전달할 수 있는 일 · 새 이야기). 이미 맡아 진행 중인 일은 세지 않는다.
  const taskCount=tasks=>tasks.filter(c=>!REPEAT.test(c.text||'')&&(c.ready||c.fresh||/^부탁 듣기|^일화 ·|· 맡기$/.test(c.text||''))).length;
  const markDue=new WeakMap();let markCursor=0;const markCache={};
  function npcMark(id){
    const G=window.GardenContent,H=window.Household,enough=w=>Object.entries(w||{}).every(([k,n])=>F.owned(S,k)>=n);
    if(!S.quests?.prepare)return '';
    if(window.GardenTutorial?.npcLessonDue?.(S,id))return '!';
    {const pe=pendingEvent(id);if(pe&&(pe.kind==='scene'||pe.kind==='story'||pe.kind==='tale'))return '…';}
    if(guestOnly(id)){
      const g=G.GUESTS[id],st=G.ensure(S).guests?.[id]||{},rq=g.requests?.[st.req||0],b=g.bonds?.[st.bond||0];
      if(rq&&enough(rq.want))return '!';
      if((rq&&!st.asked)||(b&&(+st.rel||0)>=b.rel))return '?';
      return '';
    }
    const name=F.NPC_NAMES[id];
    if(Object.keys(F.QUESTS).some(q=>{const st=F.getQuestStatus(S,q);return st.ready&&(st.giver===name||st.giver===id);}))return '!';
    const f=H?.favor?.(S,id);
    if(f?.ready)return '!';
    if(f&&!f.active&&!f.done)return '?';
    // 장면이 mark를 정해 두면 그걸 따른다('' = 표시 없음, '!' = 보고할 것 있음, '?' = 새 소식). 없으면 예전처럼 '?'.
    const sc=(G?.npcScenes?.(S,id)||[]).filter(x=>!x.social&&!REPEAT.test(x.title));
    if(sc.some(x=>x.mark==='!'))return '!';
    if(sc.some(x=>x.mark===undefined||x.mark==='?'))return '?';
    return '';
  }
  function updateMarks(time){
    // Quest checks are expensive. Round-robin at most two per update;
    // movement, schedules and actual interaction eligibility still run normally.
    let checked=0,visited=0;
    while(visited<npcs.length&&checked<2){
      const n=npcs[markCursor++%npcs.length];visited++;
      if(!n?.id||time<(markDue.get(n)||0))continue;
      markDue.set(n,time+700);checked++;
      try{n.mark=npcMark(n.id);}catch(e){n.mark='';}
    }
  }
  function updateNPCs(dt,time){
    updateMarks(time||performance.now());
    for(const group of [npcs,buddies])for(const n of group)if(n.flinch>0)n.flinch=Math.max(0,n.flinch-dt);
    const reschedule = schedulePhase !== Math.floor(S.minutes/10);   // 10분마다 일과표를 본다(바뀐 사람만 움직인다)
    schedulePhase = Math.floor(S.minutes/10);
    const changed = reschedule && window.GardenContent?.schedule?.(S);
    const crossed = window.GardenContent?.advanceArrivals?.(S,tick);
    if (changed || crossed) {
      // 일과가 바뀌면 사람들이 걸어서 옮긴다: 같은 층에서는 길을 찾아 걷고, 다른 층·바깥으로 갈 때는 문이나 계단까지 걸어가서 나가며, 들어올 때는 문이나 계단에서 걸어 들어온다.
      const here=map().objects.filter(o=>o.kind==='npc'&&!partyIds().includes(o.id)),where={};
      for(const [mid,mp] of Object.entries(F.MAPS))for(const o of mp.objects||[])if(o.kind==='npc')where[o.id]=mid;
      for(const o of here)if(!o.transit)transitGone.delete(o.id);
      const before=npcs,next=here.map(o=>{
        if(o.transit&&transitGone.has(o.id))return null;
        const old=before.find(n=>n.id===o.id),spot=offPlot({x:o.x*T,y:o.y*T}),base={...o,type:'npc',name:o.label,homeX:spot.x,homeY:spot.y,moving:false};
        if(old?.arrival && o.arrival)return old;
        if(old && !old.leaving && !!old.arrival===!!o.arrival && Math.abs(old.homeX-spot.x)<1 && Math.abs(old.homeY-spot.y)<1){
          // 같은 자리에서 독서나 티타임이 끝나도 이전 자세가 남지 않게 한다.
          old.lifeAct=o.lifeAct;
          old.faceTo=o.faceTo;
          if(o.faceTo&&!old.travel)old.face=o.faceTo;
          return old;
        }
        if(old&&!old.arrival&&!o.arrival)return {...base,x:old.x,y:old.y,face:old.face,walkTime:old.walkTime||0,travel:npcTravel(old,spot)};
        const from=!old&&!o.arrival&&npcWhere[o.id]&&npcWhere[o.id]!==S.mapId?portalToward(npcWhere[o.id]):null;
        if(from){const who={...base,x:from.x,y:from.y,face:'down',walkTime:0,travel:npcTravel(from,spot,false,o.id)},hops=portalHops(npcWhere[o.id]);if(hops>1){npcPending=npcPending.filter(p=>p.n.id!==o.id).concat({n:who,wait:(hops-1)*7});return null;}return who;}
        // 어디서 오는지 모를 때도 방 안에 갑자기 나타나지 않게: 가장 가까운 문·계단에서 걸어 들어온다.
        if(!old&&!o.arrival){let best=null,bd=1e9;for(const p of map().portals||[]){const px=(p.x+p.w/2)*T,py=(p.y+p.h/2)*T,d=Math.hypot(px-spot.x,py-spot.y);if(d<bd){bd=d;best={x:px,y:py};}}
          if(best&&bd>T*1.5){const tr=npcTravel(best,spot,false,o.id);if(tr)return {...base,x:best.x,y:best.y,face:'down',walkTime:0,travel:tr};}}
        return {...base,x:spot.x,y:spot.y,face:o.faceTo||'down',walkTime:0};
      });
      for(const old of before){
        if(next.some(n=>n?.id===old.id)||old.arrival||partyIds().includes(old.id))continue;
        if(old.leaving){if(old.travel)next.push(old);continue;}
        const door=where[old.id]&&where[old.id]!==S.mapId?portalToward(where[old.id]):null;
        if(door)next.push({...old,leaving:true,destination:null,travel:npcTravel(old,door)});
      }
      npcs=next.filter(Boolean);npcWhere=where;npcPending=npcPending.filter(p=>here.some(o=>o.id===p.n.id)&&!npcs.some(n=>n.id===p.n.id));
      miniDirty=true;
    }
    const speeds={ciel:22,sebastian:27,meyrin:26,bard:23,tanaka:17};
    const PACE={tanaka:50,ciel:62,snake:62,sebastian:84,meyrin:80};   // 방을 옮길 때의 걸음 속도(피니안의 걷기는 148)
    for(const n of npcs){
      if (n.arrival) {
        const {x,y,face,moving}=n.arrival,went=Math.hypot(x-n.x,y-n.y);
        Object.assign(n,{x,y,face,moving,walkTime:moving?n.walkTime+Math.min(dt*1000,went*8.7):0});
        continue;
      }
      if(n.travel){
        const tr=n.travel,goal=tr.path[tr.i],dx=goal.x-n.x,dy=goal.y-n.y,d=Math.hypot(dx,dy),ox=n.x,oy=n.y;
        if(d<=(tr.outdoors ? .05 : 4)){tr.i++;tr.stuck=0;if(tr.i>=tr.path.length){n.x=goal.x;n.y=goal.y;n.travel=null;n.destination=null;n.restTime=8;if(n.faceTo)n.face=n.faceTo;if(n.leaving||n.transit){n.gone=true;if(n.transit&&!n.leaving)transitGone.add(n.id);}}}
        else{
          // 앞을 막은 사람이 있으면 잠깐 기다린다(최대 1.5초). 그래도 비키지 않으면 그대로 지나간다.
          const blocks=o=>o!==n&&!o.gone&&Math.hypot(o.x-n.x,o.y-n.y)<26&&((o.x-n.x)*dx+(o.y-n.y)*dy)/d>8;
          const ahead=blocks(S.player)||npcs.some(blocks);
          if(ahead&&(tr.wait=(tr.wait||0)+dt)<1.5){n.moving=false;n.walkTime=0;continue;}
          if(!ahead)tr.wait=0;
          const st=Math.min(d,(PACE[n.id]||72)*dt);
          // 실내: 찾아 둔 길을 그대로 따라 걷는다. (예전에는 벽 판정에 걸리면 다음 꺾이는 곳으로 순간이동했다.)
          if(tr.jump){n.x=goal.x;n.y=goal.y;}   // 갈 길이 없을 때만: 벽을 통과해 걷는 대신 바로 그 자리에
          else if(!tr.outdoors){n.x+=dx/d*st;n.y+=dy/d*st;tr.stuck=0;}
          else moveEntity(n,dx/d*st,dy/d*st);
          if(tr.outdoors&&Math.hypot(n.x-ox,n.y-oy)<st*.2){if(Math.abs(dx)>4)moveEntity(n,Math.sign(dx)*st,0);if(n.x===ox&&Math.abs(dy)>4)moveEntity(n,0,Math.sign(dy)*st);}
          if(tr.outdoors&&Math.hypot(n.x-ox,n.y-oy)<st*.2){
            tr.stuck+=dt;
            if(tr.stuck>.8){
              if(tr.outdoors)n.travel=npcTravel(n,tr.end);
              else {n.x=goal.x;n.y=goal.y;tr.stuck=0;}
            }
          }else tr.stuck=Math.max(0,tr.stuck-dt*.5);
        }
        const mx=n.x-ox,my=n.y-oy;n.moving=Math.hypot(mx,my)>.01;
        if(n.moving){n.walkTime=(n.walkTime||0)+Math.min(dt*1000,Math.hypot(mx,my)*8.7);n.face=Math.abs(mx)>Math.abs(my)?mx>0?'right':'left':my>0?'down':'up';}else n.walkTime=0;
        continue;
      }
      if(n.faceTo){n.destination=null;n.moving=false;n.walkTime=0;n.face=n.faceTo;continue;}   // 4단계: 이벤트 중에는 배회하지 않고 상대를 바라본다
      n.restTime=Math.max(0,(n.restTime||0)-dt);
      if(n.resumeWalk||(!n.destination&&!n.restTime)){
        n.destination=localWalk(n,n.resumeWalk);
        n.resumeWalk=false;
        if(!n.destination)n.restTime=4;
      }
      const oldX=n.x,oldY=n.y;
      if(n.destination){
        const dx=n.destination.x-n.x,dy=n.destination.y-n.y,d=Math.hypot(dx,dy);
        if(d>2){
          const step=Math.min(d,(speeds[n.id]??24)*dt),vx=dx/d*step,vy=dy/d*step;
          if(Math.hypot(n.x+vx-S.player.x,n.y+vy-S.player.y)>=Math.min(26,distance(n,S.player)))moveEntity(n,vx,vy);
        }
        if(d<=2||(dt>0&&n.x===oldX&&n.y===oldY)){
          n.destination=null;
          n.restTime=d<=2?10+(n.walkTurn%4)*3:.4;   // 제자리에서 한동안 일을 하다 가끔 몇 걸음(얌전하게)
        }
      }
      const movedX=n.x-oldX,movedY=n.y-oldY;n.moving=Math.hypot(movedX,movedY)>.01;
      if(n.moving){n.walkTime=(n.walkTime||0)+Math.min(dt*1000,Math.hypot(movedX,movedY)*8.7);n.face=Math.abs(movedX)>Math.abs(movedY)?movedX>0?'right':'left':movedY>0?'down':'up';}
      else n.walkTime=0;
    }
    if(npcs.some(n=>n.gone))npcs=npcs.filter(n=>!n.gone);
    if(npcPending.length){for(const p of npcPending)p.wait-=dt;const ready=npcPending.filter(p=>p.wait<=0);if(ready.length){npcPending=npcPending.filter(p=>p.wait>0);npcs=npcs.concat(ready.map(p=>p.n));}}
  }
  // 바깥 길(뒷숲·야영지)은 걸어 들어가면 자동으로 이동한다. 문 둘레를 넉넉히 잡고, 문 쪽으로 0.12초 밀면 넘어간다.
  // 도착한 곳이 문 앞이어도 바로 되돌아가지 않도록, 한 번 문 범위를 벗어나야 다시 작동한다.
  let portalPush=0,portalArmed=false;
  function autoPortal(input,dt,oldX,oldY){
    if(transition||dialogue||modalType||nearbyMap!==S.mapId)return;
    const px=S.player.x,py=S.player.y,pad=30;
    const p=nearbyPortals.find(q=>px>q.left-pad&&px<q.right+pad&&py>q.top-pad&&py<q.bottom+pad);
    if(!p){portalArmed=true;portalPush=0;return;}
    // 실내와 이어지는 문·계단은 상호작용 버튼(X)으로만 드나든다. 바깥 길만 걸어서 넘어간다.
    // 문 영역 안으로는 걸어 들어가지 못하게 문턱에서 멈춘다(이미 안에 있었다면 그대로 둔다).
    if(map().interior||F.MAPS[p.to]?.interior){
      portalPush=0;
      const inRect=(x,y)=>x>=p.left&&x<=p.right&&y>=p.top&&y<=p.bottom;
      if(inRect(px,py)&&oldX!=null&&!inRect(oldX,oldY)){S.player.x=oldX;S.player.y=oldY;S.player.moving=false;}
      return;
    }
    if(!portalArmed)return;
    const len=Math.hypot(input.x,input.y),inside=px>=p.left&&px<=p.right&&py>=p.top&&py<=p.bottom;
    const toward=len>.1&&(inside||input.x*(p.x-px)+input.y*(p.y-py)>0);
    // 숲길 옆을 가로질러 달릴 때는 지도를 바꾸지 않는다. X로는 옆에서도 진입할 수 있다.
    if(!toward || (p.id==='deepPath' && (input.y>=0 || px<p.left || px>p.right))){portalPush=0;return;}
    portalPush+=dt;if(portalPush<.12)return;
    portalPush=0;portalArmed=false;
    if(p.requiredFlag&&!S.flags[p.requiredFlag]){lockedPath(p);return;}
    if(portalChoice(p))return;
    if(/stairs/i.test(p.id||''))stairSound();   // 계단을 오르내릴 때 계단 소리
    switchMap(p.to,p.spawn);
  }
  // 들어갈 곳을 고를 수 있는 길(폐허 입구의 시작 층 등). 고를 것이 없으면 false.
  function portalChoice(p){
    const pc=window.GardenContent?.portalChoice?.(S,p);if(!pc)return false;
    showDialogue('finnian',pc.lines,null,pc.choices.map(c=>({text:c.text,run:()=>{if(c.spawn)switchMap(p.to,c.spawn);}})));
    return true;
  }
  const HELD_TOOLS=new Set(['fishing_rod','milk_pail','shears','animal_brush','animal_medicine']);
  function heldId(){
    const info=slotInfo(selectedSlot);if(info.empty)return null;
    if(F.ITEMS[info.item]?.type==='weapon')return info.item;
    if(info.item==='hand')return null;
    if(info.item==='hoe'||info.item==='water')return info.item;
    if(info.item)return HELD_TOOLS.has(info.item)?info.item:F.ITEMS[info.item]?.type==='seed'?'seed':null;
    return null;
  }
  // 주방에 들어오거나 주방 안에서 새 인사를 들었을 때만 확인한다.
  let checkedMeals=null;
  function checkKitchenMeals(){
    const m=S.content?.chatter?.meals;
    if(m?.day!==S.day||!m.waiting?.length)return;
    if(!window.GardenBusiness?.inKitchen(S)){checkedMeals=null;return;}
    if(checkedMeals===m.waiting)return;
    const note=window.GardenContent.collectMeals(S);
    checkedMeals=m.waiting;
    if(note)toast(note,'good');
  }
  function update(dt,time){
    S.player.held=heldId();
    { const c=S.content,w=F.ITEMS[S.player.held]?.type==='weapon'?S.player.held:null;if(c&&c.weapon!==w){c.weapon=w;if(w&&!(c.weapons||={})[w])c.weapons[w]=S.day;} }   // 고른 단축칸의 무기로 공격(아니면 맨손)
    if(cutscene&&started&&!dialogue&&!modalType){openingStep(dt);return;}
    if(paused())return;
    if(hitStop>0){hitStop=Math.max(0,hitStop-dt);return;}   // 때린 순간 아주 잠깐 멈춘다
    comboT=Math.max(0,comboT-dt);if(comboT<=0)combo=0;perfectT=Math.max(0,perfectT-dt);
    cooldown=Math.max(0,cooldown-dt);dodgeCooldown=Math.max(0,dodgeCooldown-dt);heavyCooldown=Math.max(0,heavyCooldown-dt);dodgeTime=Math.max(0,dodgeTime-dt);invincible=Math.max(0,invincible-dt);actionCooldown=Math.max(0,actionCooldown-dt);interactionCooldown=Math.max(0,interactionCooldown-dt);S.player.attackT=Math.max(0,(S.player.attackT||0)-dt);S.player.invincible=invincible;
    const input=movementInput();let dx=input.x,dy=input.y;if(dodgeTime<=0)faceMovement(input);
    if(dodgeTime>0){const d=DIR[S.player.face];dx=d.x;dy=d.y;}const speed=dodgeTime>0?440:((keys.ShiftLeft||keys.ShiftRight||keys.KeyR)?148:235)*(window.GardenContent?.buffValue?.(S,'speed')||1),oldX=S.player.x,oldY=S.player.y;moveEntity(S.player,dx*speed*dt,dy*speed*dt);
    S.player.moving=Math.hypot(S.player.x-oldX,S.player.y-oldY)>.01;if(S.player.moving)walkTime+=dt*1000*Math.sqrt(speed/148);else walkTime=0;   // 달려도 걸음 템포는 조금만 빨라진다
    if(!window.FarmEdit?.on)autoPortal(input,dt,oldX,oldY);
    if(S.mapId==='hall')checkKitchenMeals();else checkedMeals=null;
    // 앞마당 바깥길: 저택 밖으로는 나가지 않는다.
    if(S.mapId==='forecourt'&&(dx||dy)&&time-(leaveSaid||-1e9)>5000){
      const m=map(),px=S.player.x/T,py=S.player.y/T,road=(m.coachStop?.roadY??2.15)+1.6;
      const out=(dy<0&&py<road)||(dx<0&&px<1.6)||(dx>0&&px>m.w-1.6)||(!S.player.moving&&((dy<0&&py<road+1.2)||(dx<0&&px<3)||(dx>0&&px>m.w-3)));
      if(out&&!dialogue&&!modalType){leaveSaid=time;showDialogue('finnian',['[당황] 도련님 허락 없이 밖으로 나가면 안 돼!']);}
    }
    try{ambience(dt);}catch(_){}
    if(dodgeTime<=0)field?.updateFacing?.();
    if(pendingTool){pendingTool.life-=dt;if(pendingTool.life<0||pendingTool.slot!==selectedSlot||pendingTool.targetKey!==toolTargetKey())pendingTool=null;else if((tool==='hand'?cooldown:actionCooldown)===0)useTool(false,pendingTool.pointer);}
    if(pendingInteraction){pendingInteraction.life-=dt;if(pendingInteraction.life<0||pendingInteraction.targetKey!==interactionKey(interactionTarget()))pendingInteraction=null;else if(interactionCooldown===0)interact();}
    if(keys.KeyJ&&cooldown===0)attack();if((keys.KeyC||mouseHeld)&&(tool==='hand'?cooldown===0:actionCooldown===0))useTool(true);
    if(keys.KeyX&&interactionCooldown===0)interact(true);
    if(paused())return;
    updateEnemies(dt);window.GardenContent?.combatTick?.(dt,{S,enemies,addEffect,toast,updateHUD,say:(npc,lines,choices)=>{showDialogue(npc,lines,null,choices);},busy:()=>!!dialogue||!!modalType||!!cutscene||transition||defeatPending});updateNPCs(dt,time);buddyStep(dt);
    tick+=dt/.7;while(tick>=1){F.advanceMinutes(S,1);tick-=1;}/* 정원 편집 중에도 시간은 흐른다(2026-12-15). 자정이 되면 편집을 끝내고 하루를 마친다. */if(S.minutes>=1440&&window.FarmEdit?.on)window.FarmEdit.toggle(false);/* 스타듀밸리와 같은 빠르기: 실제 7초에 게임 속 10분(0.7초에 1분). 시계는 10분 단위로 넘어간다. */if(S.minutes>=1440&&!transition&&!defeatPending)endNight();
    if(!window.FarmEdit?.on){
      tutorialStep(dt);
      storyStep(dt);
      autoEventStep(dt,time);
    }
    // Autosave during a pause in movement. Long continuous walks are still
    // checkpointed at most 60 seconds apart, and blur/exit save immediately.
    saveTick+=dt;if(saveTick>=22&&((!S.player.moving&&!field?.dragging)||saveTick>=60)){saved(true);saveTick=0;}
  }
  function updateHUD(force=false){
    {const cn=F.takeCartNote?.();if(cn)toast(`가방이 가득 차서 수레가 ${F.ITEMS[cn.id]?.name||cn.id} ${cn.n}개를 보관함으로 옮겼습니다`,'good');}
    syncSelectedTool();
    const p=S.player,season=F.getSeason(S);
    {const chips=$('statusChips');if(chips){const html=window.GardenContent?.statusChips?.(S)||'';if(chips.dataset.html!==html){chips.dataset.html=html;chips.innerHTML=html;}}}
    hudWidth('hpFill',`${100*p.hp/p.maxHp}%`);hudWidth('rpFill',`${100*p.rp/p.maxRp}%`);
    hudText('hpText',`${Math.ceil(p.hp)} / ${p.maxHp}`);hudText('rpText',`${Math.floor(p.rp)} / ${p.maxRp}`);hudText('level',`Lv. ${p.level}`);
    hudText('date',`${season.name} ${season.day}일`);hudHTML('weather',(()=>{const k=F.hooks.sky?.(S.day,S)||(S.weather==='rain'?'rain':'clear');const RAIN='<svg viewBox="0 0 28 28"><path d="M6 17C-2 13 4 6 8 8C11-1 24 3 22 10Q31 14 24 17Z" fill="#88bcce"/><path d="M10 20l-2 4m9-4-2 4m9-4-2 4" fill="none" stroke="#57a8c4" stroke-width="2.5" stroke-linecap="round"/></svg>',SUN='<svg viewBox="0 0 28 28"><circle fill="#ffc147" cx="14" cy="14" r="7"/><path d="M14 1v3m0 20v3M1 14h3m20 0h3M5 5l2 2m14 14 2 2M5 23l2-2M21 7l2-2" stroke="#f3a537" stroke-linecap="round" stroke-width="2.8"/></svg>';
      const ic={rain:[RAIN,'비'],storm:[RAIN.replace('#88bcce','#6a7f96'),'폭풍'],snow:['<svg viewBox="0 0 28 28"><path d="M14 3v22M4.5 8.5l19 11M4.5 19.5l19-11" stroke="#9cc8e0" stroke-width="2.6" stroke-linecap="round"/></svg>','눈'],
        wind:['<svg viewBox="0 0 28 28"><path d="M3 10h15a4 4 0 1 0-4-4M3 16h20a4 4 0 1 1-4 4M3 22h9" fill="none" stroke="#8fb35a" stroke-width="2.6" stroke-linecap="round"/></svg>','바람'],
        fog:['<svg viewBox="0 0 28 28"><path d="M4 9h20M2 14h24M5 19h18M8 24h12" stroke="#b8bcc4" stroke-width="2.6" stroke-linecap="round"/></svg>','안개']}[k]||[SUN,'맑음'];return ic[0]+ic[1];})());hudText('time',`${String(Math.floor(S.minutes/60)%24).padStart(2,'0')}:${String(Math.floor(S.minutes%60/10)*10).padStart(2,'0')}`);
    hudText('gold',window.farthingNumber(S.gold));modalCoin();hudText('placeName',F.getRoom(S)?.name||map().shortName);hudText('placeSub',map().floor?`${map().floor}층`:'');hudText('slotBadge',S.saveSlotId?`저장 슬롯 ${S.saveSlotId}`:'자동 저장에서 플레이');
    const activeQuests=Object.keys(F.QUESTS).filter(q=>F.getQuestStatus(S,q).active&&!S.quests[q]);
    const qid=activeQuests.includes(S.trackedQuest)?S.trackedQuest:activeQuests.find(q=>F.getQuestStatus(S,q).ready)||activeQuests[0];
    const guide=window.GardenTutorial?.firstWeek(S);
    const guided=guide && !guide.general && ['prepare','firstHarvest'].includes(qid) && !S.trackedQuest;   // 그날의 일반 안내(목장 둘러보기 등)는 순무 납품 카드에 섞지 않는다
    const toolHint=guide?.tool||'';
    if($('toolbar').dataset.suggest!==toolHint)$('toolbar').dataset.suggest=toolHint;
    hudHTML('questDetails',mainTask(qid,guided?guide:null));
    hudHTML('questExtra',questExtra(qid));
    const tl=slotInfo(selectedSlot),aim=field?.aim(),plot=field?.pointing?aim:activePlot(),obj=aim?null:interactionHintTarget();
    let hint=frontHint(obj,plot);
    const soilHint=hint&&plot&&(!obj||obj.kind==='plot')?window.GardenSoil?.hint?.(S,plot.plot):'';if(soilHint)hint+=`<small class="soil-hint">${esc(soilHint)}</small>`;   // 2-4 땅심·비료·품종
    const hideHint=!hint||!!dialogue;
    if(touchUI())hint=hint.replace(/X \/ 우클릭|C \/ 좌클릭|좌클릭 \/ C/g,'사용');
    hudHTML('contextHint',hint);
    const fighting=!!(map().wild||enemies.some(e=>!e.dead));
    $('mobileHeavy').classList.toggle('hidden', !fighting);
    $('mobileStone').classList.toggle('hidden', !fighting || (window.GardenContent?.growth?.lv?.(S,'combat')||1)<3);
    if($('mobileHeavy').disabled!==(heavyCooldown>0))$('mobileHeavy').disabled=heavyCooldown>0;
    if(hudCache.hintHidden!==hideHint){
      $('contextHint').classList.toggle('hidden',hideHint);$('toolLabel').classList.toggle('hidden',!hideHint);
      hudCache.hintHidden=hideHint;
    }
    hudHTML('toolLabel',`${esc(tl.name)}${tl.empty?'<span>E · 가방에서 등록</span>':tool==='food'?'<span>우클릭 / X · 먹기 · 인물 앞에서는 선물</span>':tool==='gift'?'<span>인물 앞에서 우클릭 / X · 선물</span>':tool==='hand'?'<span>C · 공격</span>':''}`);
    const pickID=tool==='seed'?seed:S.selectedSeed;
    hudHTML('seedPicker',`${pickID?itemIcon(pickID):artIcon('seed')}<span>${esc(F.ITEMS[pickID]?.name||'씨앗 선택')}</span> <b>${S.inventory[pickID]||0}</b>`);
    $('seedPicker').classList.toggle('hidden',!F.activePlots(S).length||(!plot&&tool!=='seed')||!!(plot?.plot.crop&&tool!=='seed'));
    hudHTML('toolbar',hotOrder().map((i,pos)=>{
      const t=tools[i],slot=slotInfo(i),it=F.ITEMS[slot.item];
      const detail=it?.crop?`${F.CROPS[it.crop].days}일 재배`:it?.type==='food'?`체력 +${it.hp} · 기력 +${it.rp}`:slot.empty?'가방에서 등록':it?slot.desc:i===0?`경작 · 기력 ${F.ACTION_RP}`:i===1?`물 주기 · 기력 ${F.ACTION_RP}`:'공격';
      return `<button class="tool-slot ${selectedSlot===i?'active':''} ${slot.empty?'empty':''}" data-tool="${t.id}" aria-pressed="${selectedSlot===i}" aria-label="${pos+1}번 ${esc(slot.name)} 선택" aria-description="${detail}"><span class="hotkey">${pos+1}</span>${slot.iconHTML}${slot.count!==null?`<span class="tool-count">${slot.count}</span>`:''}<span class="tool-name">${esc(slot.name)} <small>${detail}</small></span></button>`;
    }).join(''));
    hudHTML('soundBtn',icon(soundOn?'sound':'mute'));if(hudCache.soundAria!==soundOn){$('soundBtn').setAttribute('aria-label',soundOn?'소리 끄기':'소리 켜기');hudCache.soundAria=soundOn;}
  }
  let frameId=0, frameTimer=0, nextFrame=0;
  function stopFrames(){
    cancelAnimationFrame(frameId);clearTimeout(frameTimer);
    frameId=frameTimer=nextFrame=0;
  }
  function restartFrames(){
    stopFrames();lastFrame=performance.now();
    lastPaintKey='';movementTiming.last=sampleMs=sampleFrames=0;
    scheduleFrame();
  }
  function scheduleFrame(){
    if(!started||window.finnyPaused||document.hidden||frameId||frameTimer)return;
    if(paused())frameTimer=setTimeout(()=>{frameTimer=0;frameId=requestAnimationFrame(frame);},67);
    else frameId=requestAnimationFrame(frame);
  }
  // Accumulate deadlines instead of rounding to a multiple of the refresh rate.
  function frameDue(time,limit){
    if(!limit){nextFrame=0;return true;}
    const period=1000/limit;
    if(time+.5<nextFrame)return false;
    if(!nextFrame || time-nextFrame>=period)nextFrame=time;
    nextFrame+=period;
    return true;
  }
  function frame(time){
    frameId=0;
    if(window.finnyPaused||document.hidden||!started)return;
    if(!frameDue(time,presentation.fps)){scheduleFrame();return;}
    const elapsed=Math.max(0,time-lastFrame);
    const dt=Math.min(.25,elapsed/1000);
    lastFrame=time;
    const frameStart=performance.now();
    try{
      // Bound each movement/collision step, draw only once. Do not catch up
      // minutes spent sleeping, paused or on a stalled device.
      if(S?.content&&!paused())S.content.playMs=(+S.content.playMs||0)+dt*1000;   // 플레이 시간(멈춤·다른 창·숨김 중에는 세지 않는다)
      const steps=Math.max(1,Math.ceil(dt/.05)),step=dt/steps;
      // 낚시 중에도 시간은 흐른다(스타듀밸리처럼). 다른 창이 열려 있을 때는 멈춘다.
      if(modalType==='fishing'&&!transition&&!dialogue){tick+=dt/.7;while(tick>=1){F.advanceMinutes(S,1);tick-=1;}if(S.minutes>=1440&&!transition){closeModal();}}   /* 자정이 되면 낚시를 멈추고 밤 처리로 */
      for(let n=0;n<steps;n++){
        update(step,time-(steps-n-1)*step*1000);
        if(paused())break;
      }
      const isPaused=paused();
      if(isPaused||cutscene)stopFootsteps();
      if(!isPaused){for(let i=effects.length-1;i>=0;i--){const ef=effects[i];if(ef.follow&&!ef.follow.gone){ef.x=ef.follow.x;ef.y=ef.follow.y-(ef.lift||0);}effects[i].age+=dt;if(ef.age>=ef.maxAge){effects.splice(i,1);recycleEffect(ef);}}shake=Math.max(0,shake-dt*30);}
      const marks=started&&targetMarkers&&!modalType&&!dialogue&&!cutscene,aim=marks?field?.aim():null;
      let target=marks?(field?.pointing?aim:activePlot()):null;
      if(marks&&!target&&!field?.pointing&&tool==='hoe'&&F.MAPS[S.mapId]?.farm){
        const d=DIR[S.player.face]||DIR.down,x=Math.floor(S.player.x/T)+d.x,y=Math.floor(S.player.y/T)+d.y;
        if(window.GardenLand?.tillable(S,x,y).ok)target={plot:{x,y,land:true},x:(x+.5)*T,y:(y+.5)*T,kind:'plot'};
      }
      const paintKey=`${gameSession}/${S.mapId}/${S.day}/${isPaused}/${modalType}/${!!dialogue}/${transition}`;
      if(!isPaused||paintKey!==lastPaintKey||modalType==='fishing'){renderer.draw(S,{time,dt,minute:S.minutes+tick,running:!cutscene&&!(keys.ShiftLeft||keys.ShiftRight||keys.KeyR)&&S.player.moving&&dodgeTime<=0,session:gameSession,entities:buddies.length?[...npcs,...buddies]:npcs,enemies,effects,target,cropMarks:started&&targetMarkers&&!dialogue&&!modalType&&!compactHUD,interactionTarget:marks&&!aim?interactionHintTarget():null,shippingOpen:modalType==='shipping',shake,walkTime,moving:S.player.moving,paused:isPaused,invincible});lastPaintKey=paintKey;}
      fadeNearbyHud();if(S.toolDrop||toolBundle)positionBundle();
      if(S.groundItems?.length)positionGroundItems();
      hudTick+=dt;miniTick+=dt;
      if(started&&!isPaused&&hudTick>=.3){updateHUD();hudTick=0;for(const n of window.GardenContent?.growth?.notices?.()||[])toast(n,'good');}
      if(started&&!compactHUD&&(miniDirty||(!isPaused&&miniTick>=.75))){renderer.drawMini?.($('minimap'),S);miniTick=0;miniDirty=false;}
      if(!isPaused&&!cutscene)adaptToMovement(elapsed,S.player.moving);
      recordMovingFrame(time,performance.now()-frameStart,!isPaused&&S.player.moving);
    }catch(e){if(!window.__reportedGameError){window.__reportedGameError=true;console.error(e);toast('화면 오류가 발생했습니다. 저장 후 새로고침하세요.','error');}}
    scheduleFrame();
  }
  function exportSave(id){
    const state=id===undefined?(started?S:null):F.loadSlot(id==='auto'?'auto':Number(id));
    if(!state){toast('내보낼 저장 내용이 없습니다.','error');return;}
    try{
      const snapshot=F.saveSnapshot(state);
      if(!snapshot)throw Error('invalid save');
      const blob=new Blob([JSON.stringify(snapshot)],{type:'application/json'});
      if(blob.size>F.IMPORT_BYTES){toast('가져오기 한도인 4MB를 넘어 파일을 만들 수 없습니다.','error');return;}
      const a=document.createElement('a'),url=URL.createObjectURL(blob);
      a.href=url;a.download=`phantomhive-garden-${id==='auto'?'auto':`slot${state.saveSlotId||'current'}`}-day${state.day}.json`;
      try{a.click();}finally{setTimeout(()=>URL.revokeObjectURL(url),60000);}
      sfx('confirm');toast('저장 파일을 요청했습니다. 다운로드 완료를 확인해 주세요.');
    }catch{toast('저장 파일을 만들지 못했습니다. 기존 슬롯은 유지됩니다.','error');}
  }
  // Short click effects live above menus and never catch input. At most three overlap.
  const motionPreference=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let clickEffects=readSetting('garden-click-effects')!=='off',lastBurst=-Infinity;
  const bursts=[];
  document.addEventListener('click',e=>{
    const el=e.target.closest?.('button:enabled,.tool-slot,.bgm-pick');
    if(!el)return;
    const previous=cueRequests;
    setTimeout(()=>{if(previous===cueRequests)sfx('click');},0);
    if(!clickEffects||motionPreference?.matches)return;
    el.classList.remove('tap-pop');void el.offsetWidth;el.classList.add('tap-pop');
    setTimeout(()=>el.classList.remove('tap-pop'),260);
  },true);
  function burst(x,y,type){
    const now=performance.now();
    if(!clickEffects || document.hidden || now-lastBurst<60 || !Number.isFinite(x+y))return;
    lastBurst=now;
    const small=motionPreference?.matches||presentation.quality==='low';
    const group=document.createElement('div');
    group.className='click-burst '+type+(small?' simple':'');
    group.setAttribute('aria-hidden','true');
    const bounds=$('game').getBoundingClientRect();
    group.style.left=(x-bounds.left)+'px';group.style.top=(y-bounds.top)+'px';
    if(!small)group.innerHTML='<b></b><i></i><i></i><i></i><i></i><i></i><i></i>';
    if(bursts.length===3)bursts.shift().remove();
    bursts.push(group);$('game').append(group);
    setTimeout(()=>{const i=bursts.indexOf(group);if(i!==-1)bursts.splice(i,1);group.remove();},small?140:510);
  }
  document.addEventListener('pointerdown',e=>{
    if(e.target===$('world')){
      if((e.button===0||e.button===2)&&!modalType&&!transition)burst(e.clientX,e.clientY,e.button===2?'interact':(['hoe','seed','water'].includes(tool)?tool:'field'));
      return;
    }
    const button=e.target.closest?.('button:enabled');
    if(e.button!==0||!button)return;
    burst(e.clientX,e.clientY,button.matches('[data-slot-save],[data-slot-load],[data-slot-new],[data-buy],[data-ship],[data-claim],[data-command="confirm-slot"]')?'golden':button.matches('[data-craft]')?'cook':button.matches('[data-tool]')?'pocket':'bloom');
  },true);
  document.addEventListener('click',e=>{
    if(e.detail!==0)return;
    const button=e.target.closest?.('button:enabled');
    if(!button)return;
    const box=button.getBoundingClientRect();
    burst(box.left+box.width/2,box.top+box.height/2,'bloom');
  },true);
  function setSound(key='sound'){
    if(key==='music')musicOn=!musicOn;
    else if(key==='effects')effectsOn=!effectsOn;
    else soundOn=!soundOn;
    const enabled=key==='music'?musicOn:key==='effects'?effectsOn:soundOn;
    storeSetting('phantomhive-'+key,enabled?'on':'off');
    if(soundOn)initAudio();
    mixAudio();sfx('click');updateHUD();
    if(modalType==='settings')openSettings();
  }
  function routeOpen(kind){if(transition)return;if(kind==='shipping'){openShipping();return;}if(kind==='bag')openBag();else if(kind==='seeds')openSeeds();else if(kind==='estate')openEstate();else if(kind==='journal')openJournal();else if(kind==='map')openMap();else if(kind==='settings')openSettings();else if(kind==='view')openViewSettings();else if(kind==='help')openHelp();else if(kind==='shop')openShop();else if(kind==='cook')openCook(false);else if(kind==='workbench')openWorkbench();else if(kind==='saves')openSaveMenu('save');else if(kind==='loads')openSaveMenu('load');else if(String(kind).startsWith('panel:'))openPanel(kind.slice(6));else if(String(kind).startsWith('journal:'))openJournal(kind.slice(8));else if(String(kind).startsWith('gift:'))openGiftPicker(kind.slice(5));else if(String(kind).startsWith('npc:')){const n=kind.slice(4);if(guestOnly(n))openGuest(n);else openNPC(n);}}
  window.GardenUI={open:k=>routeOpen(k),close:()=>closeModal(),icon:id=>itemIcon(id),say:(npc,lines,done,choices,extra)=>showDialogue(npc,lines,done||undefined,choices||[],extra||{})};/* 동물의숲풍 수첩(ui-ac.js)이 창을 연다 */
  $('newGameBtn').onclick=()=>openSaveMenu('new');
  // The first visit uses the available screen space. An explicit choice wins.
  const questKey='phantomhive-garden-quest-details';
  function questDetails(expanded){
    const body=$('questBody');
    body.classList.toggle('hidden',!expanded);
    body.scrollTop=0;
    $('questToggle').setAttribute('aria-expanded',String(expanded));
    $('questToggle').setAttribute('aria-label',expanded?'해야 할 일 접기':'해야 할 일 펼치기');
  }
  const detailsPreference=readSetting(questKey);
  questDetails(detailsPreference===null?!window.matchMedia?.('(max-width:760px), (max-height:610px)').matches:detailsPreference==='open');
  $('questToggle').onclick=()=>{
    const expand=$('questBody').classList.contains('hidden');
    questDetails(expand);sfx(expand?'open':'close');storeSetting(questKey,expand?'open':'closed');
    focusWorld();
  };
  $('farmClock').onclick=()=>{if(!transition)openJournal('field');};
  $('miniMapBtn').onclick=()=>routeOpen('map');
  $('continueBtn').onclick=()=>openSaveMenu('load');$('closeModal').onclick=closeModal;$('dialogueNext').onclick=e=>{e?.stopPropagation?.();nextDialogue();};$('bagBtn').onclick=()=>routeOpen('bag');$('journalBtn').onclick=()=>routeOpen('journal');$('questOpen').onclick=()=>routeOpen('journal');$('mapBtn').onclick=()=>routeOpen('map');$('pauseBtn').onclick=()=>routeOpen('settings');$('saveBtn').onclick=()=>openSaveMenu('save');$('soundBtn').onclick=()=>setSound();$('seedPicker').onclick=()=>{if(!transition)openSeeds();};
  if($('viewBtn'))$('viewBtn').onclick=()=>routeOpen('view');
  $('startViewBtn').onclick=openSettings;
  $('quitGameBtn').onclick=()=>{
    if(started||transition)return;
    openModal('quit','게임을 종료할까요?',`<div class="confirm-box"><div class="cf-icon" aria-hidden="true">🚪</div><p class="cf-text">게임 창을 닫습니다.<br>저장한 진행은 그대로 남아 있어요.</p><div class="big-actions"><button data-command="close">계속 하기</button><button class="primary danger" data-command="quit">종료하기</button></div></div>`);
  };
  $('toolbar').onclick=e=>{const b=e.target.closest('[data-tool]');if(b)selectTool(b.dataset.tool);};
  $('toolbar').addEventListener('contextmenu',e=>e.preventDefault());
  $('toolbar').addEventListener('pointerdown',e=>{
    if(e.button!==2)return;
    const cell=e.target.closest('[data-tool]');if(!cell||paused())return;
    e.preventDefault();
    const i=tools.findIndex(t=>t.id===cell.dataset.tool);
    if(F.ITEMS[slotInfo(i).item]?.type==='food'){
      if(i!==selectedSlot)selectTool(cell.dataset.tool);
      eatHeld();return;
    }
    clearHotbarItem(i);
  });
  $('modalTabs').onclick=e=>{const t=e.target.closest('[data-tab]');if(!t)return;sfx('tab');const tab=t.dataset.tab;if(modalType==='bag')openBag(tab);else if(modalType==='journal')openJournal(tab);else if(modalType==='shop')openShop(tab);};
  $('modalContent').onclick=e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
    if(d.command==='quit'&&modalType==='quit'&&!started){
      window.close();
      // Some browsers only allow scripts to close tabs they opened.
      setTimeout(()=>{
        if(!window.closed&&!started&&modalType==='quit'){
          openModal('quitHelp','게임 종료','<p class="notice">이 브라우저에서는 탭을 직접 닫아 주세요.</p><div class="big-actions"><button data-command="close">타이틀로 돌아가기</button></div>');
        }
      },250);
      return;
    }
    if(d.content&&['journal','ranch','panel','workbench','bag'].includes(modalType)){
      const [key,a,c,x]=d.content.split(':'),r=window.GardenContent.action(S,key,a,c,x);if(r.improved){for(let k=0;k<4;k++)setTimeout(()=>burst(innerWidth/2+(Math.random()-.5)*360,innerHeight/2+(Math.random()-.5)*200,'golden'),k*140);sfx('quest');}/* 2-2 품종 개량 성공 연출 */
      if(key==='weapon'&&r.ok){selectGloves();}   // 장갑이 등록된 위치로 전환한다
      if(r.text)applyResult(r,{sound:key==='ranch'&&a==='pet'?S.content.ranch.animals[c]?.kind:key==='cat'?'cat':'quest'});updateHUD(true);miniDirty=true;
      if((key==='biz'||key==='missions')&&r.lines?.length){closeModal();showDialogue(r.speaker||'finnian',r.lines,r.panel?()=>openPanel(r.panel):null,[],{sceneTitle:r.sceneTitle});return;}/* 5단계 시식회·보고 대사 */
      if(r.close)closeModal();else if(r.panel)openPanel(r.panel);else if(modalType==='panel')openPanel(panelId);else if(modalType==='ranch')openRanch();else if(modalType==='workbench')openWorkbench();else if(modalType==='bag')openBag(modalTab);else openJournal(r.tab||modalTab);return;
    }
    if(d.leafTab!=null && (modalType==='journal'||modalType==='wardrobe')){
      const folio=b.closest('[data-folio]');if(!folio)return;
      sfx('tab');selectLeaf(folio,d.leafTab);return;
    }
    if(d.jtab&&modalType==='journal'){sfx('tab');openJournal(d.jtab);return;}
    if(d.storyIntro&&modalType==='journal'){
      const lines=window.GardenTutorial?.opening();if(!lines)return;closeModal();showDialogue('sebastian',lines,()=>openJournal('story'),[],{sceneTitle:'도입 · 시험 재배를 맡기다',tutorialMusic:true,cancel:()=>openJournal('story')});return;
    }
    if(d.taleOpen==='uninvited'&&modalType==='journal'){
      const scene=window.GardenTale?.start(S,d.taleOpen,false);if(scene)showTale(scene,true);return;
    }
    if(d.taleReplay&&modalType==='journal'){const scene=window.GardenTale?.start(S,d.taleReplay,true);if(scene)showTale(scene,true);return;}
    if((d.storyOpen||d.storyReplay)&&modalType==='journal'){
      const id=d.storyOpen||d.storyReplay,scene=window.GardenStory?.start(S,id,{replay:!!d.storyReplay});
      if(scene)showStory(scene,true);else toast('일지에 표시된 조건과 장소를 확인해 주세요.');return;
    }
    if(d.tableMeal&&modalType==='interior'){
      const meal=window.GardenContent.tableMeal(S),r=meal?.start();
      if(!r?.ok)return toast(r?.text||'지금은 함께 식사할 수 없습니다.','error');
      closeModal();playScene(meal.participants[0],r,true);return;
    }
    if(d.estate&&modalType==='contribution'){
      if(d.estate==='ship'&&S.mapId==='garden'&&S.estate?.cart)return openShipping();
      if(d.estate==='bed'&&(S.mapId==='garden'||map().interior)&&(S.visited?.hall3||S.mapId==='hall3'))return openBed();
      const r=window.EstateLife.act(S,d.estate);
      applyResult(r,{sound:'quest',silent:!!r.dialogue});
      if(r.ok){
        if(r.dialogue){closeModal();showDialogue('ciel',r.dialogue,()=>{openEstate();toast(r.text,'good');});}
        else openEstate();
      }
      return;
    }
    if(d.duty==='cook' && modalType==='journal' && S.mapId==='woods' && F.estateCredit(S)>=4 && S.flags.trailReported){openCook();return;}
    if(d.duty==='supply' && modalType==='npc' && modalTab==='bard'){
      const r=F.patrolSupply(S);applyResult(r);
      if(r.ok && r.first){closeModal();showDialogue('bard',[
        '피니, 빵 하나 챙겨 가. 점심때까지 돌아온다는 녀석치고 제때 오는 녀석을 못 봤어.',
        '피니안|어라? 이 빵 바구니에도 흙이 묻었어요. 아까 씨앗 상자에 묻은 거랑 같은 색인데.',
        '같은 수레로 왔거든. 그런데 종자 상자가 하나 모자라더라. 숲 입구 첫 장작더미에서 짐을 다시 묶었다니까 거기부터 봐 줘.'
      ],()=>openNPC('bard'));}else openNPC('bard');return;
    }
    if(d.duty==='report' && modalType==='npc' && modalTab==='sebastian'){
      const r=F.reportTrail(S);applyResult(r);
      if(r.ok){closeModal();showDialogue('sebastian',[
        '피니안|세바스찬 씨, 이것 좀 보세요. 장작 틈에 끼어 있었는데, 여기 도련님 회사 이름이 있어요!',
        '삼나무 상자에 달았던 표찰이군요. 어쩐지 장작은 한 단이 더 왔는데 씨앗은 한 상자가 모자라더군요.',
        '피니안|앗, 그럼 제가 장작이라고 쌓아 둔 게……! 불 때기 전에 꺼내 올게요!',
        '예. 다음 짐은 숲에서 피니가 먼저 확인해 주세요. 맡긴 일을 네 건 마치면 오래 머물 수 있도록 취사도 허락하지요.'
      ],()=>openNPC('sebastian'));}return;
    }
    if(d.tasting && modalType==='npc' && modalTab==='bard'){
      applyResult(F.deliverTasting(S,d.tasting),{sound:'quest'});openNPC('bard');return;
    }
    if(d.track){
      const st=F.getQuestStatus(S,d.track);
      if(st.active&&!st.claimed){S.trackedQuest=d.track;F.save(S);sfx('tab');updateHUD(true);openJournal();}
      return;
    }
    if(d.commission&&modalType==='npc'){
      const who=modalTab;
      if(F.QUESTS[d.commission]?.giver!==names[who])return;
      const r=F.claimQuest(S,d.commission);
      if(!r.ok&&F.QUESTS[d.commission]?.costs&&!F.getQuestStatus(S,d.commission).complete){sfx('error');closeModal();showDialogue(who,[window.GardenContent?.SHORT?.[who]||'이걸로는 부족한데요?'],()=>{openNPC(who);toast(F.getQuestStatus(S,d.commission).progress,'error');});return;}
      applyResult(r,{sound:'quest',silent:r.ok});
      if(r.ok){miniDirty=true;closeModal();showDialogue(who,claimLines(r),()=>{afterReport(who,r.quest);toast(r.text,'good');},[],{tutorialMusic:r.quest==='prepare'});}
      return;
    }
    if(d.plantTree&&modalType==='orchard'){
      const [id,species]=d.plantTree.split(':');
      const r=F.plantTree(S,id,species);applyResult(r,{sound:'seed'});
      if(r.ok){miniDirty=true;openOrchard(id);}return;
    }
    if(d.pickTree&&modalType==='orchard'){
      const r=F.harvestTree(S,d.pickTree);applyResult(r,{sound:'harvest'});
      if(r.ok){miniDirty=true;openOrchard(d.pickTree);}return;
    }
    if(d.rackclear||d.rackswap){
      rackClear=!!d.rackclear&&!rackClear;rackSwap=!!d.rackswap&&!rackSwap;rackFrom=-1;
      sfx('tab');openBag(modalTab);pocketHost.querySelector(d.rackclear?'[data-rackclear]':'[data-rackswap]')?.focus({preventScroll:true});return;
    }
    if(rackClear&&d.pos!=null&&modalType==='bag'){clearHotbarItem(hotOrder()[+d.pos]);return;}
    if(d.rackreset){S.hotbarOrder=F.defaultHotbarOrder();rackFrom=-1;updateHUD(true);saved();sfx('tool');openBag(modalTab);return;}
    if(rackSwap&&d.pos!=null&&modalType==='bag'){
      const pos=+d.pos;
      if(rackFrom<0){rackFrom=pos;sfx('tab');openBag(modalTab);}else{const from=rackFrom;rackFrom=-1;if(from===pos)openBag(modalTab);else swapHot(from,pos);}
      return;
    }
    if(d.pos!=null&&modalType==='bag'){
      const i=hotOrder()[+d.pos],slot=slotInfo(i);
      if((pocketChosen||slot.empty)&&bagItem!==slot.item&&registerPocket(i,bagItem))return;
      if(slot.empty){toast('가방에서 등록할 물건을 먼저 고르세요.');return;}
      selectTool(tools[i].id);closeModal();return;
    }
    if(d.pocket)return pickPocket(b);
    if(d.transfer&&modalType==='bag'){
      const [id,qty]=d.transfer.split(':'),move=modalTab==='storage'?F.withdraw:F.deposit;
      const result=move(S,id,+qty);
      if(applyResult(result,{sound:'confirm'}))openBag(modalTab);
      return;
    }
    if(d.reorder){bagOrder=(bagOrder+1)%sortNames.length;storeSetting('garden-bag-sort',sortNames[bagOrder]);sfx('tab');openBag(modalTab);$('modalContent').querySelector('[data-reorder]')?.focus();return;}
    if(d.house&&modalType==='npc'){
      const id=modalTab,r=window.Household.act(S,id,d.house,true),took=r.ok&&(d.house==='accept'||d.house==='change');
      applyResult(r,{sound:took?'talk':r.sound||'talk',silent:took});
      const after=()=>{if(took)focusWorld();else openNPC(id);if(took){const f=window.Household.favor(S,id);systemNotice('의뢰를 받았습니다',`${F.NPC_NAMES[id]} · ${f.title}`,`${f.label} ${f.qty}/${f.n} · 오른쪽 패널에서 진행을 볼 수 있습니다`);}};
      if(r.ok){miniDirty=true;if(r.dialogue){closeModal();showDialogue(id,r.dialogue,after);}else after();}
      return;
    }
    if(d.presentation)return setPresentationOption(d.presentation);
    if(d.saveMode){
      if(d.saveMode!==saveMenuMode){
        sfx('tab');openSaveMenu(d.saveMode);
        $('modalContent').querySelector('[data-save-mode][aria-pressed="true"]')?.focus({preventScroll:true});
      }
      return;
    }
    if(d.slotSave)return requestSlotAction('save',d.slotSave);
    if(d.slotLoad)return requestSlotAction('load',d.slotLoad);
    if(d.slotNew)return requestSlotAction('new',d.slotNew);
    if(d.slotImport)return requestSlotAction('import',d.slotImport);
    if(d.slotExport)return exportSave(d.slotExport);
    if(d.editGarden){closeModal();window.FarmEdit?.toggle(true);return;}
    if(d.open)return routeOpen(d.open);
    if(d.seed){if(!F.setHotbarSlot(S,2,d.seed))return;selectTool('seed');closeModal();saved();toast(`${F.ITEMS[seed].name} 선택`);return;}
    if(d.foodSelect){if(!F.setHotbarSlot(S,4,d.foodSelect))return;selectTool('food');closeModal();saved();return;}
    if(d.giftPick&&modalType==='gift'){const npc=giftTarget;closeModal();if(!giveHeld(npc,d.giftPick)){sfx('error');toast('오늘은 이미 선물했습니다.','error');}return;}
    if(d.register){openQuickSlots(d.register);return;}
    if(d.wequip&&modalType==='bag'){equipWeapon(d.wequip);return;}
    if(d.assign){const[i,id]=d.assign.split(':');if(!F.setHotbarSlot(S,+i,id))return;selectTool(tools[+i].id);closeModal();saved();toast(`${keyOf(+i)}번 슬롯에 ${F.ITEMS[id].name} 등록`,'good');return;}
    if(d.clearSlot){const[i,id]=d.clearSlot.split(':');if(clearHotbarItem(Number(i)))openQuickSlots(id);return;}
    if(d.eat && modalType==='interior' && $('modalContent').querySelector('.fp-dining')){
      if(applyResult(F.consume(S,d.eat),{sound:'food'})){
        const list=$('modalContent'),scroll=list.scrollTop;
        list.innerHTML=diningTableView();list.scrollTop=scroll;
        (list.querySelector(`[data-eat="${d.eat}"]:enabled`)||list.querySelector('[data-eat]:enabled')||list.querySelector('[data-table-meal]')||$('closeModal')).focus({preventScroll:true});
      }
      return;
    }
    if(d.eat){applyResult(F.consume(S,d.eat),{sound:'food'});openBag(modalTab);return;}
    if(d.shoptab&&modalType==='shop'){sfx('tab');openShop(d.shoptab);return;}
    if(d.buy){const[id,n]=d.buy.split(':');applyResult(F.buy(S,id,+n),{sound:'coin'});openShop(modalTab);return;}
    if(d.shipMode&&modalType==='shipping'){shipSingle=d.shipMode==='one';openShipping();return;}
    if(d.unship&&modalType==='shipping'){unshipLast();return;}
    if(d.ship){if(e.button===0)shipFromCell(b,Number(d.ship.split(':')[1]));return;}
    if(d.cooktab){modalTab=d.cooktab;sfx('tab');openCook();return;}
    if(d.cooksel){cookSel=d.cooksel;sfx('tab');openCook();return;}
    if(d.craft){cookingFx(d.craft,Number(d.servings||1));return;}
    if(d.upgrade){
      if(d.upgrade==='satchel'){
        if(modalType!=='npc'||modalTab!=='meyrin')return;
        {const u=F.UPGRADES.satchel,lv=S.upgrades.satchel||0,need=Object.entries(u.materials).filter(([,n])=>n>0).map(([k,n])=>[k,n*(lv+1)]);
          if(lv<u.maxLevel&&(need.some(([k,n])=>(S.inventory[k]||0)<n)||S.gold<u.cost*(lv+1))){sfx('error');closeModal();showDialogue('meyrin',['피니, 안주머니를 덧대려면 재료가 있어야 합니다요! '+need.map(([k,n])=>`${F.ITEMS[k].name} ${n}개`).join(', ')+'에 수선비 '+coin(u.cost*(lv+1))+'입니다요.','……지금 가진 걸로는 부족합니다요. 다 모아 오시면 바로 꿰매 드리겠습니다요!'],()=>openNPC('meyrin'));return;}}
        if(applyResult(F.upgrade(S,'satchel'),{sound:'quest'})){
          closeModal();
          showDialogue('meyrin',['자, 피니! 안주머니를 하나 더 달았습니다요. 이제 '+F.bagCapacity(S)+'칸입니다요!'],()=>openNPC('meyrin'));
        }
      }else if(modalType==='workbench'){
        applyResult(F.upgrade(S,d.upgrade),{sound:'quest'});
        openWorkbench();
      }
      return;
    }
    if(d.claim){const npc=modalTab,r=F.claimQuest(S,d.claim);applyResult(r,{sound:'quest'});if(r.ok){closeModal();showDialogue(npc,claimLines(r),()=>afterReport(npc,r.quest),[],{tutorialMusic:r.quest==='prepare'});}return;}
    if(d.gift){const[npc,item]=d.gift.split(':');applyResult(F.gift(S,npc,item),{sound:'gift'});openNPC(npc);return;}
    if(d.setting){if(d.setting==='clickEffects'){clickEffects=!clickEffects;storeSetting('garden-click-effects',clickEffects?'on':'off');sfx('tab');openSettings();}else if(d.setting==='markers'){targetMarkers=!targetMarkers;sfx('click');openSettings();}else setSound(d.setting);return;}
    switch(d.command){case'close':closeModal();break;case'sleep':sleepNow();break;case'bench-rest':restOnBench();break;case'save':openSaveMenu('save');break;case'export':exportSave();break;case'import':{sfx('tab');const input=$('saveImport');input.value='';input.click();break;}case'confirm-slot':if(pendingSaveAction)commitSlotAction(pendingSaveAction);break;case'cancel-slot':openSaveMenu(pendingSaveAction?.returnMode||saveMenuMode);break;case'title':returnToTitle();break;case'title-force':returnToTitle(true);break;}
  };
  $('modalContent').addEventListener('change',async e=>{
    if(e.target.id!=='saveImport'||!e.target.files[0])return;
    const file=e.target.files[0],token=++importReadToken;e.target.value='';
    try{
      if(file.size>F.IMPORT_BYTES){toast('4MB 이하의 저장 파일을 선택해 주세요.','error');return;}
      const text=await file.text();if(token!==importReadToken||modalType!=='saves')return;
      const raw=JSON.parse(text);
      const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
      if(object(raw)&&raw.version===1){toast('새 뒤뜰부터 저장이 초기화되어 이전 버전 저장 파일은 사용할 수 없습니다.','error');return;}
      const normalized=F.saveSnapshot(raw);if(!normalized)throw Error('잘못된 저장 파일');
      pendingImport={state:normalized,name:file.name};sfx('tab');openSaveMenu('import');
    }catch(_){if(token===importReadToken){pendingImport=null;toast('올바른 놀러와요 피니의 밭 저장 파일을 선택해 주세요.','error');}}
  });
  function pointerAction(cursor,point,pressed,button,touch){
    const action=button===2;
    // 통이나 산물을 정확히 누르면 주위를 걷는 동물이나 들고 있는 도구보다 우선한다.
    const spot=!pressed&&ranchSpots().find(o=>Number.isFinite(pointerScore(cursor,o)));
    if(spot&&distance(S.player,spot)>=80){toast('조금 더 가까이 가세요.');return true;}
    const obj=spot||nearby(cursor,pressed);
    if(obj?.care){
      if(isPickup(obj)){if(!action||touch)collect(obj);else toast('좌클릭으로 주우세요.');}
      else if(action||touch)interact(false,obj);
      else toast('우클릭으로 돌보세요.');
      return true;
    }
    // 누른 대상이 다른 버튼용이라도 그 뒤의 대상이나 음식으로 넘어가지 않는다.
    if(obj){
      if(isPickup(obj)){if(!action)collect(obj);}
      else if((action||touch)&&tool==='water'&&facingWater()&&!activePlot())refillHere();
      else if(action||touch||obj.fishing&&tool==='rod')interact(false,obj);
      return true;
    }
    if(pressed)return true;
    for(const o of map().objects){
      if(o.act?.[0]!=='forage'||S.content?.foraged?.[o.act[1]]===S.day)continue;
      if(Number.isFinite(pointerScore(cursor,{...o,x:o.x*T,y:o.y*T}))){
        if(!action)toast('풀숲에 조금 더 가까이 가세요.');
        return true;
      }
    }
    const buddy=buddies.find(m=>distance(S.player,m)<96&&Number.isFinite(pointerScore(cursor,{...m,kind:'npc'})));
    if(buddy){
      if(action||touch){faceToward(buddy.x-S.player.x,buddy.y-S.player.y);talkBuddy(buddy);}
      return true;
    }
    if((action||touch)&&tool==='water'&&facingWater()&&!activePlot()){refillHere();return true;}   // 물뿌리개 + 물가 우클릭(모바일은 화면 누르기) = 물 긷기
    if(action){
      // 닿지 않는 인물이나 시설을 우클릭해도 들고 있는 음식을 먹지 않는다.
      if(tool!=='food')return false;
      const under=o=>Number.isFinite(pointerScore(cursor,o));
      return npcs.some(under)||buddies.some(under)||nearbyPortals.some(under)||
        nearbyObjects.some(o=>o.kind!=='gather'&&under(o))||
        map().objects.some(o=>o.live&&!isPickup(o)&&under({...o,x:o.x*T,y:o.y*T}));
    }
    if(point){
      const db=window.GardenDebris?.facing(S,point.x,point.y+10);
      if(db?.k==='berry'&&Math.hypot(db.x*T-S.player.x,db.y*T-S.player.y)<80&&
         Math.hypot(db.x*T-point.x,db.y*T-10-point.y)<28)return clearDebris(db);
    }
    if(tool==='water'&&facingWater()&&!activePlot()){toast(matchMedia('(pointer:coarse)').matches?'물가에서 「사용」을 누르면 물을 길을 수 있습니다.':'물가에서 우클릭 / X로 물을 길을 수 있습니다.');return true;}
    return commonWork(true);
  }
  const field=window.FieldPointer?.create({
    world:$('world'),model:F,state:()=>S,renderer:()=>renderer,input:()=>({tool,seed,selectedSlot}),
    paused,movementHeld,faceToward,farmFeedback,toast,updateHUD,groundAction:pointerAction,
    start:()=>{pendingTool=null;pendingInteraction=null;mouseHeld=false;}
  });
  $('world').addEventListener('pointerdown',e=>{
    if(e.button!==0&&e.button!==2)return;
    e.preventDefault();focusWorld();
    if(dialogue){nextDialogue();return;}if(paused())return;initAudio();
    const animal=e.button===2||e.pointerType==='touch'?animalAtPointer(e):null;
    if(animal){clearInput();faceToward(animal.x*T-S.player.x,animal.y*T-S.player.y);touchAnimal(animal);return;}
    if(field?.down(e))return;
    if(e.button===2){pendingTool=null;pendingInteraction=null;eatHeld();return;}
    mouseHeld=true;lastToolTarget='';try{$('world').setPointerCapture(e.pointerId);}catch(_){}useTool(false,true);
  });
  const endPointer=e=>{if(e.button===0||e.type==='pointercancel'||e.type==='lostpointercapture'){mouseHeld=false;lastToolTarget='';}};
  window.addEventListener('pointerup',endPointer);window.addEventListener('pointercancel',endPointer);$('world').addEventListener('lostpointercapture',endPointer);
  $('world').addEventListener('contextmenu',e=>e.preventDefault());
  $('game').addEventListener('wheel',e=>{
    if(paused()||!e.deltaY||e.target.closest?.('.quest-panel'))return;e.preventDefault();const now=performance.now(),delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?120:1);
    if(now-wheelTick>220||Math.sign(delta)!==Math.sign(wheelAmount))wheelAmount=0;wheelTick=now;wheelAmount+=delta;
    // Small trackpad deltas accumulate; each mouse notch remains responsive.
    if(Math.abs(wheelAmount)<28)return;
    const steps=Math.sign(wheelAmount)*Math.min(3,Math.max(1,Math.floor(Math.abs(wheelAmount)/100)));wheelAmount=0;
    const o=hotOrder(),pos=(o.indexOf(selectedSlot)+steps+o.length)%o.length;selectTool(tools[o[pos]].id,false);
  },{passive:false});
  document.addEventListener('keydown',e=>{
    if(transition||!$('loading').classList.contains('hidden'))return;
    if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||e.target.isContentEditable)return;
    if(e.code==='F8'){e.preventDefault();if(!e.repeat&&!transition)setPresentationOption('perspective');return;}
    if(['Minus','NumpadSubtract','Equal','NumpadAdd'].includes(e.code)&&!modalType&&!e.ctrlKey&&!e.metaKey){e.preventDefault();setZoom(presentation.zoom+(['Minus','NumpadSubtract'].includes(e.code)?-.1:.1));return;}
    if(modalType==='fishing'&&window.GardenContent?.fishingActive()&&['Space','Enter','KeyX','KeyC'].includes(e.code)){e.preventDefault();if(!e.repeat)window.GardenContent.hook();return;}
    if(modalType==='panel'&&window.GardenContent?.panelKey?.(e))return;
    if(modalType){if(pocketKeys(e))return;if(e.code==='Escape'||e.code==='KeyE'||(modalType==='bag'&&e.code==='KeyI')||(modalType==='map'&&e.code==='KeyM')||(modalType==='journal'&&e.code==='KeyF')){e.preventDefault();if(!e.repeat)closeModal();}return;}
    if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab','KeyW','KeyA','KeyS','KeyD','KeyC','KeyX','KeyE','KeyF'].includes(e.code)&&started&&!modalType&&!dialogue)e.preventDefault();
    if(e.code==='Escape'||e.code==='KeyE'){
      e.preventDefault();if(e.repeat)return;
      if(dialogue){if(e.code==='Escape'){if($('dialogue').dataset.phase==='choices'){goBack();return;}   // 선택지에서는 한 단계씩 뒤로
        const done=dialogue.cancel||dialogue.done;dlgEndAt=performance.now();dialogue=null;$('dialogue').classList.add('hidden');sfx('close');done?.();syncMusic();if(!modalType)focusWorld();}return;}
      if(modalType)closeModal();else if(started)(e.code==='Escape'?openPause():openBag());return;
    }
    if(dialogue){
      if(dialogue.picking && ['ArrowUp','ArrowDown','Tab','Space','Enter','KeyX','KeyC'].includes(e.code)){
        e.preventDefault();if(e.repeat)return;
        const list=Array.from($('dialogueChoices').children),i=Math.max(0,list.indexOf(document.activeElement));
        if(['Tab','ArrowUp','ArrowDown'].includes(e.code))list[(i+(e.code==='ArrowUp'||e.shiftKey?-1:1)+list.length)%list.length].focus();
        else chooseReply(i);return;
      }
      if(!e.repeat&&/^Digit[1-9]$/.test(e.code)){e.preventDefault();chooseReply(+e.code.slice(-1)-1);return;}
      if(['KeyX','KeyC','Enter','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)nextDialogue();}
      return;
    }
    if(!started||modalType||transition)return;keys[e.code]=true;
    if(MOVE_KEYS[e.code]){if(!e.repeat){moveOrder=moveOrder.filter(k=>k!==e.code);moveOrder.push(e.code);}if(dodgeTime<=0){faceMovement();field?.updateFacing?.();}focusWorld();}
    if(e.repeat)return;
    if(/^Digit[1-9]$/.test(e.code)){const index=hotOrder()[+e.code.slice(-1)-1];if(index!=null)selectTool(tools[index].id);return;}
    if(e.code==='KeyH'){$('hudMode').onclick();return;}
    if(e.code==='KeyI')openBag();if(e.code==='KeyF'||e.code==='KeyL')openJournal();if(e.code==='KeyM')openMap();
    if(e.code==='KeyC'){field?.reset();lastToolTarget='';useTool();}if(e.code==='KeyX'){field?.reset();lastInteractionTarget='';interact();}
    if(e.code==='KeyJ')attack();if(e.code==='KeyK')attack(true);if(e.code==='KeyU')throwStone();if(e.code==='Space')dodge();
    if(e.code==='Tab'){const ids=Object.keys(F.CROPS).map(k=>k+'_seed').filter(k=>S.inventory[k]>0);if(ids.length){F.setHotbarSlot(S,2,ids[(ids.indexOf(S.selectedSeed)+1)%ids.length]);selectTool('seed');}}
  });
  document.addEventListener('keyup',e=>{delete keys[e.code];if(MOVE_KEYS[e.code]){moveOrder=moveOrder.filter(k=>k!==e.code);if(started&&!paused()&&dodgeTime<=0){faceMovement();field?.updateFacing?.();}}if(e.code==='KeyC')lastToolTarget='';if(e.code==='KeyX')lastInteractionTarget='';});
  // Focus, visibility and Windows lock/sleep may change in any order.
  const holds = new Set();
  function setHold(reason, active){
    if(active)holds.add(reason);else holds.delete(reason);
    const next=holds.size>0;
    if(next===!!window.finnyPaused)return;
    window.finnyPaused=next;
    if(next)stopFrames();else restartFrames();
    clearInput();endJoy();lastFrame=performance.now();movementTiming.last=0;
    window.dispatchEvent(new CustomEvent('finny-pause',{detail:next}));
    if(next&&started)saved();
    syncMusic();
  }
  window.addEventListener('blur',()=>setHold('blur',true));
  window.addEventListener('focus',()=>setHold('blur',false));
  document.addEventListener('visibilitychange',()=>setHold('hidden',document.hidden));
  window.addEventListener('finny-power',e=>setHold('power',e.detail===true));
  window.addEventListener('finny-save-before-update',event=>{
    // 구 설치판은 detail 없는 Event를 보낸다. 새 설치판은 저장 성공을 명시적으로 확인한다.
    const request=event.detail;
    if(transition || (request?.auto && (started || modalType))){
      if(request)request.busy=true;
      event.preventDefault();
      return;
    }
    try {
      if(started && !saved().ok){event.preventDefault();return;}
      if(request)request.ready=true;
    }
    catch { event.preventDefault(); }
  });
  window.addEventListener('beforeunload',()=>{if(started&&!window.finnyPaused)saved();});
  // 휴대폰은 창을 닫을 때 beforeunload가 잘 오지 않는다: 백그라운드로 갈 때와 페이지가 사라질 때도 저장한다.
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!window.finnyPaused){try{saved();}catch(_){}}});
  window.addEventListener('pagehide',()=>{if(started&&!window.finnyPaused){try{saved();}catch(_){}}});
  const joystickEl=$('joystick');let joyId=null;
  function updateJoy(e){const r=joystickEl.getBoundingClientRect();let dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;const d=Math.hypot(dx,dy),max=40;if(d>max){dx=dx/d*max;dy=dy/d*max;}joystick={x:dx/max,y:dy/max};$('joystickKnob').style.transform=`translate(${dx}px,${dy}px)`;}
  joystickEl.addEventListener('pointerdown',e=>{e.preventDefault();joyId=e.pointerId;joystickEl.setPointerCapture(e.pointerId);updateJoy(e);});joystickEl.addEventListener('pointermove',e=>{if(e.pointerId===joyId)updateJoy(e);});function endJoy(){joyId=null;joystick={x:0,y:0};$('joystickKnob').style.transform='';}joystickEl.addEventListener('pointerup',endJoy);joystickEl.addEventListener('pointercancel',endJoy);
  $('mobileHeavy').onclick=()=>attack(true);
  $('mobileStone').onclick=throwStone;
  $('mobileAction').onclick=mobileUse;$('mobileAttack').addEventListener('pointerdown',e=>{e.preventDefault();keys.KeyJ=true;attack();});['pointerup','pointerleave','pointercancel'].forEach(ev=>$('mobileAttack').addEventListener(ev,()=>{keys.KeyJ=false;}));$('mobileDodge').onclick=dodge;
  // 메뉴와 의뢰창의 위치는 레이아웃이 변할 때만 읽고, 이동 중에는 피니의 화면 좌표만 비교한다.
  let hudRegions=[];
  function fadeNearbyHud(){
    if(!renderer||!S?.player||!hudRegions.length)return;
    const point=renderer.worldToScreen(S.player.x,S.player.y),k=point.scale||renderer.scale||1;
    const x=point.x+(renderer.bOutdoor?renderer.bShiftX||0:0),y=point.y+(renderer.bOutdoor?renderer.bShiftY||0:0);
    for(const area of hudRegions){
      const pad=area.near?34:22;  // 경계에서 한두 걸음 움직여도 깜빡이지 않게 한다.
      const near=x+23*k+pad>area.left&&x-23*k-pad<area.right&&
                 y+5*k+pad>area.top&&y-78*k-pad<area.bottom;
      if(near===area.near)continue;
      area.near=near;
      area.el.classList.toggle('near-finny',near);
    }
  }
  function fitHud(){
    const hud=$('hud'), w=hud.clientWidth;
    if(!w)return;
    const clock=$('farmClock'), player=hud.querySelector('.player-panel');
    const dock=$('acDock'), rail=dock?.offsetHeight?dock:hud.querySelector('.menu-rail');
    const extra=hud.querySelector('.extra-info');
    const narrow=w<670, compact=hud.classList.contains('compact');
    const maxCorner=narrow?w*.45:Math.min(w*.31,360);
    const fit=(el,limit,below,key)=>{
      if(!el.offsetHeight)return;
      const k=Math.min(1,limit/el.offsetWidth,(compact?58:el===clock?128:100)/el.offsetHeight);   // 시계는 예산 줄까지 세 줄
      el.style.scale=String(k);
      const bottom=el.offsetHeight*k+el.offsetTop;
      const shift=Math.max(0,Math.ceil(el===clock&&narrow?Math.max(bottom,player.offsetTop+player.offsetHeight*Number(player.style.scale)):bottom)+8-(below.offsetTop||el.offsetTop+72));
      hud.style.setProperty(key,shift+'px');
    };
    const playerRoom=clock.offsetLeft+clock.offsetWidth-Math.min(clock.offsetWidth,maxCorner)-player.offsetLeft-8;
    fit(player,Math.min(w*.47,maxCorner+32,Math.max(1,playerRoom)),extra,'--player-offset');
    fit(clock,maxCorner,rail,'--clock-offset');
    if(rail===dock){
      hud.style.setProperty('--clock-width',(clock.offsetWidth*Number(clock.style.scale))+'px');
      hud.style.setProperty('--quest-top',(rail.offsetTop+rail.offsetHeight+10)+'px');
    }else hud.style.removeProperty('--quest-top');
    const quest=hud.querySelector('.quest-panel'),actions=hud.querySelector('.mobile-actions');
    const top=quest.offsetTop+parseFloat(hud.style.getPropertyValue('--clock-offset')||0);
    let bottom=hud.clientHeight-86;
    if(actions?.offsetHeight){
      const first=Math.min(0,...Array.from(actions.children,b=>b.offsetHeight?b.offsetTop:0));
      bottom=Math.min(bottom,actions.offsetTop+first-8);
    }
    quest.style.setProperty('--quest-room',Math.max(100,Math.min(hud.clientHeight*.46,bottom-top))+'px');
    const canvas=$('world').getBoundingClientRect();
    const sx=(renderer?.width||canvas.width)/(canvas.width||1),sy=(renderer?.height||canvas.height)/(canvas.height||1);
    hudRegions=[];
    for(const el of [quest,dock]){
      if(!el)continue;
      const r=el.getBoundingClientRect();
      if(!r.width||!r.height){el.classList.remove('near-finny');continue;}
      hudRegions.push({el,near:el.classList.contains('near-finny'),left:(r.left-canvas.left)*sx,
        right:(r.right-canvas.left)*sx,top:(r.top-canvas.top)*sy,bottom:(r.bottom-canvas.top)*sy});
    }
    fadeNearbyHud();
    const toast=$('toastStack');
    const playerBottom=player.offsetTop+player.offsetHeight*Number(player.style.scale);
    toast.style.translate='0 '+Math.max(0,Math.ceil(playerBottom)+8-toast.offsetTop)+'px';
  }
  function refreshDisplay(){
    if(renderer){renderer.resize();lastPaintKey='';miniDirty=true;}
    fitHud();
  }
  function watchDisplay(){
    const boxes=new ResizeObserver(entries=>{
      if(entries.some(e=>e.target===$('world')))refreshDisplay();
      else fitHud();
    });
    for(const node of [$('world'),$('farmClock'),$('hud').querySelector('.player-panel'),$('hud').querySelector('.quest-panel'),$('acDock')])if(node)boxes.observe(node);
    function trackDensity(){
      matchMedia('(resolution: '+window.devicePixelRatio+'dppx)').addEventListener('change',trackDensity,{once:true});
      refreshDisplay();
    }
    trackDensity();
    window.addEventListener('resize',refreshDisplay);
    window.addEventListener('finny-display',refreshDisplay);
    const recover=()=>{applyPresentation();refreshDisplay();restartFrames();};
    $('world').addEventListener('contextrestored',recover);
    $('world').addEventListener('pc-restore',recover);
    window.addEventListener('pageshow',e=>{if(e.persisted)restartFrames();});
    document.fonts?.ready.then(fitHud);
  }
  async function init(){
    if(!window.WorldRenderer){$('loading').textContent='화면을 준비하지 못했습니다. 새로고침해 주세요.';return;}
    syncMusic();
    updateWebFrame();
    const migration=F.migrateLegacySave();
    window.GardenScene={npcRoute:(a,b,who)=>npcTravel(a,b,false,who),reset:id=>{renderer?.bSceneCache?.delete(id);renderer?.iSceneCache?.delete?.(id);renderer?.bShadowCache?.clear?.();lastPaintKey='';},get renderer(){return renderer;},state:()=>S,map:()=>S?.mapId,npcs:()=>npcs,foes:()=>enemies,peopleHere,player:()=>S?.player,toast:(t,k)=>toast(t,k),itemIcon:id=>itemIcon(id),busy:()=>paused()||!!cutscene,go:id=>{const m=F.MAPS[id];if(m)switchMap(id,m.entry||m.spawn||{x:S.player.x,y:S.player.y});}};watchDisplay();['bag','journal','map','save','sound','pause'].forEach((k,i)=>{$(k+'Btn').innerHTML=icon(['bag','book','map','save','sound','settings'][i]);});if(window.msIcon&&window.MS_ICONS?.settings)$('pauseBtn').innerHTML=window.msIcon('settings','rail-gear');
    refreshStartScreen();if(migration.migrated)toast('기존 저장을 슬롯 1로 옮겼습니다. 불러오기에서 이어 할 수 있습니다.','good');else if(!migration.ok)toast(migration.text,'error');
    $('loading').classList.add('hidden');
  }
  init();
})();
