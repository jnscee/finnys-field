/* 사람은 층을 건너뛰지 않는다.
 * 일과표·일상 이벤트·손님 일과가 사람을 다른 맵으로 옮기면, 이 마지막 층이 한 번에 문 하나씩만 지나가게 고친다.
 * 지금 있는 층에서 다음 문 앞까지 걸어가(STEP분) 문을 지나고, 다음 층에서도 같은 식으로 간다.
 * 일과표(life.js)는 미리 일찍 나서므로 보통은 제시간에 닿고, 갑자기 정해진 이벤트만 조금 늦게 닿는다. */
(() => {
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G?.schedule) return;
  const T = F.TILE, STEP = 10, WHO = ['sebastian', 'bard', 'meyrin', 'tanaka', 'ciel', 'snake'];   // 스네이크도 식당과 뒤뜰 사이를 한 번에 건너뛰지 않는다
  const phys = {};   // id → { map, head: { to, since }, day }
  let last = {};
  const findObj = id => { for (const [m, map] of Object.entries(F.MAPS)) { const o = (map.objects || []).find(q => q.id === id && q.kind === 'npc'); if (o) return [m, o]; } return [null, null]; };
  function route(a, b) {
    const prev = { [a]: null }, q = [a];
    for (let i = 0; i < q.length; i++) for (const p of F.MAPS[q[i]]?.portals || []) {
      if (!p.to || p.to in prev || !F.MAPS[p.to]) continue; prev[p.to] = q[i];
      if (p.to === b) { const r = [b]; for (let k = q[i]; k; k = prev[k]) r.unshift(k); return r; }
      q.push(p.to);
    }
    return null;
  }
  const doorCache = {};
  function door(map, to) {
    const k = map + '>' + to; if (k in doorCache) return doorCache[k];
    const p = F.MAPS[map].portals.find(x => x.to === to); if (!p) return (doorCache[k] = null);
    const c = { x: (p.x + p.w / 2) * T, y: (p.y + p.h / 2) * T }, s = F.nearestStand?.(map, c.x, c.y, 4) || c;
    return (doorCache[k] = { x: s.x / T, y: s.y / T });
  }
  const nearDoor = (map, o) => (F.MAPS[map].portals || []).find(p => p.to && Math.hypot(o.x - (p.x + p.w / 2), o.y - (p.y + p.h / 2)) < 2.2)?.to || null;
  function move(o, from, to, x, y) {
    if (from !== to) { F.MAPS[from].objects.splice(F.MAPS[from].objects.indexOf(o), 1); F.MAPS[to].objects.push(o); }
    o.x = x; o.y = y; delete o.faceTo; delete o.lifeAct; o.transit = true;
  }
  const base = G.schedule;
  G.schedule = s => {
    let changed = base(s);
    if (!s) return changed;
    const m = s.minutes;
    for (const id of WHO) {
      const [target, o] = findObj(id); if (!o) continue;
      let P = phys[id];
      // 새 날·불러오기·순간 이동이 맞는 때(아침, 처음 보는 사람): 지금 자리를 그대로 받아들인다.
      if (!P || P.day !== s.day || !F.MAPS[P.map] || m < P.t) { phys[id] = { map: target, head: null, day: s.day, t: m }; continue; }
      P.t = m; P.target = target;
      if (target === P.map) {
        const to = nearDoor(target, o);
        if (to) { if (P.head?.to !== to) P.head = { to, since: m }; } else P.head = null;
        continue;
      }
      const r = route(P.map, target); if (!r) { P.map = target; P.head = null; continue; }
      let next = r[1];
      // 문 앞에 STEP분 있었으면 그 문을 지난다(한 번에 한 층만).
      if (P.head?.to === next && m - P.head.since >= STEP) {
        P.map = next; P.head = null;
        if (P.map === target) continue;   // 도착: 일과표 자리로(렌더러가 문에서 걸어 들어온다)
        next = r[2];
      }
      const d = door(P.map, next); if (!d) { P.map = target; continue; }
      if (P.head?.to !== next) P.head = { to: next, since: m };
      move(o, target, P.map, d.x, d.y);
    }
    // 바뀐 사람이 있으면 게임이 다시 배치하게 알린다
    const now = {};
    for (const id of WHO) { const [mp, o] = findObj(id); if (o) now[id] = mp + ':' + o.x.toFixed(2) + ':' + o.y.toFixed(2); }
    if (WHO.some(id => now[id] !== last[id])) changed = true;
    last = now;
    return changed;
  };
  // 아직 가는 길이면 「어디 · ○○로 가는 중」으로 알려 준다(일과표는 이미 다음 자리를 가리키지만 몸은 아직 오는 중).
  const baseWhere = G.whereNow, josa = G._?.josa || ((w, a, b) => b);
  if (baseWhere) G.whereNow = (s, id) => {
    const text = baseWhere(s, id), P = phys[id];
    if (!text || !P || P.day !== s.day || !P.target || P.target === P.map || !F.MAPS[P.map]) return text;
    const m = F.MAPS[P.map], dest = text.split(' · ')[0];
    return `${m.floor ? m.floor + '층 ' : ''}${m.shortName || ''} · ${dest}${josa(dest, '으로', '로')} 가는 중`;
  };
  G.npcWalk = { phys, route, door };
})();
