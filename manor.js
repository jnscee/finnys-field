// 응접실 꽃병: 대응접실 대리석 탁자 위의 꽃병에 다가가 X로 꽃을 갈아 꽂는다. 꽂은 꽃이 탁자 위에 보인다.
(() => {
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G) return;
  const { num, ok, fail, ensure, josa } = G._, T = F.TILE;
  const FLOWERS = { rose: ['#c8384e', '#e86a7c'], tulip: ['#e8873a', '#f4b25a'], violet: ['#7a5bb8', '#a88ae0'], sunflower: ['#e9b61f', '#f7d65a'] };
  const ORDER = ['rose', 'tulip', 'violet', 'sunflower'];
  const HOUSE = ['sebastian', 'bard', 'meyrin', 'tanaka', 'ciel'];
  const hall = F.MAPS.grandHall, room = hall.rooms.find(r => r.id === 'reception');
  const table = hall.solids.find(o => o.kind === 'marbleTea' && o.x >= room.x && o.x < room.x+room.w && o.y >= room.y && o.y < room.y+room.h);
  if (!table) return;
  const top = { x: table.x + table.w / 2, y: table.y + .1 };
  hall.objects.push({ id: 'reception_vase', kind: 'roomSpot', live: true, x: top.x, y: table.y + table.h + .55, label: '응접실 꽃병 · 꽃 바꾸기', act: ['vase', 'swap'] });
  const state = s => { const c = ensure(s); if (!c.vase || typeof c.vase !== 'object') c.vase = {}; return c.vase; };
  function swap(s) {
    const v = state(s), have = ORDER.filter(k => num(s.inventory[k]) > 0), pick = have.find(k => k !== v.flower) || have[0];
    if (!pick) return fail('꽂을 꽃이 없습니다. 장미·튤립·제비꽃·해바라기 중 하나를 가져오세요.');
    F.removeItem(s, pick, 1); const name = F.ITEMS[pick].name, first = v.day !== s.day;
    v.flower = pick; v.day = s.day;
    if (first) for (const n of HOUSE) s.relationships[n] = Math.round(((+s.relationships[n] || 0) + .2) * 100) / 100;
    F.save(s);
    return ok(`응접실 꽃병에 ${name}${josa(name, '을', '를')} 꽂았습니다.${first ? ' 저택 사람들이 좋아합니다.' : ''}`);
  }
  // 탁자 위의 꽃병(물건 그림). 꽃이 없으면 빈 꽃병, 사흘이 지나면 시든다.
  function drawVase(g, x, y, flower, wilt) {
    g.save();
    g.fillStyle = '#1b302c33'; g.beginPath(); g.ellipse(x, y + 2, 10, 3.5, 0, 0, Math.PI * 2); g.fill();
    if (flower) {
      const [dark, light] = FLOWERS[flower];
      g.strokeStyle = '#4f7d3a'; g.lineWidth = 2;
      const heads = [[-7, -30], [0, -36], [7, -29], [-3, -25], [4, -24]];
      for (const [dx, dy] of heads) { g.beginPath(); g.moveTo(x, y - 14); g.quadraticCurveTo(x + dx * .4, y - 20, x + dx, y + dy + (wilt ? 6 : 0)); g.stroke(); }
      for (const [dx, dy] of heads) { const hy = y + dy + (wilt ? 6 : 0); g.fillStyle = wilt ? '#8a7a64' : dark; g.beginPath(); g.arc(x + dx, hy, 4.2, 0, Math.PI * 2); g.fill(); g.fillStyle = wilt ? '#a8977c' : light; g.beginPath(); g.arc(x + dx - 1, hy - 1, 2, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#5f9a48'; g.beginPath(); g.ellipse(x - 6, y - 17, 4, 2, -.6, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(x + 6, y - 18, 4, 2, .6, 0, Math.PI * 2); g.fill();
    }
    const vb = g.createLinearGradient(x - 8, 0, x + 8, 0); vb.addColorStop(0, '#d9dde6'); vb.addColorStop(.5, '#ffffff'); vb.addColorStop(1, '#c2c8d6');
    g.fillStyle = vb; g.strokeStyle = '#4b5470'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x - 4, y - 16); g.lineTo(x + 4, y - 16); g.quadraticCurveTo(x + 10, y - 8, x + 6, y); g.lineTo(x - 6, y); g.quadraticCurveTo(x - 10, y - 8, x - 4, y - 16); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#3f6fb0'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 6, y - 7); g.quadraticCurveTo(x, y - 4, x + 6, y - 7); g.stroke();
    g.restore();
  }
  G.extend({
    ensure(c) { if (!c.vase || typeof c.vase !== 'object') c.vase = {}; },
    actions: { vase: (s) => swap(s) },
    layers(s, map) {
      if (map.id !== hall.id) return [];
      const v = state(s), wilt = v.flower && s.day - num(v.day) >= 3;
      return [{ x: top.x * T, y: (table.y + table.h) * T + 1, draw: g => drawVase(g, top.x * T, top.y * T + 6, v.flower, wilt) }];
    }
  });
})();
