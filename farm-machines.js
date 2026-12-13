/* 1-3 가공 기계. 작업대에서 만들고 편집 모드(B)로 뒤뜰·남쪽 개간지에 놓는다.
 * 저장실 선반(life.js)과 같은 가공 목록·재료·완성품을 쓴다. 다른 점은 시간이다.
 *  - 저장실: 여러 칸에 한꺼번에 맡기고 며칠 뒤 꺼낸다.
 *  - 기계: 한 대에 한 가지씩, 몇 시간이면 끝난다(저장실 하루 = 기계 6시간). 잠자는 동안에도 돌아간다.
 * 완성되면 기계 위에 표시가 뜨고, 다가가 X를 누르면 꺼낸 뒤 다음 일을 맡길 수 있다. */
(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F || !G?.extend || !G.cellar) return;
  const { num, rec, ok, fail, josa } = G._, T = F.TILE, I = F.ITEMS;
  const { PROCESS, canPay, pay, costLabel } = G.cellar;
  const HOURS_PER_DAY = 6;
  const KINDS = {
    dryer: { name: '건조대', jobs: ['dry_herb', 'dry_mushroom'], cost: { timber: 30, fiber: 20 }, desc: '허브와 버섯을 말립니다.' },
    preserves: { name: '병조림 솥', jobs: ['jam', 'bjam', 'pickle', 'cordial'], cost: { timber: 20, stone: 20, iron: 5 }, desc: '잼·절임·코디얼을 만듭니다.' },
    smoker: { name: '훈제통', jobs: ['smoke'], cost: { stone: 30, timber: 15, iron: 3 }, desc: '생선을 훈제합니다.' },
    press: { name: '치즈 틀', jobs: ['cheese', 'aged'], cost: { timber: 35, iron: 8 }, desc: '우유로 치즈를 굳히고 숙성합니다.' }
  };
  const MAX_EACH = 8;
  const now = s => num(s.day) * 1440 + num(s.minutes);
  const mins = p => p[2] * HOURS_PER_DAY * 60;
  const timeText = m => m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ' ' + (m % 60) + '분' : ''}` : `${Math.max(1, Math.ceil(m))}분`;
  const proc = id => PROCESS.find(p => p[0] === id);
  const outOf = p => Object.keys(p[4])[0];

  function st(s) {
    const c = s.content || (s.content = {});
    if (!rec(c.machines)) c.machines = {};
    const m = c.machines;
    if (!rec(m.pending)) m.pending = {};
    for (const k of Object.keys(KINDS)) m.pending[k] = Math.max(0, Math.floor(num(m.pending[k])));
    if (!Array.isArray(m.list)) m.list = [];
    m.list = m.list.filter(x => rec(x) && KINDS[x.kind] && typeof x.id === 'string');
    for (const x of m.list) {
      x.map = F.MAPS[x.map] ? x.map : 'garden'; x.x = +x.x || 20; x.y = +x.y || 30;
      if (x.job && (!rec(x.job) || !proc(x.job.p) || !KINDS[x.kind].jobs.includes(x.job.p))) x.job = null;
    }
    return m;
  }
  const byId = (s, id) => st(s).list.find(x => x.id === id);
  const ready = (s, x) => !!x.job && x.job.end <= now(s);
  const count = (s, k) => st(s).list.filter(x => x.kind === k).length + st(s).pending[k];

  // ---------- 그리기 (임시 도트: 6단계 에셋 문서에 정식 스프라이트 목록을 적는다) ----------
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  function drawBody(g, kind, x, y, working) {
    const o = (dx, dy, w, h, c) => px(g, x + dx * 3, y + dy * 3, w * 3, h * 3, c);
    const line = '#3b2a1c';
    if (kind === 'dryer') {   // 나무 틀에 걸린 허브 다발
      o(-7, -13, 1, 13, line); o(6, -13, 1, 13, line); o(-7, -13, 14, 1, line);
      o(-6, -12, 12, 1, '#b57a42'); o(-6, -1, 12, 1, '#8a5a30');
      for (const [dx, c] of [[-5, '#7f9e6d'], [-2, '#a6b86a'], [1, '#7f9e6d'], [4, '#9c7a4a']]) { o(dx, -11, 1, 2, '#6b4a2a'); o(dx - .5, -9, 2, 4, c); }
      o(-6, -5, 12, 1, '#c99a5e');
      return;
    }
    if (kind === 'preserves') {   // 화덕 위 구리 솥
      o(-7, -4, 14, 4, line); o(-6, -4, 12, 3, '#8d8478'); o(-3, -3, 6, 2, working ? '#e0803a' : '#4a3a2e');
      o(-6, -11, 12, 7, line); o(-5, -11, 10, 6, '#c27a45'); o(-5, -11, 10, 1, '#e0a06a'); o(-7, -12, 14, 1, line); o(-6, -12, 12, 1, '#d99460');
      if (working) { o(-2, -15, 1, 2, '#f4ead8aa'); o(1, -17, 1, 3, '#f4ead899'); }
      return;
    }
    if (kind === 'smoker') {   // 돌 훈제통과 굴뚝
      o(-6, -10, 12, 10, line); o(-5, -10, 10, 9, '#8d8478'); o(-5, -10, 10, 1, '#b2a998');
      o(-3, -6, 6, 3, line); o(-2, -6, 4, 2, working ? '#d0682e' : '#3b2f27');
      o(2, -15, 3, 5, line); o(3, -15, 1, 5, '#6d665c');
      if (working) { o(3, -18, 1, 2, '#ddd8ccaa'); o(4, -21, 2, 2, '#ddd8cc77'); }
      return;
    }
    // press: 나무 압착 틀
    o(-6, -3, 12, 3, line); o(-5, -3, 10, 2, '#8a5a30');
    o(-5, -10, 1, 7, line); o(4, -10, 1, 7, line); o(-5, -11, 10, 1, line); o(-4, -10, 8, 1, '#b57a42');
    o(-1, -13, 2, 3, '#6d665c'); o(-3, -14, 6, 1, line);
    o(-4, -6, 8, 3, line); o(-3, -6, 6, 2, '#f1e2a8');
  }
  function drawMachine(g, x, kind, now0, tint, alpha = 1) {
    const X = x.x * T, Y = x.y * T + 6;
    g.save(); g.globalAlpha *= alpha; g.imageSmoothingEnabled = false;
    g.fillStyle = 'rgba(40,30,20,.28)'; g.beginPath(); g.ellipse(X, Y + 2, 22, 6, 0, 0, Math.PI * 2); g.fill();
    const working = !!x.job && x.job.end > now0;
    drawBody(g, kind, X, Y, working);
    if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(X - 26, Y - 70, 52, 72); g.globalCompositeOperation = 'source-over'; }
    if (x.job && alpha === 1) {
      const p = proc(x.job.p), total = mins(p), left = x.job.end - now0;
      if (left > 0) {   // 진행 막대
        px(g, X - 16, Y - 56, 32, 6, '#3b2a1c'); px(g, X - 15, Y - 55, Math.round(30 * Math.min(1, 1 - left / total)), 4, '#8fc06a');
      } else {          // 완성 말풍선
        const b = Y - 64 + Math.sin(now0 * .7) * 0;
        g.fillStyle = '#fff9e8'; g.strokeStyle = '#5b3f24'; g.lineWidth = 3;
        g.beginPath(); g.roundRect?.(X - 14, b - 14, 28, 24, 8); g.fill(); g.stroke();
        g.fillStyle = '#c2742c'; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.fillText('!', X, b + 5);
      }
    }
    g.restore();
  }

  // ---------- 맵 물체·충돌 ----------
  const oid = x => 'machine_' + x.id;
  function sync(s) {
    const m = st(s);
    for (const [mapId, map] of Object.entries(F.MAPS)) {
      if (!map.objects) continue;
      for (let i = map.objects.length - 1; i >= 0; i--) { const o = map.objects[i]; if (/^machine_/.test(o.id) && !m.list.some(x => oid(x) === o.id && x.map === mapId)) map.objects.splice(i, 1); }
    }
    for (const x of m.list) {
      const list = F.MAPS[x.map]?.objects; if (!list) continue;
      let o = list.find(q => q.id === oid(x));
      if (!o) { o = { id: oid(x), kind: 'inspect', live: true, panel: 'machine-' + x.id, x: x.x, y: x.y, label: KINDS[x.kind].name }; list.push(o); }
      o.x = x.x; o.y = x.y; o.label = ready(s, x) ? `${KINDS[x.kind].name} · 완성!` : KINDS[x.kind].name;
    }
  }
  const footprint = x => [x.x - .45, x.y - .78, .9, .6];
  F.registerBeds?.(mapId => {
    const s = window.GardenScene?.state?.(); if (!s?.content?.machines?.list) return [];
    return s.content.machines.list.filter(x => x.map === mapId && !window.FarmEdit?.ignoring?.(x.id)).map(footprint);
  });
  window.GardenLand?.blockers?.push((s, tx, ty) => st(s).list.some(x => x.map === 'farmland' && x.x > tx - .6 && x.x < tx + 1.6 && x.y > ty - .5 && x.y < ty + 1.7));

  // ---------- 동작 ----------
  function act(s, a, id, b) {
    const m = st(s);
    if (a === 'build') {
      const k = KINDS[id]; if (!k) return fail('알 수 없는 기계입니다.');
      if (count(s, id) >= MAX_EACH) return fail(`${k.name}${josa(k.name, '은', '는')} ${MAX_EACH}대까지 만들 수 있습니다.`);
      if (!Object.entries(k.cost).every(([i, n]) => num(s.inventory[i]) >= n)) return fail(`${costLabel(k.cost)}${josa(costLabel(k.cost), '이', '가')} 필요합니다.`);
      for (const [i, n] of Object.entries(k.cost)) F.removeItem(s, i, n);
      m.pending[id]++; F.save(s);
      return ok(`${k.name}${josa(k.name, '을', '를')} 만들었습니다. 편집 모드(B)에서 뒤뜰이나 남쪽 개간지에 놓으세요.`);
    }
    const x = byId(s, id); if (!x) return fail('기계를 찾지 못했습니다.');
    const panel = 'machine-' + x.id;
    if (a === 'start') {
      const p = proc(b); if (!p || !KINDS[x.kind].jobs.includes(b)) return fail('이 기계로는 할 수 없는 일입니다.');
      if (x.job) return fail('이미 일을 하고 있습니다.');
      if (!canPay(s, p[3])) return fail(`${costLabel(p[3])}${josa(costLabel(p[3]), '이', '가')} 필요합니다.`);
      pay(s, p[3]); x.job = { p: p[0], start: now(s), end: now(s) + mins(p) }; F.save(s); sync(s);
      return ok(`${p[1]}${josa(p[1], '을', '를')} 시작했습니다. ${timeText(mins(p))} 뒤에 완성됩니다.`, { panel });
    }
    if (a === 'collect') {
      if (!ready(s, x)) return fail('아직 완성되지 않았습니다.');
      const p = proc(x.job.p), got = { ...p[4] };
      if (Object.entries(got).some(([i, n]) => F.roomFor(s, i) < n)) return fail('가방에 자리가 없습니다.');
      x.job = null; const d = F.receiveItems(s, got); F.save(s); sync(s);
      return ok(`${KINDS[x.kind].name}에서 꺼냈습니다 · ${F.inventoryText(got)}${d.text ? ' ' + d.text : ''}`, { panel });
    }
    if (a === 'again') {   // 꺼내고 같은 일을 바로 다시 맡기기
      const last = x.job?.p, r = act(s, 'collect', id);
      if (!r.ok || !last) return r;
      const r2 = act(s, 'start', id, last);
      return r2.ok ? ok(`${r.text} · 다시 맡겼습니다.`, { panel }) : ok(`${r.text} (${r2.text})`, { panel });
    }
    return fail('알 수 없는 동작입니다.');
  }

  // ---------- 화면 ----------
  const svgIcon = kind => {
    const c = document.createElement?.('canvas'); if (!c?.getContext) return '';
    c.width = 48; c.height = 48; const g = c.getContext('2d'); g.translate(0, 0);
    drawBody(g, kind, 24, 46, false);
    return `<img class="mc-art" alt="" src="${c.toDataURL()}">`;
  };
  const art = {}; const artOf = k => art[k] || (art[k] = svgIcon(k));
  function machinePanel(s, icon, x) {
    const k = KINDS[x.kind], t = now(s);
    let head;
    if (!x.job) head = `<p class="mc-state">쉬는 중 · 아래에서 맡길 일을 고르세요.</p>`;
    else {
      const p = proc(x.job.p), left = x.job.end - t, out = outOf(p);
      head = left > 0
        ? `<div class="mc-job"><span class="cl-ico">${icon(out)}</span><div><b>${p[1]}</b><i class="cl-bar"><i style="width:${Math.round(Math.min(1, 1 - left / mins(p)) * 100)}%"></i></i><small>${timeText(left)} 남음</small></div></div>`
        : `<div class="mc-job done"><span class="cl-ico">${icon(out)}</span><div><b>${p[1]} 완성!</b><small>${F.inventoryText(p[4])}</small></div>
           <button class="primary" data-content="machine:collect:${x.id}">꺼내기</button>${canPay(s, p[3]) ? `<button class="small-btn" data-content="machine:again:${x.id}">꺼내고 다시 맡기기</button>` : ''}</div>`;
    }
    const tiles = k.jobs.map(proc).map(p => {
      const out = outOf(p), okp = canPay(s, p[3]);
      const have = id => id === 'fish' ? G.cellar.fishCount(s) : num(s.inventory[id]);
      const ings = Object.entries(p[3]).map(([id, n]) => `<span class="cl-ing ${have(id) >= n ? 'ok' : ''}">${id === 'fish' ? '<span class="emoji-icon">🐟</span>' : icon(id)}<em>${Math.min(99, have(id))}/${n}</em></span>`).join('');
      return `<article class="cl-tile ${okp && !x.job ? 'can' : ''}"><div class="cl-head"><span class="cl-out">${icon(out)}<em>×${p[4][out]}</em></span><span class="cl-days">${timeText(mins(p))}</span></div><h4>${p[1]}</h4><div class="cl-ings">${ings}</div>
        <button class="small-btn" data-content="machine:start:${x.id}:${p[0]}" ${!x.job && okp ? '' : 'disabled'}>${x.job ? '작업 중' : okp ? '맡기기' : '재료 부족'}</button></article>`;
    }).join('');
    return `<div class="cl-wrap mc-wrap"><div class="cl-top mc-top">${artOf(x.kind)}<div><b>${k.name}</b><small>${k.desc} 저장실 선반과 같은 재료로, 하루 걸리던 일을 ${HOURS_PER_DAY}시간에 끝냅니다. 자는 동안에도 돌아갑니다.</small></div></div>
      ${head}<h3 class="book-heading">맡길 수 있는 일</h3><div class="cl-grid">${tiles}</div></div>`;
  }
  function benchCards(s, icon) {
    return `<div class="mc-bench"><h3 class="book-heading">가공 기계</h3>${Object.entries(KINDS).map(([id, k]) => {
      const okk = Object.entries(k.cost).every(([i, n]) => num(s.inventory[i]) >= n), n = count(s, id), pend = st(s).pending[id];
      return `<div class="ch-build"><span class="ch-ico">${artOf(id)}</span><div><b>${k.name}</b><small>${k.desc} · ${Object.entries(k.cost).map(([i, v]) => `<span class="${num(s.inventory[i]) >= v ? 'ok' : ''}">${I[i].name} ${num(s.inventory[i])}/${v}</span>`).join(' · ')}${pend ? ` · 놓지 않은 것 ${pend}대(편집 모드 B)` : ''}</small></div>
        <button class="small-btn" data-content="machine:build:${id}" ${okk && n < MAX_EACH ? '' : 'disabled'}>만들기</button></div>`;
    }).join('')}</div>`;
  }
  // 저장실 화면에 정원 기계 상황을 한 줄로 보여 준다(같은 가공 목록이라는 연결).
  function cellarNote(s) {
    const m = st(s); if (!m.list.length) return '<p class="mc-note">작업대에서 가공 기계를 만들어 정원에 놓으면, 같은 일을 몇 시간 만에 끝낼 수 있습니다.</p>';
    const done = m.list.filter(x => ready(s, x)).length, busy = m.list.filter(x => x.job && !ready(s, x)).length;
    return `<p class="mc-note">정원 가공 기계 ${m.list.length}대 · 작업 중 ${busy} · 완성 ${done}${done ? ' (기계 앞에서 꺼내 주세요)' : ''}</p>`;
  }

  const basePanel = G.panel;
  G.panel = (s, id, icon) => {
    if (/^machine-/.test(id)) { const x = byId(s, id.slice(8)); if (!x) return null; return { title: KINDS[x.kind].name, html: machinePanel(s, icon, x) }; }
    const r = basePanel?.(s, id, icon);
    if (id === 'cellar' && r) r.html = cellarNote(s) + r.html;
    return r;
  };
  const baseBench = G.chestBench;
  G.chestBench = (s, icon) => (baseBench?.(s, icon) || '') + benchCards(s, icon);

  let lastNow = -1;
  G.extend({
    ensure(c, s) { if (s) st(s); },
    actions: { machine: (s, a, id, b) => act(s, a, id, b) },
    sleep(s, notes) {
      const n = st(s).list.filter(x => x.job && x.job.end <= now(s)).length;
      if (n) notes.push(`정원 가공 기계 ${n}대에서 완성품이 기다리고 있습니다.`);
    },
    layers(s, map) {
      if (!s?.content) return [];
      const t = now(s);
      if (t !== lastNow) { lastNow = t; sync(s); }
      return st(s).list.filter(x => x.map === map.id && !window.FarmEdit?.hidden?.(x.id)).map(x => ({ x: x.x * T, y: x.y * T + 6, draw: g => drawMachine(g, x, x.kind, t) }));
    }
  });

  // ---------- 편집 모드 등록 ----------
  const E = window.FarmEdit;
  if (E) for (const [kind, k] of Object.entries(KINDS)) E.register('m_' + kind, {
    name: k.name, rotates: false,
    none: `놓지 않은 ${k.name}${josa(k.name, '이', '가')} 없습니다. 작업대에서 만들어 보세요.`,
    icon: () => artOf(kind),
    list: s => st(s).list.filter(x => x.kind === kind),
    available: s => st(s).pending[kind],
    place(s, map, x, y) {
      const m = st(s); if (m.pending[kind] <= 0) return null;
      let n = 1; while (m.list.some(q => q.id === 'm' + n)) n++;
      const it = { id: 'm' + n, kind, map, x: +x.toFixed(2), y: +y.toFixed(2), job: null };
      m.list.push(it); m.pending[kind]--; sync(s); return it;
    },
    unplace(s, id) { const m = st(s), i = m.list.findIndex(q => q.id === id); if (i >= 0 && !m.list[i].job) { m.list.splice(i, 1); m.pending[kind]++; sync(s); } },
    move(s, it, map, x, y) { if (!it) return; it.map = map; it.x = +x.toFixed(2); it.y = +y.toFixed(2); sync(s); },
    canRemove: (s, it) => it.job ? (ready(s, it) ? '먼저 완성품을 꺼내 주세요.' : '일이 끝난 뒤에 거둘 수 있습니다.') : '',
    snapshot: (s, it) => JSON.parse(JSON.stringify(it)),
    remove(s, it) { const m = st(s), i = m.list.indexOf(it); if (i < 0) return false; m.list.splice(i, 1); m.pending[kind]++; sync(s); return true; },
    restore(s, snap) { const m = st(s); if (m.pending[kind] > 0) m.pending[kind]--; m.list.push(snap); sync(s); },
    ghost(g, x, y, r, okk) { drawMachine(g, { x, y, job: null }, kind, 0, okk ? '' : 'rgba(220,70,60,.45)', .6); }
  });

  window.GardenMachines = { KINDS, st, act, now, mins, HOURS_PER_DAY };
})();
