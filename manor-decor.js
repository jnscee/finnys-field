// 저택 실내 소품: 방의 쓰임에 맞는 작은 물건을 벽과 구석을 따라 촘촘하게 놓고, 벽면에는 액자와 벽등을 건다.
// 길을 막지 않도록 부딪힘은 없고, 문 앞·사람이 서는 방 가운데·가구 자리는 피한다. 그림은 한 번 그려 두고 재사용한다.
(() => {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G?.extend) return;
  const T = F.TILE;
  const CORRIDOR = /Hall$|Landing$|Vestibule$|crossHall|CrossHall|foyer|Foyer/;
  const rnd = (a, b, c = 0) => { let n = Math.imul((a * 73856093) ^ (b * 19349663) ^ (c * 83492791), 2654435761); n ^= n >>> 15; n = Math.imul(n, 2246822519); n ^= n >>> 13; return ((n >>> 0) % 100000) / 100000; };
  const hit = (a, b, m = 0) => a.x < b.x + b.w - m && a.x + a.w > b.x + m && a.y < b.y + b.h - m && a.y + a.h > b.y + m;

  /* ---------- 소품 그림: assets/manor-props.webp (4×4칸, 투명 배경, 칸마다 소품 하나) ----------
     칸 순서는 PROP_CELLS와 같다. 시트가 없으면 이 소품들은 그리지 않는다(가구 그림을 빌려 쓰는 화분 등은 그대로).
     벽 장식: assets/manor-wall-art.webp (2×2칸: 풍경화 · 초상화 · 벽 촛대 · 작은 벽거울). */
  const PROP_CELLS = ['crate', 'sack', 'basket', 'barrel', 'bucket', 'books', 'stool', 'hatboxes',
    'towels', 'boots', 'broom', 'music', 'sideLamp', 'umbrella', 'firewood', 'sewing'];
  const PROP_CELLS2 = ['chessTable', 'toyCabinet', 'letterTable', 'armor', 'pottedTools', 'stripedCrate', 'brokenChina', 'snakeBasket',
    'catBasket', 'silverware', 'silverCandles', 'cueRack', 'rockingHorse', 'studyGlobe', 'ledgers', 'toySoldiers'];
  // 세상 속 키(px, 피니안은 74px)
  const HEIGHT = { crate: 42, sack: 46, basket: 36, barrel: 52, bucket: 30, books: 28, stool: 28, hatboxes: 42,
    towels: 34, boots: 32, broom: 64, music: 26, sideLamp: 66, umbrella: 58, firewood: 38, sewing: 28,
    chessTable: 68, toyCabinet: 114, letterTable: 62, armor: 111, pottedTools: 48, stripedCrate: 37, brokenChina: 34, snakeBasket: 42,
    catBasket: 34, silverware: 27, silverCandles: 37, cueRack: 91, rockingHorse: 48, studyGlobe: 78, ledgers: 27, toySoldiers: 32 };
  const SIZE = Object.fromEntries(PROP_CELLS.map(k => [k, Math.max(.8, HEIGHT[k] / 34)]));
  const sheets = {};
  function sheet(name, cols) {
    if (sheets[name] !== undefined) return sheets[name];
    sheets[name] = null; if (typeof Image !== 'function' || !document.createElement) return null;
    const im = new Image(); im.onload = () => { sheets[name] = { im, cols, cells: new Map() }; window.GardenScene?.reset?.(''); }; im.onerror = () => {}; im.src = 'assets/' + name + '.webp?v=2';
    return null;
  }
  // 칸에서 투명하지 않은 부분만 잘라 둔다
  function cell(name, cols, index) {
    const sh = sheet(name, cols); if (!sh) return null; if (sh.cells.has(index)) return sh.cells.get(index);
    const cw = Math.floor(sh.im.naturalWidth / cols), ch = Math.floor(sh.im.naturalHeight / cols), c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(sh.im, (index % cols) * cw, Math.floor(index / cols) * ch, cw, ch, 0, 0, cw, ch);
    const d = g.getImageData(0, 0, cw, ch).data; let x0 = cw, y0 = ch, x1 = 0, y1 = 0;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 64) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    let out = null; if (x0 <= x1) { out = document.createElement('canvas'); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1; out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height); }
    sh.cells.set(index, out); return out;
  }
  function sprite(g, im, x, y, w, h){
    g.save();
    g.imageSmoothingEnabled = false;
    g.drawImage(im, Math.round(x - w / 2), Math.round(y - h), Math.round(w), Math.round(h));
    g.restore();
  }
  function propCell(kind) {
    const i = PROP_CELLS2.indexOf(kind);
    return i < 0 ? cell('manor-props', 4, PROP_CELLS.indexOf(kind)) : cell('manor-props2', 4, i);
  }
  function drawProp(g, p) {
    const im = propCell(p.kind); if (!im) return;
    const h = HEIGHT[p.kind] * p.s, w = im.width * h / im.height;
    if(p.sortY == null){
      g.fillStyle = 'rgba(30,20,14,.22)'; g.beginPath(); g.ellipse(p.x, p.y - 1, w * .42, w * .12, 0, 0, Math.PI * 2); g.fill();
    }
    sprite(g, im, p.x, p.y, w, h);
  }
  function wallArt(g, x, y, v) {
    const h = [52, 70, 58, 50][v % 4];
    const im = v < 10 ? cell('manor-wall-art', 2, v % 4) : cell('manor-wall-art2', 2, v - 10);
    if(!im)return;
    const height = v < 10 ? h : [99, 56, 114, 70][v - 10];
    sprite(g, im, x, y + height / 2, im.width * height / im.height, height);
  }
  const largeCell = index => cell('manor-large', 2, index);
  function drawLarge(g, index, x, y, width){
    const im=largeCell(index); if(!im)return;
    sprite(g, im, x, y, width, width * im.height / im.width);
  }
  // Pixels on the finished floor plans. A separate depth keeps tabletop
  // pieces above the furniture while their artwork rests on its surface.
  const signatures = {
    hall2: [['chessTable',295,496], ['toyCabinet',536,333], ['letterTable',543,431], ['studyGlobe',294,361],
      ['rockingHorse',455,528], ['ledgers',395,375,423], ['toySoldiers',477,438,484], ['armor',1092,526]],
    hall3: [['pottedTools',340,447], ['stripedCrate',602,373], ['brokenChina',1269,425], ['snakeBasket',1565,379],
      ['catBasket',548,1127], ['ledgers',452,1039,1096]],
    grandHall: [['armor',984,628], ['armor',1321,628], ['silverware',322,1242,1320],
      ['silverCandles',389,1242,1320], ['silverware',554,1242,1320], ['silverCandles',632,1242,1320], ['cueRack',2174,1140]]
  };
  const fixedSconces = {
    hall:[[1075,183],[1290,183],[222,696],[448,696],[1005,696],[1298,696]],
    grandHall:[[303,147],[1145,147]],
    staffGallery:[[1060,604],[1300,604]],
    hall3:[[1216,721]]
  };
  const defaultSconces=map=>(fixedSconces[map.id]||[]).map(([x,y])=>{
    const p=F.hallAt(x,y,map);
    return {x:p.x*T,y:p.y*T-60,wy:p.y*T+1,v:2};
  });
  const signatureArt = {
    hall2: [[10,147,145,234], [13,1007,117,176]],
    grandHall: [[12,982,150,247], [11,1466,872,957]]
  };
  const foyerBanners = [{index:1,x:1322,y:219,w:126,depth:248},{index:0,x:1152,y:462,w:176,depth:1370}];
  function addSignatures(map, out, taken) {
    for(const [kind,x,y,sortY] of signatures[map.id] || []){
      out.props.push({kind,x,y,s:1,...(sortY==null?{}:{sortY})});
      if(sortY==null)taken.push({x:(x-30)/T,y:(y-35)/T,w:60/T,h:35/T});
    }
    for(const [v,x,y,wy] of signatureArt[map.id] || [])out.art.push({v,x,y,wy});
  }
  function addBilliards(map) {
    // Keep the established seating and entrance of the winter salon. The
    // unused east bay becomes the games area, beside the wall-mounted rack.
    const ground={x:2024/T,y:1338/T,w:168/T,h:62/T};
    const box={x:ground.x+4/T,y:ground.y+3/T,w:ground.w-8/T,h:ground.h-6/T};
    map.solids.push({...box,kind:'billiards',furnitureBase:ground});
    map.rooms.find(r=>r.id==='winterSalon').name='겨울 살롱 · 오락실';
  }

  /* ---------- 테마 ---------- */
  // fern·candle·cloche·guestLuggage·globe·bootStand는 게임의 가구 그림을 그대로 쓴다.
  const THEME = [
    [/kitchen|packing|silver|pantry/i, ['crate', 'sack', 'basket', 'barrel', 'cloche', 'bucket', 'fern', 'firewood']],
    [/wash|linen|bath/i, ['basket', 'towels', 'bucket', 'sewing', 'fern', 'stool', 'towels']],
    [/boot|work|service|garden/i, ['bootStand', 'crate', 'broom', 'bucket', 'umbrella', 'fern', 'boots']],
    [/library|study|office|map|picture/i, ['books', 'fern', 'globe', 'sideLamp', 'candle', 'stool', 'books', 'stool']],
    [/music/i, ['music', 'fern', 'sideLamp', 'candle', 'music', 'stool']],
    [/dining|reception|salon|lounge/i, ['fern', 'sideLamp', 'candle', 'books', 'stool', 'fern']],
    [/servants|staff|snake|butler|steward/i, ['guestLuggage', 'books', 'basket', 'fern', 'boots', 'sewing', 'candle']],
    [/./, ['fern', 'hatboxes', 'sideLamp', 'guestLuggage', 'books', 'stool', 'sewing', 'hatboxes']]
  ];
  const ATLAS = new Set(['fern', 'candle', 'cloche', 'guestLuggage', 'globe', 'bootStand']);
  const ONE = new Set(['stool', 'umbrella', 'broom', 'barrel', 'sideLamp']);   // 방마다 하나만
  const ATLAS_MAX = { fern: 2, candle: 1, cloche: 1, guestLuggage: 1, globe: 1, bootStand: 1 }, ATLAS_ROOM = 4;
  const WING = id => ['grandHall', 'upperGallery', 'staffGallery'].includes(id) ? 'north' : 'main';
  const templates = {};
  for (const [id, m] of Object.entries(F.MAPS)) if (m.interior) for (const o of m.solids || []) if (ATLAS.has(o.kind) && o.fitted && o.furnitureBase) {
    const key = WING(id) + ':' + o.kind; if (templates[key]) continue; const b = o.furnitureBase;
    templates[key] = { bw: b.w, bh: b.h, fx: o.x - b.x, fy: o.y - b.y, fw: o.w, fh: o.h, src: o };
  }
  const themeOf = room => (THEME.find(([re]) => re.test(room.id))[1]);

  /* ---------- 자리 고르기 ---------- */
  const placed = {};
  function decorate(mapId) {
    if (placed[mapId]) return placed[mapId];
    const map = F.MAPS[mapId], out = { props: [], art: [], solids: 0 };
    // 맵 편집기에서 고친 층은 저장된 소품·액자를 그대로 쓴다(가구 그림을 빌린 소품은 가구 목록에 이미 들어 있다).
    const saved = window.ManorLayoutActive?.[mapId];
    if(map.edited&&saved){
      out.props=(saved.props||[]).map(p=>({...p}));
      out.art=(saved.art||[]).map(a=>({...a}));
      if(!saved.sconcesEditable)out.art.unshift(...defaultSconces(map));
      return (placed[mapId]=out);
    }
    out.art.push(...defaultSconces(map));
    if(mapId==='grandHall')addBilliards(map);
    const furn = (map.solids || []).filter(o => o.furnitureBase).map(o => o.furnitureBase);
    const walls = (map.solids || []).filter(o => o.kind === 'wall');
    const taken = [];
    addSignatures(map,out,taken);
    const free = (b, room, solid) => {
      if (b.x < room.x + .05 || b.x + b.w > room.x + room.w - .05 || b.y + b.h > room.y + room.h - .05) return false;
      if (furn.some(f => hit(b, f, .02)) || walls.some(w => hit(b, w, .02)) || taken.some(t => hit(b, t, -.15))) return false;
      if ((map.solids || []).some(o => !o.furnitureBase && o.kind !== 'wall' && hit(b, o))) return false;
      if ((map.portals || []).some(p => hit(b, { x: p.x - 1.3, y: p.y - 1.3, w: p.w + 2.6, h: p.h + 2.6 }))) return false;
      if (window.ManorPolish?.inDoor?.(mapId, b)) return false;
      if ((map.objects || []).some(o => o.kind !== 'npc' && Math.hypot(o.x - (b.x + b.w / 2), o.y - (b.y + b.h)) < 1)) return false;
      // 문: 소품 둘레의 바깥이 걸을 수 있으면 출입구 → 비운다
      for (const [sx, sy] of [[b.x - .9, b.y + b.h / 2], [b.x + b.w + .9, b.y + b.h / 2], [b.x + b.w / 2, b.y + b.h + .9]]) {
        const outside = sx < room.x || sx > room.x + room.w || sy > room.y + room.h;
        if (outside && F.canStand(mapId, sx * T, sy * T, 9)) return false;
      }
      // 사람이 서는 방 가운데(가로 20~80%, 세로 40~80%)는 비워 둔다
      const cx = (b.x + b.w / 2 - room.x) / room.w, cy = (b.y + b.h - room.y) / room.h;
      if (solid ? (cx > .18 && cx < .82 && cy > .38 && cy < .84) : (cx > .3 && cx < .7 && cy > .45 && cy < .8)) return false;
      return F.canStand(mapId, (b.x + b.w / 2) * T, (b.y + b.h - .15) * T, 4);
    };
    for (const room of map.rooms || []) {
      if (CORRIDOR.test(room.id)) continue;
      const list = themeOf(room), want = Math.min(22, Math.max(4, Math.round(room.w * room.h / 4.5)));
      // 뒷벽 → 양옆 벽 → 앞쪽 구석 순서로 훑는다
      const spots = [];
      for (const w of walls) {
        const top = w.y + w.h + .02;
        if (w.w > w.h && top > room.y - .3 && top < room.y + room.h * .45 && w.x < room.x + room.w && w.x + w.w > room.x)
          for (let x = Math.max(room.x, w.x) + .1; x < Math.min(room.x + room.w, w.x + w.w) - .6; x += .35) spots.push([x, top, 0]);
      }
      for (let y = room.y + 1; y < room.y + room.h - .6; y += .4) { spots.push([room.x + .08, y, 1]); spots.push([room.x + room.w - 1.1, y, 1]); }
      // 가구 옆 빈틈(장 옆의 바구니, 책상 옆의 화분처럼)
      for (const f of furn) { const fc = f.x + f.w / 2, fb = f.y + f.h; if (fc < room.x || fc > room.x + room.w || fb < room.y || fb > room.y + room.h + .2) continue; spots.push([f.x - 1.05, fb - .5, 2]); spots.push([f.x + f.w + .05, fb - .5, 2]); }
      // 앞쪽 벽을 따라
      for (let x = room.x + .2; x < room.x + room.w - 1; x += .5) spots.push([x, room.y + room.h - .6, 3]);
      spots.sort((a, b) => (a[2] === 3) - (b[2] === 3) || rnd(a[0] * 10 | 0, a[1] * 10 | 0, 7) - rnd(b[0] * 10 | 0, b[1] * 10 | 0, 7));
      let n = 0, k = 0, atlasN = 0; const used = {};
      // 방에 원래 있는 같은 가구도 센다(화분이 이미 둘이면 더 놓지 않는다)
      for (const o of map.solids || []) { if (!o.furnitureBase || o.decor) continue; const fb = o.furnitureBase, cx = fb.x + fb.w / 2, cy = fb.y + fb.h; if (cx >= room.x && cx <= room.x + room.w && cy >= room.y && cy <= room.y + room.h + .3) used[o.kind] = (used[o.kind] || 0) + 1; }
      for (const [x, y] of spots) {
        if (n >= want) break;
        const kind = list[(k + Math.floor(rnd(x * 7 | 0, y * 7 | 0) * 3)) % list.length], tp = ATLAS.has(kind) && templates[WING(mapId) + ':' + kind];
        if (ATLAS.has(kind) && (!tp || (used[kind] || 0) >= ATLAS_MAX[kind] || atlasN >= ATLAS_ROOM)) { k++; continue; }
        if (!ATLAS.has(kind) && (used[kind] || 0) >= (ONE.has(kind) ? 1 : 2)) { k++; continue; }
        const b = tp ? { x, y, w: tp.bw, h: tp.bh } : { x, y, w: Math.min(1.05, .62 * SIZE[kind] + .2), h: .5 };
        if (!free(b, room, !!tp)) continue;
        taken.push(b); k++; n++;
        if (tp) {
          used[kind] = (used[kind] || 0) + 1; atlasN++;
          // 그림만 놓고 부딪힘은 없다(손님·사용인의 길과 서는 자리를 바꾸지 않도록).
          const piece = { ...tp.src, x: b.x + tp.fx, y: b.y + tp.fy, w: 0, h: 0, furnitureBase: { ...b }, decor: true };
          delete piece.id; map.solids.push(piece); furn.push(piece.furnitureBase); out.solids++;
        } else { used[kind] = (used[kind] || 0) + 1; out.props.push({ kind, v: Math.floor(rnd(x * 13 | 0, y * 13 | 0, 3) * 6), x: (b.x + b.w / 2) * T, y: (b.y + b.h) * T, s: .95 + rnd(x | 0, y | 0, 5) * .12 }); }
      }
      // 벽면: 키 큰 가구가 가리지 않는 뒷벽에 액자와 벽등
      for (const w of walls) {
        const top = w.y + w.h;
        if (!(w.w > w.h && w.h > .8 && top > room.y - .3 && top < room.y + .6 && w.x < room.x + room.w && w.x + w.w > room.x)) continue;
        for (let x = Math.max(room.x, w.x) + 1; x < Math.min(room.x + room.w, w.x + w.w) - 1; x += 2.2) {
          const slot = { x: x - .8, y: top - 2.6, w: 1.6, h: 2.8 };
          if (furn.some(f => hit(slot, { x: f.x, y: f.y - 1.4, w: f.w, h: f.h + 1.4 }, .05))) continue;
          if (out.art.some(a=>a.v>=10&&Math.abs(a.x-x*T)<95&&Math.abs(a.wy-top*T)<30)) continue;
          if ((map.portals || []).some(p => hit(slot, { x: p.x - .8, y: p.y - 2, w: p.w + 1.6, h: p.h + 3 }))) continue;
          out.art.push({ x: x * T, y: (top - 1.9) * T, wy: top * T + 1, v: Math.floor(rnd(x * 5 | 0, top * 5 | 0, 9) * 9) });
        }
      }
    }
    return (placed[mapId] = out);
  }

  for (const [id, m] of Object.entries(F.MAPS)) if (m.interior) decorate(id);
  for (const [name, cols] of [['manor-props', 4], ['manor-wall-art', 2], ['manor-props2', 4], ['manor-wall-art2', 2], ['manor-large', 2]]) sheet(name, cols);
  G.extend({
    layers(s, map) {
      if (!map?.interior) return [];
      const d = decorate(map.id), out = [];
      // 벽면 장식은 벽 높이에 두어 앞의 가구보다 먼저 그려진다
      for (const a of d.art) if(!(a.v<10&&a.v%4===2)&&sheet(a.v<10?'manor-wall-art':'manor-wall-art2',2))
        out.push({x:a.x,y:a.wy,draw:g=>wallArt(g,a.x,a.y,a.v)});
      for (const p of d.props) if(sheet(PROP_CELLS2.includes(p.kind)?'manor-props2':'manor-props',4))
        out.push({x:p.x,y:p.sortY??p.y-2,draw:g=>drawProp(g,p)});
      if(map.id==='grandHall'&&sheet('manor-large',2)){
        for(const a of foyerBanners)out.push({x:a.x,y:a.depth,anchorY:a.y,draw:g=>drawLarge(g,a.index,a.x,a.y,a.w)});
      }
      return out;
    }
  });
  window.ManorDecor = { PROP_CELLS: [...PROP_CELLS, ...PROP_CELLS2], HEIGHT, cell, propCell, drawProp, wallArt, decorate, largeCell, drawLarge, count: id => { const d = decorate(id); return d.props.length + d.art.length; } };
})();
