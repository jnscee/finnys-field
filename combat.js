/* 전투 확장: 피니안은 정원사이자 팬텀하이브의 용병이다.
 *  1. 옛 수도원 폐허: 깊은 숲 동쪽 끝에서 내려가는 20층 미궁. 층마다 길·나무·침입자·채집 자리·첫 방문 상자가 바뀌고(층 번호로 정해짐),
 *     5·10·15·20층에는 보스가 있다. 보스를 쓰러뜨려야 다음 계단이 열린다. 5층마다 지름길(다음에 들어올 때 그 층부터).
 *  2. 여왕의 번견 의뢰: 시엘이 매주 세 가지 임무를 준다(토벌 · 미궁 도달 · 보스 · 저택 습격 방어).
 *  3. 무기·기술: 무기 강화(+1~+5, 철·흑철), 새 무기 2종(정원 큰 가위·가지치기 큰 낫), 기술 '돌 던지기'(U, 전투 숙련 3).
 *  4. 보스 패턴: 돌진 · 부하 부르기 · 내려찍기(넓은 범위) — game.js의 적 움직임이 G.bossAI를 부른다.
 * 저장: content.combat { maze: { best, gate }, missions: { week, list }, wlv: { 무기: 강화 단계 } } */
(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F || !G?.extend) return;
  const { rec, ok, fail, josa, esc } = G._, I = F.ITEMS, T = F.TILE;
  const num = (v, d = 0) => Number.isFinite(+v) && v !== null && v !== '' ? +v : d;
  const coin = window.coin;

  // ---------- 새 아이템 ----------
  if (!I.dark_iron) I.dark_iron = { id: 'dark_iron', name: '흑철', icon: '⚫', color: '#3a3a44', type: 'goods', sell: 60, description: '옛 수도원 폐허 깊은 곳에서 나는 검고 무거운 쇠입니다. 무기를 강화하는 데 씁니다.' };

  const st = s => {
    const c = s.content || (s.content = {});
    if (!rec(c.combat)) c.combat = {};
    const b = c.combat;
    if (!rec(b.maze)) b.maze = {};
    b.maze.best = Math.max(0, Math.min(MAX, Math.floor(num(b.maze.best))));
    if (b.maze.best >= 6 && s.flags && !s.flags.mazeShort) s.flags.mazeShort = true;   // 예전 저장
    b.maze.floor = Math.max(1, Math.min(MAX, Math.floor(num(b.maze.floor, 1))));
    if (!rec(b.missions)) b.missions = { week: -1, list: [] };
    if (!Array.isArray(b.missions.list)) b.missions.list = [];
    if (!rec(b.wlv)) b.wlv = {};
    return b;
  };

  /* ================= 1. 옛 수도원 폐허 ================= */
  const MAX = 20;
  const BOSSES = {
    5: { name: '밀수단 두목 외눈 잭', hp: 900, attack: 24, speed: 60, pattern: 'charge', loot: { dark_iron: 3, old_coin: 3, shade_silk: 4 },
      lines: ['외눈 잭|팬텀하이브의 정원사? 꼬맹이 하나 보내다니, 백작도 사람이 없나 보군.', '피니안|도련님 숲에서 나가 주세요. 안 그러면 던질 거예요.', '외눈 잭|……뭘?', '피니안|아저씨를요!'] },
    10: { name: '투견사 하운드', hp: 1500, attack: 30, speed: 58, pattern: 'summon', loot: { dark_iron: 5, amber: 2, shade_silk: 6 },
      lines: ['하운드|내 개들이 배가 고프다는군. 정원사 냄새가 좋대.', '피니안|개는 좋아해요! 근데 아저씨는 별로예요.'] },
    15: { name: '흑림 수도회 집행인', hp: 2300, attack: 38, speed: 52, pattern: 'slam', loot: { dark_iron: 7, truffle: 3, shade_silk: 8 },
      lines: ['집행인|이 숲은 옛 수도회의 땅이다. 백작가의 개가 들어올 곳이 아니야.', '피니안|저는 개가 아니라 정원사예요! ……도련님 정원사요.'] },
    20: { name: '검은 장미단 단장', hp: 3400, attack: 46, speed: 64, pattern: 'all', loot: { dark_iron: 10, amber: 4, old_coin: 6, shade_silk: 12 },
      lines: ['단장|여기까지 온 건 칭찬해 주지. 여왕의 번견에게 정원사가 있다는 소문, 사실이었군.', '피니안|도련님이 기다리세요. 오늘 저녁은 스튜래요. 빨리 끝내고 갈게요!'] }
  };
  for (const B of Object.values(BOSSES)) { B.hp = Math.round(B.hp * 1.8); B.attack = Math.round(B.attack * 1.4); }   // 보스: 체력 1.8배, 공격 1.4배
  // 층 번호로 정해지는 난수
  const R = (f, k) => { let h = 2166136261 ^ (f * 7919 + k * 104729); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return ((h >>> 0) % 100000) / 100000; };
  const gateFloor = best => Math.max(1, Math.min(MAX, Math.floor(Math.max(0, best - 1) / 5) * 5 + 1));
  let mazeFrom = 'deepwoods';   // 들어온 입구(뒷숲 지름길 / 깊은 숲). 나갈 때 그쪽으로 돌아간다.
  // 방과 복도로 된 층. 가로 4 × 세로 3 구획에 방을 놓고 복도로 이어, 갈림길과 막다른 방이 생긴다.
  // 깊을수록 넓고 방이 많다. 같은 주(week)의 같은 층은 늘 같은 모습이고, 주가 바뀌면 길이 달라진다.
  function buildFloor(f, week = 0) {
    const W = 48 + 2 * Math.min(6, Math.floor(f / 3)), H = 32 + 2 * Math.min(4, Math.floor(f / 5));
    const fs = f + Math.max(0, Math.floor(week)) * 131, Rf = k => R(fs, k);
    const open = new Set(), key = (x, y) => x + ',' + y;
    const carve = (cx, cy) => { for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const x = cx + dx, y = cy + dy; if (x >= 1 && y >= 2 && x <= W - 2 && y <= H - 3) open.add(key(x, y)); } };
    const COLS = 4, ROWS = 3, sw = Math.floor((W - 4) / COLS), sh = Math.floor((H - 6) / ROWS);
    const want = Math.min(COLS * ROWS, 6 + Math.min(5, Math.floor(f / 3)));
    // 구획을 섞어 방을 놓을 자리를 고른다. 왼쪽 줄 하나는 들어오는 방으로 꼭 쓴다.
    const order = Array.from({ length: COLS * ROWS }, (_, i) => i).sort((p, q) => Rf(40 + p) - Rf(40 + q));
    const startRow = Math.floor(Rf(1) * ROWS), startCell = startRow * COLS;
    const cellsUsed = [startCell, ...order.filter(i => i !== startCell)].slice(0, want);
    const rooms = cellsUsed.map((ci, n) => {
      const col = ci % COLS, row = Math.floor(ci / COLS);
      const rw = 5 + Math.floor(Rf(100 + ci) * Math.max(1, sw - 7)), rh = 4 + Math.floor(Rf(120 + ci) * Math.max(1, sh - 6));
      const x0 = 3 + col * sw + Math.floor(Rf(140 + ci) * Math.max(1, sw - rw - 1)), y0 = 4 + row * sh + Math.floor(Rf(160 + ci) * Math.max(1, sh - rh - 1));
      return { n, col, row, x0, y0, rw, rh, cx: x0 + Math.floor(rw / 2), cy: y0 + Math.floor(rh / 2), links: [] };
    });
    for (const r of rooms) for (let x = r.x0; x < r.x0 + r.rw; x++) for (let y = r.y0; y < r.y0 + r.rh; y++) carve(x, y);
    const corridor = (p, q, bendFirst) => {
      let x = p.cx, y = p.cy;
      const goX = () => { while (x !== q.cx) { x += Math.sign(q.cx - x); carve(x, y); } }, goY = () => { while (y !== q.cy) { y += Math.sign(q.cy - y); carve(x, y); } };
      carve(x, y); if (bendFirst) { goY(); goX(); } else { goX(); goY(); }
    };
    // 가까운 방끼리 이어 모든 방이 닿게 하고(나무 꼴), 한두 군데는 더 이어 돌아가는 길을 만든다.
    const dist = (p, q) => Math.abs(p.cx - q.cx) + Math.abs(p.cy - q.cy), linked = new Set([0]);
    while (linked.size < rooms.length) {
      let best = null;
      for (const i of linked) for (const r of rooms) if (!linked.has(r.n)) { const d = dist(rooms[i], r); if (!best || d < best[0]) best = [d, i, r.n]; }
      const [, i, j] = best; rooms[i].links.push(j); rooms[j].links.push(i); corridor(rooms[i], rooms[j], Rf(200 + j) < .5); linked.add(j);
    }
    for (let k = 0, added = 0; k < rooms.length && added < 1 + Math.floor(f / 8); k++) {
      const p = rooms[Math.floor(Rf(220 + k) * rooms.length)], q = rooms.filter(r => r !== p && !p.links.includes(r.n)).sort((u, v) => dist(p, u) - dist(p, v))[0];
      if (q) { p.links.push(q.n); q.links.push(p.n); corridor(p, q, Rf(240 + k) < .5); added++; }
    }
    // 들어오는 길: 왼쪽 가장자리에서 첫 방까지.
    const start = { x: 1, y: rooms[0].cy };
    for (let x = 1; x <= rooms[0].cx; x++) carve(x, start.y);
    // 계단은 들어온 방에서 가장 먼 방(복도를 따라 센 걸음 수)에 둔다.
    const depth = new Array(rooms.length).fill(-1); depth[0] = 0;
    for (const q = [0]; q.length;) { const i = q.shift(); for (const j of rooms[i].links) if (depth[j] < 0) { depth[j] = depth[i] + 1; q.push(j); } }
    const endRoom = rooms.slice(1).sort((u, v) => depth[v.n] - depth[u.n] || dist(rooms[0], v) - dist(rooms[0], u))[0] || rooms[0];
    const end = { x: endRoom.cx, y: endRoom.cy };
    const leaves = rooms.filter(r => r.n && r !== endRoom && r.links.length === 1);
    const solids = [];
    for (let ty = 0; ty < H; ty += 2) for (let tx = 0; tx < W; tx += 2) {
      let blocked = true; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (open.has(key(tx + a, ty + b))) blocked = false;
      if (blocked && !(tx <= 1 && Math.abs(ty - start.y) <= 2)) solids.push({ x: tx + .35 + R(f, tx * 31 + ty) * .3, y: ty + .2 + R(f, ty * 17 + tx) * .3, w: 1.3, h: 1.3, kind: 'tree' });
    }
    // 물건과 침입자는 방 안에만 둔다(들어오는 방과 복도는 비운다). 계단 바로 곁도 비운다.
    const inside = r => { const out = []; for (let x = r.x0 + 1; x < r.x0 + r.rw - 1; x++) for (let y = r.y0 + 1; y < r.y0 + r.rh - 1; y++) if (!(r === endRoom && Math.abs(x - end.x) <= 2 && Math.abs(y - end.y) <= 2)) out.push([x, y]); return out; };
    const cells = rooms.slice(1).flatMap(inside);
    const leafCells = (leaves.length ? leaves : rooms.slice(1).filter(r => r !== endRoom)).flatMap(inside);
    // Keep seeded locations stable unless another object already occupies the tile.
    const used = new Set();
    const pick = i => {
      let at = Math.floor(R(fs, 500 + i) * cells.length);
      for (let tries = 0; tries < cells.length && used.has(at); tries++) at = (at + 1) % cells.length;
      used.add(at);
      return cells[at] || [W / 2, H / 2];
    };
    // 막다른 방에서 고른다(상자·모을 거리). 자리가 없으면 아무 방이나.
    const pickLeaf = i => {
      if (!leafCells.length) return pick(i);
      const c = leafCells[Math.floor(R(fs, 500 + i) * leafCells.length)], at = cells.findIndex(q => q[0] === c[0] && q[1] === c[1]);
      if (at < 0 || used.has(at)) return pick(i);
      used.add(at); return c;
    };
    const boss = BOSSES[f];
    const n = boss ? 2 : Math.min(12, 4 + Math.floor(f / 2));
    const hpK = 1.3 * (1 + f * .4), atk = 14 + f * 3;   // 2026-12-15(2차): 닷새 만에 20층을 다 깨는 일이 없도록 층마다 가파르게   // 2026-12-15: 체력 1.3배, 공격 약 1.3배
    const spawns = Array.from({ length: n }, (_, i) => {
      const [sx, sy] = pick(i), r = R(f, 600 + i), type = r < .45 ? 'scout' : 'raider';
      const e = { id: `mz${f}e${i}`, x: sx + .5, y: sy + .5, type, hp: Math.round((type === 'scout' ? 70 : 100) * hpK), attack: Math.round(atk * (type === 'scout' ? .9 : 1.1)), speed: type === 'scout' ? 70 : 56, name: type === 'scout' ? '폐허의 망꾼' : '폐허의 약탈꾼' };
      if (!boss && f >= 2 && (i === 0 || (f >= 8 && i === 2))) {
        e.pattern = (f + i / 2) % 2 ? 'ring' : 'mark';
        e.name = e.pattern === 'mark' ? '폐허의 추적자' : '폐허의 파수꾼';
      }
      if (f >= 4 && R(f, 700 + i) < .25) e.elite = ['tough', 'swift', 'fierce'][i % 3];
      return e;
    });
    if (boss) { const bx = end.x - 3, by = end.y; spawns.push({ id: `mzboss${f}`, x: bx + .5, y: by + .5, type: 'boss', boss: true, bossFlag: 'mazeBoss' + f, pattern: boss.pattern, hp: boss.hp, attack: boss.attack, speed: boss.speed, name: boss.name, mazeFloor: f }); }
    const objects = [];
    for (let i = 0; i < 2 + Math.floor(f / 6); i++) { const [gx, gy] = pickLeaf(800 + i), item = f >= 5 && R(f, 810 + i) < .4 ? 'dark_iron' : R(f, 820 + i) < .5 ? 'iron' : 'stone'; objects.push({ id: `mz${f}g${i}`, kind: 'gather', x: gx + .5, y: gy + .5, resource: item, amount: item === 'dark_iron' ? 1 : 3, label: I[item].name + ' 모으기' }); }
    const [cx, cy] = pickLeaf(900);
    objects.push({ id: `mz${f}chest`, kind: 'chest', x: cx + .5, y: cy + .5, label: `수도원 폐허 ${f}층의 상자`, loot: chestLoot(f), requiredFlag: boss ? 'mazeBoss' + f : undefined });
    const down = f < MAX ? [{ id: 'mazeDown', x: end.x - .3, y: end.y - .8, w: 1.6, h: 2.6, to: 'maze', spawn: { x: 2.5 * T, y: 0, mazeFloor: f + 1 }, label: `${f + 1}층으로 내려가기`, requiredFlag: 'mazeClear', lockedText: boss ? `${boss?.name}${josa(boss?.name || '', '이', '가')} 계단을 막고 있습니다.` : '아직 이 층에 침입자가 남아 있습니다. 모두 제압하면 아래로 가는 계단이 열립니다.' }] : [];
    return {
      id: 'maze', name: `옛 수도원 폐허 · ${f}층`, shortName: `수도원 폐허 ${f}층`, w: W, h: H, ground: 'forest', wild: true, mazeFloor: f,
      trails: [[[[0, start.y + .5], [rooms[0].cx, start.y + .5]], .1]], solids, objects,
      portals: [mazeFrom === 'woods' ? { id: 'mazeUp', x: .2, y: start.y - .8, w: 1.6, h: 2.6, to: 'woods', spawn: { x: 35.4 * T, y: 20 * T }, label: '뒷숲으로 나가기' } : { id: 'mazeUp', x: .2, y: start.y - .8, w: 1.6, h: 2.6, to: 'deepwoods', spawn: { x: 41 * T, y: 22.5 * T }, label: '깊은 숲으로 나가기' }, ...down],
      spawns, entry: { x: 2.5 * T, y: (start.y + .5) * T }
    };
  }
  function chestLoot(f) {
    const loot = { iron: 2 + Math.floor(f / 3) };
    if (f % 5 === 0) loot.amber = f >= 15 ? 2 : 1;   // 호박석은 보스층 상자에서만
    if (f >= 5) loot.dark_iron = 1 + Math.floor(f / 5);
    if (f >= 8) loot.truffle = 1;
    if (f >= 10) loot.old_coin = 2;
    return loot;
  }
  function setFloor(s, f) {
    const b = st(s); b.maze.floor = f; mazeFrom = b.maze.from === 'woods' ? 'woods' : 'deepwoods';
    F.MAPS.maze = buildFloor(f, Math.floor((Math.max(1, num(s.day, 1)) - 1) / 7));
    try { window.GardenScene?.reset?.('maze'); } catch (_) {}
    return F.MAPS.maze;
  }
  // 깊은 숲 → 미궁 입구(오른쪽 아래). 지름길: 이미 깬 5층 단위 다음 층부터.
  const mazeGate = { id: 'mazeGate', x: 42.2, y: 21.5, w: 1.6, h: 2.6, to: 'maze', spawn: { x: 2.5 * T, y: 0, mazeGate: true }, label: '옛 수도원 폐허', requiredFlag: 'mazeOpen', lockedText: '오래된 돌계단이 가시덤불에 막혀 있습니다. 숲의 침입자를 3명 제압하면 덤불을 치울 수 있습니다.' };
  // 뒷숲 지름길: 뒷숲 동쪽 끝(들어온 곳의 반대편). 깊은 숲 입구로 6층까지 가 본 뒤에야(5층 보스 격파) 열린다.
  const mazeGateWoods = { ...mazeGate, id: 'mazeGateWoods', x: 36.2, y: 19, w: 1.5, h: 1.5, spawn: { x: 2.5 * T, y: 0, mazeGate: true, from: 'woods' }, label: '옛 수도원 폐허 · 지름길', requiredFlag: 'mazeShort', lockedText: '돌계단이 무너진 돌더미에 막혀 있습니다. 깊은 숲 동쪽 끝의 입구로 내려가 5층의 주인을 쓰러뜨리면 안쪽에서 길을 틀 수 있습니다.' };
  mazeGate.spawn.from = 'deepwoods'; mazeGate.stairs = mazeGateWoods.stairs = true;
  if (F.MAPS.woods && !F.MAPS.woods.portals.some(p => p.id === 'mazeGateWoods')) F.MAPS.woods.portals.push(mazeGateWoods);
  if (F.MAPS.deepwoods && !F.MAPS.deepwoods.portals.some(p => p.id === 'mazeGate')) F.MAPS.deepwoods.portals.push(mazeGate);
  setFloor({ content: {} }, 1);   // 처음 불러올 때도 맵이 있도록(저장 위치가 미궁일 수 있음)
  // 이 층에 남은 침입자 수. 모두 제압해야 아래로 가는 계단이 열린다(flags.mazeClear).
  const mazeLeft = s => (F.MAPS.maze?.spawns || []).filter(e => !s.defeated?.['maze:' + e.id] && !(e.bossFlag && s.flags?.[e.bossFlag])).length;
  // game.js가 맵을 옮기기 전에 부른다: 미궁이면 그 층을 만들고 들어갈 자리를 돌려준다.
  G.beforeMap = (s, id, spawn) => {
    if (id !== 'maze') return null;
    const b = st(s);
    if (spawn?.from) b.maze.from = spawn.from === 'woods' ? 'woods' : 'deepwoods';
    const gate = gateFloor(b.maze.best);
    const f = spawn?.mazeFloor || (spawn?.mazeGate ? (spawn.startFloor >= 1 && spawn.startFloor <= gate ? spawn.startFloor : gate) : b.maze.floor || 1);
    const m = setFloor(s, f);
    s.flags.mazeClear = !mazeLeft(s);
    if (f > b.maze.best) {
      b.maze.best = f;
      if (f >= 6 && !s.flags.mazeShort) s.flags.mazeShort = true;
      for (const m of missions(s)) {
        if (m.kind === 'depth' && tracked(s, m) && !m.done) { m.got = f; m.done = f >= m.n; }
      }
    }
    // 층을 오르내리는 데 따로 시간이 들지 않는다(2026-12-19: 층당 40분을 없앰).
    return { spawn: { ...m.entry, face: 'right' } };
  };

  /* ================= 2. 보스 패턴 ================= */
  // ctx: { S, dt, damagePlayer, addEffect, moveEntity, foeSay, spawn(e) }
  G.bossAI = (e, ctx) => {
    if (!e.pattern) return false;
    const P = ctx.S.player, dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy) || 1, all = e.pattern === 'all';
    e.pt = (e.pt || 0) + ctx.dt;
    // 발밑 표식은 이동해서, 고리는 안으로 파고들거나 밖으로 물러나 피한다.
    // 예고가 시작되면 중심과 범위를 고정하고, 같은 도형으로 판정한다.
    if (e.pattern === 'mark' || e.pattern === 'ring') {
      if (e.wind) {
        const w = e.wind;
        if ((w.t -= ctx.dt) > 0) return true;
        const d = Math.hypot(P.x - w.x, P.y - w.y);
        e.wind = null; e.attackCooldown = 1;
        if (d >= w.inner && d < w.radius) ctx.damagePlayer(e.attack, e);
        ctx.addEffect('shockwave', w.x, w.y, { maxAge: .45, radius: w.radius, inner: w.inner, color: w.color });
        return true;
      }
      if (dist > 260) { e.pt = 0; return false; }
      if (e.pt < 3.5) return false;
      const ring = e.pattern === 'ring';
      if (ring && dist > 160) return false;
      e.pt = 0; e.moving = false;
      const w = e.wind = { kind: 'zone', t: 1.25, x: ring ? e.x : P.x, y: ring ? e.y : P.y,
        inner: ring ? 64 : 0, radius: ring ? 160 : 64, color: ring ? '#cf74fa' : '#ff8657' };
      ctx.addEffect('warning', w.x, w.y, { maxAge: w.t, radius: w.radius, inner: w.inner, color: w.color });
      ctx.addEffect('say', e.x, e.y - 124, { text: ring ? '고리 안쪽은 안전해!' : '발밑을 피해!', maxAge: w.t });
      return true;
    }
    // 돌진: 잠깐 멈춰 노려본 뒤 일직선으로 달려든다
    if (e.dash) {
      e.dash.t -= ctx.dt; ctx.moveEntity(e, e.dash.vx * ctx.dt, e.dash.vy * ctx.dt);
      if (!e.dash.hit && Math.hypot(P.x - e.x, P.y - e.y) < 60) { e.dash.hit = true; ctx.damagePlayer(Math.round(e.attack * 1.3), e); }
      if (e.dash.t <= 0) e.dash = null; return true;
    }
    if (e.wind) {
      e.wind.t -= ctx.dt; if (e.wind.t > 0) return true;
      const w = e.wind; e.wind = null;
      if (w.kind === 'charge') { e.dash = { t: .55, vx: w.vx * 560, vy: w.vy * 560 }; return true; }
      if (w.kind === 'slam') { if (Math.hypot(P.x - e.x, P.y - e.y) < 175) ctx.damagePlayer(Math.round(e.attack * 1.5), e); ctx.addEffect('shockwave', e.x, e.y, { maxAge: .6, color: '#c46a4a', radius: 175 }); return true; }
    }
    if ((e.pattern === 'charge' || all) && e.pt > 4.5 && dist < 420 && dist > 90) {
      e.pt = 0; e.wind = { kind: 'charge', t: .7, vx: dx / dist, vy: dy / dist }; ctx.foeSay(e, 'attack', true);
      ctx.addEffect('warning', e.x, e.y, { maxAge: .7, radius: 60, color: '#e0603a' }); return true;
    }
    if ((e.pattern === 'slam' || all) && e.pt > 5 && dist < 200) {
      e.pt = 0; e.wind = { kind: 'slam', t: 1.1 }; ctx.foeSay(e, 'attack', true);
      ctx.addEffect('warning', e.x, e.y, { maxAge: 1.1, radius: 175, color: '#c46a4a' }); return true;
    }
    if ((e.pattern === 'summon' || all) && !e.summoned2 && e.hp < e.maxHp * (e.summoned1 ? .35 : .7)) {
      if (e.summoned1) e.summoned2 = true; else e.summoned1 = true;
      for (let i = 0; i < 2; i++) ctx.spawn({ id: e.id + 'dog' + (e.summoned2 ? 2 : 1) + i, type: 'scout', name: all ? '검은 장미단 단원' : '투견', hp: Math.round(e.maxHp * .12), attack: Math.round(e.attack * .55), speed: 92, x: e.x + (i ? 50 : -50), y: e.y + 30 });
      ctx.foeSay(e, 'hurt', true); return false;
    }
    return false;
  };

  /* ================= 3. 무기 강화·새 무기·기술 ================= */
  const NEW_W = [
    ['w_shears', '정원 큰 가위', 44, 9, 7200, { iron: 25, dark_iron: 8 }, '산울타리를 다듬던 큰 가위를 벼렸습니다. 두 번 베어 공격이 빠릅니다.', 'quick'],
    ['w_scythe', '가지치기 큰 낫', 58, 10, 12000, { dark_iron: 15, amber: 4, iron: 20 }, '높은 가지를 치던 낫입니다. 괴력 충격의 범위가 넓고 15% 확률로 두 배 피해를 줍니다.', 'wide']
  ];
  for (const w of NEW_W) G.addWeapon?.(w);
  const wl = (s, id) => Math.max(0, Math.min(5, Math.floor(num(st(s).wlv[id]))));
  const held = s => s.content?.weapon || null;
  const basePower = G.weaponPower;
  G.weaponPower = s => { const p = basePower?.(s) || 0, id = held(s); return id ? Math.round(p * (1 + .15 * wl(s, id))) + wl(s, id) * 2 : p; };
  const baseHit = G.weaponHit;
  G.weaponHit = s => held(s) === 'w_scythe' && Math.random() < .15 ? 2 : (baseHit?.(s) || 1);
  const upCost = (lv) => ({ iron: 4 * (lv + 1), ...(lv >= 1 ? { dark_iron: lv * 2 } : {}) });
  const upGold = lv => 400 * (lv + 1);
  function upgrade(s, id) {
    const c = s.content || {}; if (!(num(s.inventory?.[id]) + num(s.storage?.[id]))) return fail('가지고 있는 무기만 강화합니다.');
    const lv = wl(s, id); if (lv >= 5) return fail('이미 최대(+5)까지 강화했습니다.');
    const cost = upCost(lv), short = Object.entries(cost).filter(([k, n]) => num(s.inventory[k]) < n);
    if (short.length) return fail('재료가 모자랍니다 · ' + short.map(([k, n]) => `${I[k].name} ${num(s.inventory[k])}/${n}`).join(', '));
    if (s.gold < upGold(lv)) return fail(`${coin(upGold(lv))}이 필요합니다.`);
    for (const [k, n] of Object.entries(cost)) F.removeItem(s, k, n);
    s.gold -= upGold(lv); st(s).wlv[id] = lv + 1; F.save(s);
    const w = (G.WEAPONS || []).find(x => x[0] === id);
    return ok(`${w?.[1] || '무기'} +${lv + 1} 강화 완료`);
  }
  const baseBench = G.weaponBench;
  G.weaponBench = (s, icon) => {
    const own = (G.WEAPONS || []).filter(w => num(s.inventory?.[w[0]]) + num(s.storage?.[w[0]]) > 0);
    const rows = own.map(w => { const lv = wl(s, w[0]), cost = upCost(lv);
      return `<article class="${held(s) === w[0] ? 'on' : 'own'}">${icon(w[0])}<div><h4>${w[1]} <em>+${lv}</em></h4><small>${lv >= 5 ? '최대 강화' : `${window.priceTag(upGold(lv))} · ${Object.entries(cost).map(([k, n]) => `${I[k].name} <b class="${num(s.inventory[k]) >= n ? 'ok' : 'no'}">${num(s.inventory[k])}/${n}</b>`).join(' · ')}`}</small></div>${lv >= 5 ? '' : `<button class="primary" data-content="weapon2:up:${w[0]}">강화</button>`}</article>`; }).join('');
    return (baseBench?.(s, icon) || '') + (own.length ? `<section class="weapon-bench"><h3>무기 강화 <small>강화마다 공격력 +15%와 +2 · 흑철은 옛 수도원 폐허 5층부터</small></h3><div class="wb-list">${rows}</div></section>` : '');
  };
  // 기술: 돌 던지기(U). 전투 숙련 3부터, 돌 1개.
  G.throwSkill = s => {
    if ((G.growth?.lv?.(s, 'combat') || 1) < 3) return { ok: false, text: '돌 던지기는 전투 숙련 3부터 쓸 수 있습니다.' };
    if (num(s.inventory.stone) < 1) return { ok: false, text: '던질 돌이 없습니다.' };
    F.removeItem(s, 'stone', 1); return { ok: true, damage: Math.round(((s.player?.attack || 25) + (G.weaponPower?.(s) || 0)) * .8), range: 380 };
  };

  /* ================= 4. 여왕의 번견 의뢰 ================= */
  const week = s => Math.floor((s.day - 1) / 7);
  const MISSION_TEXT = {
    hunt: (m) => `숲속 침입자 ${m.n}명 제압 (뒷숲·야영지·깊은 숲·숲속 폐허·수도원 폐허)`,
    depth: m => `옛 수도원 폐허 ${m.n}층까지 내려가기`,
    boss: m => `${BOSSES[m.n].name} 쓰러뜨리기 (수도원 폐허 ${m.n}층)`,
    defend: m => `${m.dayName} 밤 8시 이후 뒤뜰에 숨어드는 침입자 ${m.n}명 막기`
  };
  function makeMissions(s) {
    const b = st(s), w = week(s), r = k => R(w * 13 + 7, k), best = b.maze.best, list = [];
    const huntMap = s.flags?.mazeOpen && r(1) < .5 ? 'maze' : s.flags?.deepOpen && r(1) < .8 ? 'deepwoods' : 'woods';
    list.push({ kind: 'hunt', map: huntMap, n: 6, got: 0 });
    if (s.flags?.mazeOpen) {
      const nextBoss = [5, 10, 15, 20].find(f => !s.flags['mazeBoss' + f]);
      if (nextBoss && best >= nextBoss - 2) list.push({ kind: 'boss', n: nextBoss, got: 0 });
      else list.push({ kind: 'depth', n: Math.min(MAX, Math.max(3, best + 3)), got: best });
    }
    const dd = 1 + Math.floor(r(3) * 5), day = w * 7 + 1 + dd, sd = F.getSeason({ day });
    list.push({ kind: 'defend', n: 4, got: 0, day, dayName: `${sd.name} ${sd.day}일` });
    for (const m of list) { m.pay = { hunt: 300, depth: 450, boss: 900, defend: 500 }[m.kind] + 40 * Math.min(10, G.growth?.lv?.(s, 'combat') || 1); m.items = m.kind === 'boss' ? { dark_iron: 3 } : m.kind === 'depth' ? { iron: 5 } : m.kind === 'defend' ? { amber: 1 } : { iron: 3 }; m.done = false; m.claimed = false; }
    for (const m of list) m.accepted = false;
    b.missions = { week: w, list };
  }
  const missionsOpen = s => num(s.stats?.enemiesDefeated) >= 3;
  function missions(s) {
    if (!missionsOpen(s)) return [];
    const b = st(s);
    if (b.missions.week !== week(s)) makeMissions(s);
    const { list, seen } = b.missions;
    // 구버전은 시엘의 이번 주 목록을 열었다는 기록만 남겼다. 미열람 상태에서 자동 집계된 수는 제외한다.
    for (const m of list) {
      if (m.accepted != null) continue;
      m.accepted = !!m.claimed || (seen === b.missions.week && (m.got > 0 || !!m.done));
      if (!m.accepted) { m.got = 0; m.done = false; }
    }
    return list;
  }
  const expired = (s, m) => m.kind === 'defend' && !m.done && s.day > m.day;
  const tracked = (s, m) => m.accepted && !m.claimed && !expired(s, m);
  function acceptMission(s, i) {
    const m = missions(s)[i];
    if (!m || m.accepted || m.claimed || expired(s, m)) return fail('수주할 수 없는 의뢰입니다.');
    m.accepted = true;
    m.got = m.kind === 'depth' ? st(s).maze.best : 0;
    m.done = m.kind === 'depth' && m.got >= m.n;
    F.save(s);
    return ok('시엘의 의뢰를 받았습니다.', { panel: 'missions' });
  }
  // 숲(뒷숲·야영지·깊은 숲·숲속 폐허·수도원 폐허)에서 잡은 침입자는 맵 구분 없이 모두 센다
  const FOREST = ['woods', 'camp', 'deepwoods', 'ruins', 'maze'], inForest = id => FOREST.includes(id) || !!F.MAPS[id]?.wild;
  function progress(s, e) {
    for (const m of missions(s)) {
      if (!tracked(s, m) || m.done) continue;
      if (m.kind === 'hunt' && inForest(s.mapId)) m.got = Math.min(m.n, num(m.got) + 1);
      if (m.kind === 'defend' && s.mapId === 'garden' && s.day === m.day && e.defender) m.got++;
      if (m.kind === 'boss' && e.bossFlag === 'mazeBoss' + m.n) m.got = 1;
      if (m.kind === 'depth') m.got = st(s).maze.best;
      const goal = m.kind === 'boss' ? 1 : m.n;
      if (m.got >= goal) m.done = true;
    }
  }
  function claim(s, i) {
    const m = missions(s)[i]; if (!m || !tracked(s, m) || !m.done) return fail('보고할 수 있는 의뢰가 아닙니다.');
    m.claimed = true; s.gold += m.pay; const d = F.receiveItems(s, m.items); F.gainSkill(s, 'combat', 30); F.save(s);
    const thanks = ['수고했어.', '수고했어. 보고는 받았어.', '……수고했어. 다음 것도 맡길게.'];
    return ok(`의뢰 완료 · ${MISSION_TEXT[m.kind](m)} · ${coin(m.pay)} · ${F.inventoryText(m.items)}${d.text ? ' ' + d.text : ''}`, { panel: 'missions', speaker: 'ciel', lines: [thanks[(s.day + i) % thanks.length]], sceneTitle: '여왕의 번견' });
  }
  // 저택 습격 방어: 그날 밤 8시 이후 뒤뜰에 들어가면 남쪽 담장으로 침입자가 넘어온다
  const baseSpawns = G.extraSpawns;
  G.extraSpawns = (s, mapId) => {
    const out = [...(baseSpawns?.(s, mapId) || [])];
    if (mapId === 'garden' && missionsOpen(s)) {
      const m = missions(s).find(x => x.kind === 'defend' && tracked(s, x) && !x.done && x.day === s.day);
      if (m && s.minutes >= 1200) { const k = 1 + Math.min(10, G.growth?.lv?.(s, 'combat') || 1) * .15;
        for (let i = 0, remaining = m.n - m.got; i < m.n && remaining > 0; i++) {
          const id = `def${s.day}_${i}`;
          if (s.defeated?.['garden:' + id]) continue;
          remaining--;
          out.push({ id, x: 14 + i * 3.2, y: 37.5, type: i % 2 ? 'raider' : 'scout', hp: Math.round(90 * k), attack: Math.round(11 * k), speed: 64, name: '담장을 넘은 침입자', defender: true });
        }
      }
    }
    return out;
  };
  // 입구에서 시작 층을 고른다: 이미 넘긴 세이브포인트(1·6·11·16층) 가운데 하나. 깊은 층까지 간 뒤에도 얕은 층의 보스를 다시 만나러 갈 수 있다.
  G.portalChoice = (s, p) => {
    if (!/^mazeGate/.test(p?.id || '')) return null;
    const gate = gateFloor(st(s).maze.best); if (gate <= 1) return null;
    const floors = [1, 6, 11, 16].filter(f => f <= gate).reverse();
    return { lines: ['피니안|어디서부터 내려갈까?'], choices: [...floors.map(f => ({ text: `${f}층부터`, spawn: { ...p.spawn, startFloor: f } })), { text: '그만둔다' }] };
  };
  const baseDefeated = G.defeated;
  G.defeated = (s, e) => {
    const out = [baseDefeated?.(s, e)].filter(Boolean);
    if (missionsOpen(s)) progress(s, e);
    if (e.bossFlag && BOSSES[e.mazeFloor]) { const B = BOSSES[e.mazeFloor]; F.receiveItems(s, B.loot); out.push(`${B.name} 격파 · ${F.inventoryText(B.loot)}`); }
    if (s.mapId === 'maze' && !e.bossFlag && R(s.day, (e.id || '').length * 31 + num(s.stats?.enemiesDefeated)) < .25) { const f = num(F.MAPS.maze?.mazeFloor, 1), it = f >= 5 && R(f, s.day) < .5 ? 'dark_iron' : 'iron'; if (F.addItem(s, it, 1)) out.push(`${I[it].name} 1개를 주웠습니다.`); }
    if (s.mapId === 'maze') { const left = mazeLeft(s), f = num(F.MAPS.maze?.mazeFloor, 1); s.flags.mazeClear = !left; if (!left && f < MAX && F.MAPS.maze.spawns.some(x => x.id === e.id)) out.push('아래로 가는 계단이 열렸습니다.'); }   // 마지막 한 명을 잡은 그 순간에만 알린다
    return out.join(' · ');
  };
  // 보스를 만나면 한마디
  G.bossIntro = (s, e) => { const B = BOSSES[e.mazeFloor]; if (!B || st(s).maze['met' + e.mazeFloor] === s.day) return null; st(s).maze['met' + e.mazeFloor] = s.day; return B.lines.map(l => { const [who, text] = l.split('|'); return { who: who === '피니안' ? 'finnian' : 'foe', text }; }); };
  G.weaponQuick = s => held(s) === 'w_shears' ? .7 : 1;

  function missionPanel(s, icon=window.itemIcon) {
    if (!missionsOpen(s)) return '<div class="empty-state">뒷숲의 침입자를 3명 제압하면 시엘이 의뢰를 맡기기 시작합니다.</div>';
    const best=st(s).maze.best, list=missions(s), date=F.getSeason(s), first=date.day-(s.day-1)%7;
    const marks={
      hunt:'<path d="M9 3 3 12h3l-4 6h14l-4-6h3zM9 18v3M16 8l2-4 4 8h-2l3 6h-5M19 18v3"/>',
      defend:'<path d="M12 2 3 6v6q1 7 9 10 8-3 9-10V6zM8 12l3 3 5-6"/>',
      depth:'<path d="M3 5h6v5h6v5h6v5H3zM15 3l6 6m0-5v5h-5"/>',
      boss:'<path d="m2 6 5 5 5-8 5 8 5-5-3 11H5zM6 21h12"/>'
    };
    // 기한이 지난 습격 방어(그날 밤을 넘긴 것)는 목록에서 뺀다. 버튼 번호는 원래 순서를 그대로 쓴다.
    const cards=list.map((m,i)=>expired(s,m)&&!m.claimed?'':(()=>{
      const goal=m.kind==='boss'?1:m.n, late=expired(s,m);
      const n=m.done||m.claimed?goal:m.accepted?Math.min(goal,num(m.got)):m.kind==='depth'?Math.min(best,goal):0;
      const state=m.claimed?'보고 완료':late?'기한 만료':m.done?'보고 가능':m.accepted?'진행 중':'수주 가능';
      const action=m.claimed||late?'':!m.accepted?'accept':m.done?'claim':'';
      const title=m.kind==='hunt'?'숲속 침입자 제압':m.kind==='defend'?'저택 습격 방어':m.kind==='depth'?'옛 수도원 폐허 조사':BOSSES[m.n].name+' 제압';
      const area=m.kind==='hunt'?'뒷숲 · 야영지 · 깊은 숲 · 숲속 폐허 · 수도원 폐허':m.kind==='defend'?`뒤뜰 · ${m.dayName} 밤 8시 이후`:m.kind==='boss'?`옛 수도원 폐허 ${m.n}층`:'옛 수도원 폐허';
      const units=m.kind==='depth'?'층':'명';
      const items=Object.entries(m.items).map(([id,k])=>`<span>${icon?.(id)||''}${esc(I[id]?.name||id)} ×${k}</span>`).join('');
      return `<article class="job-${m.kind} ${m.claimed||late?'closed':''}">
        <header><i><svg viewBox="0 0 25 25" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${marks[m.kind]}</svg></i><b>${state}</b></header>
        <h3>${esc(title)}</h3><p>${esc(area)}</p>
        <div class="job-meter"><span>${m.kind==='depth'?'도달 층수':'제압 인원'}</span><strong>${n} / ${goal}${units}</strong></div>
        <div class="job-track" style="--count:${goal};--ratio:${n/goal*100}%"><i></i></div>
        <div class="job-pay"><small>보수</small><strong>${window.priceTag(m.pay)}</strong>${items}</div>
        ${action?`<button class="fp-btn" data-content="missions:${action}:${i}">${action==='accept'?'수주하기':'보고하기'}</button>`:`<footer>${m.accepted&&!late&&!m.claimed?'진행 중':state}</footer>`}
      </article>`;
    })()).join('');
    return `<div class="fp fp-duty">
      <div class="duty-top"><div class="duty-seal" aria-hidden="true"></div><div><small>${date.year}년 ${date.name} ${first}일 ~ ${first+6}일</small><h3>여왕의 번견 · 주간 의뢰</h3></div>
        <div class="duty-summary"><span>보고 완료<b>${list.filter(m=>m.claimed).length} / ${list.filter(m=>m.claimed||!expired(s,m)).length}</b></span>
        ${s.flags.mazeOpen?`<span>폐허 최고<b>${best}층</b></span><span>지름길<b>${gateFloor(best)}층</b></span>`:''}</div></div>
      <div class="duty-list">${cards}</div>
    </div>`;
  }
  // 오늘 밤 습격을 막기로 했는데 8시에 뒤뜰 밖에 있으면 한 번 알려 준다.
  G.raidTonight = s => missionsOpen(s) && s.minutes >= 1200 && missions(s).some(x => x.kind === 'defend' && tracked(s, x) && !x.done && x.day === s.day);
  const basePanel = G.panel;
  G.panel = (s, id, icon) => { if (id !== 'missions') return basePanel?.(s, id, icon); if (missionsOpen(s)) { missions(s); st(s).missions.seen = st(s).missions.week; } return { title: '여왕의 번견 · 의뢰', html: missionPanel(s,icon) }; };
  // 오른쪽에는 수주 후 보고를 마치기 전인 의뢰만 표시한다.
  G.missionRows = s => missions(s).filter(m => tracked(s, m)).map(m => ({
    title: m.kind === 'hunt' ? '숲속 침입자 제압' : m.kind === 'defend' ? `${m.dayName} 밤 습격 막기` : MISSION_TEXT[m.kind](m),
    goal: m.done || m.kind==='boss' ? null : {
      label: ({hunt:'제압',defend:'방어',depth:'최고 층수'})[m.kind], have:m.got, total:m.n
    },
    need: m.done ? '시엘에게 보고' : m.kind === 'boss' ? '보스 격파' : m.kind === 'depth' ? `최고 ${m.got}/${m.n}층` : `${m.got}/${m.n}`,
    ok: !!m.done
  }));
  G.extend({
    ensure(c, s) { if (s) { st(s); if (s.mapId === 'maze' && F.MAPS.maze?.mazeFloor !== c.combat.maze.floor) setFloor(s, c.combat.maze.floor); if (s.mapId === 'maze' && s.flags) s.flags.mazeClear = !mazeLeft(s); } },
    actions: { weapon2: (s, a, id) => a === 'up' ? upgrade(s, id) : fail('알 수 없는 동작입니다.'), missions: (s, a, i) => {
      if (!/^\d+$/.test(String(i))) return fail('의뢰를 다시 선택하세요.');
      return a === 'accept' ? acceptMission(s, +i) : a === 'claim' ? claim(s, +i) : fail('알 수 없는 동작입니다.');
    } },
    sleep(s, notes) {
      // 매주 첫날(1·8·15·22일) 아침, 일반 층 상자는 보스 격파 여부와 관계없이 다시 찬다.
      if ((s.day - 1) % 7 === 0) {
        const bosses = Object.keys(BOSSES).map(f => 'mazeBoss' + f).filter(k => s.flags[k]);
        const chests = Object.keys(s.openedChests || {}).filter(k => k.startsWith('maze:'));
        for (const k of bosses) delete s.flags[k];
        for (const k of chests) delete s.openedChests[k];
        // content.js는 아침 소식이 있으면 확장 모듈의 변경까지 자동 저장한다.
        if (bosses.length) notes.push('옛 수도원 폐허에 침입자 무리가 다시 자리를 잡았습니다.');
        else if (chests.length) notes.push('옛 수도원 폐허의 보물 상자가 다시 채워졌습니다.');
      }
      if (!s.flags.mazeOpen && s.flags.deepOpen) { s.flags.mazeOpen = true; notes.push('깊은 숲 동쪽 끝의 가시덤불을 치울 수 있게 되었습니다 · 옛 수도원 폐허가 열렸습니다.'); }
      if (missionsOpen(s)) { const before = st(s).missions.week; missions(s); if (before !== st(s).missions.week) notes.push('시엘에게 이번 주 「여왕의 번견」 의뢰를 받을 수 있습니다.'); const d = missions(s).find(m => m.kind === 'defend' && tracked(s, m) && !m.done && m.day === s.day); if (d) notes.push('오늘 밤 8시 이후 뒤뜰에 침입자가 숨어든다는 첩보가 있습니다.'); }
    },
    // 시엘 머리 위 표시: 이번 주 의뢰를 아직 안 봤으면 '?', 보고할 것이 있으면 '!', 확인했고 진행 중이면 표시 없음.
    scenes(s, npc) {
      if (npc !== 'ciel' || !missionsOpen(s)) return [];
      const list = missions(s), b = st(s), fresh = b.missions.seen !== b.missions.week, report = list.some(m => tracked(s, m) && m.done);
      return [{ title: '여왕의 번견 의뢰', mark: report ? '!' : fresh ? '?' : '', start: () => { b.missions.seen = b.missions.week; F.save(s); return ok('', { panel: 'missions' }); } }];
    }
  });
  window.GardenCombat = { BOSSES, MAX, buildFloor, setFloor, gateFloor, st, missions, makeMissions, progress, claim, upgrade, upCost, wl, MISSION_TEXT, missionPanel };
})();
