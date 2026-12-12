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
  const log = (window.ManorPolish = { moved: [], removed: [], cleared: [] });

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
  function remove(map, piece, why) { map.solids.splice(map.solids.indexOf(piece), 1); log.removed.push(`${map.id}:${piece.kind} (${why})`); }

  for (const map of Object.values(F.MAPS)) {
    if (!map.interior) continue;
    // 1) 겹침
    for (let pass = 0; pass < 3; pass++) {
      const list = furniture(map);
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j];
        if (!map.solids.includes(a) || !map.solids.includes(b) || !hit(a.furnitureBase, b.furnitureBase, .2)) continue;
        const mover = area(a.furnitureBase) <= area(b.furnitureBase) ? a : b;
        if (relocate(map, mover)) log.moved.push(`${map.id}:${mover.kind} (겹침)`);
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

})();
