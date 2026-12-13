// 화단 이동 제한: 렌더링되는 화단은 밟을 수 없고, 밭·시설·출입구는 계속 걸어서 닿아야 한다.
const assert = require('node:assert/strict');
global.window = {};
global.localStorage = { getItem() {}, setItem() {}, removeItem() {} };
require('../model.js');
const F = window.FarmModel, T = F.TILE;

// 1) 돌 테두리 화단, 관목, 연못가 갈대, 장미 화단, 정문 안뜰 화단은 가운데에 설 수 없다.
const blocking = ['pink', 'white', 'lavender', 'herb', 'nursery', 'fern', 'reed'];
for (const [x, y, w, h, kind] of F.GARDEN_PLANTINGS) {
  const inside = !F.canStand('garden', (x + w / 2) * T, (y + h / 2) * T, 0);
  if (blocking.includes(kind)) assert(inside, `${kind} 화단 (${x},${y}) 위에 설 수 있습니다`);
}
{
  const [x, y, w, h] = F.GARDEN_BEDS.flowers;
  assert(F.canStand('garden', (x + w / 2) * T, (y + h / 2) * T, 0), '꽃을 심는 장미 화단에 들어갈 수 없습니다');
}
for (const [x, y, w, h] of F.FORECOURT_BORDERS) assert(!F.canStand('forecourt', (x + w / 2) * T, (y + h / 2) * T, 0), '정문 안뜰 화단 위에 설 수 있습니다');
// 목초지는 풀밭이라 지나갈 수 있다.
for (const [x, y, w, h, kind] of F.GARDEN_PLANTINGS) if (kind === 'pasture') assert(F.canStand('garden', (x + w / 2) * T, (y + h / 2) * T, 0), '목초지가 막혔습니다');

// 2) 걸어서 닿는 영역(16px 격자 범람)
function flood(id, start) {
  const m = F.MAPS[id], step = T / 3, W = Math.ceil(m.w * 3), H = Math.ceil(m.h * 3), seen = new Uint8Array(W * H), q = [];
  const s = F.nearestStand(id, start.x, start.y);
  const si = Math.round(s.x / step), sj = Math.round(s.y / step);
  seen[sj * W + si] = 1; q.push([si, sj]);
  while (q.length) {
    const [i, j] = q.pop();
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= W || y >= H || seen[y * W + x]) continue;
      if (F.canStand(id, x * step, y * step)) { seen[y * W + x] = 1; q.push([x, y]); }
    }
  }
  const pts = []; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (seen[j * W + i]) pts.push([i * step, j * step]);
  return pts;
}
const near = (pts, x, y, r) => pts.some(([px, py]) => Math.hypot(px - x, py - y) <= r);

for (const id of ['garden', 'forecourt', 'woods']) {
  const m = F.MAPS[id];
  const pts = flood(id, id === 'garden' ? { x: 13.5 * T, y: 10.5 * T } : (m.entry || m.spawn || { x: m.w * T / 2, y: m.h * T / 2 }));
  for (const o of m.objects) if (o.kind !== 'npc') assert(near(pts, o.x * T, o.y * T, o.kind === 'portal' ? 60 : 76), `${id}: ${o.id || o.label}에 닿을 수 없습니다`);
  for (const p of m.portals || []) assert(near(pts, (p.x + p.w / 2) * T, (p.y + p.h / 2) * T, 60), `${id}: 출입구 ${p.id}에 닿을 수 없습니다`);
  if (id === 'garden') {
    // 3) 채소밭·확장 밭·장미 화단 24칸 모두 밭 바깥에서 돌볼 수 있다.
    const s = F.newGame(); F.normalize(s); s.quests.gardenExtension = true; F.normalize(s); s.mapId = 'garden';
    const plots = F.activePlots(s);
    assert(plots.filter(p => p.zone === 'flowers').length === 24 || plots.length >= 120, '장미 화단 칸 수가 맞지 않습니다');
    for (const p of plots) {
      const ok = pts.some(([x, y]) => { if (Math.abs(x / T - p.x) > 3 || Math.abs(y / T - p.y) > 3) return false; s.player.x = x; s.player.y = y; return F.canReachPlot(s, p); });
      assert(ok, `밭 (${p.x},${p.y})을 돌볼 수 없습니다`);
    }
  }
}

// 4) 화단 위에 저장된 위치는 가까운 설 수 있는 곳으로 옮겨진다.
{
  const [x, y, w, h] = F.GARDEN_PLANTINGS.find(p => p[4] === 'fern');
  const cx = (x + w / 2) * T, cy = (y + h / 2) * T, to = F.nearestStand('garden', cx, cy);
  assert(to && F.canStand('garden', to.x, to.y), '가까운 자리를 찾지 못했습니다');
  assert(Math.hypot(to.x - cx, to.y - cy) < 3 * T, '복구 위치가 너무 멉니다');
}

// 5) 나중에 플레이어가 만드는 화단도 같은 판정을 쓴다.
{
  const spot = { x: 13.5 * T, y: 10.5 * T };
  assert(F.canStand('garden', spot.x, spot.y));
  F.registerBeds(id => id === 'garden' ? [[13, 10, 1, 1]] : []);
  assert(!F.canStand('garden', spot.x, spot.y), '등록한 화단이 막히지 않습니다');
}
console.log('ok flowerbeds');
