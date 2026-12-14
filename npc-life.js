/* 4단계 NPC끼리 발생하는 일상 이벤트(엔진). 대본은 npc-life-data.js.
 * - 하루 계획: 그날 처음 필요할 때 정기 모임(4-3)과 일상 이벤트 3~5건(4-1)을 30분 단위 시각에 배치해 저장한다.
 *   시간·요일·계절·날씨·방문객·친밀도·진행도 조건을 보고, 사람이 겹치지 않게, 최근에 나온 이벤트는 쉬게 한다(cool).
 * - 이동: 일과(G.schedule) 위에 덮어써서 참가자를 이벤트 자리로 옮긴다. 게임이 원래 하던 대로 걸어서 간다(층을 옮기면 문·계단으로).
 *   손님은 같은 맵 안에서 걸어오고 걸어 돌아간다(guests.js present 연결). 끝나면 다음 일과 갱신 때 원래 자리로 걸어 돌아간다.
 * - 서로 마주 보고, 대사는 머리 위 말풍선(멀면 짧게), 가까이 가면 엿듣기 창에 전문이 나온다.
 * - 일부 이벤트·모임은 참가자에게 말을 걸면 '끼어들기' 선택지가 생긴다. 무시해도 시간이 지나면 그대로 끝난다.
 * - 진행은 content.npcLife: { plan, last, ep, joined, heard, log } */
(() => {
  const F = window.FarmModel, G = window.GardenContent, D = window.NpcLifeData;
  if (!F || !G?.extend || !D) return;
  const { num, rec, ok, hash } = G._, T = F.TILE;
  const STAFF = new Set(['sebastian', 'ciel', 'bard', 'meyrin', 'tanaka', 'snake']);
  const NAME = id => F.NPC_NAMES?.[id] || G.GUESTS?.[id]?.name || id;
  const EV = Object.fromEntries(D.EVENTS.map(e => [e[0], e])), GA = Object.fromEntries(D.GATHER.map(g => [g[0], g]));
  const TIMES = [450, 510, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110, 1170, 1230];

  function st(s) {
    const c = s.content || (s.content = {});
    if (!rec(c.npcLife)) c.npcLife = {};
    const L = c.npcLife;
    for (const k of ['last', 'ep', 'joined', 'heard']) if (!rec(L[k])) L[k] = {};
    if (!Array.isArray(L.log)) L.log = [];
    return L;
  }
  const sky = s => s.content?.sky || '';
  const weatherOK = (s, w) => !w || (w === 'rain' ? s.weather === 'rain' : w === 'sunny' ? s.weather !== 'rain' && !['storm', 'snow'].includes(sky(s)) : sky(s) === w);
  const season = s => F.getSeason(s);
  const guestAt = (s, id, minute) => {
    if (id === 'snake') { for (const [m, map] of Object.entries(F.MAPS)) { const o = (map.objects || []).find(q => q.id === 'snake' && q.kind === 'npc'); if (o) return [m, o.x, o.y]; } return null; }
    return G.guestBasePose ? G.guestBasePose(s, id, minute) : null;
  };
  const def = e => e.k === 'g' ? GA[e.id] : EV[e.id];
  const condOf = e => def(e)[2];
  const linesOf = e => e.k === 'g' ? GA[e.id][3][e.ep].lines : EV[e.id][3];
  const titleOf = e => e.k === 'g' ? `${GA[e.id][1]} · ${GA[e.id][3][e.ep].title}` : EV[e.id][1];
  const joinOf = e => e.k === 'g' ? GA[e.id][3][e.ep].join : EV[e.id][4];

  // ---------- 조건 ----------
  function okAt(s, c, start, len, daily) {
    if (!F.opened?.(s)) return false;
    if (c.from !== undefined && (start < c.from || start > c.to)) return false;
    if (!weatherOK(s, c.w)) return false;
    if (c.season && !c.season.includes(season(s).index)) return false;
    if (c.dow && !c.dow.includes(s.day % 7)) return false;
    if (c.rel && Object.entries(c.rel).some(([k, v]) => num(s.relationships?.[k]) < v)) return false;
    if (c.need && !D.NEED[c.need]?.(s)) return false;
    if (c.who.includes('snake') && !D.NEED.snake(s)) return false;
    // 사용인: 일과표상 앞뒤 자리에서 문 하나 안에 있는 곳의 이벤트만(층 셋을 오가며 뛰어다니지 않게)
    const evMap = D.LOC[c.at]?.[0];
    if (daily && evMap && G.schedMap && G.mapHops) for (const id of c.who) {
      if (!STAFF.has(id) || id === 'snake') continue;
      for (const t of [start - 1, start + len]) { const m = G.schedMap(s, id, t); if (m && G.mapHops(m, evMap) > 1) return false; }
    }
    // 손님: 시작과 끝 무렵 모두 와 있고, 같은 맵이어야 한다
    const guests = c.who.filter(id => !STAFF.has(id));
    if (guests.length) {
      const a = guestAt(s, guests[0], start + 1), b = guestAt(s, guests[0], start + len - 1); if (!a || !b || a[0] !== b[0]) return false;
      for (const g of guests) { const p = guestAt(s, g, start + 1), q = guestAt(s, g, start + len - 1); if (!p || !q || p[0] !== a[0] || q[0] !== a[0]) return false; }
    }
    return true;
  }

  // ---------- 하루 계획 ----------
  function plan(s) {
    const L = st(s); if (L.plan?.day === s.day && Array.isArray(L.plan.list)) return L.plan.list;
    for (const k of Object.keys(L.heard)) if (parseInt(k, 10) < s.day) delete L.heard[k];   // 지난날 본 기록은 하루 한 번 판단에 쓰지 않는다
    const list = [], busy = (who, a, b) => list.some(e => e.start < b && a < e.start + e.len && condOf(e).who.some(p => who.includes(p)));
    // 정기 모임(우선)
    for (const [id, , c, eps] of D.GATHER) {
      const len = c.len || 30;
      if (c.seasonDay && season(s).day !== c.seasonDay) continue;
      if (!okAt(s, c, c.time, len) || busy(c.who, c.time, c.time + len)) continue;
      let ep;
      if (c.seasonDay) { ep = eps.findIndex(x => x.season === season(s).index); if (ep < 0) continue; }
      else { ep = num(L.ep[id]) % eps.length; L.ep[id] = num(L.ep[id]) + 1; }
      list.push({ k: 'g', id, start: c.time, len, ep });
    }
    // 일상 이벤트 5~7건(같은 날 여러 장면을 볼 수 있게)
    const want = 5 + hash(s.day, 'n') % 3, order = D.EVENTS.map(e => e[0]).sort((a, b) => hash(s.day, a) - hash(s.day, b));
    let n = 0;
    // 1차: 쉬는 기간(cool)이 지난 것 / 2차: 3건이 안 차면 가장 오래 쉰 것부터(최소 3일은 쉰다)
    const second = order.slice().sort((a, b) => num(L.last[a]) - num(L.last[b]));
    for (const [id, pass] of [...order.map(id => [id, 1]), ...second.map(id => [id, 2])]) {
      if (n >= (pass === 1 ? want : 3)) { if (pass === 1) continue; break; }
      if (list.some(e => e.k === 'e' && e.id === id)) continue;
      const c = EV[id][2], len = c.len || 30, cool = pass === 1 ? (c.cool || 7) : 3;
      if (L.last[id] && s.day - L.last[id] < cool) continue;
      const times = TIMES.filter(t => c.from === undefined || (t >= c.from && t <= c.to)).sort((a, b) => hash(s.day, id, a) - hash(s.day, id, b));
      const t = times.find(t => list.filter(e => e.start < t + len && t < e.start + e.len).length < 2 && !busy(c.who, t, t + len) && okAt(s, c, t, len, true));
      if (t === undefined) continue;
      list.push({ k: 'e', id, start: t, len }); L.last[id] = s.day; n++;
    }
    list.sort((a, b) => a.start - b.start);
    L.plan = { day: s.day, list };
    return list;
  }
  // 사용인끼리 주고받는 장면은 하루에 하나만 본다. 하나를 보고 나면 그날 다른 장면은 모여 있기만 하고 대화창은 뜨지 않는다.
  const seenToday = s => Object.keys(st(s).heard || {}).some(k => k.startsWith(s.day + ':'));
  const activeAt = (s, minute) => plan(s).filter(e => minute >= e.start && minute < e.start + e.len);

  // ---------- 자리 ----------
  const SLOTS = [[-.8, 0, 'right'], [.8, 0, 'left'], [0, .8, 'up'], [0, -.8, 'down'], [-1.6, .5, 'right'], [1.6, .5, 'left']];
  // 같은 날 같은 이벤트라도 저장 슬롯에 따라 손님의 출발 위치와 모임 자리가 다를 수 있다.
  let positions;
  function center(s, e) {
    const c = condOf(e);
    if (String(c.at).startsWith('anchor:')) { const g = guestAt(s, c.at.slice(7), e.start + 1); return g ? { map: g[0], x: g[1], y: g[2] } : null; }
    const loc = D.LOC[c.at]; if (!loc) return null;
    if (loc.length === 3) return { map: loc[0], x: loc[1], y: loc[2] };
    const r = F.MAPS[loc[0]]?.rooms?.find(x => x.id === loc[1]); if (!r) return null;
    let x = r.x + r.w * .5, y = r.y + r.h * .6; if (F.ownFloor) ({ x, y } = F.ownFloor(loc[0], loc[1], x, y));
    return { map: loc[0], x, y };
  }
  const stand = (map, x, y) => F.canStand(map, x * T, y * T, 10);
  const SEAT = /chair|sofa|bench|seat|stool/i, SEAT_LIFT = 34;
  // 앉을 자리를 못 찾으면 허공에 앉지 않게 앉는 그림을 쓰지 않는다(서 있는 기본 그림).
  const actFor = (c, id, slot) => { const a = c.act?.[id] || ''; return ['sit', 'eat', 'sleep'].includes(a) && !slot?.seat && !c.floor?.includes?.(id) ? '' : a; };   // floor: 바닥에 주저앉는 인물(넘어짐 등)
  function place(s, e) {
    const plan = s.content?.npcLife?.plan;
    if (positions?.state !== s || positions.day !== s.day || positions.plan !== plan)
      positions = { state: s, day: s.day, plan, cache: new Map() };
    const cache = positions.cache, key = `${e.k}:${e.id}:${e.start}`;
    if (cache.has(key)) return cache.get(key);
    const c = condOf(e), cen = center(s, e); if (!cen) return null;
    const used = [], out = { map: cen.map, x: cen.x, y: cen.y, who: {} };
    // 앉는 동작(sit)은 근처(5칸 안) 빈 의자·소파·벤치에 앉힌다. 발밑은 자리 앞쪽 끝, 얼굴은 자리가 보는 쪽.
    const seats = (F.MAPS[cen.map]?.solids || []).filter(o => SEAT.test(o.kind || '') && !/work/i.test(o.kind || ''))
      // 넓은 자리(소파·벤치·한 쌍의 의자)는 사람 한 명 폭(0.9칸)마다 한 자리씩 나눈다. 발밑은 자리 앞 끝(의자보다 앞에 그려지게),
      // 그림은 SEAT_LIFT만큼 들어 올려 방석 위에 앉은 것처럼 보이게 한다(liftNow). 발밑은 걸어서 닿게 자리 앞 0.26칸(발 반지름보다 멀리).
      .flatMap(o => { const n = Math.max(1, Math.round(o.w / .9)); return Array.from({ length: n }, (_, i) => { const x = o.x + o.w * (i + .5) / n, y = o.y + o.h + .26; const dx = cen.x - x, dy = cen.y - y; return { x, y, lift: /sofa/i.test(o.kind) ? SEAT_LIFT + 14 : SEAT_LIFT, face: /dining/i.test(o.kind) && Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : 'down', d: Math.hypot(dx, dy) }; }); })   // 탑뷰 의자는 아래를 보고, 식탁 의자만 식탁 쪽을 본다
      .filter(o => o.d <= 5).sort((p, q) => p.d - q.d);
    const seated = {};
    c.who.forEach(id => { if (c.act?.[id] !== 'sit') return; const k = seats.find(q => !q.taken); if (k) { k.taken = true; seated[id] = k; } });
    c.who.forEach((id, i) => {
      const [dx, dy, face] = SLOTS[i % SLOTS.length]; let best = null;
      if (seated[id]) { const k = seated[id]; used.push({ x: k.x, y: k.y }); out.who[id] = { x: +k.x.toFixed(2), y: +k.y.toFixed(2), face: k.face, seat: true, lift: k.lift }; return; }
      for (let r = 0; r < 4 && !best; r += .25) for (let a = 0; a < 16 && !best; a++) {
        const x = cen.x + dx + Math.cos(a * Math.PI / 8) * r, y = cen.y + dy + Math.sin(a * Math.PI / 8) * r;
        if (stand(cen.map, x, y) && !used.some(u => Math.hypot(u.x - x, u.y - y) < .7)) best = { x, y };
      }
      best ||= { x: cen.x + dx, y: cen.y + dy };
      used.push(best);
      out.who[id] = { x: +best.x.toFixed(2), y: +best.y.toFixed(2), face };
    });
    // 바라보는 방향: 가운데(참가자 평균)를 향하게
    const mx = used.reduce((a, p) => a + p.x, 0) / used.length, my = used.reduce((a, p) => a + p.y, 0) / used.length;
    for (const p of Object.values(out.who)) { if (p.seat) continue; const dx = mx - p.x, dy = my - p.y; if (Math.hypot(dx, dy) > .1) p.face = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'); }
    cache.set(key, out);
    return out;
  }

  // ---------- 일과 덮어쓰기(사용인·스네이크) ----------
  const findObj = id => { for (const [m, map] of Object.entries(F.MAPS)) { const o = (map.objects || []).find(q => q.id === id && q.kind === 'npc'); if (o) return [m, o]; } return [null, null]; };
  const baseSchedule = G.schedule;
  G.schedule = s => {
    let changed = baseSchedule ? baseSchedule(s) : false;
    if (!s?.content) return changed;
    const pinned = new Set();
    for (const e of activeAt(s, s.minutes)) {
      const p = place(s, e); if (!p) continue; const c = condOf(e);
      for (const id of c.who) {
        if (!STAFF.has(id)) continue;
        const [cur, o] = findObj(id); if (!o) continue;
        if (id === 'snake' && cur !== p.map) continue;   // 스네이크는 손님 일과(guests.js)가 맵을 정한다: 다른 맵으로 순간 이동시키지 않는다
        const slot = p.who[id]; pinned.add(id);
        if (cur !== p.map) { F.MAPS[cur].objects.splice(F.MAPS[cur].objects.indexOf(o), 1); F.MAPS[p.map].objects.push(o); changed = true; }
        if (o.x !== slot.x || o.y !== slot.y) { o.x = slot.x; o.y = slot.y; changed = true; }
        const act = actFor(c, id, slot);
        if (o.faceTo !== slot.face || o.lifeAct !== act) changed = true;
        o.faceTo = slot.face; o.lifeAct = act;
      }
    }
    for (const id of STAFF) if (!pinned.has(id)) { const [, o] = findObj(id); if (o && (o.faceTo || o.lifeAct)) { delete o.faceTo; delete o.lifeAct; changed = true; } }
    return changed;
  };
  // 손님: 같은 맵 안에서 이벤트 자리로 걸어왔다가 돌아간다(3분씩)
  function guestPose(s, id, minute, w, baseAt) {
    if (!w || !s?.content?.npcLife?.plan || s.content.npcLife.plan.day !== s.day) return null;
    const e = s.content.npcLife.plan.list.find(x => minute >= x.start && minute < x.start + x.len && condOf(x).who.includes(id)); if (!e) return null;
    const p = place(s, e); if (!p || p.map !== w[0]) return null;
    const slot = p.who[id], end = e.start + e.len, lerp = (a, b, u, face) => [p.map, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, { face, moving: u < 1 }];
    const at = [p.map, slot.x, slot.y];
    if (minute < e.start + 3) { const a = baseAt(e.start); if (!a || a[0] !== p.map) return null; const dx = slot.x - a[1], dy = slot.y - a[2]; return lerp(a, at, (minute - e.start) / 3, Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down')); }
    if (minute > end - 3) { const b = baseAt(end); if (!b || b[0] !== p.map) return null; const dx = b[1] - slot.x, dy = b[2] - slot.y; return lerp(at, b, (minute - (end - 3)) / 3, Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down')); }
    return [p.map, slot.x, slot.y, { face: slot.face, moving: false }];
  }

  // ---------- 대사 진행 ----------
  function lineIndex(e, minute) {
    const n = linesOf(e).length, step = Math.max(2, Math.floor((e.len - 5) / n));
    const i = Math.floor((minute - e.start - 3) / step);
    return i < 0 ? -1 : Math.min(i, n);   // n이면 끝남
  }
  const short = t => t.length > 15 ? t.slice(0, 14) + '…' : t;

  // ---------- 그리기: 말풍선·생활 동작 ----------
  function wrap(g, text, w) {
    const out = []; let line = '';
    for (const ch of text) { if (g.measureText(line + ch).width > w && line) { out.push(line); line = ch; } else line += ch; }
    if (line) out.push(line); return out;
  }
  function bubble(g, x, y, text, full, name) {
    g.save(); g.font = `${full ? 13 : 12}px 'Garden Round','Apple SD Gothic Neo','Malgun Gothic',sans-serif`;
    const lines = full ? wrap(g, text, 190) : [text], lh = full ? 17 : 15, w = Math.min(214, Math.max(...lines.map(l => g.measureText(l).width)) + 18), h = lines.length * lh + 12 + (full ? 14 : 0);
    const bx = x - w / 2, by = y - h - 10;
    g.fillStyle = 'rgba(255,249,232,.96)'; g.strokeStyle = '#6d5430'; g.lineWidth = 2;
    g.beginPath(); g.roundRect ? g.roundRect(bx, by, w, h, 9) : g.rect(bx, by, w, h); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x - 6, by + h - 1); g.lineTo(x, by + h + 8); g.lineTo(x + 6, by + h - 1); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#3b2a1c'; g.textAlign = 'left'; g.textBaseline = 'top';
    let ty = by + 6; if (full) { g.fillStyle = '#8a5a30'; g.font = `11px 'Garden Round','Apple SD Gothic Neo','Malgun Gothic',sans-serif`; g.fillText(name, bx + 9, ty); ty += 14; g.fillStyle = '#3b2a1c'; g.font = `13px 'Garden Round','Apple SD Gothic Neo','Malgun Gothic',sans-serif`; }
    for (const l of lines) { g.fillText(l, bx + 9, ty); ty += lh; }
    g.restore();
  }
  // 이벤트 말풍선: 동그란 말풍선 안에 '…'. 의뢰 표시(? 초록, ! 금색)와 헷갈리지 않게 분홍.
  function mark(g, x, y) {
    g.save(); g.translate(Math.round(x), Math.round(y));
    g.fillStyle = '#fff4f0'; g.strokeStyle = '#b8465a'; g.lineWidth = 2.5;
    g.beginPath(); g.ellipse(0, -6, 15, 12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-5, 4); g.lineTo(-9, 12); g.lineTo(2, 5); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(0, -6, 13, 10, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#b8465a'; g.font = "20px 'Garden Round',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('…', 0, -8);
    g.restore();
  }
  const HEAD = 84;
  G.extend({
    ensure(c, s) { if (s) st(s); },
    layers(s, map, now) {
      if (!s?.content?.npcLife || !F.opened?.(s)) return [];
      const list = window.GardenScene?.npcs?.() || [], out = [], minute = s.minutes;
      for (const e of activeAt(s, minute)) {
        const p = place(s, e); if (!p || p.map !== map.id) continue;
        const i = lineIndex(e, minute), lines = linesOf(e), c = condOf(e);
        for (const id of c.who) {
          const n = list.find(q => q.id === id); if (!n) continue;
          const slot = p.who[id]; if (Math.hypot(n.x / T - slot.x, n.y / T - slot.y) > 1.2) continue;   // 아직 오는 중
          const unheard = i >= 0 && !seenToday(s) && !st(s).heard[`${s.day}:${e.k}:${e.id}`];
          if (unheard) {
            const bob = Math.sin(now * .005 + n.x * .01) * 2.5;
            out.push({ x: n.x, y: n.y + 400, draw: g => mark(g, n.x, n.y - HEAD - 6 + bob) });
          } else if (c.act?.[id] && D.ACTS[c.act[id]] && !window.GardenAssets?.img(window.GardenContent?.outfitSheet?.(id,c.act[id]) || 'life-' + id + '-' + c.act[id])) {   // 동작 그림이 있으면 표시는 쓰지 않는다
            const icon = D.ACTS[c.act[id]][0];
            out.push({ x: n.x, y: n.y + 390, draw: g => { g.save(); g.font = '15px sans-serif'; g.textAlign = 'center'; g.globalAlpha = .9; g.fillText(icon, n.x + 16, n.y - HEAD + 10); g.restore(); } });
          }
        }
      }
      return out;
    }
  });

  // ---------- 엿듣기 창 ----------
  function near(s, e, r = 4.5) {
    const p = place(s, e); if (!p || p.map !== s.mapId) return false;
    return Object.values(p.who).some(q => Math.hypot(s.player.x / T - q.x, s.player.y / T - q.y) <= r);
  }
  // 이벤트 중인 사람 머리 위에 말풍선(!)이 뜨고, 그중 한 명에게 말을 걸면 대화창+스탠딩으로 재생한다(하루 한 번).
  // 끼어들 수 있는 이벤트는 마지막에 선택지.
  const pending = (s, npc) => !s?.content?.npcLife || seenToday(s) ? null : activeAt(s, s.minutes).find(x => condOf(x).who.includes(npc) && lineIndex(x, s.minutes) >= 0 && !st(s).heard[`${s.day}:${x.k}:${x.id}`] && place(s, x)?.map === s.mapId) || null;
  function play(s, e) {
    const UI = window.GardenUI; if (!UI?.say) return false;
    const L = st(s), key = `${s.day}:${e.k}:${e.id}`;
    // 직접 말을 걸기 전에 일상 이벤트를 먼저 보는 경우에도 용건부터 전한다.
    const who = condOf(e).who, first = who[0], lines = toLines(linesOf(e));
    const couriers = ['phipps', 'grey'].filter(id => who.includes(id) && !s.content.guests?.[id]?.met && !L.letters?.[id]);
    if (couriers.length) {
      const speaker = couriers[0];
      const text = speaker === 'grey' ? '여왕 폐하의 서신을 가져왔어~.' :
        who.includes('ciel') ? '백작님, 여왕 폐하의 서신을 가지고 왔습니다.' : '여왕 폐하의 서신을 가지고 왔다.';
      lines.unshift({ speaker, text });
      if (!rec(L.letters)) L.letters = {};
      for (const id of couriers) L.letters[id] = true;
    }
    L.heard[key] = 1; L.log.unshift({ d: s.day, t: titleOf(e) }); L.log.length = Math.min(L.log.length, 40); F.save(s);
    const say = (lines, choices) => UI.say(first, lines, null, choices || [], { sceneTitle: titleOf(e) });
    let choices = [];
    if (joinOf(e) && !L.joined[key]) {
      const sc = G.npcScenes(s, who.find(id => STAFF.has(id)) || first).find(x => x.title === `끼어들기 · ${titleOf(e)}`);
      if (sc) choices = [
        { text: '끼어들기', run: () => { const r = sc.start(); if (!r?.ok) return; say(r.lines, (r.choices || []).map(c => ({ text: c.title, run: () => { const r2 = c.start(); if (r2?.lines?.length) say(r2.lines); if (r2?.text) window.GardenScene?.toast?.(r2.text, 'good'); } }))); } },
        { text: '그냥 지나가기', run: () => {} }
      ];
    }
    say(lines, choices);
    return true;
  }
  // 이벤트 공간(참가자 둘레 3.5칸) 안으로 들어가면 저절로 대화창이 뜬다. 창·대화가 열려 있거나 편집 중이면 기다린다.
  function approach() {
    const s = window.GardenScene?.state?.(); if (!s?.content?.npcLife) return;
    const modal = document.getElementById('modal'), dlg = document.getElementById('dialogue');
    if ((modal && !modal.classList.contains('hidden')) || (dlg && !dlg.classList.contains('hidden')) || window.GardenScene?.busy?.() || document.body.classList.contains('farm-editing')) return;
    if (seenToday(s)) return;
    const e = activeAt(s, s.minutes).find(x => lineIndex(x, s.minutes) >= 0 && !st(s).heard[`${s.day}:${x.k}:${x.id}`] && near(s, x, 3.5));
    if (e) play(s, e);
  }
  // 다가가면 저절로 재생하던 방식은 없앴다: 머리 위 「…」 말풍선을 보고 그 사람에게 말을 걸면 본다.
  // game.js talkNPC도 먼저 묻는다: 이 사람이 이벤트 중이면 그 이벤트를 보여 주고 true.
  function talk(npc) { const s = window.GardenScene?.state?.(), e = pending(s, npc); return e ? play(s, e) : false; }

  // ---------- 끼어들기(대화 참여·선택지) ----------
  const toLines = arr => (arr || []).map(([speaker, text]) => ({ speaker, text }));
  const baseScenes = G.npcScenes;
  G.npcScenes = (s, npc) => {
    const out = baseScenes ? baseScenes(s, npc) : [];
    if (!s?.content) return out;
    for (const e of activeAt(s, s.minutes)) {
      const j = joinOf(e), key = `${s.day}:${e.k}:${e.id}`, L = st(s);
      if (!j || L.joined[key] || !condOf(e).who.includes(npc) || lineIndex(e, s.minutes) < 0) continue;
      out.push({ title: `끼어들기 · ${titleOf(e)}`, start: () => {
        L.joined[key] = s.day; F.save(s);
        return ok('', { sceneTitle: titleOf(e), lines: toLines(j.lines), choices: j.choices.map(([t, rel, reply]) => ({ title: t, start: () => {
          const got = [];
          // 친밀도는 기존 하루 상한 규칙(daily.js)을 그대로 따른다
          for (const [k, v] of Object.entries(rel || {})) { let d;
            if (k in (s.relationships || {})) d = F.AFFINITY.award(s, k, v);
            else if (G.GUESTS?.[k]) { const c = s.content, g = (c.guests ||= {})[k] ||= {}; const b = Number(g.rel) || 0; d = F.AFFINITY.gain(b, v); g.rel = Math.round((b + d) * 100) / 100; }
            else continue; got.push(`${NAME(k)} ${F.AFFINITY.text(d)}`); }
          F.save(s);
          return ok(got.length ? got.join(' · ') : '', { sceneTitle: titleOf(e), lines: toLines(reply) });
        } })) });
      } });
    }
    return out;
  };

  // 이벤트가 없을 때: 평소 일과(「서류를 보는 중」 등)의 내용으로 생활 동작을 고른다. 그림이 없는 조합은 렌더러가 걷기 그림으로 둔다.
  // 먹기·잠자기 그림은 앉은 자세라 의자 없이 쓰면 허공에 앉아 보인다: 평소 일과에서는 쓰지 않는다(의자를 찾는 일상 장면에서만).
  const ROUTINE = [[/차를 마시|다과를 드/, 'tea'], [/시중/, 'carry'],
    [/읽|서류|장부|신문|세는/, 'read'], [/닦|청소|먼지|정리하는|점검|빨래|말리는/, 'clean'], [/창|빗소리|밤바람|비를 보는/, 'window'],
    [/끓이|굽는|준비|손질|재료/, 'cook'], [/올리는|나르|시중을 돕|시중을 드는/, 'carry'], [/돌보|동물을 살피|쓰다듬/, 'pet']];
  function routineAct(s, id) {
    let title = '';
    if (id === 'snake') { const t = G.SNAKE_DAY?.[s.weather === 'rain' ? 'SNAKE_RAIN' : 'SNAKE_DAY'] || [], r = t.find(x => s.minutes >= x[0] && s.minutes < x[1]); title = r?.[2] || ''; }
    else if (STAFF.has(id)) title = String(G.whereNow?.(s, id) || '').split(' · ').pop();
    const hit = ROUTINE.find(([re, act]) => re.test(title) && !(act === 'cook' && id === 'ciel'));
    return hit && D.ACTS[hit[1]] ? hit[1] : '';
  }
  // 지금 이 인물이 이벤트 자리에서 하고 있는 생활 동작(손님 포함). 렌더러가 생활 동작 그림을 고를 때 쓴다.
  // 그 사람이 지금 이벤트 자리에 와 있는가(일과가 옮겨 놓은 자리 기준). npc-walk.js가 문 앞에 붙잡아 둔 동안에는 아니다.
  const atSlot = (id, p) => { const [m, o] = findObj(id), q = p?.who?.[id]; return !!o && !!q && m === p.map && Math.hypot(o.x - q.x, o.y - q.y) < .6; };
  let actMemo = { key: '', map: {}, lift: {} };
  function actNow(id) {
    const s = window.GardenScene?.state?.(); if (!s?.content?.npcLife) return '';
    const key = s.day + ':' + Math.floor(num(s.minutes));
    if (actMemo.state !== s || actMemo.plan !== s.content.npcLife.plan || actMemo.key !== key) {
      const m = {}, lift = {};
      try { for (const e of activeAt(s, s.minutes)) { const c = condOf(e), p = place(s, e); for (const w of c.who) { if (STAFF.has(w) && !atSlot(w, p)) continue;   /* 아직 그 자리에 오지 않았으면(다른 층·가는 길) 앉거나 일하는 그림을 쓰지 않는다 */ if (c.act?.[w]) m[w] = actFor(c, w, p?.who?.[w]); if (p?.who?.[w]?.seat && m[w] === 'sit') lift[w] = p.who[w].lift || SEAT_LIFT; } } } catch (_) {}
      actMemo = { key, state: s, plan: s.content.npcLife.plan, map: m, lift };
    }
    if (actMemo.map[id]) return actMemo.map[id];
    if (!(id in (actMemo.routine ||= {}))) { try { actMemo.routine[id] = routineAct(s, id); } catch (_) { actMemo.routine[id] = ''; } }
    return actMemo.routine[id];
  }
  // 의자에 앉은 인물의 그림을 들어 올릴 높이(px). actNow를 먼저 불러야 최신이다.
  function liftNow(id) { return actNow(id) === 'sit' ? actMemo.lift[id] || 0 : 0; }
  window.GardenNpcLife = { actNow, liftNow, talk, pending, st, plan, activeAt, place, guestPose, lineIndex, titleOf, linesOf, joinOf, okAt, EV, GA };
})();
