/* 나무 베기: 뒷숲의 나무를 피니안의 힘으로 쓰러뜨린다(스타듀밸리처럼 세 번 치면 넘어가고, 그루터기는 이레 뒤에 다시 나무가 된다). */
(function () {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G) return;
  const { num, rec, ensure, hash } = G._, T = 48, REGROW = 7, HITS = 3;
  const ORIGINAL = {};   // 지도별로 처음의 나무 목록을 기억해 둔다
  for (const [mapId, m] of Object.entries(F.MAPS)) {
    const list = (m.solids || []).filter(r => r.kind === 'tree' && r.w < 2 && r.h < 2);
    list.forEach((r, i) => { r.chopId = mapId + ':tree' + i; });
    if (list.length) ORIGINAL[mapId] = list;
  }
  const state = s => { const c = ensure(s); if (!rec(c.chop)) c.chop = {}; if (!rec(c.chop.cut)) c.chop.cut = {}; if (!rec(c.chop.hits)) c.chop.hits = {}; return c.chop; };
  const isDown = (s, id) => { const d = state(s).cut[id]; return num(d) > 0 && s.day < num(d) + REGROW; };
  // 쓰러진 나무는 지나다닐 수 있게 지도에서 빼고, 다시 자라면 되돌린다.
  function sync(s) {
    for (const [mapId, list] of Object.entries(ORIGINAL)) {
      const m = F.MAPS[mapId], before = m.solids.length;
      m.solids = m.solids.filter(r => !r.chopId);
      for (const r of list) if (!isDown(s, r.chopId)) m.solids.push(r);
      if (m.solids.length !== before) window.GardenScene?.reset(mapId);
    }
  }
  function facing(s, px, py) {
    sync(s);
    return (ORIGINAL[s.mapId] || []).find(r => !isDown(s, r.chopId) && px > (r.x - .4) * T && px < (r.x + r.w + .4) * T && py > (r.y - .4) * T && py < (r.y + r.h + .6) * T) || null;
  }
  function hit(s, tree) {
    const st = state(s), id = tree.chopId;
    if (num(s.player.rp) < 2) return { ok: false, text: '나무를 밀 기력이 부족합니다.' };
    s.player.rp -= 2; s.minutes += 10;
    const n = (st.hits[id]?.day === s.day ? num(st.hits[id].n) : 0) + 1;
    if (n < HITS) { st.hits[id] = { day: s.day, n }; F.save(s); return { ok: true, text: n === 1 ? '나무를 힘껏 밀었습니다. 뿌리가 흔들립니다.' : '조금만 더 밀면 넘어갈 것 같습니다.' }; }
    delete st.hits[id]; st.cut[id] = s.day; sync(s);
    const got = { timber: 8 }; const r = hash(s.day, id) % 100;
    if (r < 25) got.mushroom = 2; else if (r < 40) got.apple_sapling = 1;
    const names = []; for (const [item, k] of Object.entries(got)) if (F.ITEMS[item] && F.addItem(s, item, k)) names.push(`${F.ITEMS[item].name} ${k}개`);
    s.stats.gathered = num(s.stats.gathered) + 8; F.gainSkill?.(s, 'foraging', 12); F.save(s);
    return { ok: true, fell: true, text: `나무가 쓰러졌습니다! ${names.join(', ')} · 그루터기는 ${REGROW}일 뒤에 다시 자랍니다.` };
  }
  G.extend({
    ensure(c) { if (!rec(c.chop)) c.chop = { cut: {}, hits: {} }; },
    sleep(s) { sync(s); },
    // 그루터기를 그린다.
    layers(s, map) {
      sync(s);
      return (ORIGINAL[map.id] || []).filter(r => isDown(s, r.chopId)).map(r => {
        const x = (r.x + r.w / 2) * T, y = (r.y + r.h * .8) * T;
        return { x, y, draw: g => {
          g.save(); g.fillStyle = 'rgba(27,48,44,.25)'; g.beginPath(); g.ellipse(x, y + 4, 26, 9, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#6b4a2e'; g.fillRect(x - 15, y - 16, 30, 18); g.fillStyle = '#c9a26b'; g.beginPath(); g.ellipse(x, y - 16, 15, 6, 0, 0, Math.PI * 2); g.fill();
          g.strokeStyle = '#8a6740'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y - 16, 8, 3, 0, 0, Math.PI * 2); g.stroke(); g.restore();
        } };
      });
    }
  });
  window.GardenChop = { facing, hit, sync, isDown };
})();
