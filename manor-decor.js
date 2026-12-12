// 저택 실내 소품: 방의 쓰임에 맞는 작은 물건을 벽과 구석을 따라 촘촘하게 놓고, 벽면에는 액자와 벽등을 건다.
// 길을 막지 않도록 부딪힘은 없고, 문 앞·사람이 서는 방 가운데·가구 자리는 피한다. 그림은 한 번 그려 두고 재사용한다.
(() => {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G?.extend) return;
  const T = F.TILE;
  const CORRIDOR = /Hall$|Landing$|Vestibule$|crossHall|CrossHall|foyer|Foyer/;
  const rnd = (a, b, c = 0) => { let n = Math.imul((a * 73856093) ^ (b * 19349663) ^ (c * 83492791), 2654435761); n ^= n >>> 15; n = Math.imul(n, 2246822519); n ^= n >>> 13; return ((n >>> 0) % 100000) / 100000; };
  const hit = (a, b, m = 0) => a.x < b.x + b.w - m && a.x + a.w > b.x + m && a.y < b.y + b.h - m && a.y + a.h > b.y + m;

  /* ---------- 소품 그림 (앵커: 바닥 가운데) ---------- */
  const ink = '#3b2a1f';
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const E = (g, x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const shadow = (g, w) => E(g, 0, -1, w, w * .28, 'rgba(30,20,14,.25)');
  const box = (g, x, y, w, h, c, line = ink) => { R(g, x, y, w, h, c); g.strokeStyle = line; g.lineWidth = 1.6; g.strokeRect(x + .8, y + .8, w - 1.6, h - 1.6); };
  const PROPS = {
    plant(g, v) { shadow(g, 13); box(g, -10, -16, 20, 16, ['#b8643e', '#c9a26b', '#6f7f9a'][v % 3]); R(g, -11, -17, 22, 4, ['#a0532f', '#b58d58', '#5d6c86'][v % 3]);
      const cs = ['#3f7a45', '#5c9a4f', '#2f6338']; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .33, l = 14 + (i * 5 + v * 3) % 9; E(g, Math.cos(a) * l * .7, -18 + Math.sin(a) * l, 5, 3.4, cs[(i + v) % 3]); }
      if (v % 4 === 1) for (const [x, y] of [[-6, -30], [5, -34], [8, -24]]) E(g, x, y, 2.6, 2.6, '#f0c3d6'); },
    crate(g, v) { shadow(g, 18); box(g, -17, -28, 34, 28, '#a67a48'); R(g, -15, -15, 30, 2.4, '#7d5833'); R(g, -15, -26, 2.4, 24, '#8a6239'); R(g, 12.6, -26, 2.4, 24, '#8a6239');
      if (v % 2) { E(g, -6, -30, 5, 4, '#e07b39'); E(g, 3, -31, 5, 4, '#c94a3a'); E(g, 9, -29, 4, 3.5, '#7aa34a'); } },
    sack(g, v) { shadow(g, 14); g.fillStyle = v % 2 ? '#d8c39a' : '#cdb487'; g.beginPath(); g.moveTo(-13, 0); g.quadraticCurveTo(-16, -20, -6, -27); g.lineTo(6, -27); g.quadraticCurveTo(16, -20, 13, 0); g.closePath(); g.fill(); g.strokeStyle = ink; g.lineWidth = 1.4; g.stroke();
      R(g, -6, -29, 12, 3, '#8a6a42'); g.fillStyle = '#9b7d52'; g.font = 'bold 8px serif'; g.textAlign = 'center'; g.fillText(v % 2 ? 'FLOUR' : 'OATS', 0, -11); },
    barrel(g) { shadow(g, 15); box(g, -14, -36, 28, 36, '#9a6a3c'); for (const y of [-31, -18, -6]) R(g, -14, y, 28, 3, '#5b5b5b'); E(g, 0, -36, 13, 3.5, '#b5844f'); },
    basket(g, v) { shadow(g, 15); g.fillStyle = '#c79b5c'; g.beginPath(); g.moveTo(-15, -16); g.lineTo(15, -16); g.lineTo(11, 0); g.lineTo(-11, 0); g.closePath(); g.fill(); g.strokeStyle = ink; g.lineWidth = 1.4; g.stroke();
      g.strokeStyle = '#9a7240'; for (let x = -12; x <= 12; x += 4) { g.beginPath(); g.moveTo(x, -15); g.lineTo(x * .75, -1); g.stroke(); }
      const fill = [['#f3efe6', '#e2ddd2'], ['#e07b39', '#7aa34a'], ['#c94a3a', '#f0c94a']][v % 3]; for (let i = 0; i < 5; i++) E(g, -10 + i * 5, -18 - (i % 2) * 2, 5, 3.6, fill[i % 2]);
      g.strokeStyle = '#8a6a42'; g.lineWidth = 2; g.beginPath(); g.arc(0, -16, 12, Math.PI, 0); g.stroke(); },
    bucket(g, v) { shadow(g, 11); g.fillStyle = v % 2 ? '#8a9aa3' : '#a07447'; g.beginPath(); g.moveTo(-10, -20); g.lineTo(10, -20); g.lineTo(8, 0); g.lineTo(-8, 0); g.closePath(); g.fill(); g.strokeStyle = ink; g.lineWidth = 1.4; g.stroke();
      E(g, 0, -20, 10, 3, v % 2 ? '#c9d6dc' : '#7fb3c7'); g.strokeStyle = '#555'; g.beginPath(); g.arc(0, -20, 9, Math.PI * 1.05, -.05); g.stroke(); },
    books(g, v) { shadow(g, 12); const cs = ['#7a2e2e', '#2f5a4a', '#3a4a7a', '#8a6a2e', '#5a3a6a']; let y = 0; for (let i = 0; i < 3 + v % 3; i++) { const w = 22 - (i * 3 + v) % 7; box(g, -w / 2 + ((i + v) % 3 - 1) * 2, y - 5, w, 5, cs[(i + v) % 5]); y -= 5; } },
    stool(g, v) { shadow(g, 12); R(g, -10, -14, 3, 14, '#6a4528'); R(g, 7, -14, 3, 14, '#6a4528'); R(g, -9, -7, 18, 2, '#6a4528'); E(g, 0, -16, 13, 5, v % 2 ? '#8c2f3c' : '#7a5232'); E(g, 0, -17, 11, 3.6, v % 2 ? '#a5404e' : '#94673e'); },
    lampTable(g, v) { shadow(g, 13); R(g, -2, -26, 4, 26, '#5a3a22'); E(g, 0, -27, 13, 4.5, '#7a5232'); R(g, -1.5, -40, 3, 13, '#c9a24e'); g.fillStyle = v % 2 ? '#f3e3b8' : '#e9c9a8'; g.beginPath(); g.moveTo(-9, -40); g.lineTo(9, -40); g.lineTo(5, -52); g.lineTo(-5, -52); g.closePath(); g.fill(); g.strokeStyle = ink; g.lineWidth = 1.2; g.stroke(); },
    vase(g, v) { shadow(g, 9); g.fillStyle = ['#3d6f8a', '#e8e2d4', '#7a3a4a'][v % 3]; g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(-11, -12, -4, -20); g.lineTo(4, -20); g.quadraticCurveTo(11, -12, 5, 0); g.closePath(); g.fill(); g.strokeStyle = ink; g.lineWidth = 1.2; g.stroke();
      for (const [x, y, c] of [[-5, -26, '#f0c3d6'], [3, -29, '#f7e08a'], [6, -23, '#d6697e'], [-1, -31, '#ffffff']]) E(g, x, y, 3.2, 3.2, c); },
    hatboxes(g, v) { shadow(g, 13); box(g, -12, -12, 24, 12, ['#d98ba0', '#9ab7d6', '#c9b27a'][v % 3]); box(g, -9, -22, 18, 10, ['#f1d6a0', '#e6c1cf', '#b9d0a8'][v % 3]); R(g, -9, -18, 18, 2, '#7a3a4a'); },
    trunkS(g, v) { shadow(g, 15); box(g, -15, -18, 30, 18, v % 2 ? '#5c3a2a' : '#3f4d5c'); R(g, -15, -13, 30, 2.4, '#c9a24e'); R(g, -2, -12, 4, 5, '#c9a24e'); },
    towels(g, v) { shadow(g, 12); const cs = ['#f4f1ea', '#cfe0e6', '#ead7d0']; for (let i = 0; i < 4; i++) { R(g, -11, -6 - i * 6, 22, 6, cs[(i + v) % 3]); g.strokeStyle = '#b9b2a4'; g.lineWidth = 1; g.strokeRect(-11, -6 - i * 6, 22, 6); } },
    boots(g, v) { shadow(g, 12); for (const x of [-7, 4]) { R(g, x, -18, 6, 16, v % 2 ? '#3a2a20' : '#6a4026'); R(g, x, -4, 10, 4, v % 2 ? '#2a1d16' : '#4f2f1c'); } },
    broom(g) { g.strokeStyle = '#8a6239'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-6, -44); g.lineTo(2, -10); g.stroke(); g.fillStyle = '#d8b65f'; g.beginPath(); g.moveTo(-4, -12); g.lineTo(8, -12); g.lineTo(11, 0); g.lineTo(-6, 0); g.closePath(); g.fill(); g.strokeStyle = ink; g.lineWidth = 1.2; g.stroke(); },
    music(g, v) { shadow(g, 12); for (let i = 0; i < 4; i++) { R(g, -11 + i, -4 - i * 3, 22, 3, '#f4ecd8'); } g.strokeStyle = '#555'; g.lineWidth = .8; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-8, -10 + i * 2); g.lineTo(8, -10 + i * 2); g.stroke(); } E(g, 10, -18, 4, 9, '#7a4a2a'); },
    teaTray(g) { shadow(g, 13); R(g, -1.5, -20, 3, 20, '#5a3a22'); E(g, 0, -21, 13, 4.5, '#c0c4c8'); E(g, -4, -25, 4, 3.5, '#f4f1ea'); E(g, 5, -24, 3, 2.5, '#f4f1ea'); }
  };
  const SIZE = { plant: 1.3, crate: 1, sack: .9, barrel: 1, basket: .95, bucket: .7, books: .7, stool: .8, lampTable: .85, vase: .6, hatboxes: .8, trunkS: .95, towels: .7, boots: .7, broom: .55, music: .75, teaTray: .85 };
  const sprites = new Map();
  function sprite(kind, v) {
    const key = kind + v; if (sprites.has(key)) return sprites.get(key);
    const c = document.createElement('canvas'); c.width = 72; c.height = 72; const g = c.getContext('2d'); g.translate(36, 66); PROPS[kind](g, v);
    sprites.set(key, c); return c;
  }
  /* ---------- 액자 · 벽등 ---------- */
  function wallArt(g, x, y, v) {
    if (v % 3 === 2) { R(g, x - 2, y - 2, 4, 14, '#c9a24e'); E(g, x, y - 6, 7, 7, 'rgba(255,220,150,.28)'); E(g, x, y - 5, 3, 4.4, '#fff2c4'); R(g, x - 5, y + 10, 10, 2.4, '#c9a24e'); return; }
    const w = v % 3 ? 26 : 34, h = v % 3 ? 30 : 24;
    R(g, x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6, '#b8923e'); R(g, x - w / 2, y - h / 2, w, h, ['#5f7f6a', '#7a5a4a', '#4a5f7f', '#8a7a5a'][v % 4]);
    if (v % 3) { E(g, x, y - 3, 6, 7, '#e8d2b4'); R(g, x - 8, y + 4, 16, 10, '#2f2a3a'); } else { R(g, x - w / 2, y + 2, w, h / 2 - 2, '#6f8f5a'); E(g, x + 6, y - 5, 4, 4, '#f3e3a0'); }
  }

  /* ---------- 테마 ---------- */
  const THEME = [
    [/kitchen|packing|silver|pantry/i, ['crate', 'sack', 'basket', 'barrel', 'crate', 'bucket', 'plant']],
    [/wash|linen|bath/i, ['basket', 'towels', 'bucket', 'towels', 'basket', 'stool', 'plant']],
    [/boot|work|service|garden/i, ['boots', 'crate', 'broom', 'bucket', 'basket', 'plant', 'stool']],
    [/library|study|office|map|picture/i, ['books', 'plant', 'books', 'lampTable', 'stool', 'books', 'vase']],
    [/music/i, ['music', 'plant', 'vase', 'stool', 'music', 'lampTable']],
    [/dining|reception|salon|lounge/i, ['plant', 'vase', 'lampTable', 'teaTray', 'plant', 'stool']],
    [/servants|staff|snake|butler|steward/i, ['trunkS', 'books', 'basket', 'plant', 'boots', 'stool', 'lampTable']],
    [/./, ['plant', 'hatboxes', 'lampTable', 'trunkS', 'vase', 'books', 'stool', 'plant']]
  ];
  const themeOf = room => (THEME.find(([re]) => re.test(room.id))[1]);

  /* ---------- 자리 고르기 ---------- */
  const placed = {};
  function decorate(mapId) {
    if (placed[mapId]) return placed[mapId];
    const map = F.MAPS[mapId], out = { props: [], art: [] };
    const furn = (map.solids || []).filter(o => o.furnitureBase).map(o => o.furnitureBase);
    const walls = (map.solids || []).filter(o => o.kind === 'wall');
    const taken = [];
    const free = (b, room) => {
      if (b.x < room.x + .05 || b.x + b.w > room.x + room.w - .05 || b.y + b.h > room.y + room.h - .05) return false;
      if (furn.some(f => hit(b, f, .02)) || walls.some(w => hit(b, w, .02)) || taken.some(t => hit(b, t, -.15))) return false;
      if ((map.solids || []).some(o => !o.furnitureBase && o.kind !== 'wall' && hit(b, o))) return false;
      if ((map.portals || []).some(p => hit(b, { x: p.x - 1.3, y: p.y - 1.3, w: p.w + 2.6, h: p.h + 2.6 }))) return false;
      if ((map.objects || []).some(o => o.kind !== 'npc' && Math.hypot(o.x - (b.x + b.w / 2), o.y - (b.y + b.h)) < 1)) return false;
      // 문: 소품 둘레의 바깥이 걸을 수 있으면 출입구 → 비운다
      for (const [sx, sy] of [[b.x - .9, b.y + b.h / 2], [b.x + b.w + .9, b.y + b.h / 2], [b.x + b.w / 2, b.y + b.h + .9]]) {
        const outside = sx < room.x || sx > room.x + room.w || sy > room.y + room.h;
        if (outside && F.canStand(mapId, sx * T, sy * T, 9)) return false;
      }
      // 사람이 서는 방 가운데(가로 20~80%, 세로 40~80%)는 비워 둔다
      const cx = (b.x + b.w / 2 - room.x) / room.w, cy = (b.y + b.h - room.y) / room.h;
      if (cx > .3 && cx < .7 && cy > .45 && cy < .8) return false;
      return F.canStand(mapId, (b.x + b.w / 2) * T, (b.y + b.h - .15) * T, 4);
    };
    for (const room of map.rooms || []) {
      if (CORRIDOR.test(room.id)) continue;
      const list = themeOf(room), want = Math.min(22, Math.max(4, Math.round(room.w * room.h / 4.5)));
      // 뒷벽 → 양옆 벽 → 앞쪽 구석 순서로 훑는다
      const spots = [];
      for (const w of walls) {
        const top = w.y + w.h + .02;
        if (w.w > w.h && top > room.y - .3 && top < room.y + room.h * .45 && w.x < room.x + room.w && w.x + w.w > room.x)
          for (let x = Math.max(room.x, w.x) + .1; x < Math.min(room.x + room.w, w.x + w.w) - .6; x += .35) spots.push([x, top, 0]);
      }
      for (let y = room.y + 1; y < room.y + room.h - .6; y += .4) { spots.push([room.x + .08, y, 1]); spots.push([room.x + room.w - 1.1, y, 1]); }
      // 가구 옆 빈틈(장 옆의 바구니, 책상 옆의 화분처럼)
      for (const f of furn) { const fc = f.x + f.w / 2, fb = f.y + f.h; if (fc < room.x || fc > room.x + room.w || fb < room.y || fb > room.y + room.h + .2) continue; spots.push([f.x - 1.05, fb - .5, 2]); spots.push([f.x + f.w + .05, fb - .5, 2]); }
      // 앞쪽 벽을 따라
      for (let x = room.x + .2; x < room.x + room.w - 1; x += .5) spots.push([x, room.y + room.h - .6, 3]);
      spots.sort((a, b) => (a[2] === 3) - (b[2] === 3) || rnd(a[0] * 10 | 0, a[1] * 10 | 0, 7) - rnd(b[0] * 10 | 0, b[1] * 10 | 0, 7));
      let n = 0, k = 0;
      for (const [x, y] of spots) {
        if (n >= want) break;
        const kind = list[(k + Math.floor(rnd(x * 7 | 0, y * 7 | 0) * 3)) % list.length], s = SIZE[kind], b = { x, y, w: Math.min(1.05, .62 * s + .2), h: .5 };
        if (!free(b, room)) continue;
        taken.push(b); k++; n++;
        out.props.push({ kind, v: Math.floor(rnd(x * 13 | 0, y * 13 | 0, 3) * 6), x: (b.x + b.w / 2) * T, y: (b.y + b.h) * T, s: 1.55 + rnd(x | 0, y | 0, 5) * .2 });
      }
      // 벽면: 키 큰 가구가 가리지 않는 뒷벽에 액자와 벽등
      for (const w of walls) {
        const top = w.y + w.h;
        if (!(w.w > w.h && w.h > .8 && top > room.y - .3 && top < room.y + .6 && w.x < room.x + room.w && w.x + w.w > room.x)) continue;
        for (let x = Math.max(room.x, w.x) + 1; x < Math.min(room.x + room.w, w.x + w.w) - 1; x += 2.2) {
          const slot = { x: x - .5, y: top - 1.2, w: 1, h: 1.4 };
          if (furn.some(f => hit(slot, { x: f.x, y: f.y - 1.4, w: f.w, h: f.h + 1.4 }, .05))) continue;
          if ((map.portals || []).some(p => hit(slot, { x: p.x - .8, y: p.y - 2, w: p.w + 1.6, h: p.h + 3 }))) continue;
          out.art.push({ x: x * T, y: (top - .55) * T, wy: top * T + 1, v: Math.floor(rnd(x * 5 | 0, top * 5 | 0, 9) * 9) });
        }
      }
    }
    return (placed[mapId] = out);
  }

  G.extend({
    layers(s, map) {
      if (!map?.interior) return [];
      const d = decorate(map.id), out = [];
      // 벽면 장식은 벽 높이에 두어 앞의 가구보다 먼저 그려진다
      for (const a of d.art) out.push({ x: a.x, y: a.wy, draw: g => wallArt(g, a.x, a.y, a.v) });
      for (const p of d.props) out.push({ x: p.x, y: p.y - 2, draw: g => { const im = sprite(p.kind, p.v), w = 72 * p.s * .8; g.drawImage(im, p.x - w / 2, p.y - w * 66 / 72, w, w); } });
      return out;
    }
  });
  window.ManorDecor = { decorate, count: id => { const d = decorate(id); return d.props.length + d.art.length; } };
})();
