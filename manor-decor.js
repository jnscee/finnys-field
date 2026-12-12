// 저택 실내 소품: 방의 쓰임에 맞는 작은 물건을 벽과 구석을 따라 촘촘하게 놓고, 벽면에는 액자와 벽등을 건다.
// 길을 막지 않도록 부딪힘은 없고, 문 앞·사람이 서는 방 가운데·가구 자리는 피한다. 그림은 한 번 그려 두고 재사용한다.
(() => {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G?.extend) return;
  const T = F.TILE;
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
  function addBilliards(map) {
    // Keep the established seating and entrance of the winter salon. The
    // unused east bay becomes the games area, beside the wall-mounted rack.
    const ground={x:2024/T,y:1338/T,w:168/T,h:62/T};
    const box={x:ground.x+4/T,y:ground.y+3/T,w:ground.w-8/T,h:ground.h-6/T};
    map.solids.push({...box,kind:'billiards',furnitureBase:ground});
  }

  const placed={};
  function decorate(id){
    if(placed[id])return placed[id];
    const map=F.MAPS[id],saved=window.ManorLayoutActive?.[id];
    if(id==='grandHall'){
      if(!map.edited)addBilliards(map);
      if(map.solids.some(o=>o.kind==='billiards'))map.rooms.find(r=>r.id==='winterSalon').name='겨울 살롱 · 오락실';
    }
    return (placed[id]={
      props:(saved?.props||[]).map(p=>({...p})),
      art:(saved?.art||[]).map(a=>({...a}))
    });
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
        out.push({x:1152,y:1370,anchorY:462,draw:g=>drawLarge(g,0,1152,462,176)});
      }
      return out;
    }
  });
  window.ManorDecor = { PROP_CELLS: [...PROP_CELLS, ...PROP_CELLS2], HEIGHT, cell, propCell, drawProp, wallArt, decorate, largeCell, drawLarge, count: id => { const d = decorate(id); return d.props.length + d.art.length; } };
})();
