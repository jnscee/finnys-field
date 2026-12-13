// 보관 상자: 정원 작업대 옆에 놓인 나무 상자. 상자 하나에 36칸, 작업대에서 더 만들 수 있다(최대 6개).
// 스타듀밸리처럼 위에는 상자 칸, 아래에는 가방 칸. 칸을 누르면 그 묶음을 통째로 옮긴다.
(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F || !G?.extend) return;
  const { num, rec, ok, fail, josa } = G._, T = F.TILE, I = F.ITEMS;
  const PER = 36, MAX = 6, COST = { timber: 40, stone: 10 };
  // 작업대 문 앞 한 줄에 늘어놓는다. 작업대를 옮기면(맵 편집기) 상자도 따라간다.
  const SPOT_DX = [1.75, 2.8, -1.45, -2.5, 3.85, -4.95];
  const spot = i => { const wb = F.MAPS.garden.objects.find(o => o.id === 'workbench') || { x: 33.1, y: 23.7 }; return [+(wb.x + SPOT_DX[i]).toFixed(2), +(wb.y + .95).toFixed(2)]; };
  const st = s => { const c = s.content || (s.content = {}); if (!rec(c.chests)) c.chests = { n: 1 }; c.chests.n = Math.max(1, Math.min(MAX, Math.floor(num(c.chests.n)) || 1)); return c.chests; };
  const cap = s => st(s).n * PER;
  const used = s => Object.entries(s.storage || {}).reduce((n, [id, v]) => n + (I[id] && v > 0 ? Math.ceil(v / F.STACK_SIZE) : 0), 0);
  const room = (s, id) => Math.max(0, cap(s) - used(s)) * F.STACK_SIZE + (num(s.storage?.[id]) % F.STACK_SIZE ? F.STACK_SIZE - num(s.storage[id]) % F.STACK_SIZE : 0);
  const stacks = (src, limit) => { const out = []; for (const [id, v] of Object.entries(src || {})) { if (!Object.hasOwn(I, id)) continue; for (let n = num(v); n > 0 && out.length < limit; n -= F.STACK_SIZE) out.push({ id, qty: Math.min(n, F.STACK_SIZE) }); } return out; };

  // 지은 상자 수만큼 정원에 말 걸 수 있는 상자를 둔다.
  function sync(s) {
    const n = st(s).n, list = F.MAPS.garden.objects;
    for (let i = 0; i < MAX; i++) {
      const id = 'storeChest' + i, at = list.findIndex(o => o.id === id);
      if (i < n && at < 0) { const [x, y] = spot(i); list.push({ id, kind: 'inspect', live: true, panel: 'chest', x, y, label: '보관 상자' }); }
      if (i >= n && at >= 0) list.splice(at, 1);
    }
  }
  function drawChest(g, x, y, renderer) {
    g.save();
    g.fillStyle = 'rgba(40,30,20,.28)'; g.beginPath(); g.ellipse(x, y + 2, 24, 7, 0, 0, Math.PI * 2); g.fill();
    const frame = renderer?.bFrame?.('pondProps', 0);
    if (frame) {
      const w = 48, h = Math.round(w * frame.h / frame.w);
      g.imageSmoothingEnabled = false;
      g.drawImage(frame.img, Math.round(x - w/2), Math.round(y - h), w, h);
      g.restore();
      return;
    }
    g.fillStyle = '#8a5a30'; g.fillRect(x - 21, y - 26, 42, 26);
    g.fillStyle = '#a66d3a'; for (let i = 0; i < 3; i++) g.fillRect(x - 21, y - 24 + i * 8, 42, 5);
    g.fillStyle = '#b57a42'; g.beginPath(); g.moveTo(x - 23, y - 26); g.lineTo(x - 21, y - 38); g.quadraticCurveTo(x, y - 44, x + 21, y - 38); g.lineTo(x + 23, y - 26); g.closePath(); g.fill();
    g.strokeStyle = '#5a3a1e'; g.lineWidth = 2; g.stroke(); g.strokeRect(x - 21, y - 26, 42, 26);
    g.fillStyle = '#d9b25a'; for (const sx of [-21, 17]) { g.fillRect(x + sx, y - 26, 4, 26); }
    g.fillRect(x - 4, y - 30, 8, 9); g.fillStyle = '#5a3a1e'; g.fillRect(x - 1, y - 27, 2, 4);
    g.restore();
  }
  G.extend({
    ensure(c) { if (!rec(c.chests)) c.chests = { n: 1 }; },
    layers(s, map) {
      if (map.id !== 'garden') return [];
      sync(s);
      return F.MAPS.garden.objects.filter(o => /^storeChest\d$/.test(o.id)).map(({ x, y }) => ({ x: x * T, y: y * T + 6, draw: (g, renderer) => drawChest(g, x * T, y * T + 6, renderer) }));
    },
    actions: {
      chest(s, a, id, q) {
        const n = Math.floor(num(q));
        if (a === 'put') {
          if (!I[id] || n <= 0 || num(s.inventory[id]) < n) return fail('옮길 물건을 확인해 주세요.');
          const k = Math.min(n, room(s, id)); if (k <= 0) return fail('상자가 가득 찼습니다. 작업대에서 상자를 하나 더 만들어 보세요.');
          const r = F.deposit(s, id, k); return r.ok ? ok('', { panel: 'chest' }) : r;
        }
        if (a === 'take') {
          if (!I[id] || n <= 0 || num(s.storage?.[id]) < n) return fail('꺼낼 물건을 확인해 주세요.');
          const k = Math.min(n, F.roomFor(s, id)); if (k <= 0) return fail('가방에 자리가 없습니다.');
          const r = F.withdraw(s, id, k); return r.ok ? ok('', { panel: 'chest' }) : r;
        }
        if (a === 'stack') {   // 상자에 이미 있는 물건을 가방에서 모두 채워 넣기
          let moved = 0;
          for (const k of Object.keys(s.inventory)) if (num(s.storage?.[k]) > 0 && num(s.inventory[k]) > 0) { const m = Math.min(num(s.inventory[k]), room(s, k)); if (m > 0 && F.deposit(s, k, m).ok) moved += m; }
          return moved ? ok(`같은 물건 ${moved}개를 상자에 채워 넣었습니다.`, { panel: 'chest' }) : fail('상자에 같은 물건이 없습니다.');
        }
        if (a === 'build') {
          const c = st(s); if (c.n >= MAX) return fail('상자를 더 놓을 자리가 없습니다.');
          if (!Object.entries(COST).every(([k, v]) => num(s.inventory[k]) >= v)) return fail(`목재 ${COST.timber}개와 돌 ${COST.stone}개가 필요합니다.`);
          for (const [k, v] of Object.entries(COST)) F.removeItem(s, k, v);
          c.n++; sync(s); F.save(s);
          return ok(`보관 상자를 하나 더 만들었습니다. 이제 ${c.n * PER}칸입니다.`, { panel: a === 'build' && id === 'bench' ? null : 'chest' });
        }
        return fail('알 수 없는 동작입니다.');
      }
    }
  });
  const cell = (icon, x, act) => x ? `<button class="sb-cell" data-content="chest:${act}:${x.id}:${x.qty}" title="${I[x.id].name} ${x.qty}개">${icon(x.id)}<em>${x.qty}</em></button>` : '<div class="sb-cell empty"></div>';
  function buildCard(s, icon, where) {
    const c = st(s); if (c.n >= MAX) return '<p class="ch-note">상자를 놓을 자리가 모두 찼습니다.</p>';
    const okk = Object.entries(COST).every(([k, v]) => num(s.inventory[k]) >= v);
    return `<div class="ch-build"><span class="ch-ico">${icon('timber')}</span><div><b>보관 상자 만들기</b><small>${Object.entries(COST).map(([k, v]) => `<span class="${num(s.inventory[k]) >= v ? 'ok' : ''}">${I[k].name} ${num(s.inventory[k])}/${v}</span>`).join(' · ')} → +${PER}칸 (${c.n}/${MAX}개)</small></div>
      <button class="small-btn" data-content="chest:build:${where}" ${okk ? '' : 'disabled'}>만들기</button></div>`;
  }
  function panel(s, icon) {
    const box = stacks(s.storage, cap(s)), bag = F.bagStacks(s), C = cap(s), B = F.bagCapacity(s);
    const top = []; for (let i = 0; i < C; i++) top.push(cell(icon, box[i], 'take'));
    const low = []; for (let i = 0; i < B; i++) low.push(cell(icon, bag[i], 'put'));
    return `<div class="ch-wrap"><div class="ch-head"><b>보관 상자</b><small>${used(s)} / ${C}칸 · 칸을 누르면 묶음째 옮깁니다</small><button class="small-btn" data-content="chest:stack">같은 물건 채워 넣기</button></div>
      <div class="sb-grid ch-box">${top.join('')}</div>
      <div class="ch-arrow">⇅</div>
      <div class="ch-head"><b>피니안의 가방</b><small>${bag.length} / ${B}칸</small></div>
      <div class="sb-grid ch-bag">${low.join('')}</div>${buildCard(s, icon, 'chest')}</div>`;
  }
  const basePanel = G.panel;
  G.panel = (s, id, icon) => id === 'chest' ? (st(s), { title: '보관 상자', html: panel(s, icon) }) : basePanel?.(s, id, icon);
  G.chestBench = (s, icon) => buildCard(s, icon, 'bench');
  G.chestInfo = s => ({ n: st(s).n, cap: cap(s), used: used(s) });
})();
