/* 정원 청소: 뒤뜰 풀밭에 잡초·돌·잔가지·쓰러진 통나무가 생긴다(스타듀밸리의 잔해처럼).
   C(좌클릭)로 치우면 식물 섬유·돌·목재가 나오고, 밤마다 조금씩 다시 생긴다. */
(function () {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G) return;
  const { num, rec, ensure, hash } = G._, T = 48, MAP = 'garden', CAP = 60, START = 42;
  // 한 지역의 채집물이 다른 지역의 생성 한도를 차지하지 않도록 분리한다.
  const AREA = { garden: { cap: CAP, start: START }, woods: { cap: 130, start: 90, ore: 6, night: [8,8,7,4] },
    deepwoods: { cap: 156, start: 108, ore: 7, night: [10,10,8,5] },
    ruins: { cap: 78, start: 54, ore: 4, night: [5,5,4,3] },
    // 남쪽 개간지(farm-land.js): 처음엔 잡초·돌·잔가지·통나무·바위가 빽빽하고, 밤마다 조금씩 다시 난다.
    farmland: { cap: 170, start: 150, ore: 0, night: [7,7,6,2], field: true } };
  const mapOf = d => d.m || MAP;
  const KIND = {
    weed: { label: '잡초 뽑기', hits: 1, rp: 0, min: 2, drop: (r) => ({ fiber: r < 35 ? 2 : 1 }), done: '잡초를 뽑았습니다.' },
    stone: { label: '돌 치우기', hits: 2, hard: 5, rp: F.HEAVY_RP, min: 5, drop: (r) => ({ stone: r < 50 ? 2 : 1 }), done: '돌을 들어 옮겼습니다.', more: '돌이 들썩입니다. 한 번만 더!' },
    branch: { label: '잔가지 줍기', hits: 1, rp: 0, min: 2, drop: (r) => ({ timber: r < 40 ? 2 : 1 }), done: '잔가지를 주웠습니다.' },
    fern: { label: '고사리 꺾기', hits: 1, rp: 0, drop: (r) => ({ fiber: r < 40 ? 3 : 2 }), done: '고사리를 꺾었습니다.' },
    shroom: { label: '버섯 따기', hits: 1, rp: 0, drop: (r) => ({ mushroom: r < 35 ? 2 : 1 }), done: '버섯을 땄습니다.' },
    berry: { label: '덤불 뒤지기', hits: 1, rp: F.ACTION_RP, drop: (r, s) => { const list = G._.FORAGE?.[F.getSeason(s).index] || ['wild_greens']; return { [list[r % list.length]]: r < 30 ? 2 : 1 }; }, done: '덤불에서 찾아냈습니다.' },
    herbp: { label: '허브 뜯기', hits: 1, rp: 0, drop: (r) => ({ herb: r < 40 ? 2 : 1 }), done: '야생 허브를 뜯었습니다.' },
    rock: { label: '큰 바위 치우기', hits: 3, hard: 9, rp: F.HEAVY_RP, drop: (r) => ({ stone: r < 40 ? 5 : 4 }), done: '큰 바위를 번쩍 들어 옮겼습니다.', more: '바위가 흔들립니다. 조금만 더!' },
    ore: { label: '철광석 바위 깨기', hits: 3, hard: 9, rp: F.HEAVY_RP, drop: (r) => ({ iron: r < 30 ? 2 : 1, stone: 1 }), done: '맨손으로 바위를 쪼갰습니다.', more: '금이 가기 시작했습니다!' },
    log: { label: '통나무 치우기', hits: 3, hard: 8, rp: F.HEAVY_RP, min: 10, drop: (r) => ({ timber: r < 30 ? 6 : 5 }), done: '통나무를 번쩍 들어 장작 더미로 옮겼습니다.', more: '꿈쩍도 안 합니다…… 아니, 조금 움직였습니다!' }
  };
  // 길·밭·화단·과수원 자리를 피해 풀밭에만 생긴다. (renderer-b.js의 뒤뜰 길과 같은 좌표)
  const ROUTES = [
    [[[0, 9.15], [39.8, 9.15]], 1.9], [[[20.7, 7.8], [20.7, 39.25]], 1.85],
    [[[7.1, 8.4], [7.1, 18], [20.7, 18], [33.1, 18], [33.1, 23.7]], 1.55], [[[7.1, 18], [7.1, 22.6], [20.7, 22.6]], 1.4],
    [[[17.7, 12.3], [20.7, 12.3]], 1.05], [[[33, 9.15], [33, 11.2]], 1.05], [[[14.7, 18], [14.7, 19.25]], 1.1],
    [[[30.3, 23.8], [30.3, 25.5], [24.7, 25.5]], .8], [[[12, 28], [20.7, 28], [27, 28]], 1.6], [[[12, 28], [12, 29.2]], 1.35],
    [[[27, 28], [27, 29.2]], 1.35], [[[20.7, 36.4], [35, 36.4]], 1.4], [[[23, 33.9], [23, 39.25], [35, 39.25], [35, 33.9]], 1.0],
    [[[20.7, 37], [12, 37], [12, 35.8]], 1.3]
  ];
  const sites = { extension: F.GARDEN_BEDS.extension };
  for (const [id, site] of Object.entries(G._.SITES || {})) sites[id] = site.solid;
  // 통과 바닥 산물 위에는 무작위 잔해가 생기지 않게 한다.
  const inPen = (x, y) => x > 23.8 && x < 37.4 && y > 33.4 && y < 37.4;
  const KEEP_OUT = [ // [x, y, w, h] 타일 단위
    [8.3, 10.3, 9.5, 6.4], [21.4, 10.4, 6.2, 7.2], [29.3, 10.4, 6.8, 3.1], [9.1, 17.9, 9.8, 7.5], ...Object.values(sites),
    [1.7, 21.8, 3.2, 1.4], [7.5, 22.8, 11.4, 2.8], [23.3, 23.6, 8.6, 2.6], [23.3, 28.3, 7.4, 5.4], [7.3, 28.3, 9.4, 8.4]
  ];
  const segDist = (px, py, [ax, ay], [bx, by]) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L));
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  };
  let SPOTS = null; const WILD = {};
  // 숲: 설 수 있는 칸 가운데 문·물건 곁만 피한다.
  const reserved = {};
  for (const id of ['deepwoods','ruins']) {
    const m=F.MAPS[id];
    if (m) reserved[id]={trunks:m.solids.filter(o=>o.kind==='tree'),spawns:m.spawns.slice()};
  }
  function wildSpots(map) {
    if (WILD[map]) return WILD[map];
    const m = F.MAPS[map], out = [];
    const foliage=Object.values(G.FSPOTS||{}).filter(p=>p[0]===map);
    // The permanent trunk sites remain reserved even while they are cut.
    const keep=reserved[map];
    for (let y = 2; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) {
      const cx = x + .5, cy = y + .5;
      if (!F.canStand(map, cx * T, cy * T, 14)) continue;
      if (keep && (
        m.trails.some(([pts,w])=>pts.slice(1).some((p,i)=>segDist(cx,cy,pts[i],p)<w/2+.36)) ||
        keep.spawns.some(o=>Math.hypot(o.x-cx,o.y-cy)<(o.type==='boss'?2.3:1.6)) ||
        m.scenery?.some(([,x,y,h])=>Math.abs(cx-x)<h/T*.51+.3 && cy>=y-h/T && cy<=y+.65) ||
        foliage.some(([,x,y])=>Math.hypot(x-cx,y-cy)<1.4) ||
        keep.trunks.some(o=>{
          const dx=o.x+o.w/2-cx, dy=o.y+o.h/2-cy;
          return Math.hypot(dx,dy)<1.55 || (map==='ruins' && Math.abs(dx)<1.45 && dy>0 && dy<3);
        })))continue;
      if ((m.objects || []).some(o => Math.hypot(o.x - cx, o.y - cy) < 1.5)) continue;
      if ((m.portals || []).some(p => Math.hypot((p.x ?? 0) + (p.w ?? 0) / 2 - cx, (p.y ?? 0) + (p.h ?? 0) / 2 - cy) < 2.4)) continue;
      out.push([cx, cy]);
    }
    return WILD[map] = out;
  }
  function spots(map = MAP) {
    if (map !== MAP) return wildSpots(map);
    if (SPOTS) return SPOTS;
    const m = F.MAPS[MAP]; SPOTS = [];
    for (let y = 2; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) {
      const cx = x + .5, cy = y + .5;
      if (!F.canStand(MAP, cx * T, cy * T, 14)) continue;
      if (ROUTES.some(([pts, w]) => pts.slice(1).some((p, i) => segDist(cx, cy, pts[i], p) < w / 2 + .7))) continue;
      if (inPen(cx, cy) || KEEP_OUT.some(([rx, ry, rw, rh]) => cx > rx && cx < rx + rw && cy > ry && cy < ry + rh)) continue;
      if ((m.objects || []).some(o => Math.hypot(o.x - cx, o.y - cy) < 1.6)) continue;
      if ((m.portals || []).some(p => Math.hypot((p.x ?? 0) + (p.w ?? 0) / 2 - cx, (p.y ?? 0) + (p.h ?? 0) / 2 - cy) < 2.2)) continue;
      SPOTS.push([cx, cy]);
    }
    return SPOTS;
  }
  const state = s => { const c = ensure(s); if (!rec(c.debris)) c.debris = {}; if (!Array.isArray(c.debris.list)) c.debris.list = []; return c.debris; };
  const plotNear = (s, x, y) => (s.plots || []).some(p => Math.abs(p.x + .5 - x) < 1.2 && Math.abs(p.y + .5 - y) < 1.2);
  // 계절마다 생기는 것이 다르다: 봄·여름엔 잡초, 가을엔 잔가지, 겨울엔 거의 안 생긴다.
  const WOOD_KINDS = ['fern', 'branch', 'stone', 'shroom', 'berry', 'herbp', 'log', 'rock', 'ore', 'weed'];
  function pickKind(s, r, map = MAP) {
    const season = F.getSeason(s).index;
    if (AREA[map]?.field) {
      const fw = [[48, 20, 16, 8, 8], [52, 18, 15, 8, 7], [30, 22, 30, 10, 8], [8, 38, 36, 10, 8]][season];
      let a = 0; for (const [i, k] of ['weed', 'stone', 'branch', 'log', 'rock'].entries()) { a += fw[i]; if (r < a) return k; }
      return 'weed';
    }
    if (map !== MAP) {
      // 봄엔 고사리·허브, 여름엔 열매, 가을엔 버섯·잔가지, 겨울엔 돌과 잔가지
      const ww = [[20, 14, 9, 8, 13, 13, 6, 5, 4, 8], [16, 12, 9, 8, 20, 11, 6, 5, 4, 9], [10, 20, 9, 20, 12, 6, 8, 5, 4, 6], [4, 28, 20, 5, 10, 2, 10, 10, 9, 2]][season];
      let a = 0; for (const [i, k] of WOOD_KINDS.entries()) { a += ww[i]; if (r < a) return k; }
      return 'fern';
    }
    const w = [[55, 25, 17, 3], [62, 20, 15, 3], [30, 25, 40, 5], [5, 45, 45, 5]][season];
    let acc = 0; for (const [i, k] of ['weed', 'stone', 'branch', 'log'].entries()) { acc += w[i]; if (r < acc) return k; }
    return 'weed';
  }
  function spawn(s, n, salt, map = MAP) {
    const st = state(s), all = spots(map), used = new Set(st.list.filter(d => mapOf(d) === map).map(d => d.x + ',' + d.y));
    if (!all.length) return;
    const px = s.player.x / T, py = s.player.y / T;
    for (let i = 0, tries = 0; i < n && tries < n * 12; tries++) {
      const h = hash(s.day, salt, tries) >>> 0, [x, y] = all[h % all.length];
      if (used.has(x + ',' + y) || (map === MAP && plotNear(s, x, y)) || (AREA[map]?.field && (s.landPlots || []).some(p => (p.tilled || p.crop) && Math.abs(p.x + .5 - x) < .9 && Math.abs(p.y + .5 - y) < .9)) || (s.mapId === map && Math.hypot(px - x, py - y) < 2)) continue;
      if (map !== MAP && rec(st.cool) && (`${map}:${x},${y}` in st.cool) && s.day - num(st.cool[`${map}:${x},${y}`]) < 3) continue;
      const kind = pickKind(s, (h >>> 8) % 100, map);
      if (map === MAP && kind === 'log' && st.list.filter(d => d.k === 'log' && mapOf(d) === MAP).length >= 3) continue;
      if (map !== MAP && kind === 'ore' && st.list.filter(d => mapOf(d)===map && d.k === 'ore').length >= AREA[map].ore) continue;
      const item = { id: `${map === MAP ? '' : map + '-'}${s.day}-${salt}-${tries}`, k: kind, x, y, v: (h >>> 16) % 4 };
      if (map !== MAP) item.m = map;
      st.list.push(item);
      used.add(x + ',' + y); i++;
    }
  }
  // Keep interrupted gathering progress while moving only newly blocked sites.
  function relocateDebris(items,map,blocked) {
    const claimed = new Set(items.map(o => o.x + ',' + o.y));
    for (const item of items) {
      if (!blocked(item)) continue;
      let best, distance = Infinity;
      for (const p of spots(map)) {
        if (claimed.has(p.join(','))) continue;
        const d = Math.hypot(p[0] - item.x, p[1] - item.y);
        if (d < distance) { best = p; distance = d; }
      }
      if (best) {
        claimed.delete(item.x + ',' + item.y);
        [item.x, item.y] = best;
        claimed.add(best.join(','));
      }
    }
  }
  // The building lots have one saved crop of weeds, independent of nightly wild spawns.
  function seedLots(s, st) {
    for (const [site, [left, top, w, h]] of Object.entries(sites)) {
      if (site==='extension' ? s.quests.gardenExtension : s.content.ranch[site]) continue;
      for (let y=Math.ceil(top-.5)+.5; y<top+h; y++) {
        for (let x=Math.ceil(left-.5)+.5; x<left+w; x++) {
          const roll=hash(site,x,y);
          if (site==='extension' && roll%10<4) continue;
          if (!F.canStand(MAP,x*T,y*T) || st.list.some(d=>mapOf(d)===MAP && Math.hypot(x-d.x,y-d.y)<.9)) continue;
          st.list.push({id:`lot-${site}-${x}-${y}`,site,k:'weed',x,y,v:(roll>>>9)%4});
        }
      }
    }
    st.lotsSeeded=true;
  }
  function fresh(s) {
    const st = state(s);
    if (!st.seeded) { st.seeded = s.day || 1; spawn(s, START, 'seed'); }
    if (!st.lotsSeeded) seedLots(s,st);
    if (!st.pensCleared) {
      relocateDebris(st.list.filter(d => !d.site && mapOf(d) === MAP), MAP, d => inPen(d.x, d.y));
      st.pensCleared = true;
    }
    if (!rec(st.wild)) st.wild = {};
    if (st.wild.ruins && !st.ruinsTreesUpdated) {
      const margin=14/T;
      relocateDebris(st.list.filter(item => mapOf(item) === 'ruins'),'ruins',item =>
        reserved.ruins.trunks.some(t => item.x + margin > t.x && item.x - margin < t.x + t.w &&
          item.y + margin > t.y && item.y - margin < t.y + t.h));
      st.ruinsTreesUpdated = true;
    }
    if (!st.woodsGateUpdated) {
      const gate=F.MAPS.woods?.portals.find(p=>p.id==='deepPath');
      if (gate && st.wild.woods) relocateDebris(st.list.filter(item=>mapOf(item)==='woods'),'woods',
        item=>Math.hypot(item.x-gate.x-gate.w/2,item.y-gate.y-gate.h/2)<2.4);
      if (gate) st.woodsGateUpdated=true;
    }
    for (const map of Object.keys(AREA)) if (map !== MAP && F.MAPS[map] && !st.wild[map]) { st.wild[map] = s.day || 1; spawn(s, AREA[map].start, 'seed-' + map, map); }
    st.list = st.list.filter(d => {
      if (!KIND[d.k]) return false;
      if (d.site) return d.site==='extension' ? !s.quests.gardenExtension : !s.content.ranch[d.site];
      return mapOf(d)!==MAP || !plotNear(s,d.x,d.y);
    });
    return st;
  }
  function facing(s, px, py) {
    if (!AREA[s.mapId]) return null;
    const st = fresh(s), x = px / T, y = py / T;
    let best = null, bd = 1;
    for (const d of st.list) { if (mapOf(d) !== s.mapId) continue; const dist = Math.hypot(d.x - x, d.y - y); if (dist < bd) { bd = dist; best = d; } }
    return best ? { ...best, label: KIND[best.k].label } : null;
  }
  function hit(s, target) {
    const st = fresh(s), d = st.list.find(x => x.id === target.id); if (!d) return { ok: false, text: '이미 치웠습니다.' };
    // 숲(뒷숲·깊은 숲·숲속 폐허)에서는 큰 바위를 치울 때만 기력이 든다. 뒤뜰과 남쪽 개간지는 돌·통나무도 기력이 든다
    // (전에는 개간지도 숲으로 쳐서 돌을 공짜로 캘 수 있었다).
    const k = KIND[d.k], wild = !(mapOf(d) === MAP || AREA[mapOf(d)]?.field), rp = wild && !['rock', 'ore'].includes(d.k) ? 0 : k.rp;
    if (!F.payRP(s, rp)) return { ok: false, text: '치울 기력이 부족합니다.' };
    d.n = num(d.n) + 1;
    const need = k.hard ? Math.max(k.hits, F.clearHits(s, k.hard)) : k.hits;   // 무거운 것은 장갑·숙련에 따라 횟수가 준다(가장 줄면 예전 횟수)
    if (d.n < need) { F.save(s); return { ok: true, text: `${k.more || '조금 더!'} (${d.n}/${need})` }; }
    st.list = st.list.filter(x => x !== d);
    if (mapOf(d) !== MAP) { if (!rec(st.cool)) st.cool = {}; st.cool[`${mapOf(d)}:${d.x},${d.y}`] = s.day; }   // 숲·폐허: 치운 자리는 사흘 동안 다시 나지 않는다
    const got = k.drop((hash(s.day, d.id) >>> 0) % 100, s), names = [];
    for (const [item, q] of Object.entries(got)) if (F.ITEMS[item] && (F.stow || F.addItem)(s, item, q)) names.push(`${F.ITEMS[item].name} ${q}개`);
    s.stats.gathered = num(s.stats.gathered) + 1; st.cleared = num(st.cleared) + 1; F.gainSkill?.(s, 'foraging', ['log', 'rock', 'ore'].includes(d.k) ? 6 : 2); F.save(s);
    return { ok: true, done: true, kind: d.k, x: d.x, y: d.y, text: `${k.done} ${names.join(', ')}` };
  }

  /* ---------- 그리기 ---------- */
  const shadow = (g, x, y, rx, ry) => { g.fillStyle = 'rgba(24,44,38,.28)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const DRAW = {
    weed(g, x, y, v, n) {
      shadow(g, x, y + 2, 15, 5);
      const cols = ['#3f7a35', '#4f9140', '#6aa84b', '#2f6230'];
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * .26 + (v - 1.5) * .05, len = 13 + ((i * 7 + v * 3) % 7);
        g.strokeStyle = cols[(i + v) % 4]; g.lineWidth = 3; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x + (i - 4) * 2, y); g.quadraticCurveTo(x + (i - 4) * 3, y - len * .6, x + (i - 4) * 2 + Math.cos(a) * len * .7, y + Math.sin(a) * len); g.stroke();
      }
      if (v === 2) { g.fillStyle = '#f2e27a'; g.beginPath(); g.arc(x + 5, y - 15, 2.6, 0, Math.PI * 2); g.fill(); }
      if (v === 3) { g.fillStyle = '#f4f1ea'; g.beginPath(); g.arc(x - 6, y - 14, 2.4, 0, Math.PI * 2); g.fill(); }
    },
    stone(g, x, y, v, n) {
      const w = 15 + v * 2, h = 11 + (v % 2) * 2;
      shadow(g, x + 2, y + 2, w + 3, 6);
      g.fillStyle = '#7d7b73'; g.beginPath(); g.ellipse(x, y - h * .5, w, h, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#9b988e'; g.beginPath(); g.ellipse(x - 2, y - h * .7, w * .8, h * .7, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#bdb9ad'; g.beginPath(); g.ellipse(x - w * .35, y - h * 1.05, w * .3, h * .25, -.3, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#5f5d57'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + w * .2, y - h * 1.2); g.lineTo(x + w * .35, y - h * .5); g.stroke();
      if (n) { g.strokeStyle = '#4b4944'; g.beginPath(); g.moveTo(x - w * .5, y - h * .4); g.lineTo(x - w * .1, y - h * .9); g.lineTo(x + w * .1, y - h * .3); g.stroke(); }
    },
    branch(g, x, y, v) {
      shadow(g, x, y + 2, 17, 4);
      g.lineCap = 'round';
      const sticks = [[-14, 2, 14, -4], [-10, -3, 12, 3], [-4, 1, 6, -9]];
      sticks.forEach(([ax, ay, bx, by], i) => {
        const fl = (v + i) % 2 ? 1 : -1;
        g.strokeStyle = '#5b3d24'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + ax * fl, y + ay); g.lineTo(x + bx * fl, y + by); g.stroke();
        g.strokeStyle = '#8a6440'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + ax * fl, y + ay - 1); g.lineTo(x + bx * fl, y + by - 1); g.stroke();
      });
      g.fillStyle = '#5f8f44'; g.beginPath(); g.ellipse(x + 10, y - 7, 4, 2.4, .6, 0, Math.PI * 2); g.fill();
    },
    log(g, x, y, v, n) {
      shadow(g, x, y + 3, 34, 8);
      g.fillStyle = '#5e3f26'; g.fillRect(x - 28, y - 22, 52, 22);
      g.fillStyle = '#7b5634'; g.fillRect(x - 28, y - 22, 52, 7);
      g.strokeStyle = '#4a311d'; g.lineWidth = 1.5; for (const ox of [-16, -2, 12]) { g.beginPath(); g.moveTo(x + ox, y - 18); g.lineTo(x + ox + 7, y - 4); g.stroke(); }
      g.fillStyle = '#c9a26b'; g.beginPath(); g.ellipse(x + 24, y - 11, 7, 11, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#8a6740'; g.beginPath(); g.ellipse(x + 24, y - 11, 3.5, 6, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#5f8f44'; g.beginPath(); g.ellipse(x - 18, y - 23, 6, 3, 0, 0, Math.PI * 2); g.fill();
      if (n) { g.fillStyle = 'rgba(255,240,200,.35)'; g.fillRect(x - 28, y - 22, 52 * n / 3, 3); }
    }
  };
  Object.assign(DRAW, {
    fern(g, x, y, v) {
      shadow(g, x, y + 2, 17, 5); g.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .5, len = 20 + ((i + v) % 3) * 3, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len * .9;
        g.strokeStyle = ['#2f6b3a', '#3d8246', '#2a5c33'][(i + v) % 3]; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * len * .5, y - len * .7, ex, ey); g.stroke();
        g.lineWidth = 1.6; for (let k = 1; k < 5; k++) { const t = k / 5, bx = x + (ex - x) * t, by = y + (ey - y) * t - Math.sin(t * Math.PI) * 6; g.beginPath(); g.moveTo(bx - 4, by - 2); g.lineTo(bx + 4, by + 1); g.stroke(); } }
    },
    shroom(g, x, y, v) {
      shadow(g, x, y + 2, 15, 5);
      for (const [ox, h, r] of [[-8, 9, 6], [2, 13, 8], [10, 7, 5]]) { g.fillStyle = '#efe3c8'; g.fillRect(x + ox - 2, y - h, 4, h);
        g.fillStyle = v % 2 ? '#a5673c' : '#8f5a36'; g.beginPath(); g.ellipse(x + ox, y - h, r, r * .62, 0, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(255,240,210,.5)'; g.beginPath(); g.arc(x + ox - r * .3, y - h - r * .25, 1.4, 0, Math.PI * 2); g.fill(); }
    },
    berry(g, x, y, v) {
      shadow(g, x, y + 2, 20, 6);
      for (const [ox, oy, r] of [[-9, -9, 11], [8, -10, 12], [0, -18, 11]]) { g.fillStyle = ['#2f6b3a', '#3a7a42', '#28603a'][(v + ox + 20) % 3]; g.beginPath(); g.arc(x + ox, y + oy, r, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = ['#c0355a', '#7a4ad0', '#d98a2a', '#c23a3a'][v % 4]; for (const [ox, oy] of [[-10, -12], [-2, -20], [6, -8], [11, -15], [1, -9]]) { g.beginPath(); g.arc(x + ox, y + oy, 2.3, 0, Math.PI * 2); g.fill(); }
    },
    herbp(g, x, y, v) {
      shadow(g, x, y + 2, 14, 5); g.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const ox = (i - 3) * 4, len = 12 + ((i * 5 + v) % 6); g.strokeStyle = ['#6bb061', '#84c070', '#5a9a52'][i % 3]; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x + ox, y); g.lineTo(x + ox * 1.25, y - len); g.stroke();
        g.fillStyle = '#b79ae0'; g.beginPath(); g.arc(x + ox * 1.25, y - len - 1, 2, 0, Math.PI * 2); g.fill(); }
    },
    rock(g, x, y, v, n) {
      shadow(g, x + 2, y + 3, 28, 8);
      g.fillStyle = '#6f6d66'; g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x - 19, y - 20); g.lineTo(x - 4, y - 30); g.lineTo(x + 15, y - 25); g.lineTo(x + 25, y - 8); g.lineTo(x + 21, y); g.closePath(); g.fill();
      g.fillStyle = '#918e85'; g.beginPath(); g.moveTo(x - 17, y - 18); g.lineTo(x - 4, y - 28); g.lineTo(x + 12, y - 23); g.lineTo(x + 3, y - 12); g.closePath(); g.fill();
      if (n) { g.strokeStyle = '#3c3a36'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 6, y - 26); g.lineTo(x - 1, y - 14); g.lineTo(x + 6 * n, y - 6); g.stroke(); }
    },
    ore(g, x, y, v, n) {
      DRAW.rock(g, x, y, v, n);
      g.fillStyle = '#c9783c'; for (const [ox, oy] of [[-12, -12], [-2, -20], [9, -15], [14, -6], [-6, -5]]) { g.beginPath(); g.arc(x + ox, y + oy, 2.6, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#f0c08a'; for (const [ox, oy] of [[-11, -13], [10, -16]]) { g.beginPath(); g.arc(x + ox, y + oy, 1, 0, Math.PI * 2); g.fill(); }
    }
  });
  // Cache each native woodland drawing with a dark contour. The garden
  // atlas has only four rows, so wild species must never use its frame IDs.
  const wildArt = new Map();
  function wildSprite(d) {
    const key = d.k + ':' + (d.v & 3) + ':' + (d.n || 0);
    if (!wildArt.has(key)) {
      const tile = document.createElement('canvas');
      tile.width = 72; tile.height = 52;
      DRAW[d.k](tile.getContext('2d'), 36, 40, d.v & 3, num(d.n));
      wildArt.set(key, tile);
    }
    return wildArt.get(key);
  }
  G.extend({
    ensure(c) { if (!rec(c.debris)) c.debris = { list: [] }; },
    sleep(s) {
      const st = fresh(s), season = F.getSeason(s).index;
      if (rec(st.cool)) for (const k of Object.keys(st.cool)) if (s.day - num(st.cool[k]) >= 3) delete st.cool[k];
      const here = map => st.list.filter(d => !d.site && mapOf(d) === map).length;
      const n = Math.max(0, Math.min(CAP - here(MAP), [6, 6, 5, 2][season] + ((hash(s.day, 'debris') >>> 0) % 3)));
      spawn(s, n, 'night');
      for (const map of Object.keys(AREA)) if (map !== MAP && F.MAPS[map]) spawn(s, Math.max(0, Math.min(AREA[map].cap - here(map), AREA[map].night[season] + ((hash(s.day, 'wild', map) >>> 0) % 3))), 'night-' + map, map);
    },
    layers(s, map) {
      if (!AREA[map.id]) return [];
      return fresh(s).list.filter(d => mapOf(d) === map.id && DRAW[d.k]).map(d => {
        const x=d.x*T,y=d.y*T+8;
        return {x,y,draw(g,renderer){
          if(renderer?.gardenDebris(g,x,y,d.k,num(d.v),num(d.n)))return;
          if(renderer?.drawInked){
            const img=wildSprite(d);
            renderer.drawInked(g,img,x-36,y-40,img.width,img.height,'prop');
            return;
          }
          g.save();DRAW[d.k](g,x,y,num(d.v),num(d.n));g.restore();
        }};
      });
    }
  });
  window.GardenDebris = { facing, hit, spots, KIND };
})();
