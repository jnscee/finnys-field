/* 나무 베기: 뒷숲의 나무를 피니안의 힘으로 쓰러뜨린다(스타듀밸리처럼 세 번 치면 넘어가고, 그루터기는 이레 뒤에 다시 나무가 된다). */
(function () {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G) return;
  const { num, rec, ensure, hash } = G._, T = 48, REGROW = 7, HITS = 3;
  const ORIGINAL = {};   // 지도별로 처음의 나무 목록을 기억해 둔다
  for (const [mapId, m] of Object.entries(F.MAPS)) {
    const list = (m.solids || []).filter(r => (r.kind === 'tree' || r.kind === 'boundaryTree') && r.w < 2 && r.h < 2);
    // Keep the original save indices even after a boundary tree becomes scenery.
    list.forEach((r,i)=>{if(r.kind==='tree')r.chopId=mapId+':tree'+i;});
    if(list.length)ORIGINAL[mapId]=list.filter(r=>r.chopId);
  }
  // 뒤뜰 장식 나무(renderer-b.js에 그려지는 자리): 베면 다시 자라지 않고, 그루터기는 한 번 더 치면 뽑힌다.
  // 가운데 길(x 20.7)을 축으로 좌우가 마주 보게 심는다. 번호는 저장된 벌목 기록과 이어지므로 뒤에만 더한다.
  const GARDEN = [[2.6, 26.7], [14.8, 27], [16.5, 26.6], [24.9, 26.6], [26.6, 27], [37.3, 26.6], [38.8, 26.7], [1.6, 40.3], [4.1, 40.6], [17.9, 40.4], [36.8, 40.5], [38.4, 40.3], [4.1, 26.6]]
    .map(([x, y], i) => ({ chopId: 'garden:deco' + i, deco: [x, y], x: x - .5, y: y - 1, w: 1, h: 1, garden: true }));
  const seasonal = F.MAPS.garden.solids.filter(r => r.kind === 'orchardTree');
  const seen = new Set();
  for (const r of seasonal) {
    const position = `${r.x.toFixed(2)},${r.y.toFixed(2)}`;
    const name = r.seasonalId || position;
    let id = 'garden:seasonal:' + name;
    for (let n = 1; seen.has(id); n++) id = `garden:seasonal:${name}:${position}:${n}`;
    seen.add(id);
    r.chopId = id;
  }
  ORIGINAL.garden = (ORIGINAL.garden || []).concat(GARDEN, seasonal);
  const permanent = id => id.startsWith('garden:deco') || id.startsWith('garden:seasonal:');
  const downDeco = new Set();
  const state = s => { const c = ensure(s); if (!rec(c.chop)) c.chop = {}; if (!rec(c.chop.cut)) c.chop.cut = {}; if (!rec(c.chop.hits)) c.chop.hits = {}; return c.chop; };
  const isDown = (s, id) => { const d = state(s).cut[id]; return num(d) > 0 && (permanent(id) || s.day < num(d) + REGROW); };
  // 숲의 나무는 다시 자라므로, 이번에 벤 그루터기를 뽑은 경우에만 '뽑힘'으로 본다.
  const pulled = (s, id) => { const p = state(s).pulled?.[id]; return !!p && (permanent(id) || num(p) >= num(state(s).cut[id])); };
  // 쓰러진 나무는 지나다닐 수 있게 지도에서 빼고, 다시 자라면 되돌린다.
  function sync(s) {
    for (const [mapId, list] of Object.entries(ORIGINAL)) {
      const m = F.MAPS[mapId];
      // Two save slots can have the same number of trees but different IDs.
      if (!list.some(r => !r.garden && m.solids.includes(r) === isDown(s, r.chopId))) continue;
      m.solids = m.solids.filter(r => !r.chopId);
      for (const r of list) if (!r.garden && !isDown(s, r.chopId)) m.solids.push(r);
      F.invalidateCollision(mapId);
      window.GardenScene?.reset(mapId);
    }
    let changed = false;
    for (const r of GARDEN) { const k = r.deco.join(','), down = isDown(s, r.chopId); if (down !== downDeco.has(k)) { changed = true; down ? downDeco.add(k) : downDeco.delete(k); } }
    if (changed) window.GardenScene?.reset('garden');
  }
  function facing(s, px, py) {
    sync(s);
    return (ORIGINAL[s.mapId] || []).find(r => (!isDown(s, r.chopId) || !pulled(s, r.chopId)) && px > (r.x - .4) * T && px < (r.x + r.w + .4) * T && py > (r.y - .4) * T && py < (r.y + r.h + .6) * T) || null;
  }
  function hit(s, tree) {
    const st = state(s), id = tree.chopId;
    if (isDown(s, id)) {   // 그루터기 뽑기: 피니안은 힘이 세서 뿌리째 뽑는다
      if (pulled(s, id)) return { ok: false, text: '이미 뽑은 그루터기입니다.' };
      if (!F.payRP(s, F.HEAVY_RP)) return { ok: false, text: '그루터기를 뽑을 기력이 부족합니다.' };
      if (!rec(st.pulled)) st.pulled = {}; st.pulled[id] = s.day; (F.stow || F.addItem)(s, 'timber', 2); F.save(s);
      return { ok: true, fell: true, text: permanent(id) ? '그루터기를 뿌리째 뽑았습니다! 목재 2개 · 이 자리는 깨끗해졌습니다.' : `그루터기를 뿌리째 뽑았습니다! 목재 2개 · ${REGROW}일쯤 뒤에 새 나무가 자랍니다.` };
    }
    if (!F.payRP(s, F.HEAVY_RP)) return { ok: false, text: '나무를 밀 기력이 부족합니다.' };
    const n = (st.hits[id]?.day === s.day ? num(st.hits[id].n) : 0) + 1;
    const need = Math.max(HITS, F.clearHits(s, 9));   // 처음에는 아홉 번, 장갑·숙련이 오르면 세 번까지 준다
    if (n < need) { st.hits[id] = { day: s.day, n }; F.save(s); return { ok: true, text: `${n === 1 ? '나무를 힘껏 밀었습니다. 뿌리가 흔들립니다.' : n >= need - 1 ? '조금만 더 밀면 넘어갈 것 같습니다.' : '나무가 조금씩 기울고 있습니다.'} (${n}/${need})` }; }
    delete st.hits[id]; st.cut[id] = s.day; sync(s);
    const got = { timber: 8 }; const r = hash(s.day, id) % 100;
    if (r < 25) got.mushroom = 2; else if (r < 40) got.apple_sapling = 1;
    const names = []; for (const [item, k] of Object.entries(got)) if (F.ITEMS[item] && (F.stow || F.addItem)(s, item, k)) names.push(`${F.ITEMS[item].name} ${k}개`);
    s.stats.gathered = num(s.stats.gathered) + 8; F.gainSkill?.(s, 'foraging', 12); F.save(s);
    return { ok: true, fell: true, text: permanent(id) ? `나무가 쓰러졌습니다! ${names.join(', ')} · 그루터기는 한 번 더 치면 뽑힙니다.` : `나무가 쓰러졌습니다! ${names.join(', ')} · 그루터기는 한 번 더 치면 뽑히고, ${REGROW}일 뒤에 다시 자랍니다.` };
  }
  G.extend({
    ensure(c) { if (!rec(c.chop)) c.chop = { cut: {}, hits: {} }; },
    sleep(s) { sync(s); },
    // 그루터기를 그린다.
    layers(s, map) {
      sync(s);
      return (ORIGINAL[map.id] || []).filter(r => isDown(s, r.chopId) && !pulled(s, r.chopId)).map(r => {
        const x = (r.x + r.w / 2) * T, y = (r.y + r.h * (permanent(r.chopId) ? 1 : .8)) * T;
        const days = s.day - state(s).cut[r.chopId];
        // Garden stumps stay until pulled. Only woodland stumps sprout.
        const frame = permanent(r.chopId) ? 0 : Math.min(3, Math.floor(days * 4 / REGROW));
        return { x, y, draw: (g, renderer) => {
          if (!renderer?.art?.stumps) return;
          g.save(); g.imageSmoothingEnabled=false;
          g.fillStyle = '#2019275c'; g.beginPath(); g.ellipse(x,y+2,24,6,0,0,2*Math.PI); g.fill();
          g.drawImage(renderer.art.stumps,frame*256,0,256,256,x-30,y-49,60,60);
          g.restore();
        } };
      });
    }
  });
  window.GardenChop = { facing, hit, sync, isDown, gardenTrees: () => GARDEN.filter(r => !downDeco.has(r.deco.join(','))) };
})();
