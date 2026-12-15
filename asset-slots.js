/* 6단계 신규 에셋 자리(슬롯). 문서: docs/ASSETS_NEW.md
 * 지정한 파일을 assets 폴더에 넣으면 자동으로 쓰고, 없으면 지금의 임시 그림(코드로 그린 도트·이모지)을 그대로 쓴다.
 *  - 게임 세계 그림은 처음 그릴 때 한 번만 불러 본다(없는 파일을 매번 찾지 않는다).
 *  - 아이템 아이콘 시트는 시작할 때 불러 보고, 있으면 아이콘 목록(GardenContent.ART)에 등록한다.
 * 파일 이름 뒤 ?v= 값은 그림을 바꿨을 때 index.html과 같이 올린다. */
(() => {
  const V = 13;
  // 시트 규격: cols × rows 칸. 칸 크기는 그림 크기에서 나눠 구하므로 원본 해상도가 달라도 비율만 맞으면 된다.
  const SLOTS = {
    'storage-chests': { cols: 6, rows: 1 },
    'farm-machines': { cols: 3, rows: 15 },
    'flower-bed-borders': { cols: 12, rows: 3 },
    'garden-flowers': { cols: 5, rows: 20 },
    'giant-crops': { cols: 3, rows: 1 },
    'orchard-blossoms': { cols: 7, rows: 1 },
    horse: { cols: 4, rows: 3 },
    'stage-goods': { cols: 4, rows: 4, items: 'tea_leaf cacao rich_compost grow_fert quality_fert yield_fert rose_honey tulip_honey sunflower_honey horse_hair fertile_egg fertile_duck_egg milk_pail shears animal_brush animal_medicine' },
    'phantom-products': { cols: 5, rows: 5 },
    'combat-goods': { cols: 2, rows: 2, items: 'dark_iron w_shears w_scythe' },
    'maze-bosses': { cols: 4, rows: 4 },
    // 전투 심화(combat-plus.js): 장비·그림자 비단 아이콘, 특수 침입자 4명 × 앞·뒤·왼쪽·오른쪽, 수도원 폐허 돌계단(열림·막힘)
    'gear-goods': { cols: 4, rows: 2, items: 'shade_silk g_apron g_vest g_coat c_straw c_whet c_bell c_amber' },
    'maze-foes': { cols: 4, rows: 4 },
    'maze-stairs': { cols: 2, rows: 1 },
    'maze-walls': { cols: 4, rows: 2 },
    'maze-floor': { cols: 1, rows: 1 }
  };
  // 이름 규칙으로 정해지는 슬롯: 생활 동작(life-<인물>-<동작>), 아기 동물(<동물>-baby)
  const slotOf = name => SLOTS[name] || (/^life-[a-z]+-[a-z-]+$/.test(name) ? { cols: 4, rows: 4 } : /^[a-z]+-baby$/.test(name) ? { cols: 4, rows: 3 } : null);
  const cache = {};   // name → { im, ok, bad }
  const repaint = () => { try { window.GardenScene?.reset?.(''); } catch (_) {} };
  function load(name, onReady) {
    if (cache[name]) return cache[name];
    const c = cache[name] = { im: null, ok: false, bad: false };
    if (typeof Image === 'undefined' || !slotOf(name)) { c.bad = true; return c; }
    const im = new Image();
    im.onload = () => { if (im.naturalWidth) { c.im = im; c.ok = true; onReady?.(); } else c.bad = true; };
    im.onerror = () => { c.bad = true; };
    im.src = `assets/${name}.webp?v=${V}`;
    return c;
  }
  // 그림이 있으면 Image, 아직(또는 영영) 없으면 null
  const img = name => { const c = load(name); return c.ok ? c.im : null; };
  const has = name => !!cache[name]?.ok;
  // 시트의 index번째 칸을 (x, y)에 그린다. ax·ay: 칸 안 기준점 비율(기본 아래 가운데). w: 화면 너비(높이는 비율대로).
  function draw(g, name, index, x, y, w, ax = .5, ay = 1, alpha = 1) {
    const im = img(name); if (!im) return false;
    const sl = slotOf(name), cw = im.naturalWidth / sl.cols, ch = im.naturalHeight / sl.rows;
    const sx = (index % sl.cols) * cw, sy = Math.floor(index / sl.cols) * ch, h = w * ch / cw;
    g.save(); g.imageSmoothingEnabled = false; if (alpha !== 1) g.globalAlpha *= alpha;
    g.drawImage(im, sx, sy, cw, ch, Math.round(x - w * ax), Math.round(y - h * ay), Math.round(w), Math.round(h));
    g.restore(); return true;
  }
  // 화면(HTML) 아이콘: 시트의 칸을 배경 그림으로
  function css(name, index) {
    if (!img(name)) return '';
    const sl = slotOf(name), px = sl.cols > 1 ? (index % sl.cols) * 100 / (sl.cols - 1) : 0, py = sl.rows > 1 ? Math.floor(index / sl.cols) * 100 / (sl.rows - 1) : 0;
    return `background-image:url('assets/${name}.webp?v=${V}');background-size:${sl.cols * 100}% ${sl.rows * 100}%;background-position:${px}% ${py}%`;
  }
  // 아이템 아이콘 시트: 있으면 아이콘 목록에 등록(지금의 임시 도트 아이콘 대신)
  function registerItems(name) {
    const sl = SLOTS[name], G = window.GardenContent; if (!G?.ART || !sl.items) return;
    sl.items.split(' ').forEach((id, i) => {
      G.ART[id] = { file: `${name}.webp`, size: `${sl.cols * 100}% ${sl.rows * 100}%`, pos: `${(i % sl.cols) * 100 / (sl.cols - 1)}% ${Math.floor(i / sl.cols) * 100 / (sl.rows - 1)}%` };
    });
  }
  const preload = () => { for (const name of ['stage-goods', 'phantom-products', 'combat-goods', 'gear-goods', 'maze-foes', 'maze-stairs', 'maze-walls', 'maze-floor']) load(name, () => { if (SLOTS[name].items) registerItems(name); repaint(); }); };
  if (typeof window !== 'undefined') {
    if (document?.readyState === 'loading' && document.addEventListener) document.addEventListener('DOMContentLoaded', preload); else setTimeout(preload, 0);
  }
  window.GardenAssets = { V, SLOTS, slotOf, load, img, has, draw, css, registerItems, _cache: cache };
})();
