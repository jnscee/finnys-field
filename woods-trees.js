// 뒷숲과 깊은 숲에 길·연못·물건·문·적이 나오는 자리를 피해 벨 수 있는 나무를 더 심는다.
// chop.js보다 먼저 불러야 벌목 대상에 들어간다. 벤 나무는 7일 뒤에 다시 자란다(chop.js).
(() => {
  const F = window.FarmModel;
  if (!F?.MAPS?.woods) return;
  function plant(m, ROUTES, limit, existing=[]) {
    const seg = (px, py, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
    const rnd = (a, b) => { let n = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 91, 1274126177); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967295; };
    const placed = (m.solids || []).filter(r => r.kind === 'tree' && r.w < 2).map(r => [r.x + r.w / 2, r.y + r.h / 2]);
    const blocked = (x, y) =>
      existing.some(([tx,ty]) => Math.hypot(tx-x,ty-y)<2) ||
      ROUTES.some(([pts, w]) => pts.slice(1).some((p, i) => seg(x, y, pts[i], p) < w / 2 + 1.5)) ||
      (m.solids || []).some(r => !(r.kind === 'tree' && r.w < 2) && x > r.x - 1.4 && x < r.x + r.w + 1.4 && y > r.y - 1.4 && y < r.y + r.h + 1.4) ||
      (m.objects || []).some(o => Math.hypot(o.x - x, o.y - y) < 2.2) ||
      (m.spawns || []).some(o => Math.hypot(o.x - x, o.y - y) < 2.4) ||
      (m.portals || []).some(p => Math.hypot(p.x + p.w / 2 - x, p.y + p.h / 2 - y) < 3.2) ||
      placed.some(([tx, ty]) => Math.hypot(tx - x, ty - y) < 2.7);
    let added = 0;
    for (let gy = 4; gy < m.h - 3 && added < limit; gy += 2) for (let gx = 3; gx < m.w - 3 && added < limit; gx += 2) {
      if (rnd(gx, gy) < .22) continue;                      // 군데군데 빈터를 남긴다
      const x = gx + rnd(gx * 7, gy) * 1.2, y = gy + rnd(gx, gy * 5) * 1.2;
      if (blocked(x, y)) continue;
      m.solids.push({ x: +(x - .65).toFixed(2), y: +(y - .65).toFixed(2), w: 1.3, h: 1.3, kind: 'tree' });
      placed.push([x, y]); added++;
    }
  }
  const ROUTES = [[[[0, 14.6], [8, 14.6], [13, 10], [21, 10], [26, 13], [40, 12.2]], 2], [[[14, 10], [15, 21], [29, 22]], 1.25], [[[26, 13], [29, 6], [34, 4]], 1.05]];
  plant(F.MAPS.woods,ROUTES,34);
  const deep=F.MAPS.deepwoods;
  if(deep){
    // Append only. Existing trees keep their save IDs. Leave room to fish
    // and to pick the five established seasonal plants from any side.
    const wild=Object.values(window.GardenContent?.FSPOTS||{}).filter(a=>a[0]===deep.id).map(a=>a.slice(1));
    const old=deep.solids.filter(o=>o.kind==='tree'&&o.w<2&&o.h<2).length;
    plant(deep,deep.trails,Math.max(0,48-old),wild);
  }
})();
