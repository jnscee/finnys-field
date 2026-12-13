// 보관 상자(1-4): 상자마다 따로 짐을 둔다. 첫 상자(c0)의 짐은 예전부터 쓰던 s.storage 그대로라서
// 가방의 '보관함' 탭·제작·예전 저장과 그대로 이어진다. 나머지 상자는 c.chests.list[i].items에 둔다.
// 상자는 뒤뜰·남쪽 개간지 어디든 놓을 수 있고(편집 모드, farm-edit.js), 짐이 든 채로 옮겨도 그대로다.
// 위에는 상자 칸, 아래에는 가방 칸. 칸을 누르면 그 묶음을 통째로 옮긴다(스타듀밸리식).
(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F || !G?.extend) return;
  const { num, rec, ok, fail } = G._, T = F.TILE, I = F.ITEMS;
  const PER = 36, MAX_CAP = 72, STEP = 12, MAX_BOXES = 24;
  const COST = { timber: 40, stone: 10 };            // 상자 하나
  const GROW = { timber: 25, stone: 15, fiber: 10 };  // 칸 12개 늘리기
  const COLORS = [['oak', '참나무', '#b57a42'], ['walnut', '호두나무', '#6f4527'], ['sage', '세이지', '#7f9e6d'], ['navy', '감청', '#4b6189'], ['rose', '장미', '#b45a68'], ['cream', '크림', '#e6d6aa']];
  const SORTS = [['', '분류 없음'], ['crop', '작물·꽃'], ['seed', '씨앗·묘목'], ['fish', '물고기'], ['food', '요리·가공품'], ['material', '재료'], ['other', '그 밖의 물건']];
  // 예전 상자 자리: 작업대 문 앞 한 줄.
  const SPOT_DX = [1.75, 2.8, -1.45, -2.5, 3.85, -4.95];
  const spot = i => { const wb = F.MAPS.garden.objects.find(o => o.id === 'workbench') || { x: 33.1, y: 23.7 }; return [+(wb.x + (SPOT_DX[i] ?? (i - 2) * 1.1)).toFixed(2), +(wb.y + .95).toFixed(2)]; };
  const stackCount = items => Object.entries(items || {}).reduce((n, [id, v]) => n + (I[id] && v > 0 ? Math.ceil(v / F.stackSize(id)) : 0), 0);
  const stacks = (src, limit = Infinity) => { const out = []; for (const [id, v] of Object.entries(src || {})) { if (!Object.hasOwn(I, id)) continue; for (let n = num(v); n > 0 && out.length < limit; n -= F.stackSize(id)) out.push({ id, qty: Math.min(n, F.stackSize(id)) }); } return out; };   // BlBl(main): 칸 수만큼만 만들고, 원형 속성 이름은 거른다
  const catOf = id => { const t = I[id]?.type || ''; if (t === 'crop' || t === 'flower') return 'crop'; if (t === 'seed' || t === 'sapling') return 'seed'; if (t === 'fish') return 'fish'; if (t === 'food' || t === 'cooked' || t === 'goods') return 'food'; if (t === 'material') return 'material'; return 'other'; };

  // 저장 구조 정리 + 예전 {n} 구조에서 옮기기. 예전 공용 보관함이 넘치면 두 번째 상자부터 나눠 담는다.
  function st(s) {
    const c = s.content || (s.content = {});
    if (!rec(c.chests)) c.chests = { n: 1 };
    const ch = c.chests;
    if (!rec(s.storage)) s.storage = {};
    if (!Array.isArray(ch.list)) {
      const n = Math.max(1, Math.min(6, Math.floor(num(ch.n)) || 1));
      ch.list = Array.from({ length: n }, (_, i) => { const [x, y] = spot(i); return { id: 'c' + i, map: 'garden', x, y, name: `보관 상자 ${i + 1}`, color: 'oak', cap: PER, sort: '', items: {} }; });
      // 공용 보관함이 첫 상자 칸을 넘으면 넘친 종류를 다음 상자로(종류째, 앞에서부터)
      const ids = Object.keys(s.storage).filter(id => I[id] && s.storage[id] > 0);
      let box = 1;
      while (stackCount(s.storage) > PER && box < ch.list.length) {
        const target = ch.list[box].items;
        const id = ids.pop(); if (!id) break;
        const need = Math.ceil(num(s.storage[id]) / F.stackSize(id));
        if (stackCount(target) + need > PER) { ids.push(id); box++; continue; }
        target[id] = num(target[id]) + num(s.storage[id]); delete s.storage[id];
      }
      ch.pending = 0;
    }
    ch.list = ch.list.filter(b => rec(b) && typeof b.id === 'string');
    if (!ch.list.some(b => b.id === 'c0')) { const [x, y] = spot(0); ch.list.unshift({ id: 'c0', map: 'garden', x, y, name: '보관 상자 1', color: 'oak', cap: PER, sort: '', items: {} }); }
    for (const b of ch.list) {
      b.map = F.MAPS[b.map] ? b.map : 'garden'; b.x = Number.isFinite(+b.x) ? +b.x : spot(0)[0]; b.y = Number.isFinite(+b.y) ? +b.y : spot(0)[1];
      b.cap = Math.max(PER, Math.min(MAX_CAP, Math.floor(num(b.cap)) || PER)); b.name = String(b.name || '보관 상자').slice(0, 16);
      if (!COLORS.some(([k]) => k === b.color)) b.color = 'oak'; if (!SORTS.some(([k]) => k === b.sort)) b.sort = '';
      if (b.id !== 'c0' && !rec(b.items)) b.items = {};
      if (b.id === 'c0') delete b.items;
    }
    ch.n = ch.list.length; ch.pending = Math.max(0, Math.floor(num(ch.pending)));
    if (!ch.list.some(b => b.id === ch.open)) ch.open = 'c0';
    return ch;
  }
  const boxOf = (s, id) => st(s).list.find(b => b.id === id);
  const itemsOf = (s, b) => b.id === 'c0' ? s.storage : b.items;
  const room = (s, b, id) => { const items = itemsOf(s, b), part = num(items[id]) % F.stackSize(id); return Math.max(0, b.cap - stackCount(items)) * F.stackSize(id) + (part ? F.stackSize(id) - part : 0); };
  function moveIn(s, b, id, n) {   // 가방 → 상자
    const k = Math.min(n, room(s, b, id)); if (k <= 0) return 0;
    if (b.id === 'c0') return F.deposit(s, id, k).ok ? k : 0;
    // 품종 레벨 장부(variety.js)도 같은 수만큼 함께 옮긴다
    const go = () => { if (!F.removeItem(s, id, k)) return 0; b.items[id] = num(b.items[id]) + k; return k; };
    return window.GardenVariety ? window.GardenVariety.transfer(s, 'bag', b.id, id, go) : go();
  }
  function moveOut(s, b, id, n) {  // 상자 → 가방
    const k = Math.min(n, F.roomFor(s, id)); if (k <= 0) return 0;
    if (b.id === 'c0') return F.withdraw(s, id, k).ok ? k : 0;
    if (num(b.items[id]) < k) return 0;
    const go = () => { b.items[id] -= k; if (!b.items[id]) delete b.items[id]; const fresh = !num(s.inventory[id]); s.inventory[id] = num(s.inventory[id]) + k; if (fresh) F.autoQuick?.(s, id); return k; };
    return window.GardenVariety ? window.GardenVariety.transfer(s, b.id, 'bag', id, go) : go();
  }
  function sortItems(items) {
    const order = SORTS.map(([k]) => k);
    const keys = Object.keys(items).filter(id => I[id]).sort((a, b) => order.indexOf(catOf(a)) - order.indexOf(catOf(b)) || (I[a].name < I[b].name ? -1 : 1));
    const out = {}; for (const k of keys) out[k] = items[k]; return out;
  }

  // 편집 모드에서 쓰는 설치 규칙과 동작.
  // 상자 몸통만 막고, 앞쪽(b.x, b.y)은 비워 둔다(말을 거는 자리).
  const footprint = b => [b.x - .45, b.y - .78, .9, .6];
  F.registerBeds?.(mapId => {   // 상자는 지나갈 수 없다
    const s = window.GardenScene?.state?.(); if (!s?.content?.chests?.list) return [];
    return s.content.chests.list.filter(b => b.map === mapId && !window.FarmEdit?.ignoring?.(b.id)).map(footprint);
  });
  function addBox(s, map, x, y) {
    const ch = st(s); if (ch.list.length >= MAX_BOXES) return null;
    let n = 1; while (ch.list.some(b => b.id === 'c' + n)) n++;
    const b = { id: 'c' + n, map, x: +x.toFixed(2), y: +y.toFixed(2), name: `보관 상자 ${ch.list.length + 1}`, color: 'oak', cap: PER, sort: '', items: {} };
    ch.list.push(b); ch.n = ch.list.length; return b;
  }
  const empty = (s, b) => stackCount(itemsOf(s, b)) === 0;

  const oid = b => 'storeChest' + b.id.slice(1);   // c0 → storeChest0 (예전 id 그대로)
  // 대화 가능한 물체로 상자를 맵에 둔다(맵마다, 위치가 바뀌면 다시).
  function sync(s) {
    const ch = st(s);
    for (const [mapId, m] of Object.entries(F.MAPS)) {
      if (!m.objects) continue;
      for (let i = m.objects.length - 1; i >= 0; i--) { const o = m.objects[i]; if (/^storeChest/.test(o.id) && !ch.list.some(b => oid(b) === o.id && b.map === mapId)) m.objects.splice(i, 1); }
    }
    for (const b of ch.list) {
      const list = F.MAPS[b.map]?.objects; if (!list) continue;
      let o = list.find(q => q.id === oid(b));
      if (!o) { o = { id: oid(b), kind: 'inspect', live: true, panel: 'chest-' + b.id, x: b.x, y: b.y, label: b.name }; list.push(o); }
      o.x = b.x; o.y = b.y; o.label = b.name; o.panel = 'chest-' + b.id;
    }
  }
  function drawChest(g, b, renderer, alpha = 1, tint = '') {
    const x = b.x * T, y = b.y * T + 6;
    g.save(); g.globalAlpha *= alpha;
    g.fillStyle = 'rgba(40,30,20,.28)'; g.beginPath(); g.ellipse(x, y + 2, 24, 7, 0, 0, Math.PI * 2); g.fill();
    const art = window.GardenAssets;   // 6단계: assets/storage-chests.webp(색 6칸)가 있으면 그것을 쓴다
    if (art?.draw(g, 'storage-chests', Math.max(0, COLORS.findIndex(([k]) => k === b.color)), x, y, 48)) {
      if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(x - 26, y - 48, 52, 52); }
      g.restore(); return;
    }
    const frame = renderer?.bFrame?.('pondProps', 0);
    if (frame) {
      const w = 48, h = Math.round(w * frame.h / frame.w);
      g.imageSmoothingEnabled = false;
      g.drawImage(frame.img, Math.round(x - w / 2), Math.round(y - h), w, h);
    } else {
      g.fillStyle = '#8a5a30'; g.fillRect(x - 21, y - 26, 42, 26);
      g.fillStyle = '#b57a42'; g.fillRect(x - 23, y - 36, 46, 10);
      g.strokeStyle = '#5a3a1e'; g.lineWidth = 2; g.strokeRect(x - 21, y - 26, 42, 26);
    }
    // 상자 색: 앞면 띠
    const col = (COLORS.find(([k]) => k === b.color) || COLORS[0])[2];
    if (b.color !== 'oak') { g.fillStyle = col; g.globalAlpha *= .85; g.fillRect(x - 17, y - 13, 34, 5); g.globalAlpha /= .85; }
    if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(x - 26, y - 48, 52, 52); }
    g.restore();
  }

  G.extend({
    ensure(c, s) { if (s) st(s); },
    layers(s, map) {
      if (!s?.content) return [];
      sync(s);
      return st(s).list.filter(b => b.map === map.id && !(window.FarmEdit?.hidden?.(b.id))).map(b => ({ x: b.x * T, y: b.y * T + 6, draw: (g, renderer) => drawChest(g, b, renderer) }));
    },
    actions: {
      chest(s, a, id, q) {
        const ch = st(s), b = boxOf(s, ch.open) || boxOf(s, 'c0'), n = Math.floor(num(q)), panel = 'chest-' + b.id;
        if (a === 'put') {
          if (!I[id] || n <= 0 || num(s.inventory[id]) < n) return fail('옮길 물건을 확인해 주세요.');
          if (!moveIn(s, b, id, n)) return fail('상자가 가득 찼습니다. 상자를 넓히거나 하나 더 만들어 보세요.');
          F.save(s); return ok('', { panel });
        }
        if (a === 'take') {
          if (!I[id] || n <= 0 || num(itemsOf(s, b)[id]) < n) return fail('꺼낼 물건을 확인해 주세요.');
          if (!moveOut(s, b, id, n)) return fail('가방에 자리가 없습니다.');
          F.save(s); return ok('', { panel });
        }
        if (a === 'stack') {   // 이 상자에 이미 있는 물건을 가방에서 모두 채워 넣기
          let moved = 0;
          for (const k of Object.keys(s.inventory)) if (num(itemsOf(s, b)[k]) > 0 && num(s.inventory[k]) > 0) moved += moveIn(s, b, k, num(s.inventory[k]));
          F.save(s);
          return moved ? ok(`같은 물건 ${moved}개를 상자에 채워 넣었습니다.`, { panel }) : fail('상자에 같은 물건이 없습니다.');
        }
        if (a === 'sortall') {  // 종류별 자동 분류: 이 맵에서 분류를 정해 둔 상자로 가방 물건을 나눠 담기
          let moved = 0;
          const targets = ch.list.filter(x => x.map === b.map && x.sort);
          if (!targets.length) return fail('먼저 상자마다 담을 종류를 정해 주세요.');
          for (const k of Object.keys(s.inventory)) for (const t of targets) if (catOf(k) === t.sort && num(s.inventory[k]) > 0) moved += moveIn(s, t, k, num(s.inventory[k]));
          F.save(s);
          return moved ? ok(`종류별로 ${moved}개를 나눠 담았습니다.`, { panel }) : fail('나눠 담을 물건이 없습니다.');
        }
        if (a === 'order') { if (b.id === 'c0') s.storage = sortItems(s.storage); else b.items = sortItems(b.items); F.save(s); return ok('상자를 종류별로 정리했습니다.', { panel }); }
        if (a === 'color') { if (!COLORS.some(([k]) => k === id)) return fail('색을 다시 골라 주세요.'); b.color = id; F.save(s); return ok('', { panel }); }
        if (a === 'kind') { if (!SORTS.some(([k]) => k === id)) return fail('종류를 다시 골라 주세요.'); b.sort = id; F.save(s); return ok(id ? `이 상자에는 「${SORTS.find(([k]) => k === id)[1]}」을 담습니다.` : '', { panel }); }
        if (a === 'grow') {
          if (b.cap >= MAX_CAP) return fail('이 상자는 더 넓힐 수 없습니다.');
          if (!Object.entries(GROW).every(([k, v]) => num(s.inventory[k]) >= v)) return fail(Object.entries(GROW).map(([k, v]) => `${I[k].name} ${v}`).join(' · ') + '개가 필요합니다.');
          for (const [k, v] of Object.entries(GROW)) F.removeItem(s, k, v);
          b.cap = Math.min(MAX_CAP, b.cap + STEP); F.save(s);
          return ok(`상자를 넓혔습니다. 이제 ${b.cap}칸입니다.`, { panel });
        }
        if (a === 'build') {
          if (ch.list.length + ch.pending >= MAX_BOXES) return fail('상자는 더 만들 수 없습니다.');
          if (!Object.entries(COST).every(([k, v]) => num(s.inventory[k]) >= v)) return fail(`목재 ${COST.timber}개와 돌 ${COST.stone}개가 필요합니다.`);
          for (const [k, v] of Object.entries(COST)) F.removeItem(s, k, v);
          ch.pending++; F.save(s);
          return ok('보관 상자를 만들었습니다. 편집 모드(B)에서 원하는 자리에 놓으세요.', { panel: id === 'bench' ? null : panel });
        }
        return fail('알 수 없는 동작입니다.');
      }
    }
  });

  const cell = (icon, x, act) => x ? `<button class="sb-cell" data-content="chest:${act}:${x.id}:${x.qty}" title="${I[x.id].name} ${x.qty}개">${icon(x.id)}<em>${x.qty}</em></button>` : '<div class="sb-cell empty"></div>';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  function buildCard(s, icon, where) {
    const ch = st(s); if (ch.list.length + ch.pending >= MAX_BOXES) return '<p class="ch-note">상자는 더 만들 수 없습니다.</p>';
    const okk = Object.entries(COST).every(([k, v]) => num(s.inventory[k]) >= v);
    return `<div class="ch-build"><span class="ch-ico">${icon('timber')}</span><div><b>보관 상자 만들기</b><small>${Object.entries(COST).map(([k, v]) => `<span class="${num(s.inventory[k]) >= v ? 'ok' : ''}">${I[k].name} ${num(s.inventory[k])}/${v}</span>`).join(' · ')}${ch.pending ? ` · 놓지 않은 상자 ${ch.pending}개(편집 모드 B)` : ''}</small></div>
      <button class="small-btn" data-content="chest:build:${where}" ${okk ? '' : 'disabled'}>만들기</button></div>`;
  }
  function panel(s, icon, b) {
    const items = itemsOf(s, b), box = stacks(items, b.cap), bag = F.bagStacks(s), B = F.bagCapacity(s);
    const top = []; for (let i = 0; i < b.cap; i++) top.push(cell(icon, box[i], 'take'));
    const low = []; for (let i = 0; i < B; i++) low.push(cell(icon, bag[i], 'put'));
    const growOk = b.cap < MAX_CAP && Object.entries(GROW).every(([k, v]) => num(s.inventory[k]) >= v);
    return `<div class="ch-wrap">
      <div class="ch-head ch-meta"><input class="ch-name" maxlength="16" value="${esc(b.name)}" aria-label="상자 이름" data-chest-name="${b.id}">
        <span class="ch-colors">${COLORS.map(([k, t, c]) => `<button class="ch-color${b.color === k ? ' on' : ''}" style="--c:${c}" title="${t}" data-content="chest:color:${k}"></button>`).join('')}</span>
        <select class="ch-kind" data-chest-kind aria-label="담을 종류">${SORTS.map(([k, t]) => `<option value="${k}"${b.sort === k ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="ch-head"><b>${esc(b.name)}</b><small>${stackCount(items)} / ${b.cap}칸 · 칸을 누르면 묶음째 옮깁니다</small>
        <span class="ch-tools"><button class="small-btn" data-content="chest:order">정리</button><button class="small-btn" data-content="chest:stack">같은 물건 채워 넣기</button><button class="small-btn" data-content="chest:sortall">종류별 자동 분류</button></span></div>
      <div class="sb-grid ch-box">${top.join('')}</div>
      <div class="ch-arrow">⇅</div>
      <div class="ch-head"><b>피니안의 가방</b><small>${bag.length} / ${B}칸</small></div>
      <div class="sb-grid ch-bag">${low.join('')}</div>
      ${b.cap < MAX_CAP ? `<div class="ch-build"><span class="ch-ico">${icon('stone')}</span><div><b>상자 넓히기 (+${STEP}칸)</b><small>${Object.entries(GROW).map(([k, v]) => `<span class="${num(s.inventory[k]) >= v ? 'ok' : ''}">${I[k].name} ${num(s.inventory[k])}/${v}</span>`).join(' · ')}</small></div><button class="small-btn" data-content="chest:grow" ${growOk ? '' : 'disabled'}>넓히기</button></div>` : ''}
      ${buildCard(s, icon, 'chest')}</div>`;
  }
  const basePanel = G.panel;
  G.panel = (s, id, icon) => {
    if (id === 'chest' || /^chest-/.test(id)) {
      const ch = st(s), b = boxOf(s, id === 'chest' ? 'c0' : id.slice(6)) || boxOf(s, 'c0');
      ch.open = b.id;
      return { title: b.name, html: panel(s, icon, b) };
    }
    return basePanel?.(s, id, icon);
  };
  // 이름·담을 종류 입력(버튼이 아니라서 따로 연결).
  const baseMounted = G.panelMounted;
  G.panelMounted = (box, s, id, refresh) => {
    baseMounted?.(box, s, id, refresh);
    if (!/^chest/.test(id)) return;
    const b = boxOf(s, st(s).open); if (!b) return;
    const name = box.querySelector('[data-chest-name]');
    name?.addEventListener('keydown', e => e.stopPropagation());
    name?.addEventListener('change', () => { b.name = name.value.trim().slice(0, 16) || b.name; F.save(s); sync(s); refresh?.(); });
    const kind = box.querySelector('[data-chest-kind]');
    kind?.addEventListener('change', () => { G.action(s, 'chest', 'kind', kind.value); refresh?.(); });
  };
  G.chestBench = (s, icon) => buildCard(s, icon, 'bench');
  G.chestInfo = s => { const ch = st(s); return { n: ch.list.length, cap: ch.list.reduce((a, b) => a + b.cap, 0), used: ch.list.reduce((a, b) => a + stackCount(itemsOf(s, b)), 0), pending: ch.pending }; };
  // 편집 모드(farm-edit.js)에 상자를 알려 준다.
  G.chests = { st, boxOf, addBox, empty, sync, drawChest, footprint, MAX_BOXES, itemsOf, stackCount, catOf };
})();
