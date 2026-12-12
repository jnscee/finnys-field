// 저택 실내 다듬기 (model.js의 배치는 그대로 두고, 불러온 뒤에 고친다).
// 1) 서로 겹친 가구는 작은 쪽을 같은 방의 빈 벽으로 옮긴다. 옮길 자리가 없는 작은 소품은 뺀다.
// 2) 벽에 붙어야 할 가구(책장·장식장·옷장·시계·거울 등)가 방 한가운데 떠 있으면 가까운 빈 벽으로 옮긴다.
(() => {
  'use strict';
  const F = window.FarmModel; if (!F) return;
  const WALL = new Set(['books', 'libraryCase', 'displayHutch', 'keyCabinet', 'crockery', 'oakArmoire', 'armoire', 'celadonCabinet',
    'mapCabinet', 'linen', 'linenPress', 'uniformValet', 'potRack', 'spiceChest', 'saddleRack', 'shelf', 'hallClock', 'mirror', 'cheval',
    'mantel', 'gardenRack', 'bootStand', 'guestScreen', 'craneScreen', 'dressingTable', 'sink', 'stove', 'baking', 'sewingMachine']);
  const SMALL = new Set(['fern', 'candle', 'urn', 'bust', 'cloche', 'guestLuggage', 'teaBrazier', 'bootStand', 'keyCabinet', 'gardenRack',
    'globe', 'scoreStand', 'chair', 'trunk', 'books', 'linen', 'mapCabinet', 'dessertCart', 'silverCart', 'tea']);
  const CORRIDOR = /Hall$|Landing$|Vestibule$|crossHall|CrossHall|foyer|Foyer|pictureGallery/;
  const area = b => b.w * b.h;
  const hit = (a, b, m = 0) => a.x < b.x + b.w - m && a.x + a.w > b.x + m && a.y < b.y + b.h - m && a.y + a.h > b.y + m;
  const roomOf = (map, b) => { const cx = b.x + b.w / 2, cy = b.y + b.h / 2; return (map.rooms || []).find(r => cx >= r.x && cx < r.x + r.w && cy >= r.y && cy < r.y + r.h); };
  const gap = (a, b) => Math.hypot(Math.max(0, b.x - (a.x + a.w), a.x - (b.x + b.w)), Math.max(0, b.y - (a.y + a.h), a.y - (b.y + b.h)));
  const log = (window.ManorPolish = { moved: [], removed: [], cleared: [], resized: [] });
  // 맵 편집기에서 고친 층: 저장된 배치(브라우저 초안 → manor-layout.js 순서)를 그대로 쓰고, 아래의 자동 정리는 하지 않는다.
  let draft = null; try { draft = JSON.parse(localStorage.getItem('finny-manor-layout') || 'null'); } catch (_) {}
  // 지도마다 저장소 배치 위에 브라우저 초안을 덮는다. original:true는 '처음 배치로 되돌림'이다.
  const LAYOUT = window.ManorLayoutActive = {};
  const floorClutter=new Set(['fern', 'candle', 'urn', 'bust', 'cloche', 'guestLuggage', 'teaBrazier', 'globe', 'scoreStand', 'dessertCart', 'silverCart', 'hallClock', 'mirror', 'cheval', 'potRack']);
  const keepFurniture=o=>!o.decor&&!floorClutter.has(o.kind);
  for(const src of [window.MANOR_LAYOUT,draft])for(const [id,v] of Object.entries(src||{})){
    if(!v)continue;
    if(v.original){LAYOUT[id]={original:true};continue;}
    const adjusted=F.MAPS[id]?.interior && src===draft && v.decorRevision!==1
      ? {...v,props:[],art:[],furniture:v.furniture?.filter(keepFurniture)} : v;
    const {furniture,...fields}=adjusted;
    LAYOUT[id]={...(LAYOUT[id]||{}),...fields,...(furniture?{furniture}:{})};
  }
  for(const [id,map] of Object.entries(F.MAPS)){
    if(!map.interior)continue;
    const saved=LAYOUT[id];
    if(Array.isArray(saved?.furniture)){
      map.solids=map.solids.filter(o=>!o.furnitureBase).concat(saved.furniture.map(o=>({...o,furnitureBase:{...o.furnitureBase}})));
      map.edited=true;
    }else{
      map.solids=map.solids.filter(keepFurniture);
    }
  }

  function furniture(map) { return (map.solids || []).filter(o => o.furnitureBase); }
  function wallGap(map, base) { let g = 99; for (const w of map.solids) if (w.kind === 'wall') g = Math.min(g, gap(base, w)); return g; }

  // 피스를 (dx,dy)만큼 옮겼을 때 괜찮은지
  function fits(map, piece, dx, dy, room) {
    const b = piece.furnitureBase, nb = { x: b.x + dx, y: b.y + dy, w: b.w, h: b.h }, nf = { x: piece.x + dx, y: piece.y + dy, w: piece.w, h: piece.h };
    if (nb.x < room.x - .05 || nb.x + nb.w > room.x + room.w + .05 || nb.y < room.y - 1.6 || nb.y + nb.h > room.y + room.h + .05) return false;
    for (const o of map.solids) {
      if (o === piece) continue;
      if (o.furnitureBase ? hit(nb, o.furnitureBase, .06) : hit(nf, o, .04)) return false;
    }
    if ((map.portals || []).some(p => hit(nf, { x: p.x - 1, y: p.y - 1, w: p.w + 2, h: p.h + 2 }))) return false;
    if ((map.objects || []).some(o => o.kind !== 'npc' && o.x > nf.x - .5 && o.x < nf.x + nf.w + .5 && o.y > nf.y - .5 && o.y < nf.y + nf.h + .8)) return false;
    // 문 앞(방 가장자리에서 바깥으로 이어지는 빈칸)을 막지 않는다
    const T = F.TILE, cx = (nf.x + nf.w / 2) * T;
    for (const [sx, sy] of [[nf.x - .6, nf.y + nf.h / 2], [nf.x + nf.w + .6, nf.y + nf.h / 2], [nf.x + nf.w / 2, nf.y + nf.h + .7]]) {
      const outside = sx < room.x || sx > room.x + room.w || sy > room.y + room.h;
      if (outside && F.canStand(map.id, sx * T, sy * T, 9)) return false;
    }
    return cx > 0;
  }
  function apply(piece, dx, dy) { piece.x += dx; piece.y += dy; piece.furnitureBase.x += dx; piece.furnitureBase.y += dy; piece.facing = 'down'; }
  // 같은 방의 위쪽 벽(뒷벽)을 따라 빈자리를 찾는다. 가까운 곳부터.
  function relocate(map, piece) {
    const b = piece.furnitureBase, room = roomOf(map, b); if (!room || CORRIDOR.test(room.id)) return false;
    const spots = [];
    for (const w of map.solids) {
      if (w.kind !== 'wall' || w.w < b.w) continue;
      const top = w.y + w.h + .02;
      if (top < room.y - .3 || top > room.y + room.h * .5) continue;
      const x0 = Math.max(room.x + .1, w.x), x1 = Math.min(room.x + room.w - .1, w.x + w.w) - b.w;
      for (let x = x0; x <= x1; x += .2) spots.push([x - b.x, top - b.y]);
    }
    spots.sort((p, q) => Math.hypot(...p) - Math.hypot(...q));
    for (const [dx, dy] of spots) if (fits(map, piece, dx, dy, room)) { apply(piece, dx, dy); return true; }
    return false;
  }
  // 겹친 만큼만 옆(또는 앞)으로 밀어 본다
  function nudge(map, piece, other) {
    const b = piece.furnitureBase, o = other.furnitureBase, room = roomOf(map, b); if (!room) return false;
    const left = o.x - (b.x + b.w) - .04, right = o.x + o.w - b.x + .04, down = o.y + o.h - b.y + .04;
    for (const [dx, dy] of [[left, 0], [right, 0], [0, down]].sort((p, q) => Math.hypot(...p) - Math.hypot(...q)))
      if (Math.hypot(dx, dy) < 1.2 && fits(map, piece, dx, dy, room)) { apply(piece, dx, dy); return true; }
    return false;
  }
  function remove(map, piece, why) { map.solids.splice(map.solids.indexOf(piece), 1); log.removed.push(`${map.id}:${piece.kind} (${why})`); }

  // 0) 같은 가구는 같은 크기로: 종류·방향마다 기준 폭을 하나로 정해 모든 층에 맞춘다.
  //    기준은 북관(손님용 층)의 가구 그림 폭. 북관에 없으면 그 가구 가운데 가장 큰 폭.
  //    벽 가구는 윗변(벽에 닿은 쪽)을, 나머지는 앞쪽 바닥 가운데를 그대로 두고 그림 크기만 바꾼다.
  const NORTH = new Set(['grandHall', 'upperGallery', 'staffGallery']);
  const VARIES = new Set(['bed', 'shelf', 'trunk', 'formalTable', 'counter', 'tub', 'stairs']);   // 원래 크기가 여러 가지인 가구
  const orient = o => (o.facing === 'left' || o.facing === 'right') ? 'side' : 'front';
  const all = [];
  for (const m of Object.values(F.MAPS)) if (m.interior && !m.edited) for (const o of m.solids || []) if (o.furnitureBase && !VARIES.has(o.kind)) all.push([m, o]);
  const target = {};
  for (const [m, o] of all) {
    const k = o.kind + ':' + orient(o), w = o.furnitureBase.w, t = target[k] || (target[k] = { north: 0, any: 0 });
    if (NORTH.has(m.id) && o.fitted) t.north = Math.max(t.north, w);
    if (o.fitted) t.any = Math.max(t.any, w);
  }
  // 나란히 붙여 놓은 같은 가구 줄(서고의 책장 등)은 크기를 바꾸면 서로 겹치므로 그대로 둔다.
  const inRow = (m, o) => (m.solids || []).some(q => q !== o && q.kind === o.kind && q.furnitureBase && Math.abs(q.furnitureBase.y - o.furnitureBase.y) < .15 &&
    Math.max(q.furnitureBase.x - (o.furnitureBase.x + o.furnitureBase.w), o.furnitureBase.x - (q.furnitureBase.x + q.furnitureBase.w)) < .35);
  const rows = new Set(all.filter(([m, o]) => inRow(m, o)).map(([, o]) => o));
  for (const [m, o] of all) {
    if (rows.has(o)) continue;
    const t = target[o.kind + ':' + orient(o)], want = t && (t.north || t.any); if (!want) continue;
    const b = o.furnitureBase, k = want / b.w; if (Math.abs(k - 1) < .03) continue;
    const wall = WALL.has(o.kind) && orient(o) === 'front';
    const ax = b.x + b.w / 2, ay = wall ? b.y : b.y + b.h;
    // 그림 크기만 바꾸고, 부딪히는 발판은 그대로 둔다(통로·대화 자리·손님 동선이 바뀌지 않도록).
    b.w *= k; b.h *= k; b.x = ax - b.w / 2; b.y = wall ? ay : ay - b.h;
    log.resized.push(`${m.id}:${o.kind} ×${k.toFixed(2)}`);
  }

  for (const map of Object.values(F.MAPS)) {
    if (!map.interior || map.edited) continue;
    // 1) 겹침
    for (let pass = 0; pass < 3; pass++) {
      const list = furniture(map);
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j];
        if (!map.solids.includes(a) || !map.solids.includes(b) || !hit(a.furnitureBase, b.furnitureBase, .2)) continue;
        const mover = area(a.furnitureBase) <= area(b.furnitureBase) ? a : b;
        if (nudge(map, mover, mover === a ? b : a)) log.moved.push(`${map.id}:${mover.kind} (살짝 밀기)`);
        else if (relocate(map, mover)) log.moved.push(`${map.id}:${mover.kind} (겹침)`);
        else if (SMALL.has(mover.kind)) remove(map, mover, '겹침');
      }
    }
    // 2) 떠 있는 벽 가구
    for (const p of furniture(map)) {
      if (!WALL.has(p.kind)) continue;
      const room = roomOf(map, p.furnitureBase); if (!room || CORRIDOR.test(room.id)) continue;
      if (wallGap(map, p.furnitureBase) <= .9) continue;
      if (relocate(map, p)) log.moved.push(`${map.id}:${p.kind} (벽으로)`);
      else if (SMALL.has(p.kind)) remove(map, p, '떠 있음');
    }
  }


  // 3) 문 앞 비우기: 벽이 끊긴 출입구와 계단·현관 앞 1.3칸에 그림이 걸친 가구를 옆으로 비키거나, 작은 소품이면 뺀다.
  function doorZones(map) {
    const W = (map.solids || []).filter(o => o.kind === 'wall'), out = [];
    for (const a of W) for (const b of W) {
      if (a === b) continue;
      if (a.w > a.h && b.w > b.h && Math.abs(a.y - b.y) < .2 && Math.abs(a.h - b.h) < .6) { const g = b.x - (a.x + a.w); if (g > .6 && g < 3.2) out.push({ x: a.x + a.w + .1, y: Math.min(a.y, b.y) - 1.3, w: g - .2, h: Math.max(a.h, b.h) + 2.6 }); }
      if (a.h > a.w && b.h > b.w && Math.abs(a.x - b.x) < .2 && Math.abs(a.w - b.w) < .6) { const g = b.y - (a.y + a.h); if (g > .6 && g < 3.2) out.push({ x: Math.min(a.x, b.x) - 1.3, y: a.y + a.h + .1, w: Math.max(a.w, b.w) + 2.6, h: g - .2 }); }
    }
    for (const p of map.portals || []) out.push({ x: p.x + .1, y: p.y - .8, w: p.w - .2, h: p.h + 1.6 });
    return out.filter(z => F.canStand(map.id, (z.x + z.w / 2) * T, (z.y + z.h / 2) * T, 6) || true);
  }
  const T = F.TILE;
  log.doors = {};
  for (const map of Object.values(F.MAPS)) {
    if (!map.interior || map.edited) continue;
    const zones = doorZones(map); log.doors[map.id] = zones;
    for (const piece of furniture(map)) {
      const z = zones.find(z => hit(piece.furnitureBase, z, .12)); if (!z) continue;
      const b = piece.furnitureBase, room = roomOf(map, b);
      const shifts = room ? [z.x - (b.x + b.w) - .05, z.x + z.w - b.x + .05].map(dx => [dx, 0]).concat([[0, z.y - (b.y + b.h) - .05], [0, z.y + z.h - b.y + .05]]) : [];
      const ok = shifts.sort((p, q) => Math.hypot(...p) - Math.hypot(...q)).find(([dx, dy]) => Math.hypot(dx, dy) < 2.2 && fits(map, piece, dx, dy, room) && !zones.some(o => hit({ x: b.x + dx, y: b.y + dy, w: b.w, h: b.h }, o, .12)));
      if (ok) { apply(piece, ok[0], ok[1]); log.moved.push(`${map.id}:${piece.kind} (문 앞)`); }
      else if ((() => {   // 짧게 위아래로만 비켜 본다(다른 가구·벽과 겹치지 않으면)
        for (const dy of [-.3, -.45, -.6, .3, .45]) {
          const nb = { x: b.x, y: b.y + dy, w: b.w, h: b.h }, nf = { x: piece.x, y: piece.y + dy, w: piece.w, h: piece.h };
          if (zones.some(o => hit(nb, o, .12))) continue;
          if (map.solids.some(o => o !== piece && (o.furnitureBase ? hit(nb, o.furnitureBase, .06) : hit(nf, o, .04)))) continue;
          apply(piece, 0, dy); return true;
        }
        return false;
      })()) log.moved.push(`${map.id}:${piece.kind} (문 앞 · 조금)`);
      else if (relocate(map, piece) && !zones.some(o => hit(piece.furnitureBase, o, .12))) log.moved.push(`${map.id}:${piece.kind} (문 앞→벽)`);
      else if (SMALL.has(piece.kind) || ['bench', 'cheval', 'mangle', 'spiceChest', 'cloche', 'silverCart', 'urn', 'fern'].includes(piece.kind)) remove(map, piece, '문 앞');
    }
  }
  // 4) 의자·소파를 탁자 가까이: 옆 의자는 탁자 옆에 바짝(간격 0.05칸), 뒤쪽 소파는 0.2칸, 앞쪽 소파는 0.8칸 간격으로 당긴다.
  const TABLES = new Set(['tea', 'marbleTea', 'table']), SIDE = new Set(['chair', 'salonChair', 'diningChair']);
  const SEAT = /Sofa$|Seat$|^sofa$|^divan$|^chaise$/;
  for (const map of Object.values(F.MAPS)) {
    if (!map.interior || map.edited) continue;
    const zones = log.doors[map.id] || [], tabs = furniture(map).filter(o => TABLES.has(o.kind));
    const tryMove = (piece, dx, dy, ignore) => {
      const b = piece.furnitureBase, nb = { x: b.x + dx, y: b.y + dy, w: b.w, h: b.h }, nf = { x: piece.x + dx, y: piece.y + dy, w: piece.w, h: piece.h };
      if (zones.some(z => hit(nb, z, .12))) return false;
      if ((map.objects || []).some(o => o.kind !== 'npc' && o.x > nf.x - .35 && o.x < nf.x + nf.w + .35 && o.y > nf.y - .35 && o.y < nf.y + nf.h + .35)) return false;   // 말 거는 자리(휴식 소파 등)
      if (map.solids.some(o => o !== piece && o !== ignore && (o.furnitureBase ? hit(nb, o.furnitureBase, .06) : hit(nf, o, .02)))) return false;
      piece.x += dx; piece.y += dy; b.x += dx; b.y += dy; return true;
    };
    for (const c of furniture(map)) {
      const b = c.furnitureBase, cx = b.x + b.w / 2, cy = b.y + b.h;
      if (SIDE.has(c.kind)) {
        let best = null;
        for (const t of tabs) { const tb = t.furnitureBase, ty = tb.y + tb.h; if (Math.abs(ty - cy) > .8) continue;
          const gap = cx < tb.x + tb.w / 2 ? tb.x - (b.x + b.w) : b.x - (tb.x + tb.w); if (gap > .1 && gap < 1.6 && (!best || gap < best.gap)) best = { gap, t, left: cx < tb.x + tb.w / 2 }; }
        if (best && tryMove(c, (best.left ? 1 : -1) * (best.gap - .05), 0, best.t)) log.moved.push(`${map.id}:${c.kind} (탁자 옆으로)`);
      } else if (SEAT.test(c.kind)) {
        let best = null;
        for (const t of tabs) { const tb = t.furnitureBase; if (Math.abs((tb.x + tb.w / 2) - cx) > Math.max(b.w, tb.w) * .5) continue;
          const above = cy <= tb.y + tb.h / 2, gap = above ? tb.y - (b.y + b.h) : b.y - (tb.y + tb.h); if (gap > .3 && gap < 2.2 && (!best || gap < best.gap)) best = { gap, t, above }; }
        const keep = best?.above ? .2 : .8;   // 탁자 앞쪽은 말 거는 자리(꽃병 등)가 있어 조금 띄운다
        if (best && best.gap > keep && tryMove(c, 0, (best.above ? 1 : -1) * (best.gap - keep), best.t)) log.moved.push(`${map.id}:${c.kind} (탁자 쪽으로)`);
      }
    }
  }
  window.ManorPolish.inDoor = (mapId, b) => (log.doors[mapId] || []).some(z => hit(b, z, .05));

  // 방 안의 작은 방(주방 속 세탁실처럼 방 범위 안에 통째로 들어 있는 방)에 사람이 서지 않도록,
  // 그 방만의 바닥에서 가장 가까운 자리를 돌려준다. life.js·guests.js가 쓴다.
  F.ownFloor = (mapId, roomId, x, y) => {
    const map = F.MAPS[mapId], room = map?.rooms?.find(r => r.id === roomId); if (!room) return { x, y };
    const inner = map.rooms.filter(r => r !== room && r.x >= room.x - .05 && r.y >= room.y - .05 && r.x + r.w <= room.x + room.w + .05 && r.y + r.h <= room.y + room.h + .05);
    const things = (map.objects || []).filter(o => o.kind !== 'npc');
    // 작은 방에서 0.8칸, 긴의자·꽃병 같은 말 거는 물건에서 1.1칸 떨어진 자리
    const nested = (px, py) => inner.some(r => px > r.x - .8 && px < r.x + r.w + .8 && py > r.y - .8 && py < r.y + r.h + .8) || things.some(o => Math.hypot(o.x - px, o.y - py) < 1.1);
    if (!nested(x, y)) return { x, y };
    let best = null, bd = 1e9;
    for (let py = room.y + .5; py < room.y + room.h - .3; py += .25) for (let px = room.x + .5; px < room.x + room.w - .3; px += .25) {
      if (nested(px, py) || !F.canStand(mapId, px * T, py * T, 10)) continue;
      const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = { x: px, y: py }; }
    }
    return best || { x, y };
  };
})();
