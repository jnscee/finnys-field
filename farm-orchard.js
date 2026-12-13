/* 1-6 과수원 배치 변경.
 * - 편집 모드(B)의 '과일나무'에서 가진 묘목을 골라 뒤뜰·남쪽 개간지 원하는 곳에 심는다(과수원 시작 업무를 마친 뒤).
 *   다른 나무와 2칸 넘게 띄워야 하며, 미리보기에 그 간격을 원으로 보여 준다.
 * - 이식: 이동 도구로 다 자란 나무까지 옮긴다. 품종·심은 날·수확 기록(성장 단계)은 그대로다.
 *   정해진 여섯 자리에 있던 나무를 옮기면 그 자리는 빈 과수 자리로 남고, 다시 빈 자리로 옮기면 그 자리에 들어간다.
 * - 계절: 봄에는 꽃이 피고, 열매는 나무마다 정해진 계절에만 열린다(겨울에는 쉼).
 * - 품질과 수확량: 열매를 맺은 지 오래될수록 특상·최상 열매가 섞이고, 여러 번 거둔 나무는 열매가 늘어난다.
 * 기존 과수원 저장(여섯 자리)은 그대로 쓴다. 직접 심은 나무는 s.orchard에 tree-N으로 더해진다(model.js normalizeOrchard). */
(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F?.TREES || !G?.extend) return;
  const { num, ok, fail, josa } = G._, T = F.TILE, I = F.ITEMS, TR = F.TREES;
  const SEASON = ['봄', '여름', '가을', '겨울'];
  // 열매 맺는 계절(0 봄·1 여름·2 가을)과 봄꽃 색
  const FRUIT = { apple: [1, 2], pear: [1, 2], cherry: [0, 1], apricot: [0, 1], peach: [1], plum: [1, 2], fig: [1, 2] };
  const BLOSSOM = { apple: '#fbe3ea', pear: '#fbfaf2', cherry: '#f6b4c8', apricot: '#fbd8dc', peach: '#f49ab4', plum: '#fff4f6', fig: '#e6efcf' };
  const SPACING = 2.2;   // 나무 사이 최소 거리(칸)

  // 열매 등급 아이템
  const ensureQuality = id => {
    const b = I[id]; if (!b) return;
    if (!I[id + '_prime']) I[id + '_prime'] = { ...b, id: id + '_prime', name: '특상 ' + b.name, prime: id, sell: Math.round(b.sell * 1.25), description: `${b.name} 가운데 잘 익은 것입니다. 보통보다 25% 비싸게 팔립니다.` };
    if (!I[id + '_gold']) I[id + '_gold'] = { ...b, id: id + '_gold', name: '최상 ' + b.name, prime: id, gold: true, sell: Math.round(b.sell * 1.5), description: `${b.name} 가운데 가장 좋은 것입니다. 보통보다 50% 비싸게 팔립니다.` };
  };
  let inited = false;
  const init = () => { if (inited) return; inited = !!window.GardenScene; for (const t of Object.values(TR)) ensureQuality(t.fruit); };

  const season = s => F.getSeason(s).index;
  const fruitSeasons = id => FRUIT[id] || [1, 2];
  const inSeason = (s, id) => fruitSeasons(id).includes(season(s));
  // 다음 열매 철이 시작되기까지 남은 날
  const daysToSeason = (s, id) => { const g = F.getSeason(s); for (let k = 1; k <= 4; k++) { const idx = (g.index + k) % 4; if (fruitSeasons(id).includes(idx)) return (28 - g.day + 1) + (k - 1) * 28; } return 28; };
  const matureFor = (s, slot) => Math.max(0, num(s.day) - num(slot.plantedDay) - (TR[slot.tree]?.days || 7));
  const bonusYield = slot => num(slot.h) >= 20 ? 2 : num(slot.h) >= 8 ? 1 : 0;
  const chances = (s, slot) => { const m = matureFor(s, slot); return { prime: Math.min(.5, m / 84), gold: Math.min(.25, Math.max(0, (m - 56) / 224)) }; };
  const seasonText = id => fruitSeasons(id).map(i => SEASON[i]).join('·');

  // ---------- 상태·수확 감싸기 ----------
  const baseStatus = F.treeStatus;
  F.treeStatus = (s, id) => {
    const st = baseStatus(s, id); if (!st.tree) return st;
    const sea = season(s);
    if (st.stage === 'mature' && sea === 0) st.blossom = BLOSSOM[st.tree] || '#fbe3ea';
    if (!inSeason(s, st.tree)) { st.ready = false; st.offSeason = true; st.daysRemaining = Math.max(st.daysRemaining, daysToSeason(s, st.tree)); }
    return st;
  };
  const baseHarvest = F.harvestTree;
  F.harvestTree = (s, id) => {
    init();
    const slot = s.orchard?.find(p => p.id === id), st = slot && F.treeStatus(s, id);
    if (st?.tree && st.offSeason) return { ok: false, text: `${st.name}${josa(st.name, '은', '는')} ${seasonText(st.tree)}에 열매를 맺습니다.` };
    const r = baseHarvest(s, id);
    if (!r.ok || !slot) return r;
    const spec = TR[slot.tree], extra = bonusYield(slot);
    slot.h = num(slot.h) + 1;
    let added = 0; for (let k = 0; k < extra; k++) if (F.addItem(s, spec.fruit, 1)) added++;
    // 거둔 열매 가운데 일부를 등급 열매로 바꾼다
    const { prime, gold } = chances(s, slot), total = spec.yield + added, roll = k => { let h = 2166136261; for (const ch of `${s.day}:${id}:${k}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return ((h >>> 0) % 10000) / 10000; };
    let np = 0, ng = 0;
    for (let k = 0; k < total; k++) {
      const v = roll(k), to = v < gold ? '_gold' : v < gold + prime ? '_prime' : '';
      if (!to || !I[spec.fruit + to] || F.roomFor(s, spec.fruit + to) < 1) continue;
      if (F.removeItem(s, spec.fruit, 1)) { F.addItem(s, spec.fruit + to, 1); to === '_gold' ? ng++ : np++; }
    }
    F.save(s);
    const name = I[spec.fruit].name, parts = [`${name} ${total}개를 수확했습니다.`];
    if (np || ng) parts.push(`그 가운데 ${[ng ? `최상 ${ng}개` : '', np ? `특상 ${np}개` : ''].filter(Boolean).join(' · ')}.`);
    parts.push(`${spec.regrow}일 뒤에 다시 열립니다.`);
    return { ...r, text: parts.join(' '), amount: total };
  };
  // 과수원 자리 카드용 숫자(글 대신 칸으로 보여 준다)
  F.treeFacts = (s, id) => {
    const slot = s.orchard?.find(p => p.id === id); if (!slot?.tree) return null;
    const spec = TR[slot.tree], c = chances(s, slot), y = spec.yield + bonusYield(slot), h = num(slot.h);
    return { season: seasonText(slot.tree), yield: y, regrow: spec.regrow, harvests: h, prime: Math.round(c.prime * 100), gold: Math.round(c.gold * 100),
      next: y < spec.yield + 2 ? (h < 8 ? 8 : 20) : 0 };
  };
  F.treeInfo = (s, id) => {
    const slot = s.orchard?.find(p => p.id === id); if (!slot?.tree) return '';
    const spec = TR[slot.tree], c = chances(s, slot), y = spec.yield + bonusYield(slot);
    return `${seasonText(slot.tree)}에 열매 · 한 번에 ${y}개 · 수확 후 ${spec.regrow}일마다<br>지금까지 ${num(slot.h)}번 거둠 · 특상 ${Math.round(c.prime * 100)}% · 최상 ${Math.round(c.gold * 100)}%${y < spec.yield + 2 ? ` · ${num(slot.h) < 8 ? 8 : 20}번 거두면 열매가 하나 늘어납니다` : ''}`;
  };

  // ---------- 맵 물체·충돌 ----------
  const custom = s => (s.orchard || []).filter(p => p.custom && p.tree);
  function sync(s) {
    for (const [mapId, map] of Object.entries(F.MAPS)) {
      if (!map.objects) continue;
      for (let i = map.objects.length - 1; i >= 0; i--) { const o = map.objects[i]; if (o.custom && o.kind === 'orchard' && !custom(s).some(p => p.id === o.id && (p.map || 'garden') === mapId)) map.objects.splice(i, 1); }
    }
    for (const p of custom(s)) {
      const list = F.MAPS[p.map || 'garden']?.objects; if (!list) continue;
      let o = list.find(q => q.id === p.id);
      if (!o) { o = { id: p.id, kind: 'orchard', custom: true, live: true, label: '과일나무' }; list.push(o); }   // live: 상호작용 캐시를 거치지 않고 바로 찾는다
      o.x = p.x; o.y = p.y;
    }
    window.GardenScene?.reset?.(s.mapId);
  }
  // 직접 심은 나무는 줄기 자리를 막는다(앞쪽은 말 거는 자리로 비움)
  F.registerBeds?.(mapId => {
    const s = window.GardenScene?.state?.(); if (!s?.orchard) return [];
    return custom(s).filter(p => (p.map || 'garden') === mapId && !window.FarmEdit?.ignoring?.(p.id)).map(p => [p.x - .28, p.y - .62, .56, .4]);
  });
  window.GardenLand?.blockers?.push((s, tx, ty) => (s.orchard || []).some(p => p.tree && (p.map || 'garden') === 'farmland' && Math.hypot(p.x - (tx + .5), p.y - (ty + .5)) < 1.2));

  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const oval = (g, x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  let lastKey = '';
  G.extend({
    ensure(c, s) { if (s) init(); },
    layers(s, map) {
      if (!s?.orchard) return [];
      const key = custom(s).map(p => `${p.id}@${p.map}:${p.x},${p.y}`).join('|');
      if (key !== lastKey) { lastKey = key; sync(s); }
      // 직접 심은 나무 밑의 흙(정해진 자리는 바닥 그림에 이미 있다)
      return custom(s).filter(p => (p.map || 'garden') === map.id && !window.FarmEdit?.hidden?.(p.id)).map(p => ({ x: p.x * T, y: p.y * T - 60, draw: g => { oval(g, p.x * T, p.y * T, 28, 17, '#64835c'); oval(g, p.x * T, p.y * T - 1, 23, 13, '#ae9068'); } }));
    }
  });

  // ---------- 편집 모드: 심기·이식 ----------
  const E = window.FarmEdit;
  const saplings = s => Object.entries(TR).filter(([, t]) => num(s.inventory[t.sapling]) > 0);
  const near = (s, mapId, x, y, ignore) => (s.orchard || []).find(p => p.id !== ignore && (p.map || 'garden') === mapId && (p.tree || !p.custom) && Math.hypot(p.x - x, p.y - y) < SPACING);
  if (E) E.register('tree', {
    name: '과일나무', rotates: false,
    none: '심을 묘목이 없습니다. 상점에서 묘목을 사 오세요.',
    icon: () => window.GardenScene?.itemIcon?.('apple_sapling') || '',
    list: s => (s.orchard || []).filter(p => p.tree).map(p => (p.map ? p : Object.assign(p, { map: 'garden' }))),
    available: s => s.flags?.orchardUnlocked ? saplings(s).reduce((n, [, t]) => n + num(s.inventory[t.sapling]), 0) : 0,
    options(s, opt) {
      const own = saplings(s);
      if (!own.some(([id]) => id === opt.tree)) opt.tree = own[0]?.[0] || '';
      if (!s.flags?.orchardUnlocked) return '<span class="fe-lab">세바스찬의 과수원 시작 업무를 마치면 원하는 곳에 나무를 심을 수 있습니다.</span>';
      return `<span class="fe-lab">묘목</span>${own.map(([id, t]) => `<button class="fe-tool${opt.tree === id ? ' on' : ''}" data-fe-opt="tree:${id}">${t.name} ${num(s.inventory[t.sapling])}</button>`).join('') || '<span class="fe-lab">가진 묘목이 없습니다.</span>'}
        <span class="fe-cost">다른 나무와 2칸 넘게 띄워 심습니다 · ${opt.tree ? `${seasonText(opt.tree)}에 열매` : ''}</span>`;
    },
    canPlace(s, mapId, x, y, opt) {
      const moving = E._state.moving?.it;
      if (!moving && !s.flags?.orchardUnlocked) return '세바스찬의 과수원 시작 업무를 먼저 마쳐 주세요.';
      if (!moving && !(opt.tree && num(s.inventory[TR[opt.tree]?.sapling]) > 0)) return '심을 묘목을 골라 주세요.';
      const n = near(s, mapId, x, y, moving?.id);
      // 빈 정해진 자리에 딱 맞게 옮기는 것은 허용
      if (n && !(moving && !n.tree && !n.custom && Math.hypot(n.x - x, n.y - y) < .9)) return `다른 나무(또는 과수 자리)와 너무 가깝습니다. ${SPACING}칸 넘게 띄워 주세요.`;
      return '';
    },
    place(s, map, x, y, rot, h, opt) {
      const t = TR[opt.tree]; if (!t || !F.removeItem(s, t.sapling, 1)) return null;
      let n = 1; while (s.orchard.some(p => p.id === 'tree-' + n)) n++;
      const it = { id: 'tree-' + n, map, x: +x.toFixed(2), y: +y.toFixed(2), custom: true, tree: opt.tree, plantedDay: s.day, lastHarvestDay: 0, h: 0 };
      s.orchard.push(it); sync(s); F.save(s); return it;
    },
    unplace(s, id) { const i = s.orchard.findIndex(p => p.id === id); if (i < 0) return; const p = s.orchard[i]; if (p.custom) { s.orchard.splice(i, 1); F.addItem(s, TR[p.tree].sapling, 1); sync(s); } },
    // 이식: 품종·심은 날·수확 기록을 그대로 옮긴다. 정해진 자리에서 옮기면 자리는 비워 두고 새 나무 기록으로.
    move(s, it, map, x, y) {
      if (!it) return;
      const data = { tree: it.tree, plantedDay: it.plantedDay, lastHarvestDay: it.lastHarvestDay, h: num(it.h) };
      const spot = (s.orchard || []).find(p => !p.custom && !p.tree && (p.map || 'garden') === map && Math.hypot(p.x - x, p.y - y) < .9);
      if (spot) {   // 빈 정해진 자리로 들어간다
        Object.assign(spot, data);
        if (it.custom) s.orchard.splice(s.orchard.indexOf(it), 1); else Object.assign(it, { tree: null, plantedDay: 0, lastHarvestDay: 0, h: 0 });
        sync(s); F.save(s); return spot.id;
      }
      if (it.custom) { it.map = map; it.x = +x.toFixed(2); it.y = +y.toFixed(2); sync(s); F.save(s); return it.id; }
      let n = 1; while (s.orchard.some(p => p.id === 'tree-' + n)) n++;
      const moved = { id: 'tree-' + n, map, x: +x.toFixed(2), y: +y.toFixed(2), custom: true, ...data };
      Object.assign(it, { tree: null, plantedDay: 0, lastHarvestDay: 0, h: 0 });
      s.orchard.push(moved); sync(s); F.save(s); return moved.id;
    },
    canRemove: () => '과일나무는 거둘 수 없습니다. 이동 도구로 옮겨 심을 수 있습니다.',
    snapshot: (s, it) => ({ ...it }), remove: () => false, restore() {},
    ghost(g, x, y, r, okk) {
      g.save();
      g.strokeStyle = okk ? 'rgba(90,190,110,.8)' : 'rgba(220,80,70,.8)'; g.setLineDash([8, 6]); g.lineWidth = 3;
      g.beginPath(); g.ellipse(x * T, y * T, SPACING * T, SPACING * T * .62, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      g.globalAlpha = .7;
      oval(g, x * T, y * T, 24, 14, '#ae9068');
      px(g, x * T - 3, y * T - 34, 6, 34, '#7a5232'); oval(g, x * T, y * T - 40, 18, 14, okk ? '#6f9e56' : '#b0605a');
      g.restore();
    }
  });

  window.GardenOrchard = { FRUIT, SPACING, inSeason, chances, bonusYield, sync, daysToSeason };
})();
