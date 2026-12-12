// 저택 맵 편집기: 주소 끝에 ?edit 를 붙이면 켜진다(예: index.html?edit).
// 지금 있는 층의 가구·소품·액자를 고르고, 끌어서 옮기고, 돌리고, 복제하고, 지우고, 새로 놓는다.
// 고친 내용은 브라우저에 바로 저장되고(새로고침해도 유지), '내보내기'로 manor-layout.js를 받아 저장소에 올리면 모두에게 적용된다.
(() => {
  'use strict';
  if (!/[?&]edit\b/.test(location.search)) return;
  const F = window.FarmModel, T = F.TILE, KEY = 'finny-manor-layout';
  const D = () => window.ManorDecor, scene = () => window.GardenScene;
  const FACINGS = ['down', 'left', 'right', 'up'];
  const NAMES = { fern: '화분', candle: '촛대', urn: '꽃병 받침', bust: '흉상', hallClock: '괘종시계', mirror: '벽거울', cheval: '전신 거울', chair: '의자', diningChair: '식당 의자',
    salonChair: '응접 의자', sofa: '소파', emeraldSofa: '초록 소파', giltSofa: '금장 소파', bench: '벤치', marbleTea: '대리석 찻상', tea: '찻상', table: '작은 탁자', dessertCart: '디저트 카트',
    cloche: '은쟁반 카트', silverCart: '은식기 카트', books: '책장', libraryCase: '서고 책장', armoire: '옷장', displayHutch: '장식장', linen: '침구장', linenPress: '다림 압착장',
    potRack: '냄비걸이', spiceChest: '양념장', sink: '개수대', stove: '화덕', crockery: '그릇장', baking: '제빵대', prepIsland: '조리대', mangle: '탈수기', tub: '욕조', basin: '세면대',
    gardenRack: '정원 도구걸이', keyCabinet: '열쇠장', bootStand: '장화걸이', guestScreen: '병풍', craneScreen: '학 병풍', formalTable: '연회 식탁', grandPiano: '그랜드 피아노',
    harp: '하프', cello: '첼로', scoreStand: '악보대', desk: '책상', earlDesk: '백작 책상', globe: '지구본', mantel: '벽난로', teaBrazier: '찻물 화로', guestLuggage: '트렁크',
    crestChest: '문장 함', dressingTable: '화장대', sewingMachine: '재봉틀', bed: '침대', canopyBed: '닫집 침대', shelf: '선반', trunk: '함', desk2: '책상', vivarium: '사육장',
    crate: '채소 상자', sack: '밀가루 자루', basket: '빨래 바구니', barrel: '나무통', bucket: '양동이', stool: '발받침', hatboxes: '모자 상자', towels: '수건 더미', boots: '장화',
    broom: '빗자루', music: '악보 더미', sideLamp: '램프 탁자', umbrella: '우산꽂이', firewood: '장작 바구니', sewing: '반짇고리',
    chessTable:'체스판 탁자', toyCabinet:'장난감 진열장', letterTable:'편지 탁자', armor:'장식 갑옷',
    pottedTools:'화분과 정원 도구', stripedCrate:'줄무늬 상자', brokenChina:'깨진 그릇 상자', snakeBasket:'뱀 바구니',
    catBasket:'검은 고양이 바구니', silverware:'은식기 세트', silverCandles:'은 촛대', cueRack:'당구 큐 거치대',
    rockingHorse:'흔들목마', studyGlobe:'서재 지구본', ledgers:'장부 더미', toySoldiers:'장난감 병정', billiards:'당구대' };
  const ART = {0:'풍경화',1:'초상화',2:'벽 촛대',3:'벽거울',10:'선대 백작 부부 초상화',11:'다트판',12:'문장 깃발',13:'방패와 장식 검'};
  const name = k => NAMES[k] || k;
  const josa = (w, a, b) => { const c = String(w).charCodeAt(String(w).length - 1) - 0xac00; return w + (c >= 0 && c <= 11171 && c % 28 ? a : b); };

  /* ---------- 저장 ---------- */
  const draft = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (_) { return {}; } })();
  const clean = o => { const c = { ...o, furnitureBase: { ...o.furnitureBase } }; for (const k of Object.keys(c)) if (typeof c[k] === 'function') delete c[k]; return c; };
  function save(mapId) {
    const map = F.MAPS[mapId], d = D()?.decorate(mapId) || { props: [], art: [] };
    draft[mapId] = { furniture: map.solids.filter(o => o.furnitureBase).map(clean), props: d.props.map(p => ({ ...p })), art: d.art.map(a => ({ ...a })) };
    map.edited = true;
    try { localStorage.setItem(KEY, JSON.stringify(draft)); } catch (e) { say('브라우저에 저장하지 못했습니다: ' + e.message); }
    scene()?.reset(mapId); status();
  }

  /* ---------- 화면 ---------- */
  const css = `#medit{position:fixed;left:12px;top:12px;z-index:9999;width:268px;max-height:calc(100vh - 24px);overflow:auto;background:#fffaf0;border:2px solid #5b4a35;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.25);font:13px/1.45 'Noto Sans KR',sans-serif;color:#3d2f22;padding:10px 12px}
#medit h3{margin:0 0 6px;font-size:15px;color:#173a33}#medit .row{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}#medit button,#medit select{font:inherit;border:1px solid #b9a57c;background:#f6ead0;border-radius:8px;padding:3px 8px;cursor:pointer}
#medit button.on{background:#2f8572;color:#fff;border-color:#2f8572}#medit button.warn{background:#f3d6cf}#medit .sel{background:#f1e6cc;border-radius:8px;padding:6px 8px;margin:6px 0}#medit small{color:#8a6c48}
#medit .msg{color:#2f6b4a;min-height:1.4em}#medit hr{border:0;border-top:1px dashed #d8c39a;margin:8px 0}#meditOverlay{position:fixed;pointer-events:none;z-index:9998}`;
  const style = document.createElement('style'); style.textContent = css; document.head.append(style);
  const panel = document.createElement('div'); panel.id = 'medit';
  panel.innerHTML = `<h3>🛠 저택 맵 편집기 <button id="meFold" style="float:right;padding:0 7px">접기</button></h3><div id="meBody"><div id="meMap"></div>
    <div class="row"><button id="meOn" class="on">편집 중</button><select id="meGo"></select></div>
    <div class="sel" id="meSel"><small>가구나 소품을 클릭해서 고르세요. 끌면 옮겨집니다.</small></div>
    <div class="row"><button id="meRot" title="R">돌리기 (R)</button><button id="meDup" title="D">복제 (D)</button><button id="meDel" class="warn" title="Delete">지우기 (Del)</button></div>
    <div class="row"><button id="meSmall" title="[">작게 ([)</button><button id="meBig" title="]">크게 (])</button><button id="meSolid">부딪힘</button></div>
    <small>방향키로 0.1칸씩, Shift를 누르면 0.5칸씩 움직입니다.</small><hr>
    <div class="row"><select id="mePal" style="flex:1"></select><button id="mePut">놓기</button></div>
    <small>목록에서 고르고 '놓기'를 누른 뒤 바닥을 클릭하세요.</small><hr>
    <div class="row"><button id="meAll">층 전체 보기</button><button id="meFoot">부딪힘 영역 보기</button><button id="meRoute">동선 검사</button></div>
    <div class="row"><button id="meExport">내보내기</button><button id="meImport">불러오기</button><button id="meReset" class="warn">이 층 되돌리기</button></div>
    <div class="msg" id="meMsg"></div><small id="meCount"></small></div>`;
  panel.style.display = 'none'; document.body.append(panel);
  const $ = id => panel.querySelector('#' + id), say = t => { $('meMsg').textContent = t; };
  const overlay = document.createElement('canvas'); overlay.id = 'meditOverlay'; document.body.append(overlay);

  let on = true, sel = null, drag = null, placing = null, showFoot = false, unreachable = [];
  const curMap = () => scene()?.map?.(), R = () => scene()?.renderer;
  function interiorMaps() { return Object.entries(F.MAPS).filter(([, m]) => m.interior); }
  function fillLists() {
    $('meGo').innerHTML = '<option value="">층 이동…</option>' + interiorMaps().map(([id, m]) => `<option value="${id}">${m.shortName || m.name}</option>`).join('');
    const kinds = [...new Set(interiorMaps().flatMap(([, m]) => m.solids.filter(o => o.furnitureBase).map(o => o.kind)))].sort((a, b) => name(a).localeCompare(name(b), 'ko'));
    $('mePal').innerHTML = `<optgroup label="가구">${kinds.map(k => `<option value="f:${k}">${name(k)}</option>`).join('')}</optgroup>` +
      `<optgroup label="소품">${(D()?.PROP_CELLS || []).map(k => `<option value="p:${k}">${name(k)}</option>`).join('')}</optgroup>` +
      `<optgroup label="벽 장식">${Object.entries(ART).map(([i,n]) => `<option value="a:${i}">${n}</option>`).join('')}</optgroup>`;
  }
  function status() {
    const id = curMap(), m = F.MAPS[id];
    $('meMap').innerHTML = m?.interior ? `<b>${m.shortName || m.name}</b> <small>${draft[id] ? '· 고친 층' : '· 아직 그대로'}</small>` : '<small>저택 안에서 쓸 수 있습니다. 층 이동을 눌러 보세요.</small>';
    $('meCount').textContent = `고친 층 ${Object.keys(draft).length}개 · 브라우저에 자동 저장`;
    if (!sel) { $('meSel').innerHTML = '<small>가구나 소품을 클릭해서 고르세요. 끌면 옮겨집니다.</small>'; return; }
    const label = sel.type === 'furn' ? name(sel.ref.kind) : sel.type === 'prop' ? name(sel.ref.kind) : ART[sel.ref.v < 10 ? sel.ref.v % 4 : sel.ref.v];
    const where = sel.type === 'furn' ? `${sel.ref.furnitureBase.x.toFixed(2)}, ${sel.ref.furnitureBase.y.toFixed(2)}칸 · ${sel.ref.facing || 'down'}${sel.ref.w ? ' · 부딪힘 있음' : ' · 부딪힘 없음'}` : `${(sel.ref.x / T).toFixed(2)}, ${(sel.ref.y / T).toFixed(2)}칸`;
    $('meSel').innerHTML = `<b>${label}</b><br><small>${where}</small>`;
  }

  /* ---------- 고르기 ---------- */
  function boxOf(item) {   // 세상 좌표(px)의 대략적인 그림 영역
    if (item.type === 'furn') { const b = item.ref.furnitureBase, h = Math.max(b.h, b.w * 1.15); return { x: b.x * T, y: (b.y + b.h - h) * T, w: b.w * T, h: h * T }; }
    if (item.type === 'prop') { const h = (D().HEIGHT[item.ref.kind] || 40) * (item.ref.s || 1); return { x: item.ref.x - h * .45, y: item.ref.y - h, w: h * .9, h }; }
    return { x: item.ref.x - 30, y: item.ref.y - 30, w: 60, h: 60 };
  }
  function items(mapId) {
    const m = F.MAPS[mapId], d = D()?.decorate(mapId) || { props: [], art: [] };
    return [...m.solids.filter(o => o.furnitureBase).map(ref => ({ type: 'furn', ref, y: (ref.furnitureBase.y + ref.furnitureBase.h) * T })),
      ...d.props.map(ref => ({ type: 'prop', ref, y: ref.y })), ...d.art.map(ref => ({ type: 'art', ref, y: ref.wy || ref.y }))];
  }
  function pick(wx, wy) {
    const hits = items(curMap()).filter(it => { const b = boxOf(it); return wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h; });
    hits.sort((a, b) => b.y - a.y); return hits[0] || null;
  }
  function move(item, dx, dy) {   // dx,dy: 칸
    if (item.type === 'furn') { const o = item.ref; o.x += dx; o.y += dy; o.furnitureBase.x += dx; o.furnitureBase.y += dy; }
    else { item.ref.x += dx * T; item.ref.y += dy * T; if (item.ref.wy) item.ref.wy += dy * T; if (item.ref.sortY != null) item.ref.sortY += dy * T; }
  }
  const snap = v => Math.round(v * 20) / 20;

  /* ---------- 동작 ---------- */
  function rotate() { if (sel?.type !== 'furn') return; const o = sel.ref; o.facing = FACINGS[(FACINGS.indexOf(o.facing || 'down') + 1) % 4]; save(curMap()); say(`${name(o.kind)}의 방향을 ${{ down: '정면', left: '왼쪽', right: '오른쪽', up: '뒷면' }[o.facing]}으로 바꿨습니다. 그 방향 그림이 없는 가구는 정면으로 보입니다.`); }
  function duplicate() {
    if (!sel) return; const id = curMap();
    if (sel.type === 'furn') { const c = clean(sel.ref); c.x += .6; c.furnitureBase.x += .6; F.MAPS[id].solids.push(c); sel = { type: 'furn', ref: c }; }
    else { const list = sel.type === 'prop' ? D().decorate(id).props : D().decorate(id).art, c = { ...sel.ref, x: sel.ref.x + 30 }; list.push(c); sel = { type: sel.type, ref: c }; }
    save(id); say('복제했습니다.');
  }
  function remove() {
    if (!sel) return; const id = curMap();
    if (sel.type === 'furn') { const s = F.MAPS[id].solids; s.splice(s.indexOf(sel.ref), 1); }
    else { const list = sel.type === 'prop' ? D().decorate(id).props : D().decorate(id).art; list.splice(list.indexOf(sel.ref), 1); }
    sel = null; save(id); say('지웠습니다.');
  }
  function resize(k) {
    if (!sel) return;
    if (sel.type === 'furn') { const o = sel.ref, b = o.furnitureBase, ax = b.x + b.w / 2, ay = b.y + b.h, fx = (o.x - ax) / b.w, fy = (o.y - ay) / b.h, fw = o.w / b.w, fh = o.h / b.h;
      b.w *= k; b.h *= k; b.x = ax - b.w / 2; b.y = ay - b.h; o.x = ax + fx * b.w; o.y = ay + fy * b.h; o.w = fw * b.w; o.h = fh * b.h; }
    else sel.ref.s = (sel.ref.s || 1) * k;
    save(curMap());
  }
  function toggleSolid() {
    if (sel?.type !== 'furn') return; const o = sel.ref;
    if (o.w || o.h) { o._foot = [o.x, o.y, o.w, o.h]; o.w = 0; o.h = 0; say('부딪힘을 껐습니다. 지나갈 수 있습니다.'); }
    else { const b = o.furnitureBase, f = o._foot || [b.x + b.w * .07, b.y + b.h * .15, b.w * .86, b.h * .8]; [o.x, o.y, o.w, o.h] = f; say('부딪힘을 켰습니다.'); }
    save(curMap());
  }
  function template(kind, mapId) {
    const wing = id => ['grandHall', 'upperGallery', 'staffGallery'].includes(id);
    let best = null;
    for (const [id, m] of interiorMaps()) for (const o of m.solids) if (o.kind === kind && o.furnitureBase) { const score = (id === mapId ? 2 : 0) + (wing(id) === wing(mapId) ? 1 : 0) + (o.fitted ? .5 : 0); if (!best || score > best.score) best = { o, score }; }
    return best?.o;
  }
  function place(wx, wy) {
    const id = curMap(), [t, v] = placing.split(':');
    if (t === 'f') { const src = template(v, id); if (!src) return say('본뜰 가구가 없습니다.');
      const c = clean(src), b = c.furnitureBase, dx = wx / T - (b.x + b.w / 2), dy = wy / T - (b.y + b.h);
      c.x += dx; c.y += dy; b.x += dx; b.y += dy; c.facing = 'down'; delete c.decor; F.MAPS[id].solids.push(c); sel = { type: 'furn', ref: c }; }
    else if (t === 'p') { const p = { kind: v, v: 0, x: wx, y: wy, s: 1 }; D().decorate(id).props.push(p); sel = { type: 'prop', ref: p }; }
    else { const a = { x: wx, y: wy, wy: wy + 60, v: +v }; D().decorate(id).art.push(a); sel = { type: 'art', ref: a }; }
    save(id); say(`${josa(t === 'a' ? ART[+v] : name(v), '을', '를')} 놓았습니다.`);
  }
  // 동선 검사: 문과 계단에서 반 칸 단위로 걸어서 닿는 바닥을 찾고, 닿지 못하는 바닥을 빨갛게 표시한다.
  function checkRoutes() {
    const id = curMap(), m = F.MAPS[id], S2 = T / 2, W = m.w * 2, H = m.h * 2, seen = new Uint8Array(W * H), q = [];
    const ok = (x, y) => x >= 0 && y >= 0 && x < W && y < H && F.canStand(id, (x + .5) * S2, (y + .5) * S2, 9);
    for (const p of m.portals || []) for (let yy = p.y; yy <= p.y + p.h; yy += .5) for (let xx = p.x; xx <= p.x + p.w; xx += .5) { const x = Math.floor(xx * 2), y = Math.floor(yy * 2); if (ok(x, y) && !seen[y * W + x]) { seen[y * W + x] = 1; q.push([x, y]); } }
    for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + a, ny = y + b; if (!ok(nx, ny) || seen[ny * W + nx]) continue; seen[ny * W + nx] = 1; q.push([nx, ny]); } }
    unreachable = [];
    for (const r of m.rooms || []) for (let y = Math.floor(r.y * 2); y < (r.y + r.h) * 2; y++) for (let x = Math.floor(r.x * 2); x < (r.x + r.w) * 2; x++) if (ok(x, y) && !seen[y * W + x]) unreachable.push([(x + .5) * S2, (y + .5) * S2]);
    say(unreachable.length ? `문에서 닿지 않는 바닥이 ${unreachable.length}칸(반 칸 단위) 있습니다. 빨간 점을 확인하세요.` : '모든 방 바닥이 문과 계단에서 이어져 있습니다.');
  }
  function exportLayout() {
    const all = { ...(window.MANOR_LAYOUT || {}), ...draft };
    const text = '// 저택 맵 편집기에서 내보낸 배치. index.html이 manor-polish.js보다 먼저 불러온다.\nwindow.MANOR_LAYOUT = ' + JSON.stringify(all) + ';\n';
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/javascript' })); a.download = 'manor-layout.js'; a.click();
    say('manor-layout.js를 내려받았습니다. 저장소에 있는 같은 이름의 파일을 이것으로 바꿔 올리면 모두에게 적용됩니다.');
  }
  function importLayout() {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.js,.json';
    inp.onchange = async () => { const t = await inp.files[0].text(); const json = t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1);
      try { Object.assign(draft, JSON.parse(json)); localStorage.setItem(KEY, JSON.stringify(draft)); say('불러왔습니다. 새로고침하면 적용됩니다.'); location.reload(); } catch (e) { say('파일을 읽지 못했습니다.'); } };
    inp.click();
  }
  function resetMap() { const id = curMap(); if (!draft[id]) return say('이 층은 아직 고치지 않았습니다.'); if (!confirm('이 층에서 고친 내용을 모두 지우고 처음 배치로 되돌릴까요?')) return; delete draft[id]; localStorage.setItem(KEY, JSON.stringify(draft)); location.reload(); }

  /* ---------- 입력: 편집 중에는 게임으로 넘기지 않는다 ---------- */
  const world = () => document.getElementById('world');
  const overWorld = e => { const r = world()?.getBoundingClientRect(); return r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom && !panel.contains(e.target); };
  const blocks = ['#hud', '#toolbar', '#dialogue', '#modal', '.hotbar'];
  const onUi = e => blocks.some(s => e.target.closest?.(s));
  window.addEventListener('pointerdown', e => {
    if (!on || !F.MAPS[curMap()]?.interior || !overWorld(e) || onUi(e)) return;
    e.stopImmediatePropagation(); e.preventDefault();
    const w = R().screenToWorld(e.clientX, e.clientY);
    if (placing) { place(w.x, w.y); placing = null; $('mePut').classList.remove('on'); return; }
    sel = pick(w.x, w.y); status();
    if (sel) drag = { x: w.x, y: w.y, moved: false };
  }, true);
  window.addEventListener('pointermove', e => {
    if (!drag || !sel) return; e.stopImmediatePropagation();
    const w = R().screenToWorld(e.clientX, e.clientY), dx = snap((w.x - drag.x) / T), dy = snap((w.y - drag.y) / T);
    if (!dx && !dy) return; move(sel, dx, dy); drag.x += dx * T; drag.y += dy * T; drag.moved = true; scene()?.reset(curMap()); status();
  }, true);
  window.addEventListener('pointerup', e => { if (drag) { e.stopImmediatePropagation(); if (drag.moved) save(curMap()); drag = null; } }, true);
  window.addEventListener('keydown', e => {
    if (!on || !sel || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    const step = e.shiftKey ? .5 : .1, arrows = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    let used = true;
    if (arrows[e.code]) { move(sel, ...arrows[e.code]); save(curMap()); }
    else if (e.code === 'Delete' || e.code === 'Backspace') remove();
    else if (e.code === 'KeyR') rotate();
    else if (e.code === 'KeyD') duplicate();
    else if (e.code === 'BracketLeft') resize(.95);
    else if (e.code === 'BracketRight') resize(1.05);
    else if (e.code === 'Escape') { sel = null; status(); }
    else used = false;
    if (used) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  $('meOn').onclick = () => { on = !on; $('meOn').classList.toggle('on', on); $('meOn').textContent = on ? '편집 중' : '편집 끔(놀기)'; sel = null; status(); };
  $('meGo').onchange = e => { if (e.target.value) { sel = null; scene()?.go(e.target.value); e.target.value = ''; setTimeout(status, 600); } };
  $('meRot').onclick = rotate; $('meDup').onclick = duplicate; $('meDel').onclick = remove; $('meSmall').onclick = () => resize(.95); $('meBig').onclick = () => resize(1.05); $('meSolid').onclick = toggleSolid;
  $('mePut').onclick = () => { placing = $('mePal').value; $('mePut').classList.add('on'); say('바닥을 클릭하면 놓입니다.'); };
  $('meFoot').onclick = () => { showFoot = !showFoot; $('meFoot').classList.toggle('on', showFoot); };
  $('meFold').onclick = () => { const b = $('meBody'), hide = b.style.display !== 'none'; b.style.display = hide ? 'none' : ''; $('meFold').textContent = hide ? '펴기' : '접기'; };
  // 층 전체 보기: 카메라를 당겨 층 하나가 화면에 다 들어오게 한다(다시 누르면 원래대로).
  $('meAll').onclick = () => { const r = R(); if (!r) return; const all = !r.__fit; r.__fit = all; $('meAll').classList.toggle('on', all);
    if (all) { r.__zoom = r.topDownZoom; r.topDownZoom = function () { return Math.min(this.width / (this.worldWidth || 1), this.height / (this.worldHeight || 1)); }; } else { r.topDownZoom = r.__zoom; delete r.__zoom; } };
  $('meRoute').onclick = checkRoutes; $('meExport').onclick = exportLayout; $('meImport').onclick = importLayout; $('meReset').onclick = resetMap;

  /* ---------- 겹쳐 그리기: 고른 것, 부딪힘 영역, 닿지 않는 바닥 ---------- */
  let lastMap = '';
  function frame() {
    requestAnimationFrame(frame);
    const r = R(), wc = world(); if (!r || !wc) return;
    // 시작 화면에서는 숨기고, 게임에 들어가면 보인다
    const playing = document.getElementById('startScreen')?.classList.contains('hidden') && scene()?.state?.();
    panel.style.display = playing ? '' : 'none'; if (!playing) { overlay.getContext('2d').clearRect(0, 0, overlay.width, overlay.height); return; }
    const id = curMap(); if (id !== lastMap) { lastMap = id; sel = null; unreachable = []; status(); }
    const rect = wc.getBoundingClientRect();
    if (overlay.width !== Math.round(rect.width) || overlay.height !== Math.round(rect.height)) { overlay.width = Math.round(rect.width); overlay.height = Math.round(rect.height); }
    Object.assign(overlay.style, { left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px' });
    const g = overlay.getContext('2d'); g.clearRect(0, 0, overlay.width, overlay.height);
    if (!on || !F.MAPS[id]?.interior) return;
    const k = rect.width / (r.width || rect.width);
    const quad = (x, y, w, h, stroke, fill) => { const p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => { const s = r.worldToScreen(a, b); return [s.x * k, s.y * k]; });
      g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } };
    if (showFoot) for (const o of F.MAPS[id].solids) if (o.furnitureBase && (o.w || o.h)) quad(o.x * T, o.y * T, o.w * T, o.h * T, 'rgba(40,120,220,.9)', 'rgba(40,120,220,.22)');
    for (const [x, y] of unreachable) { const s = r.worldToScreen(x, y); g.fillStyle = 'rgba(220,40,40,.75)'; g.beginPath(); g.arc(s.x * k, s.y * k, 4, 0, Math.PI * 2); g.fill(); }
    if (sel) { const b = boxOf(sel); quad(b.x, b.y, b.w, b.h, '#f2b632'); if (sel.type === 'furn') { const o = sel.ref; if (o.w || o.h) quad(o.x * T, o.y * T, o.w * T, o.h * T, '#2f8572', 'rgba(47,133,114,.25)'); } }
  }
  const boot = setInterval(() => { if (R() && D()) { clearInterval(boot); fillLists(); status(); frame(); say('편집기가 켜졌습니다. 저택 안으로 들어가 가구를 클릭해 보세요.'); } }, 300);
})();
