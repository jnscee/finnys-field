// 팬텀하이브 맵 편집기(editor.html): 게임과 따로 열어서 저택 안과 정원의 배치를 고친다.
// 게임과 같은 그림으로 지도를 그리고, 고친 내용은 localStorage('finny-manor-layout')에 저장한다.
// 같은 주소의 게임은 이 초안을 바로 읽고, '내보내기'로 받은 manor-layout.js를 저장소에 올리면 모두에게 적용된다.
(async () => {
  'use strict';
  const F = window.FarmModel, T = F.TILE, KEY = 'finny-manor-layout', D = window.ManorDecor;
  const $ = id => document.getElementById(id), say = t => { $('msg').textContent = t; };
  const FACINGS = ['down', 'left', 'right', 'up'], FACE_KO = { down: '정면', left: '왼쪽', right: '오른쪽', up: '뒷면' };
  const NAMES = { fern: '화분', candle: '촛대', urn: '꽃병 받침', bust: '흉상', hallClock: '괘종시계', mirror: '벽거울', cheval: '전신 거울', chair: '의자', diningChair: '식당 의자',
    salonChair: '응접 의자', sofa: '소파', emeraldSofa: '초록 소파', giltSofa: '금장 소파', bench: '벤치', marbleTea: '대리석 찻상', tea: '찻상', table: '작은 탁자', dessertCart: '디저트 카트',
    cloche: '은쟁반 카트', silverCart: '은식기 카트', books: '책장', libraryCase: '서고 책장', armoire: '옷장', displayHutch: '장식장', linen: '침구장', linenPress: '다림 압착장',
    potRack: '냄비걸이', spiceChest: '양념장', sink: '개수대', stove: '화덕', crockery: '그릇장', baking: '제빵대', prepIsland: '조리대', mangle: '탈수기', tub: '욕조', basin: '세면대',
    gardenRack: '정원 도구걸이', keyCabinet: '열쇠장', bootStand: '장화걸이', guestScreen: '병풍', craneScreen: '학 병풍', formalTable: '연회 식탁', grandPiano: '그랜드 피아노',
    harp: '하프', cello: '첼로', scoreStand: '악보대', desk: '책상', earlDesk: '백작 책상', globe: '지구본', mantel: '벽난로', teaBrazier: '찻물 화로', guestLuggage: '트렁크',
    crestChest: '문장 함', dressingTable: '화장대', sewingMachine: '재봉틀', bed: '침대', canopyBed: '닫집 침대', shelf: '선반', trunk: '함', desk2: '책상', vivarium: '사육장',
    crate: '채소 상자', sack: '밀가루 자루', basket: '빨래 바구니', barrel: '나무통', bucket: '양동이', stool: '발받침', hatboxes: '모자 상자', towels: '수건 더미', boots: '장화',
    broom: '빗자루', music: '악보 더미', sideLamp: '램프 탁자', umbrella: '우산꽂이', firewood: '장작 바구니', sewing: '반짇고리',
    chessTable: '체스판 탁자', toyCabinet: '장난감 진열장', letterTable: '편지 탁자', armor: '장식 갑옷', pottedTools: '화분과 정원 도구', stripedCrate: '줄무늬 상자',
    brokenChina: '깨진 그릇 상자', snakeBasket: '뱀 바구니', catBasket: '검은 고양이 바구니', silverware: '은식기 세트', silverCandles: '은 촛대', cueRack: '당구 큐 거치대',
    rockingHorse: '흔들목마', studyGlobe: '서재 지구본', ledgers: '장부 더미', toySoldiers: '장난감 병정', billiards: '당구대',
    lamp: '가로등', tree: '나무', orchardTree: '과일나무', gardenBench: '정원 벤치', birdbath: '새 물통', teaTable: '정원 찻상', griffin: '그리핀 석상', pennant: '깃발',
    fence: '울타리', pond: '연못', shed: '헛간', greenhouse: '온실', mansion: '저택', wall: '담장', parterre: '화단', archPost: '장미 아치 기둥', boundaryTree: '경계 나무',
    shop: '상점', ship: '출하 상자', chest: '상자', gather: '채집 지점', inspect: '살펴보기 지점', orchard: '과수원' };
  const ART = { 0: '풍경화', 1: '초상화', 2: '벽 촛대', 3: '벽거울', 10: '선대 백작 부부 초상화', 11: '다트판', 12: '문장 깃발', 13: '방패와 장식 검' };
  const artName = v => ART[v < 10 ? v % 4 : v] || '벽 장식';
  const ART_H = v => v < 10 ? [52, 70, 58, 50][v % 4] : [99, 56, 114, 70][v - 10] || 60;
  const OUTDOOR = ['garden', 'forecourt'];
  // 바깥 물건 중 땅 그림에 새겨져 있거나 그림 위치가 고정된 것은 옮기지 않는다.
  const LOCKED = new Set(['mansion', 'wall', 'parterre', 'archPost', 'boundaryTree']);
  const layout=window.GardenLayout;
  const sconce=a=>a.v<10&&a.v%4===2;
  const facilityName={seedShop:'씨앗 상점 건물',workbench:'창고와 농기구 작업대',greenhouse:'온실 건물',pondBench:'연못 벤치'};
  const fixtureLabel=o=>facilityName[layout.fixtureId(o)]||name(o.kind);
  const protectedItem=it=>!it||['player','obj','bed'].includes(it.type)||it.type==='solid'&&!!layout.fixtureId(it.ref);
  const OUT_PALETTE = ['lamp', 'tree', 'orchardTree', 'gardenBench', 'birdbath', 'teaTable', 'griffin', 'pennant', 'fence'];
  const VIS = { tree: 3.3, orchardTree: 3.2, lamp: 2.3, gardenBench: 1.2, birdbath: 1.6, teaTable: 1.4, griffin: 1.7, pennant: 2.3, pond: 0, fence: .7 };
  const name = k => NAMES[k] || k;
  const josa = (w, a, b) => { const c = String(w).charCodeAt(String(w).length - 1) - 0xac00; return w + (c >= 0 && c <= 11171 && c % 28 ? a : b); };
  const snap = v => Math.round(v * 20) / 20;

  /* ---------- 저장 ---------- */
  const draft = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (_) { return {}; } })();
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(draft)); } catch (e) { say('브라우저에 저장하지 못했습니다: ' + e.message); } };
  const plain = o => { const c = { ...o }; if (c.furnitureBase) c.furnitureBase = { ...c.furnitureBase }; if(c.outdoorBase)c.outdoorBase={...c.outdoorBase}; for (const k of Object.keys(c)) if (typeof c[k] === 'function' || k === 'chopId') delete c[k]; return c; };
  const isOut = id => !F.MAPS[id]?.interior;
  function save(id = cur) {
    const map = F.MAPS[id], keepScale = draft[id]?.actorScale;
    if (isOut(id)) {
      const objects = {}; for (const o of map.objects || []) if (o.id && o.kind !== 'npc') objects[o.id] = [+o.x.toFixed(2), +o.y.toFixed(2)];
      draft[id] = { solids: map.solids.map(plain), objects };
      if(map.greenhouseBed)draft[id].greenhouseBed=[map.greenhouseBed.x,map.greenhouseBed.y];
    } else {
      const d = D.decorate(id);
      draft[id] = { furniture: map.solids.filter(o => o.furnitureBase).map(plain), props: d.props.map(p => ({ ...p })), art: d.art.map(a => ({ ...a })), sconcesEditable:true, decorRevision:1 };
    }
    if (keepScale) draft[id].actorScale = keepScale;
    map.edited = true; store(); refresh(true); fillTargets(); status();
  }

  /* ---------- 그리기 준비 ---------- */
  const canvas = $('world'), over = $('over'), stage = $('stage');
  const R = new window.WorldRenderer(canvas, F); await R.ready;
  R.setPresentation?.({ perspective: false, edgeBlur: 'off', lighting: false });
  const S = F.newGame(); S.minutes = 12 * 60; S.weather = 'clear';
  S.flags.gardenExpanded=true; F.syncGardenPlots(S);
  const cam = { x: 0, y: 0, z: 1 };
  // 카메라는 플레이어를 따라가지 않고 편집기가 정한 자리를 본다.
  const view = function (map, state, visual) {
    this.bView = { x: cam.x, y: cam.y, ox: this.width / 2, oy: this.height / 2, zoom: cam.z, pitch: 1, focal: Infinity };
    this.alignGrid(this.bView);
    this.camera.x = cam.x - this.width / (2 * cam.z); this.camera.y = cam.y - this.height / (2 * cam.z);
    this.lastMap = map.id; this.lastSession = visual.session;
  };
  R.viewFor = view; R.interiorView = view;
  let cur = null, sel = null, drag = null, pan = null, placing = null, showFoot = false, unreachable = [], dirtyGround = false;
  function refresh(ground) {
    for (const k of ['bSceneCache', 'bShadowCache', 'iSceneCache', 'bCropCache']) R[k]?.clear?.();
    if (ground) { R.bGroundCache?.clear?.(); R.iGroundCache?.clear?.(); R.bPlotStamp = null; }
  }

  /* ---------- 목록 ---------- */
  const editable = () => Object.entries(F.MAPS).filter(([id, m]) => m.interior || OUTDOOR.includes(id));
  $('map').innerHTML = `<optgroup label="저택 안">${editable().filter(([, m]) => m.interior).map(([id, m]) => `<option value="${id}">${m.shortName || m.name}</option>`).join('')}</optgroup>` +
    `<optgroup label="바깥">${OUTDOOR.filter(id => F.MAPS[id]).map(id => `<option value="${id}">${F.MAPS[id].shortName || F.MAPS[id].name}</option>`).join('')}</optgroup>`;
  function fillPalette() {
    if (isOut(cur)) { $('pal').innerHTML = `<optgroup label="바깥 물건">${OUT_PALETTE.filter(k => template(k)).map(k => `<option value="o:${k}">${name(k)}</option>`).join('')}</optgroup>`; return; }
    const kinds = [...new Set(editable().filter(([, m]) => m.interior).flatMap(([, m]) => m.solids.filter(o => o.furnitureBase).map(o => o.kind)))].sort((a, b) => name(a).localeCompare(name(b), 'ko'));
    $('pal').innerHTML = `<optgroup label="가구">${kinds.map(k => `<option value="f:${k}">${name(k)}</option>`).join('')}</optgroup>` +
      `<optgroup label="도트 소품">${(D?.PROP_CELLS || []).map(k => `<option value="p:${k}">${name(k)}</option>`).join('')}</optgroup>` +
      `<optgroup label="벽 장식">${Object.entries(ART).map(([i, n]) => `<option value="a:${i}">${n}</option>`).join('')}</optgroup>`;
  }

  function go(id) {
    cur = id; sel = null; unreachable = []; placing = null; $('put').classList.remove('on');
    S.mapId = id; const m = F.MAPS[id], sp = m.entry || m.spawn || m.spawns?.[0] || { x: m.w / 2, y: m.h / 2 };
    const px = sp.x > m.w ? sp.x : sp.x * T, py = sp.y > m.h ? sp.y : sp.y * T;   // 칸 또는 화소 좌표 모두 받는다
    Object.assign(S.player, { x: px, y: py, face: 'down', moving: false });
    fillPalette(); fit(); fillTargets(); status();
  }
  function fit() {
    const m = F.MAPS[cur]; R.resize();
    cam.z = Math.max(.2, Math.min(2, Math.min(R.width / (m.w * T), R.height / (m.h * T)) * .96));
    cam.x = m.w * T / 2; cam.y = m.h * T / 2;
  }
  function fillTargets() {
    const list=items().filter(it=>it.type==='bed'||it.type==='art'&&sconce(it.ref)||
      it.type==='solid'&&layout.fixtureId(it.ref));
    const control=$('moveTarget');
    control.replaceChildren(new Option('배치 대상 선택',''),...list.map((it,i)=>
      new Option(it.type==='bed'?'온실 정원 밭':it.type==='art'?'벽 촛대 '+(i+1):fixtureLabel(it.ref),i)));
    const selected=list.findIndex(it=>it.ref===sel?.ref);
    if(selected>=0)control.value=String(selected);
    control.onchange=e=>{
      if(e.target.value==='')return;
      sel=list[Number(e.target.value)];
      status(); stage.focus();
    };
  }
  function status() {
    const m = F.MAPS[cur], out = isOut(cur);
    $('mapInfo').textContent = `${draft[cur]?.solids || draft[cur]?.furniture ? '고친 지도입니다.' : draft[cur]?.original ? '처음 배치로 되돌린 지도입니다.' : '아직 고치지 않았습니다.'}${out ? ' 온실·창고·작업대를 선택해 옮길 수 있습니다.' : ''}`;
    $('count').textContent = `고친 지도 ${Object.values(draft).filter(v => v && !v.original).length}개 · 이 브라우저에 자동 저장`;
    // 인물 크기는 저택 안에서만 쓴다
    for (const k of ['actorHead', 'actorRow', 'actorNote']) $(k).style.display = out ? 'none' : '';
    const as = Math.round((m.actorScale || 1) * 100); $('actor').value = as; $('actorNum').value = as;
    const furn = sel?.type === 'furn', canSize = furn || sel?.type === 'prop';
    $('rot').disabled = !furn; $('solid').disabled = !furn; $('dup').disabled=$('del').disabled=protectedItem(sel);
    $('sizeRow').style.opacity = canSize ? 1 : .4; $('size').disabled = $('sizeNum').disabled = !canSize;
    if (canSize) { const p = Math.round(sizeOf(sel) * 100); $('size').value = p; $('sizeNum').value = p; }
    if (!sel) { $('selInfo').innerHTML = '<small>지도에서 물건을 클릭해서 고르세요.</small>'; return; }
    const r = sel.ref;
    if (sel.type === 'furn') $('selInfo').innerHTML = `<b>${name(r.kind)}</b><small>${r.furnitureBase.x.toFixed(2)}, ${r.furnitureBase.y.toFixed(2)}칸 · ${FACE_KO[r.facing || 'down']} · ${r.w ? '부딪힘 있음' : '부딪힘 없음'}</small>`;
    else if(sel.type==='bed')$('selInfo').innerHTML='<b>온실 정원 밭</b><small>'+r.x+', '+r.y+'칸 · 5×6</small>';
    else if (sel.type === 'solid') $('selInfo').innerHTML = `<b>${fixtureLabel(r)}</b><small>${r.x.toFixed(2)}, ${r.y.toFixed(2)}칸 · 바깥 물건은 크기가 정해져 있습니다.</small>`;
    else if (sel.type === 'obj') $('selInfo').innerHTML = `<b>${r.label || name(r.kind)}</b><small>상호작용 지점 · ${(+r.x).toFixed(2)}, ${(+r.y).toFixed(2)}칸 · 옮기기만 할 수 있습니다.</small>`;
    else if (sel.type === 'player') $('selInfo').innerHTML = '<b>피니안 (비교용)</b><small>크기를 비교하려고 세워 둔 것입니다. 저장되지 않습니다.</small>';
    else $('selInfo').innerHTML = `<b>${sel.type === 'art' ? artName(r.v) : name(r.kind)}</b><small>${(r.x / T).toFixed(2)}, ${(r.y / T).toFixed(2)}칸</small>`;
  }

  /* ---------- 고르기 ---------- */
  const sconceMount=ref=>R.interiorScene(F.MAPS[cur]).flatMap(o=>o.sconces||[]).find(a=>a.ref===ref);
  function boxOf(it) {   // 세상 좌표(px)의 그림 영역
    const r = it.ref;
    if (it.type === 'furn') { const b = r.furnitureBase, h = Math.max(b.h, b.w * 1.15); return { x: b.x * T, y: (b.y + b.h - h) * T, w: b.w * T, h: h * T }; }
    if (it.type === 'prop') { const h = (D.HEIGHT[r.kind] || 40) * (r.s || 1); return { x: r.x - h * .45, y: r.y - h, w: h * .9, h }; }
    if (it.type === 'art') {
      const mount=sconce(r)&&sconceMount(r);
      const h=mount?.height??ART_H(r.v),y=mount?.y??r.y;
      return {x:r.x-h*.55,y:y-h/2,w:h*1.1,h};
    }
    if(it.type==='bed')return{x:r.x*T,y:r.y*T,w:r.w*T,h:r.h*T};
    if (it.type === 'player') { const s = F.MAPS[cur].actorScale || 1; return { x: r.x - 20 * s, y: r.y - 64 * s, w: 40 * s, h: 66 * s }; }
    if (it.type === 'obj') return { x: r.x * T - 18, y: r.y * T - 18, w: 36, h: 36 };
    const base=r.outdoorBase||r;
    const h=Math.max(base.h,VIS[r.kind]??base.h+.8),w=Math.max(base.w,r.kind.includes('ree')?2.4:base.w);
    return{x:(base.x+base.w/2-w/2)*T,y:(base.y+base.h-h)*T,w:w*T,h:h*T};
  }
  function items() {
    const m = F.MAPS[cur], list = [{ type: 'player', ref: S.player, y: S.player.y + 1 }];
    if (isOut(cur)) {
      if(m.greenhouseBed)list.push({type:'bed',ref:m.greenhouseBed,y:-1});
      for (const o of m.solids) if (!LOCKED.has(o.kind)) list.push({ type: 'solid', ref: o, y: (o.y + o.h) * T });
      for (const o of m.objects || []) if (o.kind !== 'npc' && o.kind !== 'orchard' && o.id) list.push({ type: 'obj', ref: o, y: o.y * T + 999 });   // 표시가 작아서 먼저 잡히게 한다
      return list;
    }
    const d = D.decorate(cur);
    return list.concat(m.solids.filter(o => o.furnitureBase).map(ref => ({ type: 'furn', ref, y: (ref.furnitureBase.y + ref.furnitureBase.h) * T })),
      d.props.map(ref => ({ type: 'prop', ref, y: ref.y })), d.art.map(ref => ({ type: 'art', ref, y: ref.wy || ref.y })));
  }
  function pick(wx, wy) {
    const hits = items().filter(it => { const b = boxOf(it); return wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h; });
    const priority=it=>it.type==='art'&&sconce(it.ref)?1:0;
    hits.sort((a,b)=>priority(b)-priority(a)||b.y-a.y); return hits[0] || null;
  }
  function move(it, dx, dy) {   // 칸 단위
    const r = it.ref;
    if (it.type === 'furn') { r.x += dx; r.y += dy; r.furnitureBase.x += dx; r.furnitureBase.y += dy; }
    else if (it.type==='solid')layout.shiftFixture(F.MAPS[cur],r,dx,dy);
    else if(it.type==='bed'){
      const m=F.MAPS[cur],x=r.x+Math.round(dx),y=r.y+Math.round(dy);
      if(x===r.x&&y===r.y)return false;
      const overlaps=o=>x<o.x+o.w&&x+r.w>o.x&&y<o.y+o.h&&y+r.h>o.y;
      const blocked=[...m.solids,...m.portals,{x:8,y:29,w:8,h:7}].some(overlaps)
        ||S.plots.some(p=>!F.greenhousePlot(p)&&overlaps({...p,w:1,h:1}));
      if(blocked||x<1||y<1||x+r.w>=m.w||y+r.h>=m.h){say('기존 밭이나 시설과 겹치지 않는 빈 땅을 골라 주세요.');return false;}
      Object.assign(r,{x,y}); F.syncGardenPlots(S); say('');
    }
    else if (it.type==='obj') {
      const m=F.MAPS[cur],solid=m.solids.find(o=>layout.fixtureId(o)===r.id);
      if(solid)layout.shiftFixture(m,solid,dx,dy);
      else{r.x=snap(+r.x+dx);r.y=snap(+r.y+dy);}
    }
    else if(it.type==='art'&&sconce(r)){
      if(!r.manual){const box=boxOf(it);r.y=box.y+box.h/2;}
      r.x+=dx*T;r.y+=dy*T;r.wy=r.y;r.manual=true;
      R.iSceneCache?.delete(cur);
      say(sconceMount(r)?'':'촛대가 들어갈 벽지 면으로 옮겨 주세요.');
    }
    else { r.x += dx * T; r.y += dy * T; if (r.wy) r.wy += dy * T; if (r.sortY != null) r.sortY += dy * T; }
  }

  /* ---------- 크기 ---------- */
  // 가구의 크기는 처음 크기(_w0)와 비교한 비율로 보여 준다.
  function sizeOf(it) { if (it.type === 'prop') return it.ref.s || 1; const b = it.ref.furnitureBase; if (!it.ref._w0) it.ref._w0 = b.w; return b.w / it.ref._w0; }
  function scaleBy(k) {
    if (!sel || !['furn', 'prop'].includes(sel.type)) return;
    if (sel.type === 'prop') { sel.ref.s = Math.max(.4, Math.min(2, (sel.ref.s || 1) * k)); return save(); }
    const o = sel.ref, b = o.furnitureBase; sizeOf(sel);
    const ax = b.x + b.w / 2, ay = b.y + b.h, fx = (o.x - ax) / b.w, fy = (o.y - ay) / b.h, fw = o.w / b.w, fh = o.h / b.h;
    b.w *= k; b.h *= k; b.x = ax - b.w / 2; b.y = ay - b.h; o.x = ax + fx * b.w; o.y = ay + fy * b.h; o.w = fw * b.w; o.h = fh * b.h;
    save();
  }
  function setSize(pct) { if (!sel || !['furn', 'prop'].includes(sel.type)) return; const now = sizeOf(sel), want = Math.max(.4, Math.min(2, pct / 100)); if (Math.abs(want - now) > .001) scaleBy(want / now); }
  function setActor(pct) {
    const v = Math.max(.6, Math.min(1.6, pct / 100)), m = F.MAPS[cur];
    m.actorScale = v; draft[cur] = { ...(draft[cur] || {}), actorScale: v };
    if (v === 1) delete draft[cur].actorScale; if (!Object.keys(draft[cur]).length) delete draft[cur];
    store(); status();
  }

  /* ---------- 동작 ---------- */
  function rotate() { if (sel?.type !== 'furn') return; const o = sel.ref; o.facing = FACINGS[(FACINGS.indexOf(o.facing || 'down') + 1) % 4]; save(); say(`${name(o.kind)}의 방향을 ${FACE_KO[o.facing]}으로 바꿨습니다. 그 방향 그림이 없는 가구는 정면으로 보입니다.`); }
  function duplicate() {
    if (protectedItem(sel)) return;
    if (sel.type === 'furn') { const c = plain(sel.ref); c.x += .6; c.furnitureBase.x += .6; F.MAPS[cur].solids.push(c); sel = { type: 'furn', ref: c }; }
    else if(sel.type==='bed')$('selInfo').innerHTML='<b>온실 정원 밭</b><small>'+r.x+', '+r.y+'칸 · 5×6</small>';
    else if (sel.type === 'solid') { const c = plain(sel.ref); c.x += 1; F.MAPS[cur].solids.push(c); sel = { type: 'solid', ref: c }; }
    else { const list = sel.type === 'prop' ? D.decorate(cur).props : D.decorate(cur).art, c = { ...sel.ref, x: sel.ref.x + 30 }; list.push(c); sel = { type: sel.type, ref: c }; }
    save(); say('복제했습니다.');
  }
  function remove() {
    if (protectedItem(sel)) return;
    if (sel.type === 'furn' || sel.type === 'solid') { const s = F.MAPS[cur].solids; s.splice(s.indexOf(sel.ref), 1); }
    else { const list = sel.type === 'prop' ? D.decorate(cur).props : D.decorate(cur).art; list.splice(list.indexOf(sel.ref), 1); }
    sel = null; save(); say('지웠습니다.');
  }
  function toggleSolid() {
    if (sel?.type !== 'furn') return; const o = sel.ref;
    if (o.w || o.h) { o._foot = [o.x, o.y, o.w, o.h]; o.w = 0; o.h = 0; say('부딪힘을 껐습니다. 지나갈 수 있습니다.'); }
    else { const b = o.furnitureBase, f = o._foot || [b.x + b.w * .07, b.y + b.h * .15, b.w * .86, b.h * .8]; [o.x, o.y, o.w, o.h] = f; say('부딪힘을 켰습니다.'); }
    save();
  }
  function template(kind) {
    const wing = id => ['grandHall', 'upperGallery', 'staffGallery'].includes(id);
    let best = null;
    for (const [id, m] of Object.entries(F.MAPS)) for (const o of m.solids || []) {
      if (o.kind !== kind) continue;
      if (isOut(cur) ? m.interior : !o.furnitureBase) continue;
      const score = (id === cur ? 2 : 0) + (!isOut(cur) && wing(id) === wing(cur) ? 1 : 0) + (o.fitted ? .5 : 0);
      if (!best || score > best.score) best = { o, score };
    }
    return best?.o;
  }
  function place(wx, wy) {
    const [t, v] = placing.split(':');
    if (t === 'f' || t === 'o') {
      const src = template(v); if (!src) return say('본뜰 물건이 없습니다.');
      const c = plain(src);
      if (t === 'f') { const b = c.furnitureBase, dx = wx / T - (b.x + b.w / 2), dy = wy / T - (b.y + b.h); c.x += dx; c.y += dy; b.x += dx; b.y += dy; c.facing = 'down'; delete c.decor; delete c._w0; sel = { type: 'furn', ref: c }; }
      else { c.x = snap(wx / T - c.w / 2); c.y = snap(wy / T - c.h); sel = { type: 'solid', ref: c }; }
      F.MAPS[cur].solids.push(c);
    } else if (t === 'p') { const p = { kind: v, v: 0, x: wx, y: wy, s: 1 }; D.decorate(cur).props.push(p); sel = { type: 'prop', ref: p }; }
    else { const a = { x: wx, y: wy, wy: wy + 60, v: +v }; if(sconce(a)){a.manual=true;a.wy=wy;} D.decorate(cur).art.push(a); sel = { type: 'art', ref: a }; }
    save(); say(`${josa(t === 'a' ? artName(+v) : name(v), '을', '를')} 놓았습니다.`);
  }
  // 동선 검사: 문과 계단(바깥은 출입구와 시작 지점)에서 반 칸 단위로 걸어서 닿는 땅을 찾고, 닿지 못하는 곳을 빨갛게 표시한다.
  function checkRoutes() {
    const m = F.MAPS[cur], S2 = T / 2, W = m.w * 2, H = m.h * 2, seen = new Uint8Array(W * H), q = [];
    const ok = (x, y) => x >= 0 && y >= 0 && x < W && y < H && F.canStand(cur, (x + .5) * S2, (y + .5) * S2, 9);
    const seed = (xx, yy) => { const x = Math.floor(xx * 2), y = Math.floor(yy * 2); if (ok(x, y) && !seen[y * W + x]) { seen[y * W + x] = 1; q.push([x, y]); } };
    for (const p of m.portals || []) for (let yy = p.y; yy <= p.y + p.h; yy += .5) for (let xx = p.x; xx <= p.x + p.w; xx += .5) seed(xx, yy);
    if (isOut(cur)) for (const s of [m.spawn, m.entry, ...Object.values(m.spawns || {})].filter(Boolean)) seed(s.x > m.w ? s.x / T : s.x, s.y > m.h ? s.y / T : s.y);
    for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + a, ny = y + b; if (!ok(nx, ny) || seen[ny * W + nx]) continue; seen[ny * W + nx] = 1; q.push([nx, ny]); } }
    unreachable = [];
    const areas = isOut(cur) ? [{ x: 0, y: 0, w: m.w, h: m.h }] : m.rooms || [];
    for (const r of areas) for (let y = Math.floor(r.y * 2); y < (r.y + r.h) * 2; y++) for (let x = Math.floor(r.x * 2); x < (r.x + r.w) * 2; x++) if (ok(x, y) && !seen[y * W + x]) unreachable.push([(x + .5) * S2, (y + .5) * S2]);
    // 바깥 상호작용 지점이 막혔는지도 본다
    const stuck = isOut(cur) ? (m.objects || []).filter(o => o.kind !== 'npc' && o.kind !== 'orchard' && ![[0, .8], [0, -.8], [.8, 0], [-.8, 0]].some(([a, b]) => { const x = Math.floor((+o.x + a) * 2), y = Math.floor((+o.y + b) * 2); return ok(x, y) && seen[y * W + x]; })) : [];
    say((unreachable.length ? `걸어서 닿지 않는 땅이 ${unreachable.length}곳(반 칸 단위) 있습니다. 빨간 점을 확인하세요.` : isOut(cur) ? '모든 땅이 출입구에서 이어져 있습니다.' : '모든 방 바닥이 문과 계단에서 이어져 있습니다.') +
      (stuck.length ? ` 다가갈 수 없는 지점: ${stuck.map(o => o.label || name(o.kind)).join(', ')}` : ''));
  }
  function exportLayout() {
    const all = {};
    for (const src of [window.MANOR_LAYOUT, draft]) for (const [id, v] of Object.entries(src || {})) { if (!v) continue; if (v.original) delete all[id]; else all[id] = { ...(all[id] || {}), ...v }; }
    const text = '// 맵 편집기(editor.html)에서 내보낸 배치. 저택 안은 manor-polish.js, 정원·앞마당과 인물 크기는 map-apply.js가 적용한다.\nwindow.MANOR_LAYOUT = ' + JSON.stringify(all) + ';\n';
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/javascript' })); a.download = 'manor-layout.js'; a.click();
    say('manor-layout.js를 내려받았습니다. 저장소에 있는 같은 이름의 파일을 이것으로 바꿔 올리면 모두에게 적용됩니다.');
  }
  function importLayout() {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.js,.json';
    inp.onchange = async () => {
      const t = await inp.files[0].text(), json = t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1);
      try { Object.assign(draft, JSON.parse(json)); store(); location.reload(); } catch (e) { say('파일을 읽지 못했습니다.'); }
    };
    inp.click();
  }
  function resetMap() {
    if (!confirm(`${F.MAPS[cur].shortName || F.MAPS[cur].name}에서 고친 내용을 모두 지우고 처음 배치로 되돌릴까요?`)) return;
    draft[cur] = { original: true }; store(); location.hash = cur; location.reload();
  }

  /* ---------- 입력 ---------- */
  const world = e => R.screenToWorld(e.clientX, e.clientY);
  stage.addEventListener('contextmenu', e => e.preventDefault());
  stage.addEventListener('pointerdown', e => {
    stage.setPointerCapture(e.pointerId);
    if (e.button === 1 || e.button === 2 || space) { pan = { x: e.clientX, y: e.clientY }; return; }
    const w = world(e);
    if (placing) { place(w.x, w.y); placing = null; $('put').classList.remove('on'); stage.classList.remove('put'); return; }
    sel = pick(w.x, w.y); status();
    if (sel) drag = { x: w.x, y: w.y, moved: false }; else pan = { x: e.clientX, y: e.clientY };
  });
  stage.addEventListener('pointermove', e => {
    if (pan) { cam.x -= (e.clientX - pan.x) / cam.z; cam.y -= (e.clientY - pan.y) / cam.z; pan = { x: e.clientX, y: e.clientY }; return; }
    if (!drag || !sel) return;
    const w=world(e), snapMove=sel.type==='bed'?Math.round:snap, dx=snapMove((w.x-drag.x)/T),dy=snapMove((w.y-drag.y)/T);
    if (!dx && !dy) return;
    if(move(sel,dx,dy)===false)return; drag.x += dx * T; drag.y += dy * T; drag.moved = true; dirtyGround = isOut(cur); refresh(false); status();
  });
  stage.addEventListener('pointerup', () => {
    pan = null;
    if (drag) { if (drag.moved && sel.type !== 'player') save(); drag = null; }
  });
  stage.addEventListener('wheel', e => {
    e.preventDefault();
    const b = canvas.getBoundingClientRect(), sx = e.clientX - b.left - R.width / 2, sy = e.clientY - b.top - R.height / 2;
    const before = { x: cam.x + sx / cam.z, y: cam.y + sy / cam.z };
    cam.z = Math.max(.2, Math.min(3, cam.z * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
    cam.x = before.x - sx / cam.z; cam.y = before.y - sy / cam.z;
  }, { passive: false });
  let space = false;
  window.addEventListener('keyup', e => { if (e.code === 'Space') { space = false; stage.classList.remove('pan'); } });
  window.addEventListener('keydown', e => {
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') return;
    if (e.code === 'Space') { space = true; stage.classList.add('pan'); e.preventDefault(); return; }
    if (!sel) return;
    const step = sel.type==='bed'?1:e.shiftKey?.5:.1, arrows = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    let used = true;
    if (arrows[e.code]) { if(move(sel,...arrows[e.code])===false){e.preventDefault();return;} if (sel.type !== 'player') save(); else status(); }
    else if (e.code === 'Delete' || e.code === 'Backspace') remove();
    else if (e.code === 'KeyR') rotate();
    else if (e.code === 'KeyD') duplicate();
    else if (e.code === 'BracketLeft') scaleBy(.95);
    else if (e.code === 'BracketRight') scaleBy(1.05);
    else if (e.code === 'Escape') { sel = null; status(); }
    else used = false;
    if (used) e.preventDefault();
  });

  $('map').onchange = e => { go(e.target.value); location.hash = e.target.value; };
  $('rot').onclick = rotate; $('dup').onclick = duplicate; $('del').onclick = remove; $('solid').onclick = toggleSolid;
  $('size').oninput = e => { $('sizeNum').value = e.target.value; setSize(+e.target.value); };
  $('sizeNum').onchange = e => setSize(+e.target.value);
  $('actor').oninput = e => { $('actorNum').value = e.target.value; setActor(+e.target.value); };
  $('actorNum').onchange = e => setActor(+e.target.value);
  $('actorReset').onclick = () => setActor(100);
  $('put').onclick = () => { placing = $('pal').value; $('put').classList.add('on'); stage.classList.add('put'); say('지도를 클릭하면 놓입니다.'); };
  $('fit').onclick = fit;
  $('foot').onclick = () => { showFoot = !showFoot; $('foot').classList.toggle('on', showFoot); };
  $('route').onclick = checkRoutes; $('exp').onclick = exportLayout; $('imp').onclick = importLayout; $('reset').onclick = resetMap;
  window.addEventListener('resize', () => R.resize());

  /* ---------- 그리기 ---------- */
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (dirtyGround && !drag) { refresh(true); dirtyGround = false; }
    try { R.draw(S, { time: now, dt, minute: S.minutes, session: 1, entities: [], enemies: [], effects: [], moving: false, walkTime: 0, paused: true }); }
    catch (err) { console.error(err); }
    const b = canvas.getBoundingClientRect();
    if (over.width !== Math.round(b.width) || over.height !== Math.round(b.height)) { over.width = Math.round(b.width); over.height = Math.round(b.height); }
    const g = over.getContext('2d'); g.clearRect(0, 0, over.width, over.height);
    const quad = (x, y, w, h, stroke, fill, dash) => {
      const p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, c]) => { const s = R.worldToScreen(a, c); return [s.x, s.y]; });
      g.beginPath(); p.forEach(([a, c], i) => i ? g.lineTo(a, c) : g.moveTo(a, c)); g.closePath();
      if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.setLineDash(dash || []); g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); g.setLineDash([]); }
    };
    const m = F.MAPS[cur];
    if (showFoot) for (const o of m.solids) if ((o.furnitureBase || isOut(cur)) && (o.w || o.h)) quad(o.x * T, o.y * T, o.w * T, o.h * T, 'rgba(40,120,220,.9)', 'rgba(40,120,220,.2)');
    if (isOut(cur)) for (const o of m.objects || []) if (o.kind !== 'npc' && o.kind !== 'orchard' && o.id) {   // 상호작용 지점 표시
      const s = R.worldToScreen(o.x * T, o.y * T); g.fillStyle = 'rgba(255,248,230,.92)'; g.strokeStyle = '#7b5a2e'; g.lineWidth = 2;
      g.beginPath(); g.arc(s.x, s.y, 7, 0, Math.PI * 2); g.fill(); g.stroke();
      g.font = '700 11px "Noto Sans KR",sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(255,248,230,.95)'; const t = o.label || name(o.kind);
      g.strokeText(t, s.x, s.y - 11); g.fillStyle = '#4a3720'; g.fillText(t, s.x, s.y - 11);
    }
    for (const [x, y] of unreachable) { const s = R.worldToScreen(x, y); g.fillStyle = 'rgba(220,40,40,.75)'; g.beginPath(); g.arc(s.x, s.y, 4, 0, Math.PI * 2); g.fill(); }
    if (sel) {
      const bx = boxOf(sel); quad(bx.x, bx.y, bx.w, bx.h, '#f2b632', null, [6, 4]);
      const o = sel.ref; if ((sel.type === 'furn' || sel.type === 'solid') && (o.w || o.h)) quad(o.x * T, o.y * T, o.w * T, o.h * T, '#2f8572', 'rgba(47,133,114,.25)');
    }
  }
  $('loading').remove();
  const start = location.hash.slice(1);
  $('map').value = F.MAPS[start] && (F.MAPS[start].interior || OUTDOOR.includes(start)) ? start : 'grandHall';
  go($('map').value);
  say('지도에서 물건을 클릭해 보세요.');
  requestAnimationFrame(frame);
  window.MapEditor = { renderer: R, go, state: () => ({ map: cur, sel }), draft };   // 확인용
})();
