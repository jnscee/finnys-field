/* 2-4 토양 관리. 기본 재배(갈고·심고·물 주고·거두기)는 그대로이고, 땅심은 '좋으면 덤을 주는' 쪽으로만 작동한다.
 * - 땅심(0~100, 처음 60): 거둘 때마다 조금 줄고, 같은 작물을 잇달아 심으면(연작) 더 줄고,
 *   다른 작물로 바꿔 심으면(윤작) 오르고, 비워 둔 밤(휴경)마다 오른다. 70을 넘으면 특상이, 85를 넘으면 추가 수확이 잘 나온다.
 *   땅심이 낮아도 손해는 없다(덤이 줄 뿐) — 초보자 부담을 줄이기 위해.
 * - 비료: 퇴비(기존, 특상 + 땅심 +10), 기름진 퇴비(땅심 +30), 성장 촉진·품질 향상·수확량 증가 비료(한 칸에 하나, 거두면 사라짐).
 * - 거대 작물: 콜리플라워·멜론·호박을 3×3으로 다 키워 두면 밤사이 하나로 합쳐질 수 있다. 거두면 한꺼번에 많이 나온다.
 * - 희귀 변이: 거둘 때 드물게(땅심·품종이 좋을수록 잘) 최상품과 한 단계 높은 씨앗이 나오고, 종자 도감에 기록된다.
 * 밭 칸에 p.soil = {f 땅심, last 지난 작물, run 연작 횟수, rest 휴경 밤, x 뿌린 비료} 로 둔다(없으면 기본값). */
(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F || !G?.extend) return;
  const { num, rec, ok, fail, josa } = G._, I = F.ITEMS, T = F.TILE;
  const V = () => window.GardenVariety;
  const BASE = 60;
  const clamp = v => Math.max(10, Math.min(100, Math.round(v)));

  // ---------- 비료 아이템 ----------
  const fert = (id, name, icon, color, price, sell, unlockDay, description) => {
    I[id] = { id, name, icon, color, type: 'seed', field: true, crop: '', price, sell, description, ...(unlockDay ? { unlock: s => num(s.day) >= unlockDay } : {}) };
  };
  fert('rich_compost', '기름진 퇴비', '🟤', '#6b4a2a', 60, 15, 5, '밭 한 칸의 땅심을 크게(+30) 돋웁니다. 언제든 뿌릴 수 있고, 다른 비료와 함께 써도 됩니다.');
  fert('grow_fert', '성장 촉진 비료', '🌱', '#7fae5a', 80, 20, 8, '밭 한 칸에 뿌리면 거둘 때까지 밤마다 35% 확률로 한 단계 더 자랍니다.');
  fert('quality_fert', '품질 향상 비료', '✨', '#d9b44a', 110, 28, 8, '밭 한 칸에 뿌리면 거둘 때 특상품(+30%)과 최상품(+10%)이 잘 나옵니다.');
  fert('yield_fert', '수확량 증가 비료', '🧺', '#c27a45', 100, 25, 8, '밭 한 칸에 뿌리면 거둘 때 60% 확률로 하나, 20% 확률로 하나 더 거둡니다.');
  const SLOT = { grow_fert: 'grow', quality_fert: 'quality', yield_fert: 'yield' };
  const SLOT_NAME = { grow: '성장 촉진 비료', quality: '품질 향상 비료', yield: '수확량 증가 비료' };
  // 퇴비통에서도 만든다(1-3 기계와 연결)
  const M = window.GardenMachines;
  if (M?.EXTRA && M.KINDS?.compost) {
    Object.assign(M.EXTRA, {
      rich: { id: 'rich', name: '기름진 퇴비 만들기', min: 720, in: { fertilizer: 2, scrap: 4 }, out: { rich_compost: 2 } },
      growf: { id: 'growf', name: '성장 촉진 비료', min: 960, in: { fertilizer: 2, fiber: 10, herb: 2 }, out: { grow_fert: 2 } },
      qualf: { id: 'qualf', name: '품질 향상 비료', min: 960, in: { fertilizer: 2, honey: 1, stone: 5 }, out: { quality_fert: 2 } },
      yieldf: { id: 'yieldf', name: '수확량 증가 비료', min: 960, in: { fertilizer: 2, scrap: 6 }, out: { yield_fert: 2 } }
    });
    M.KINDS.compost.jobs.push('rich', 'growf', 'qualf', 'yieldf');
    M.KINDS.compost.desc = '식물 섬유·남은 작물로 퇴비를, 퇴비로 여러 비료를 만듭니다.';
  }

  // ---------- 땅 ----------
  function soil(p) {
    const o = rec(p.soil) ? p.soil : (p.soil = {});
    o.f = clamp(o.f ?? BASE); o.run = Math.max(0, Math.floor(num(o.run))); o.rest = Math.max(0, Math.floor(num(o.rest)));
    if (!SLOT_NAME[o.x]) delete o.x;
    return o;
  }
  const word = f => f >= 85 ? '아주 좋음' : f >= 70 ? '좋음' : f >= 45 ? '보통' : '지침';
  const rnd = () => Math.random();
  const giveAt = (s, id, n, L) => V() ? V().giveAt(s, id, n, L) : F.addItem(s, id, n);
  const takeAt = (s, id, L) => V() ? V().takeAt(s, id, L, 1) : F.removeItem(s, id, 1);
  const lvOf = p => Math.max(1, Math.min(10, Math.floor(num(p?.lv)) || 1));

  // ---------- 거대 작물 ----------
  const GIANT = { cauliflower: ['#f4f0e2', '#d9d2b8', '#6f9e56'], melon: ['#8cc46a', '#4f8a3a', '#d8efb0'], pumpkin: ['#e8892e', '#b85f1c', '#6f9e56'] };
  const giantOK = crop => !!GIANT[crop] && !!F.CROPS[crop];
  const fieldSets = s => [(s.plots || []).filter(p => p.zone !== 'flowers' && !p.greenhouse), (s.landPlots || [])];
  const grown = p => p?.crop && p.growth >= (F.CROPS[p.crop]?.days || 99);
  function formGiants(s, notes) {
    for (const list of fieldSets(s)) {
      const at = new Map(list.map(p => [`${p.x},${p.y}`, p]));
      for (const p of list) {
        if (!giantOK(p.crop) || !grown(p) || p.giant) continue;
        const block = []; for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) block.push(at.get(`${p.x + dx},${p.y + dy}`));
        if (!block.every(q => q && q.crop === p.crop && grown(q) && !q.giant)) continue;
        const f = block.reduce((a, q) => a + soil(q).f, 0) / 9;
        if (rnd() >= .1 + Math.max(0, f - 60) / 400) continue;
        const key = `${p.x},${p.y}`; for (const q of block) q.giant = key;
        notes.push(`밭에서 거대한 ${I[p.crop].name}${josa(I[p.crop].name, '이', '가')} 자랐습니다!`);
      }
    }
  }
  function giantHarvest(s, p) {
    const list = fieldSets(s).find(l => l.includes(p)) || F.activePlots(s), block = list.filter(q => q.giant === p.giant);
    const crop = p.crop, L = Math.max(...block.map(lvOf)), n = 12 + (L >= 5 ? 3 : 0);
    if (!crop || block.length < 9) { for (const q of block) delete q.giant; return null; }
    if (F.roomFor(s, crop) < n) return fail(`거대한 ${I[crop].name}에서 ${n}개가 나옵니다. 가방 자리를 비워 주세요.`);
    giveAt(s, crop, n, L);
    for (const q of block) { const o = soil(q); o.f = clamp(o.f - 8); o.last = crop; delete o.x; q.crop = null; q.growth = 0; q.watered = false; delete q.giant; delete q.lv; }
    const v = V(); if (v) { const e = v.bk(s, crop); e.harvested += n; e.rare++; e.rareLog.unshift({ d: s.day, n: '거대한' }); e.rareLog.length = Math.min(e.rareLog.length, 8); }
    s.stats.harvested = num(s.stats.harvested) + n; F.save(s);
    return ok(`거대한 ${I[crop].name}${josa(I[crop].name, '을', '를')} 거뒀습니다! ${I[crop].name} ${n}개${L > 1 ? ` (품종 Lv.${L})` : ''}`, { harvested: true, giant: true, item: crop, amount: n });
  }

  // ---------- 밭 동작 ----------
  const base = F.farmAction;
  F.farmAction = (s, i, tool, seedId) => {
    const p = F.activePlots(s)?.[i];
    if (p && tool === 'seed' && (SLOT[seedId] || seedId === 'rich_compost')) {
      if (!p.tilled && !p.crop) return fail('먼저 괭이로 땅을 갈아 주세요.');
      if (!num(s.inventory[seedId])) return fail(`${I[seedId].name}${josa(I[seedId].name, '이', '가')} 없습니다.`);
      const o = soil(p);
      if (seedId === 'rich_compost') { F.removeItem(s, seedId, 1); const was = o.f; o.f = clamp(o.f + 30); F.save(s); return ok(`기름진 퇴비를 뿌렸습니다. 땅심 ${was} → ${o.f}`); }
      if (o.x) return fail(`이미 ${SLOT_NAME[o.x]}${josa(SLOT_NAME[o.x], '가', '가')} 뿌려져 있습니다. 거둔 뒤에 다시 뿌려 주세요.`);
      F.removeItem(s, seedId, 1); o.x = SLOT[seedId]; F.save(s);
      return ok(`${I[seedId].name}${josa(I[seedId].name, '을', '를')} 뿌렸습니다. 거둘 때까지 효과가 있습니다.`);
    }
    if (p && tool === 'harvest' && p.giant) { const r = giantHarvest(s, p); if (r) return r; }
    const crop = p?.crop, L = lvOf(p), o = p ? soil(p) : null, f0 = o?.f;
    const r = base(s, i, tool, seedId);
    if (!r?.ok || !p) return r;
    if (tool === 'seed' && seedId === 'fertilizer') { o.f = clamp(o.f + 10); F.save(s); return { ...r, text: `${r.text} 땅심도 조금 좋아졌습니다(${o.f}).` }; }
    if (tool === 'seed' && p.crop) { o.rest = 0; return r; }
    if (tool !== 'harvest' || !crop || !r.harvested) return r;
    const extra = [];
    // 품질: 땅심 70 넘으면 특상이 잘 나온다. 품질 향상 비료는 특상·최상 모두.
    const qChance = Math.max(0, (f0 - 60) / 200) + (o.x === 'quality' ? .3 : 0);
    if (I[crop + '_prime'] && rnd() < qChance && takeAt(s, crop, L)) { if (giveAt(s, crop + '_prime', 1, L)) extra.push('땅심 덕분에 특상품이 나왔습니다.'); else giveAt(s, crop, 1, L); }
    if (o.x === 'quality' && I[crop + '_gold'] && rnd() < .1 && takeAt(s, crop + '_prime', L)) { if (giveAt(s, crop + '_gold', 1, L)) extra.push('최상품이 나왔습니다!'); else giveAt(s, crop + '_prime', 1, L); }
    // 수확량
    let more = 0;
    if (o.x === 'yield') { if (rnd() < .6) more++; if (rnd() < .2) more++; }
    if (f0 >= 85 && rnd() < .15) more++;
    if (more && giveAt(s, crop, more, L)) extra.push(`${more}개를 더 거뒀습니다.`);
    // 희귀 변이
    const mut = .005 + Math.max(0, f0 - 60) / 4000 + (L - 1) * .001;
    if (rnd() < mut) {
      const top = I[crop + '_gold'] ? crop + '_gold' : I[crop + '_prime'] ? crop + '_prime' : crop, seed = crop + '_seed', v = V();
      const name = v ? v.RARE_NAMES[Math.floor(rnd() * v.RARE_NAMES.length)] : '희귀한';
      if (giveAt(s, top, 1, L)) {
        if (I[seed]) giveAt(s, seed, 1, Math.min(10, L + 1));
        if (v) { const e = v.bk(s, crop); e.rare++; e.rareLog.unshift({ d: s.day, n: name }); e.rareLog.length = Math.min(e.rareLog.length, 8); if (L < 10 && I[seed]) v.reachLevel(s, crop, L + 1); }
        extra.push(`🌈 희귀 변이! ${name} ${I[crop].name}${josa(I[crop].name, '이', '가')} 나왔습니다 · ${I[top].name}${I[seed] ? `, ${I[seed].name} Lv.${Math.min(10, L + 1)}` : ''}`);
      }
    }
    // 땅심 변화: 수확 -3, 연작 -4×횟수, 윤작 +10
    if (o.last && o.last !== crop) { o.f = clamp(o.f + 10); o.run = 0; extra.push('윤작 효과로 땅심이 좋아졌습니다.'); }
    else if (o.last === crop) { o.run++; o.f = clamp(o.f - 4 * o.run); if (o.run >= 2) extra.push(`같은 작물을 잇달아 길러 땅심이 약해졌습니다(${o.f}). 다른 작물을 심거나 쉬게 해 주세요.`); }
    o.f = clamp(o.f - 3); o.last = crop; delete o.x;
    F.save(s);
    return extra.length ? { ...r, text: `${r.text} ${extra.join(' ')}` } : r;
  };

  // ---------- 밤사이 ----------
  G.extend({
    sleep(s, notes) {
      let rested = 0, boosted = 0;
      for (const p of F.allPlots(s)) {
        if (!p.tilled && !p.crop && !rec(p.soil)) continue;
        const o = soil(p);
        if (p.tilled && !p.crop) { o.rest++; if (o.f < 100) { o.f = clamp(o.f + 6); rested++; } }
        else if (p.crop && o.x === 'grow') { const d = F.CROPS[p.crop]?.days || 0; if (p.growth > 0 && p.growth < d && rnd() < .35) { p.growth++; boosted++; } }
      }
      if (boosted) notes.push(`성장 촉진 비료 덕분에 ${boosted}칸이 한 단계 더 자랐습니다.`);
      formGiants(s, notes);
    },
    // 거대 작물·비료 표시
    layers(s, map) {
      if (!map.farm && map.id !== 'garden') return [];
      const plots = F.activePlots(s) || [], out = [];
      for (const p of plots) {
        if (p.giant === `${p.x},${p.y}` && GIANT[p.crop]) out.push({ x: (p.x + 1.5) * T, y: (p.y + 2.9) * T, draw: g => drawGiant(g, p.crop, (p.x + 1.5) * T, (p.y + 2.9) * T) });
        const x = rec(p.soil) && p.soil.x;
        if (x && !p.giant) out.push({ x: (p.x + .5) * T, y: p.y * T + 2, draw: g => { g.fillStyle = { grow: '#7fae5a', quality: '#d9b44a', yield: '#c27a45' }[x]; g.fillRect(p.x * T + 4, p.y * T + T - 10, 6, 6); g.fillStyle = '#3b2a1c'; g.fillRect(p.x * T + 4, p.y * T + T - 4, 6, 2); } });
      }
      return out;
    }
  });
  function drawGiant(g, crop, cx, by) {
    if (window.GardenAssets?.draw(g, 'giant-crops', Object.keys(GIANT).indexOf(crop), cx, by, 3 * T)) return;   // 6단계: assets/giant-crops.webp
    const [a, b, c] = GIANT[crop], u = 6;
    g.save(); g.imageSmoothingEnabled = false;
    g.fillStyle = 'rgba(40,30,20,.3)'; g.beginPath(); g.ellipse(cx, by, 66, 16, 0, 0, Math.PI * 2); g.fill();
    const blob = (x, y, r, col) => { g.fillStyle = col; for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(r * r - yy * yy)); g.fillRect(Math.round(cx + (x - w) * u), Math.round(by + (y + yy) * u), (2 * w + 1) * u, u); } };
    if (crop === 'cauliflower') { blob(0, -7, 10, c); for (const [x, y] of [[-4, -11], [3, -12], [0, -8], [-5, -6], [5, -7], [-1, -14], [6, -10]]) blob(x, y, 3, x % 2 ? b : a); }
    else if (crop === 'melon') { blob(0, -8, 10, a); g.fillStyle = b; for (let k = -8; k <= 8; k += 4) g.fillRect(cx + k * u - u, by - 17 * u, u * 2, 17 * u); blob(-3, -13, 2, c); }
    else { blob(0, -8, 10, a); g.fillStyle = b; for (const k of [-5, 0, 5]) g.fillRect(cx + k * u - u / 2, by - 17 * u, u, 18 * u); g.fillStyle = c; g.fillRect(cx - u, by - 21 * u, 2 * u, 4 * u); }
    g.restore();
  }

  // 밭을 겨눴을 때 한 줄 안내: 땅심·비료·품종
  function hint(s, p) {
    if (!p || (!p.tilled && !p.crop)) return '';
    const o = soil(p), parts = [`땅심 ${o.f}(${word(o.f)})`];
    if (o.x) parts.push(SLOT_NAME[o.x]);
    if (o.run >= 2) parts.push(`연작 ${o.run + 1}번째`);
    if (p.lv > 1) parts.push(`품종 Lv.${p.lv}`);
    if (p.giant) parts.push('거대 작물');
    return parts.join(' · ');
  }

  window.GardenSoil = { soil, hint, BASE, SLOT, GIANT, formGiants, giantHarvest, word };
})();
