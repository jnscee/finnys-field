/* 1-5 꽃밭과 화단 직접 조성.
 * - 편집 모드(B)에서 '화단'을 골라 테두리(흙·나무·벽돌·석재)와 크기를 정하고 남쪽 개간지 원하는 곳에 만든다.
 *   화단은 안으로 들어갈 수 있고, 옮길 수 없다(비운 뒤 철거하면 재료 절반을 돌려받는다).
 * - 화단 앞에서 X: 꽃 씨앗(장미·튤립·해바라기)을 칸에 심는다. 화단 꽃도 물을 준 날(또는 비 온 날)에만 자란다(2026-12-19).
 * - 다년생: 피어난 꽃을 따도 포기는 남아 며칠 뒤 다시 핀다. '장식으로 두기'를 한 꽃은 따지 않고 늘 피어 있다.
 * - 겨울에는 쉬었다가 봄에 다시 자란다.
 * - 색: 씨앗에서는 기본 색이 나오고, 같은 꽃 두 포기가 핀 곁의 빈 칸에는 밤사이 새 포기가 돋을 수 있다(교배).
 *   부모 색 조합에 따라 새 색이 나오며, 찾은 색은 화단 창의 꽃 도감에 남는다.
 * - 벌통 곁(5칸 안)에 핀 꽃이 많으면 그 꽃의 꿀이 모인다. */
(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F || !G?.extend) return;
  const { num, rec, ok, fail, josa } = G._, T = F.TILE, I = F.ITEMS;

  // ---------- 꽃 ----------
  const COL = {
    red: ['빨강', '#d0404a'], white: ['하양', '#f4efe4'], yellow: ['노랑', '#f0c838'], pink: ['분홍', '#ef8fb0'], orange: ['주황', '#ee8a3a'],
    purple: ['보라', '#9466c4'], black: ['검정', '#4a2232'], blue: ['파랑', '#5a80d8'], striped: ['줄무늬', '#e0606a'], lemon: ['레몬', '#f4e88a'], bronze: ['구릿빛', '#b8642a']
  };
  const KINDS = {
    rose: { name: '장미', seed: 'rose_seed', days: 6, again: 3, base: ['red', 'white', 'yellow'], all: ['red', 'white', 'yellow', 'pink', 'orange', 'purple', 'black', 'blue'],
      mix: { 'red|white': 'pink', 'red|yellow': 'orange', 'pink|white': 'purple', 'purple|red': 'black', 'orange|purple': 'blue' }, honey: 'rose_honey' },
    tulip: { name: '튤립', seed: 'tulip_seed', days: 5, again: 3, base: ['red', 'yellow', 'white'], all: ['red', 'yellow', 'white', 'orange', 'pink', 'purple', 'black', 'striped'],
      mix: { 'red|yellow': 'orange', 'red|white': 'pink', 'pink|yellow': 'striped', 'orange|white': 'purple', 'purple|red': 'black' }, honey: 'tulip_honey' },
    sunflower: { name: '해바라기', seed: 'sunflower_seed', days: 7, again: 4, base: ['yellow', 'lemon'], all: ['yellow', 'lemon', 'red', 'bronze'],
      mix: { 'lemon|yellow': 'red', 'red|yellow': 'bronze' }, honey: 'sunflower_honey' }
  };
  const FLOWER_ROWS = Object.entries(KINDS).flatMap(([k, v]) => v.all.map(c => k + ':' + c));   // 에셋 시트의 줄 순서
  const BREED = .3;   // 밤마다 빈 칸 하나에 새 포기가 돋을 확률(같은 꽃 두 포기가 곁에 피어 있을 때)
  const RARE = { blue: .25, black: .5, striped: .5, bronze: .5 };   // 드문 색은 조합이 맞아도 이 확률로만

  // 꿀(벌통): 꽃마다 새 꿀 아이템
  const honeyBase = I.honey || { sell: 120, color: '#e0a840', icon: '🍯' };
  const addHoney = (id, name, desc) => { if (!I[id]) I[id] = { id, name, icon: '🍯', color: honeyBase.color, type: 'goods', sell: Math.round((honeyBase.sell || 120) * 1.5), description: desc }; };
  addHoney('rose_honey', '장미 꿀', '장미 화단 곁 벌통에서 모인 향기로운 꿀입니다.');
  addHoney('tulip_honey', '튤립 꿀', '튤립 화단 곁 벌통에서 모인 맑은 꿀입니다.');
  addHoney('sunflower_honey', '해바라기 꿀', '해바라기 화단 곁 벌통에서 모인 진한 꿀입니다.');

  // ---------- 화단 ----------
  const BORDERS = {
    soil: { name: '흙', per: { fiber: 2 }, edge: '#6e4a2e', top: '#8a6040' },
    wood: { name: '나무', per: { timber: 3 }, edge: '#6f4527', top: '#b57a42' },
    brick: { name: '벽돌', per: { stone: 2, timber: 1 }, edge: '#7a3a2e', top: '#b45a44' },
    stone: { name: '석재', per: { stone: 4 }, edge: '#5e5a54', top: '#a8a296' }
  };
  const SIZES = ['1x1', '2x1', '3x1', '2x2', '3x2', '4x2'];
  const MAX_BEDS = 40;
  const dims = size => (SIZES.includes(size) ? size : '2x1').split('x').map(Number);
  const costOf = (border, size) => { const [w, h] = dims(size), n = w * h, out = {}; for (const [k, v] of Object.entries(BORDERS[border]?.per || BORDERS.soil.per)) out[k] = v * n; return out; };
  const costText = c => Object.entries(c).map(([k, v]) => `${I[k].name} ${v}개`).join(' · ');
  const hasAll = (s, c) => Object.entries(c).every(([k, v]) => F.owned(s, k) >= v);

  function st(s) {
    const c = s.content || (s.content = {});
    if (!rec(c.beds)) c.beds = {};
    const b = c.beds;
    if (!Array.isArray(b.list)) b.list = [];
    if (!rec(b.book)) b.book = {};
    for (const k of Object.keys(KINDS)) if (!Array.isArray(b.book[k])) b.book[k] = [];
    b.list = b.list.filter(x => rec(x) && typeof x.id === 'string');
    for (const x of b.list) {
      x.map = F.MAPS[x.map] ? x.map : 'garden'; x.x = Math.floor(num(x.x)); x.y = Math.floor(num(x.y));
      if (!BORDERS[x.border]) x.border = 'soil';
      [x.w, x.h] = dims(`${x.w}x${x.h}`);
      if (!Array.isArray(x.cells)) x.cells = [];
      x.cells.length = x.w * x.h;
      // 칸 객체는 새로 만들지 않고 그 자리에서 고친다(다른 곳이 쥔 참조가 끊기지 않게)
      for (let i = 0; i < x.cells.length; i++) {
        const f = x.cells[i];
        if (!(rec(f) && KINDS[f.k] && KINDS[f.k].all.includes(f.c))) { x.cells[i] = null; continue; }
        f.g = Math.max(0, Math.floor(num(f.g))); f.keep = !!f.keep; f.again = Math.max(0, Math.floor(num(f.again)));
      }
    }
    if (!['plant', 'water', 'pick', 'keep', 'dig'].includes(b.mode)) b.mode = 'plant';
    if (b.sel && !Object.values(KINDS).some(k => k.seed === b.sel)) b.sel = '';
    return b;
  }
  const byId = (s, id) => st(s).list.find(x => x.id === id);
  const front = x => [x.x + x.w / 2, x.y + x.h + .4];   // 말을 거는 자리(화단 앞 가운데)
  const bloomed = f => !!f && f.g >= KINDS[f.k].days && !f.again;
  const stage = (s, f) => !f ? -1 : F.getSeason?.(s)?.index === 3 && !f.keep ? 9 : bloomed(f) ? 3 : f.again ? 2 : f.g >= KINDS[f.k].days * .66 ? 2 : f.g >= KINDS[f.k].days * .33 ? 1 : 0;
  function learn(s, k, c) { const book = st(s).book[k]; if (!book.includes(c)) { book.push(c); return true; } return false; }

  // ---------- 밤사이 자라기·교배 ----------
  const rnd = (s, key) => { let h = 2166136261; for (const ch of `${s.day}:${key}:${s.seed || 0}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return ((h >>> 0) % 10000) / 10000; };
  function cellsOn(s, mapId) {   // 맵 위 칸 좌표 → [화단, 칸 번호]
    const m = new Map();
    for (const b of st(s).list) if (b.map === mapId) for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) m.set(`${b.x + i},${b.y + j}`, [b, j * b.w + i]);
    return m;
  }
  function child(s, kind, a, b, key) {
    const K = KINDS[kind], pair = [a, b].sort().join('|'), mixed = K.mix[pair];
    if (mixed && rnd(s, key + 'r') < (RARE[mixed] ?? 1)) return mixed;
    return rnd(s, key + 'p') < .5 ? a : b;
  }
  let rainBeforeSleep = false;
  { const baseSleep = F.sleep; F.sleep = (s, ...rest) => { rainBeforeSleep = s?.weather === 'rain'; return baseSleep(s, ...rest); }; }
  function overnight(s, notes) {
    const winter = F.getSeason?.(s)?.index === 3;
    let bloomedNow = 0, sprouts = [], fresh = [];
    const rained = rainBeforeSleep;   // 이 함수는 날이 넘어간 뒤에 불리므로, 잠들기 직전의 날씨를 따로 잡아 둔다
    for (const b of st(s).list) for (const f of b.cells) {
      if (!f || winter) continue;
      // 물을 준 날이나 비가 온 날에만 자란다. 장식으로 둔 꽃과 이미 핀 꽃은 물이 없어도 그대로다.
      const wet = f.w || rained; f.w = false;
      if (!wet) continue;
      if (f.again) { f.again--; if (!f.again) bloomedNow++; continue; }
      if (f.g < KINDS[f.k].days) { f.g++; if (f.g === KINDS[f.k].days) { bloomedNow++; if (learn(s, f.k, f.c)) fresh.push(`${COL[f.c][0]} ${KINDS[f.k].name}`); } }
    }
    if (!winter) for (const mapId of new Set(st(s).list.map(b => b.map))) {
      const cells = cellsOn(s, mapId);
      for (const [key, [b, i]] of cells) {
        if (b.cells[i]) continue;
        const [x, y] = key.split(',').map(Number), around = {};
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const n = cells.get(`${x + dx},${y + dy}`), f = n && n[0].cells[n[1]];
          if (bloomed(f)) (around[f.k] = around[f.k] || []).push(f.c);
        }
        const kinds = Object.entries(around).filter(([, l]) => l.length >= 2);
        if (!kinds.length || rnd(s, key) >= BREED) continue;
        const [kind, cols] = kinds[Math.floor(rnd(s, key + 'k') * kinds.length)];
        const a = cols[Math.floor(rnd(s, key + 'a') * cols.length)], others = cols.filter(c => c !== a), c2 = others.length ? others[Math.floor(rnd(s, key + 'b') * others.length)] : a;
        const c = child(s, kind, a, c2, key);
        b.cells[i] = { k: kind, c, g: 0, keep: false, again: 0 };
        sprouts.push(`${KINDS[kind].name}`);
      }
    }
    if (bloomedNow) notes.push(`화단에 꽃 ${bloomedNow}송이가 피었습니다.`);
    if (sprouts.length) notes.push(`화단 빈 칸에 새 포기가 ${sprouts.length}개 돋았습니다. 어떤 색이 필지 기다려 보세요.`);
    if (fresh.length) notes.push(`꽃 도감에 새 색이 올랐습니다 · ${fresh.join(', ')}.`);
  }

  // ---------- 화단 창 ----------
  function act(s, a, id, b) {
    const B = st(s);
    if (a === 'mode') { if (['plant', 'water', 'pick', 'keep', 'dig'].includes(id)) B.mode = id; return ok('', { panel: B.open ? 'bed-' + B.open : null }); }
    if (a === 'sel') { if (!Object.values(KINDS).some(k => k.seed === id)) return fail('꽃 씨앗을 골라 주세요.'); B.sel = id; B.mode = 'plant'; return ok('', { panel: B.open ? 'bed-' + B.open : null }); }
    const x = byId(s, id); if (!x) return fail('화단을 찾지 못했습니다.');
    const panel = 'bed-' + x.id, i = Math.floor(num(b)), f = x.cells[i];
    if (a !== 'cell' || i < 0 || i >= x.cells.length) return fail('알 수 없는 동작입니다.');
    if (B.mode === 'plant') {
      if (f) return fail('이미 심은 칸입니다.');
      const kind = Object.keys(KINDS).find(k => KINDS[k].seed === B.sel);
      if (!kind) return fail('먼저 위에서 심을 씨앗을 고르세요.');
      if (num(s.inventory[B.sel]) < 1) return fail(`${I[B.sel].name}${josa(I[B.sel].name, '이', '가')} 없습니다.`);
      F.removeItem(s, B.sel, 1);
      const K = KINDS[kind], c = K.base[Math.floor(rnd(s, `${x.id}:${i}:${num(s.minutes)}`) * K.base.length)];
      x.cells[i] = { k: kind, c, g: 0, keep: false, again: 0 }; F.save(s);
      return ok(`${K.name}${josa(K.name, '을', '를')} 심었습니다. ${K.days}일쯤 지나면 핍니다.`, { panel });
    }
    if (!f) return fail('빈 칸입니다.');
    const K = KINDS[f.k];
    if (B.mode === 'water') {
      if (stage(s, f) === 9) return fail('겨울잠을 자고 있습니다. 봄까지는 물이 필요 없습니다.');
      if (f.w || s.weather === 'rain') return fail(s.weather === 'rain' ? '비가 물을 주고 있습니다.' : '오늘은 물을 충분히 주었습니다.');
      if (bloomed(f)) return fail('활짝 핀 꽃은 물을 주지 않아도 됩니다.');
      if (num(s.can) <= 0) return fail('물뿌리개가 비었습니다. 연못이나 물받이에서 물을 길어 오세요.');
      if (!F.payRP(s)) return fail('기력이 부족합니다.');
      f.w = true; s.can = num(s.can) - 1; s.stats.watered = num(s.stats.watered) + 1; F.save(s);
      return ok(`${K.name}에 물을 주었습니다. (남은 물 ${s.can})`, { panel });
    }
    if (B.mode === 'pick') {
      if (f.keep) return fail('장식으로 두기로 한 꽃입니다. 따려면 먼저 장식 표시를 풀어 주세요.');
      if (stage(s, f) === 9) return fail('겨울잠을 자고 있습니다. 봄에 다시 핍니다.');
      if (!bloomed(f)) return fail('아직 피지 않았습니다.');
      if (!F.canStow(s, f.k, 1)) return fail('가방에 자리가 없습니다.');
      F.stow(s, f.k, 1); f.again = K.again; F.save(s);
      return ok(`${COL[f.c][0]} ${K.name}${josa(K.name, '을', '를')} 땄습니다. 포기는 남아 ${K.again}일 뒤 다시 핍니다.`, { panel });
    }
    if (B.mode === 'keep') { f.keep = !f.keep; F.save(s); return ok(f.keep ? '이 꽃은 따지 않고 장식으로 둡니다. 겨울에도 시들지 않습니다.' : '장식 표시를 풀었습니다.', { panel }); }
    if (B.mode === 'dig') {
      // 캐낸 포기는 씨앗으로 돌려받는다(색은 사라진다)
      if (!F.canStow(s, K.seed, 1)) return fail('가방에 자리가 없습니다.');
      x.cells[i] = null; F.stow(s, K.seed, 1); F.save(s);
      return ok(`${K.name} 포기를 캐냈습니다. 씨앗 1개를 돌려받았습니다.`, { panel });
    }
    return fail('알 수 없는 동작입니다.');
  }
  // 버튼 안 SVG는 전역 버튼 스타일이 색을 덮으므로 그림(img)으로 넣는다.
  const flowerImg = (k, c, stg) => `<img class="fb-img" alt="" src="data:image/svg+xml,${encodeURIComponent(flowerSvg(k, c, stg).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" '))}">`;
  function flowerSvg(k, c, stg) {
    const col = COL[c]?.[1] || '#d0404a', st0 = '#5f8a3e';
    if (stg === 9) return `<svg viewBox="0 0 16 16"><rect x="7" y="9" width="2" height="6" fill="#7a5a3a"/><rect x="5" y="12" width="6" height="2" fill="#8a6a44"/></svg>`;
    if (stg <= 0) return `<svg viewBox="0 0 16 16"><rect x="7" y="10" width="2" height="5" fill="${st0}"/><rect x="5" y="9" width="3" height="2" fill="#8fc06a"/><rect x="8" y="8" width="3" height="2" fill="#8fc06a"/></svg>`;
    if (stg === 1) return `<svg viewBox="0 0 16 16"><rect x="7" y="6" width="2" height="9" fill="${st0}"/><rect x="4" y="9" width="3" height="2" fill="#8fc06a"/><rect x="9" y="7" width="3" height="2" fill="#8fc06a"/></svg>`;
    if (stg === 2) return `<svg viewBox="0 0 16 16"><rect x="7" y="5" width="2" height="10" fill="${st0}"/><rect x="4" y="9" width="3" height="2" fill="#8fc06a"/><rect x="6" y="2" width="4" height="4" fill="${col}"/><rect x="6" y="5" width="4" height="1" fill="${st0}"/></svg>`;
    if (k === 'sunflower') return `<svg viewBox="0 0 16 16"><rect x="7" y="7" width="2" height="8" fill="${st0}"/><rect x="3" y="10" width="4" height="2" fill="#8fc06a"/><rect x="3" y="1" width="10" height="8" rx="3" fill="${col}"/><rect x="6" y="3" width="4" height="4" fill="#6b3f1e"/></svg>`;
    if (k === 'tulip') return `<svg viewBox="0 0 16 16"><rect x="7" y="7" width="2" height="8" fill="${st0}"/><rect x="3" y="9" width="4" height="2" fill="#8fc06a"/><path d="M4 2h2v2h1V2h2v2h1V2h2v4l-2 3H6L4 6z" fill="${col}"/>${c === 'striped' ? '<rect x="7" y="2" width="1" height="6" fill="#fff"/>' : ''}</svg>`;
    return `<svg viewBox="0 0 16 16"><rect x="7" y="8" width="2" height="7" fill="${st0}"/><rect x="3" y="10" width="4" height="2" fill="#8fc06a"/><rect x="3" y="2" width="10" height="7" rx="3" fill="${col}"/><rect x="6" y="4" width="4" height="3" fill="#00000033"/></svg>`;
  }
  function bedPanel(s, icon, x) {
    const B = st(s); B.open = x.id;
    const seeds = Object.entries(KINDS).map(([k, K]) => `<button class="fb-seed${B.sel === K.seed ? ' on' : ''}" data-content="bed:sel:${K.seed}" ${num(s.inventory[K.seed]) > 0 ? '' : 'disabled'}>${icon(K.seed)}<span>${K.name}</span><em>${num(s.inventory[K.seed])}</em></button>`).join('');
    const mode = (m, t) => `<button class="fe-tool${B.mode === m ? ' on' : ''}" data-content="bed:mode:${m}">${t}</button>`;
    const dry = f => !!f && stage(s, f) !== 9 && !bloomed(f) && !f.w && s.weather !== 'rain';
    const cells = x.cells.map((f, i) => {
      const sg = stage(s, f), t = f ? `${COL[f.c][0]} ${KINDS[f.k].name} · ${sg === 9 ? '겨울잠' : bloomed(f) ? '활짝 핌' : f.again ? `다시 피기까지 ${f.again}일` : `피기까지 ${KINDS[f.k].days - f.g}일`}${f.keep ? ' · 장식' : ''}${dry(f) ? ' · 물이 필요함' : ''}` : '빈 칸';
      return `<button class="fb-cell${f ? '' : ' empty'}${f?.keep ? ' keep' : ''}" data-content="bed:cell:${x.id}:${i}" title="${t}">${f ? flowerImg(f.k, f.c, sg) : '<span>＋</span>'}<small>${f ? (bloomed(f) && sg !== 9 ? COL[f.c][0] : sg === 9 ? '겨울잠' : f.again ? `${f.again}일` : `${KINDS[f.k].days - f.g}일`) : ''}</small>${f?.keep ? '<i>♥</i>' : ''}${f && dry(f) ? '<b class="fb-dry" aria-label="물이 필요함">마름</b>' : ''}</button>`;
    }).join('');
    const book = Object.entries(KINDS).map(([k, K]) => `<div class="fb-book-row"><b>${K.name}</b><span>${K.all.map(c => B.book[k].includes(c) ? `<i class="fb-dot" style="--c:${COL[c][1]}" title="${COL[c][0]}"></i>` : '<i class="fb-dot unknown" title="아직 모름">?</i>').join('')}</span><small>${B.book[k].length}/${K.all.length}</small></div>`).join('');
    return `<div class="fb-wrap">
      <p class="fb-note">${BORDERS[x.border].name} 테두리 화단 · ${x.w}×${x.h}칸 · 물을 준 날에만 자랍니다(비 오는 날은 비가 대신 줍니다). 같은 꽃 두 포기가 핀 곁의 빈 칸에는 새 포기가 돋기도 합니다.</p>
      <div class="fb-seeds">${seeds}</div>
      <div class="fb-modes">${mode('plant', '심기')}${mode('water', `물 주기 (${num(s.can)})`)}${mode('pick', '꽃 따기')}${mode('keep', '장식으로 두기')}${mode('dig', '캐내기')}</div>
      <div class="fb-grid" style="--w:${x.w}">${cells}</div>
      <h3 class="book-heading">꽃 도감</h3><div class="fb-book">${book}</div></div>`;
  }

  // ---------- 맵 물체·충돌·그리기 ----------
  const oid = x => 'flowerBed_' + x.id;
  function sync(s) {
    const B = st(s);
    for (const [mapId, map] of Object.entries(F.MAPS)) {
      if (!map.objects) continue;
      for (let i = map.objects.length - 1; i >= 0; i--) { const o = map.objects[i]; if (/^flowerBed_/.test(o.id) && !B.list.some(x => oid(x) === o.id && x.map === mapId)) map.objects.splice(i, 1); }
    }
    for (const x of B.list) {
      const list = F.MAPS[x.map]?.objects; if (!list) continue;
      const [fx, fy] = front(x);
      let o = list.find(q => q.id === oid(x));
      if (!o) { o = { id: oid(x), kind: 'inspect', live: true, panel: 'bed-' + x.id, label: '화단' }; list.push(o); }
      o.x = fx; o.y = fy;
    }
  }
    const rect = x => [x.x, x.y, x.w, x.h];
  // 화단 안으로 들어가 꽃을 돌볼 수 있다(막힘 구역으로 등록하지 않는다).
  window.GardenLand?.blockers?.push((s, tx, ty) => st(s).list.some(x => x.map === 'farmland' && tx >= x.x - 1 && tx <= x.x + x.w && ty >= x.y - 1 && ty <= x.y + x.h + 1));

  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const BORDER_ORDER = ['soil', 'wood', 'brick', 'stone'];
  // 6단계: assets/flower-bed-borders.webp(재료 4종 × 3×3 조각, 조각은 화면에서 반 칸)가 있으면 아홉 조각으로 늘여 그린다
  function drawBedArt(g, x, alpha, tint) {
    const A = window.GardenAssets, m = Math.max(0, BORDER_ORDER.indexOf(x.border));
    if (!A?.img('flower-bed-borders')) return false;
    const X = x.x * T, Y = x.y * T, W = x.w * T, H = x.h * T, u = T / 2, cols = W / u, rows = H / u;
    g.save(); g.globalAlpha *= alpha; g.fillStyle = 'rgba(40,30,20,.25)'; g.fillRect(X, Y + 4, W, H); g.restore();
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const sr = r === 0 ? 0 : r === rows - 1 ? 2 : 1, sc = c === 0 ? 0 : c === cols - 1 ? 2 : 1;
      A.draw(g, 'flower-bed-borders', sr * 12 + m * 3 + sc, X + c * u, Y + r * u, u, 0, 0, alpha);
    }
    if (tint) { g.save(); g.fillStyle = tint; g.fillRect(X, Y, W, H); g.restore(); }
    return true;
  }
  function drawBed(g, s, x, alpha = 1, tint = '') {
    if (drawBedArt(g, x, alpha, tint)) return;
    const X = x.x * T, Y = x.y * T, W = x.w * T, H = x.h * T, Bd = BORDERS[x.border] || BORDERS.soil;
    g.save(); g.globalAlpha *= alpha; g.imageSmoothingEnabled = false;
    px(g, X, Y + 4, W, H, 'rgba(40,30,20,.25)');
    px(g, X, Y, W, H, Bd.edge); px(g, X + 4, Y + 4, W - 8, H - 8, '#5a3e26'); px(g, X + 6, Y + 6, W - 12, H - 12, '#6e4c30');
    // 테두리 무늬
    if (x.border === 'wood') { for (let i = 0; i < W; i += 24) px(g, X + i, Y, 2, 4, '#4a2e1a'); px(g, X, Y, W, 2, Bd.top); }
    else if (x.border === 'brick') { for (let i = 0; i < W; i += 12) { px(g, X + i, Y, 10, 3, Bd.top); px(g, X + i, Y + H - 4, 10, 3, Bd.top); } for (let j = 0; j < H; j += 12) { px(g, X, Y + j, 3, 10, Bd.top); px(g, X + W - 4, Y + j, 3, 10, Bd.top); } }
    else if (x.border === 'stone') { for (let i = 0; i < W; i += 16) { px(g, X + i + 1, Y, 14, 4, Bd.top); px(g, X + i + 1, Y + H - 5, 14, 4, Bd.top); } for (let j = 0; j < H; j += 16) { px(g, X, Y + j + 1, 4, 14, Bd.top); px(g, X + W - 5, Y + j + 1, 4, 14, Bd.top); } }
    else { px(g, X + 2, Y + 2, W - 4, 2, Bd.top); }
    if (tint) { px(g, X, Y, W, H, tint); }
    g.restore();
  }
  function drawFlower(g, s, f, cx, cy) {
    const sg = stage(s, f), col = COL[f.c][1], o = (dx, dy, w, h, c) => px(g, cx + dx * 3, cy + dy * 3, w * 3, h * 3, c);
    // 6단계: assets/garden-flowers.webp(꽃·색 20줄 × 새싹·잎·봉오리·개화·겨울잠)가 있으면 그것을 쓴다
    const row = FLOWER_ROWS.indexOf(f.k + ':' + f.c);
    if (row >= 0 && window.GardenAssets?.draw(g, 'garden-flowers', row * 5 + (sg === 9 ? 4 : Math.min(3, Math.max(0, sg))), cx, cy, 48)) return;
    if (sg === 9) { o(-1, -3, 1, 3, '#7a5a3a'); o(0, -4, 1, 4, '#8a6a44'); return; }
    if (sg === 0) { o(-1, -2, 1, 2, '#8fc06a'); o(0, -3, 1, 3, '#5f8a3e'); return; }
    o(0, -7, 1, 7, '#4f7a2e'); o(-2, -4, 2, 1, '#8fc06a'); o(1, -5, 2, 1, '#8fc06a');
    if (sg === 1) return;
    if (sg === 2) { o(-1, -9, 3, 2, col); return; }
    if (f.k === 'sunflower') { o(0, -12, 1, 12, '#4f7a2e'); o(-3, -15, 7, 5, L); o(-2, -15, 5, 5, col); o(-3, -14, 7, 3, col); o(-1, -14, 3, 3, '#6b3f1e'); return; }
    if (f.k === 'tulip') { o(-2, -11, 5, 4, L); o(-1, -11, 3, 4, col); o(-2, -12, 1, 2, col); o(2, -12, 1, 2, col); if (f.c === 'striped') o(0, -11, 1, 3, '#fff'); return; }
    o(-2, -11, 5, 4, L); o(-1, -11, 3, 4, col); o(-2, -10, 5, 2, col); o(0, -10, 1, 1, '#00000033');
  }
  const L = '#3b2a1c';

  // ---------- 꿀 ----------
  window.GardenMachines && (window.GardenMachines.honeyOf = (s, hive) => {
    const count = {};
    for (const b of st(s).list) if (b.map === hive.map) b.cells.forEach((f, i) => {
      if (!bloomed(f)) return;
      const cx = b.x + (i % b.w) + .5, cy = b.y + Math.floor(i / b.w) + .5;
      if (Math.hypot(cx - hive.x, cy - hive.y) <= 5) count[f.k] = (count[f.k] || 0) + 1;
    });
    const best = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
    return best && best[1] >= 2 ? KINDS[best[0]].honey : 'honey';
  });

  const basePanel = G.panel;
  G.panel = (s, id, icon) => {
    if (/^bed-/.test(id)) { const x = byId(s, id.slice(4)); if (!x) return null; return { title: `화단 · ${BORDERS[x.border].name} 테두리`, html: bedPanel(s, icon, x) }; }
    return basePanel?.(s, id, icon);
  };

  let lastDay = -1;
  G.extend({
    ensure(c, s) { if (s) st(s); },
    actions: { bed: (s, a, id, b) => act(s, a, id, b) },
    sleep(s, notes) { overnight(s, notes); },
    layers(s, map) {
      if (!s?.content) return [];
      if (s.day !== lastDay) { lastDay = s.day; sync(s); }
      const out = [];
      for (const x of st(s).list) {
        if (x.map !== map.id) continue;
        // 화단 바닥은 맨 뒤(윗변 기준), 꽃은 칸마다 따로(사람과 앞뒤가 맞게)
        out.push({ x: (x.x + x.w / 2) * T, y: x.y * T - 40, draw: g => drawBed(g, s, x) });
        x.cells.forEach((f, i) => { if (!f) return; const cx = (x.x + (i % x.w) + .5) * T, cy = (x.y + Math.floor(i / x.w) + .78) * T; out.push({ x: cx, y: cy, draw: g => drawFlower(g, s, f, cx, cy) }); });
      }
      return out;
    }
  });

  // ---------- 편집 모드: 화단 만들기 ----------
  const E = window.FarmEdit;
  if (E) E.register('flowerbed', {
    name: '화단', movable: false,
    none: '',
    icon: () => `<span class="fb-ico">${flowerImg('rose', 'red', 3)}</span>`,
    list: s => st(s).list,
    rect,
    available: s => Math.max(0, MAX_BEDS - st(s).list.length),
    size: opt => dims(opt.size),
    options(s, opt) {
      opt.border = BORDERS[opt.border] ? opt.border : 'soil'; opt.size = SIZES.includes(opt.size) ? opt.size : '2x1';
      const c = costOf(opt.border, opt.size);
      return `<span class="fe-lab">테두리</span>${Object.entries(BORDERS).map(([k, b]) => `<button class="fe-tool${opt.border === k ? ' on' : ''}" data-fe-opt="border:${k}">${b.name}</button>`).join('')}
        <span class="fe-lab">크기</span>${SIZES.map(z => `<button class="fe-tool${opt.size === z ? ' on' : ''}" data-fe-opt="size:${z}">${z.replace('x', '×')}</button>`).join('')}
        <span class="fe-cost${hasAll(s, c) ? '' : ' bad'}">${costText(c)}</span>`;
    },
    area(s, mapId, tx, ty, opt) {
      const [w, h] = dims(opt.size), border = BORDERS[opt.border] ? opt.border : 'soil';
      if (st(s).list.length >= MAX_BEDS) return `화단은 ${MAX_BEDS}개까지 만들 수 있습니다.`;
      if (!hasAll(s, costOf(border, opt.size))) return `${costText(costOf(border, opt.size))}${josa(costText(costOf(border, opt.size)), '이', '가')} 필요합니다.`;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const why = E.freeSpot(s, mapId, tx + i + .5, ty + j + .5); if (why) return why; }
      const [fx, fy] = front({ x: tx, y: ty, w, h });
      if (!F.canStand(mapId, fx * T, fy * T, 12)) return '화단 앞에 설 자리가 있어야 합니다.';
      return '';
    },
    place(s, map, x, y, rot, h, opt) {
      const B = st(s), [w, hh] = dims(opt.size), border = BORDERS[opt.border] ? opt.border : 'soil', cost = costOf(border, opt.size);
      if (!hasAll(s, cost)) return null;
      for (const [k, v] of Object.entries(cost)) F.removeItem(s, k, v);
      let n = 1; while (B.list.some(q => q.id === 'b' + n)) n++;
      const it = { id: 'b' + n, map, x: h.tx, y: h.ty, w, h: hh, border, cells: Array(w * hh).fill(null) };
      B.list.push(it); sync(s); return it;
    },
    unplace(s, id) {   // 실행 취소: 재료를 모두 돌려준다
      const B = st(s), i = B.list.findIndex(q => q.id === id); if (i < 0 || B.list[i].cells.some(Boolean)) return;
      const x = B.list.splice(i, 1)[0]; for (const [k, v] of Object.entries(costOf(x.border, `${x.w}x${x.h}`))) F.addItem(s, k, v); sync(s);
    },
    move() {},
    canRemove: (s, x) => x.cells.some(Boolean) ? '꽃을 모두 캐낸 뒤에 철거할 수 있습니다.' : '',
    snapshot: (s, x) => JSON.parse(JSON.stringify(x)),
    remove(s, x) {   // 철거: 재료 절반을 돌려받는다
      const B = st(s), i = B.list.indexOf(x); if (i < 0) return false;
      B.list.splice(i, 1); for (const [k, v] of Object.entries(costOf(x.border, `${x.w}x${x.h}`))) F.addItem(s, k, Math.floor(v / 2)); sync(s); return true;
    },
    restore(s, snap) {   // 철거 취소: 돌려받은 절반을 다시 낸다
      for (const [k, v] of Object.entries(costOf(snap.border, `${snap.w}x${snap.h}`))) F.removeItem(s, k, Math.min(Math.floor(v / 2), num(s.inventory[k])));
      st(s).list.push(snap); sync(s);
    },
    ghost(g, x, y, r, okk, rot, h, opt) {
      if (!h) return;
      const [w, hh] = dims(opt.size);
      drawBed(g, window.GardenScene?.state?.(), { x: h.tx, y: h.ty, w, h: hh, border: BORDERS[opt.border] ? opt.border : 'soil' }, .6, okk ? '' : 'rgba(220,70,60,.35)');
    }
  });

  window.GardenFlowers = { KINDS, COL, BORDERS, SIZES, st, act, overnight, costOf, bloomed, child, sync };
})();
