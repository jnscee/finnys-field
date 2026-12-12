/* 정원 청소: 뒤뜰 풀밭에 잡초·돌·잔가지·쓰러진 통나무가 생긴다(스타듀밸리의 잔해처럼).
   X(우클릭)로 치우면 식물 섬유·돌·목재가 나오고, 밤마다 조금씩 다시 생긴다. */
(function () {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G) return;
  const { num, rec, ensure, hash } = G._, T = 48, MAP = 'garden', CAP = 60, START = 42;
  const KIND = {
    weed: { label: '잡초 뽑기', hits: 1, rp: 0, min: 2, drop: (r) => ({ fiber: r < 35 ? 2 : 1 }), done: '잡초를 뽑았습니다.' },
    stone: { label: '돌 치우기', hits: 2, rp: 2, min: 5, drop: (r) => ({ stone: r < 50 ? 2 : 1 }), done: '돌을 들어 옮겼습니다.', more: '돌이 들썩입니다. 한 번만 더!' },
    branch: { label: '잔가지 줍기', hits: 1, rp: 0, min: 2, drop: (r) => ({ timber: r < 40 ? 2 : 1 }), done: '잔가지를 주웠습니다.' },
    log: { label: '통나무 치우기', hits: 3, rp: 3, min: 10, drop: (r) => ({ timber: r < 30 ? 6 : 5 }), done: '통나무를 번쩍 들어 장작 더미로 옮겼습니다.', more: '꿈쩍도 안 합니다…… 아니, 조금 움직였습니다!' }
  };
  // 길·밭·화단·과수원 자리를 피해 풀밭에만 생긴다. (renderer-b.js의 뒤뜰 길과 같은 좌표)
  const ROUTES = [
    [[[0, 9.15], [39.8, 9.15]], 1.9], [[[20.7, 7.8], [20.7, 39.25]], 1.85],
    [[[7.1, 8.4], [7.1, 18], [20.7, 18], [33.1, 18], [33.1, 23.7]], 1.55], [[[7.1, 18], [7.1, 22.6], [20.7, 22.6]], 1.4],
    [[[17.7, 12.3], [20.7, 12.3]], 1.05], [[[33, 9.15], [33, 11.2]], 1.05], [[[14.7, 18], [14.7, 19.25]], 1.1],
    [[[30.3, 23.8], [30.3, 25.5], [24.7, 25.5]], .8], [[[12, 28], [20.7, 28], [27, 28]], 1.6], [[[12, 28], [12, 29.2]], 1.35],
    [[[27, 28], [27, 29.2]], 1.35], [[[20.7, 36.4], [35, 36.4]], 1.4], [[[23, 33.9], [23, 39.25], [35, 39.25], [35, 33.9]], 1.0],
    [[[20.7, 37], [12, 37], [12, 35.8]], 1.3], [[[5.2, 4.4], [7.1, 4.4], [7.1, 3.0], [33.5, 3.0]], 1.15]
  ];
  const KEEP_OUT = [ // [x, y, w, h] 타일 단위
    [8.3, 10.3, 9.5, 6.4], [21.4, 10.4, 6.2, 7.2], [29.3, 10.4, 6.8, 3.1], [9.1, 18.5, 9.8, 3.8],
    [1.7, 21.8, 3.2, 1.4], [7.5, 22.8, 11.4, 2.8], [23.3, 23.6, 8.6, 2.6], [23.3, 28.3, 7.4, 5.4], [7.3, 28.3, 9.4, 8.4]
  ];
  const segDist = (px, py, [ax, ay], [bx, by]) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L));
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  };
  let SPOTS = null;
  function spots() {
    if (SPOTS) return SPOTS;
    const m = F.MAPS[MAP]; SPOTS = [];
    for (let y = 2; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) {
      const cx = x + .5, cy = y + .5;
      if (!F.canStand(MAP, cx * T, cy * T, 14)) continue;
      if (ROUTES.some(([pts, w]) => pts.slice(1).some((p, i) => segDist(cx, cy, pts[i], p) < w / 2 + .7))) continue;
      if (KEEP_OUT.some(([rx, ry, rw, rh]) => cx > rx && cx < rx + rw && cy > ry && cy < ry + rh)) continue;
      if ((m.objects || []).some(o => Math.hypot(o.x - cx, o.y - cy) < 1.6)) continue;
      if ((m.portals || []).some(p => Math.hypot((p.x ?? 0) + (p.w ?? 0) / 2 - cx, (p.y ?? 0) + (p.h ?? 0) / 2 - cy) < 2.2)) continue;
      SPOTS.push([cx, cy]);
    }
    return SPOTS;
  }
  const state = s => { const c = ensure(s); if (!rec(c.debris)) c.debris = {}; if (!Array.isArray(c.debris.list)) c.debris.list = []; return c.debris; };
  const plotNear = (s, x, y) => (s.plots || []).some(p => Math.abs(p.x + .5 - x) < 1.2 && Math.abs(p.y + .5 - y) < 1.2);
  // 계절마다 생기는 것이 다르다: 봄·여름엔 잡초, 가을엔 잔가지, 겨울엔 거의 안 생긴다.
  function pickKind(s, r) {
    const season = F.getSeason(s).index;
    const w = [[55, 25, 17, 3], [62, 20, 15, 3], [30, 25, 40, 5], [5, 45, 45, 5]][season];
    let acc = 0; for (const [i, k] of ['weed', 'stone', 'branch', 'log'].entries()) { acc += w[i]; if (r < acc) return k; }
    return 'weed';
  }
  function spawn(s, n, salt) {
    const st = state(s), all = spots(), used = new Set(st.list.map(d => d.x + ',' + d.y));
    const px = s.player.x / T, py = s.player.y / T;
    for (let i = 0, tries = 0; i < n && tries < n * 12; tries++) {
      const h = hash(s.day, salt, tries) >>> 0, [x, y] = all[h % all.length];
      if (used.has(x + ',' + y) || plotNear(s, x, y) || (s.mapId === MAP && Math.hypot(px - x, py - y) < 2)) continue;
      const kind = pickKind(s, (h >>> 8) % 100);
      if (kind === 'log' && st.list.filter(d => d.k === 'log').length >= 3) continue;
      st.list.push({ id: `${s.day}-${salt}-${tries}`, k: kind, x, y, v: (h >>> 16) % 4 });
      used.add(x + ',' + y); i++;
    }
  }
  function fresh(s) {
    const st = state(s);
    if (!st.seeded) { st.seeded = s.day || 1; spawn(s, START, 'seed'); }
    st.list = st.list.filter(d => KIND[d.k] && !plotNear(s, d.x, d.y));
    return st;
  }
  function facing(s, px, py) {
    if (s.mapId !== MAP) return null;
    const st = fresh(s), x = px / T, y = py / T;
    let best = null, bd = 1;
    for (const d of st.list) { const dist = Math.hypot(d.x - x, d.y - y); if (dist < bd) { bd = dist; best = d; } }
    return best ? { ...best, label: KIND[best.k].label } : null;
  }
  function hit(s, target) {
    const st = fresh(s), d = st.list.find(x => x.id === target.id); if (!d) return { ok: false, text: '이미 치웠습니다.' };
    const k = KIND[d.k];
    if (num(s.player.rp) < k.rp) return { ok: false, text: '치울 기력이 부족합니다.' };
    s.player.rp -= k.rp;
    d.n = num(d.n) + 1;
    if (d.n < k.hits) { F.save(s); return { ok: true, text: k.more || '조금 더!' }; }
    st.list = st.list.filter(x => x !== d);
    const got = k.drop((hash(s.day, d.id) >>> 0) % 100), names = [];
    for (const [item, q] of Object.entries(got)) if (F.ITEMS[item] && F.addItem(s, item, q)) names.push(`${F.ITEMS[item].name} ${q}개`);
    s.stats.gathered = num(s.stats.gathered) + 1; st.cleared = num(st.cleared) + 1; F.gainSkill?.(s, 'foraging', d.k === 'log' ? 6 : 2); F.save(s);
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
  G.extend({
    ensure(c) { if (!rec(c.debris)) c.debris = { list: [] }; },
    sleep(s) {
      const st = fresh(s), season = F.getSeason(s).index;
      const n = Math.max(0, Math.min(CAP - st.list.length, [6, 6, 5, 2][season] + ((hash(s.day, 'debris') >>> 0) % 3)));
      spawn(s, n, 'night');
    },
    layers(s, map) {
      if (map.id !== MAP) return [];
      return fresh(s).list.map(d => {
        const x=d.x*T,y=d.y*T+8;
        return {x,y,draw(g,renderer){
          if(renderer?.gardenDebris(g,x,y,d.k,num(d.v),num(d.n)))return;
          // Preserve the original fallback for a missing sheet.
          g.save();DRAW[d.k](g,x,y,num(d.v),num(d.n));g.restore();
        }};
      });
    }
  });
  window.GardenDebris = { facing, hit, spots, KIND };
})();
