/* 목장을 직접 돌보기(2026-12-19).
 * 수첩이나 창의 단추로 하던 일을 울타리 안에서 몸으로 한다.
 * - 먹이통: 식물 섬유를 들고 가서 붓는다(한 마리에 1개). 배고픈 동물 머리 위에는 "배고파"가 뜬다.
 * - 물통: 물뿌리개의 물 3을 붓는다.
 * - 달걀·산물: 울타리 안 바닥에 놓이고, 하나씩 걸어가 줍는다.
 * - 치울 것: 밤마다 울타리 안에 생기고, 하나씩 다가가 치운다(기력 1). 치울수록 청결이 오른다.
 * 자동 먹이통·급수기·수집기가 있으면 그 일은 지금처럼 저절로 된다.
 * 그림: assets/ranch-care.webp(4×2: 빈 먹이통·찬 먹이통·빈 물통·찬 물통 / 달걀·오리알·깃털·치울 것). 아직 못 읽었으면 코드로 그린 임시 그림. */
(() => {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent, R = window.GardenRanch;
  if (!F || !G || !R || !G.RANCH) return;
  const { num, hash, josa } = G._, I = F.ITEMS, T = 48, garden = F.MAPS.garden;
  const ok = (text, extra) => ({ ok: true, text, ...extra }), fail = text => ({ ok: false, text });
  const HOUSES = ['coop', 'barn'], NAME = { coop: '닭장', barn: '외양간' };
  // 울타리 안 자리(content.js SITES.pen과 같은 범위): [x0, y0, x1, y1]
  const PEN = { coop: [24.2, 33.5, 28.9, 36.8], barn: [31.6, 33.5, 37.0, 37.1] };
  const SPOT = { coop: { feed: [24.95, 34.15], water: [28.15, 34.15] }, barn: { feed: [32.35, 34.15], water: [36.25, 34.15] } };
  const WATER_COST = 3, MESS_STEP = 12, MESS_MAX = 6, LOOT_SHOWN = 10;
  const home = a => R.home(a);
  const state = s => { const r = R.st(s); if (!r.mess || typeof r.mess !== 'object') r.mess = {}; for (const h of HOUSES) if (!Array.isArray(r.mess[h])) r.mess[h] = []; return r; };
  const watered = (s, r, h) => !!r.waterer || num(r.water?.[h]) === num(s.day);
  const hungry = (s, r, h) => r.animals.filter(a => home(a) === h && a.fedDay !== s.day);
  const inPen = (h, k) => { const [x0, y0, x1, y1] = PEN[h]; return [x0 + .6 + (hash(h, k, 'x') % 1000) / 1000 * (x1 - x0 - 1.2), y0 + 1.1 + (hash(h, k, 'y') % 1000) / 1000 * (y1 - y0 - 1.6)]; };

  // 청결에 맞춰 치울 것의 수를 맞춘다(밤사이 청결이 떨어지면 늘어난다).
  function syncMess(s, r) {
    for (const h of HOUSES) {
      const want = r[h] ? Math.min(MESS_MAX, Math.ceil((100 - num(r.clean?.[h] ?? 80)) / MESS_STEP)) : 0, list = r.mess[h];
      while (list.length > want) list.pop();
      for (let k = 0; list.length < want && k < 40; k++) { const [x, y] = inPen(h, `m${s.day}:${list.length}:${k}`); if (!list.some(m => Math.hypot(m.x - x, m.y - y) < .7)) list.push({ x: +x.toFixed(2), y: +y.toFixed(2) }); }
    }
  }
  // 맵 물체: 먹이통·물통·바닥의 산물·치울 것. 지은 축사에만 생긴다.
  const mine = o => typeof o.id === 'string' && o.id.startsWith('care_');
  function sync(s) {
    const r = state(s); syncMess(s, r);
    const want = [];
    for (const h of HOUSES) {
      if (!r[h]) continue;
      const hu = hungry(s, r, h).length, wet = watered(s, r, h);
      want.push({ id: `care_feed_${h}`, kind: 'inspect', live: true, x: SPOT[h].feed[0], y: SPOT[h].feed[1], act: ['care', 'feed', h], label: hu ? `먹이통 채우기 · 식물 섬유 ${hu}개` : '먹이통 · 가득' });
      want.push({ id: `care_water_${h}`, kind: 'inspect', live: true, x: SPOT[h].water[0], y: SPOT[h].water[1], act: ['care', 'water', h], label: wet ? '물통 · 가득' : `물통 채우기 · 물 ${WATER_COST}` });
      r.loot[h].slice(0, LOOT_SHOWN).forEach((id, i) => { const [x, y] = inPen(h, `l${i}:${id}`); want.push({ id: `care_loot_${h}_${i}`, kind: 'inspect', live: true, x, y, act: ['care', 'pick', h, String(i)], label: `${I[id]?.name || '산물'} 줍기` }); });
      r.mess[h].forEach((m, i) => want.push({ id: `care_mess_${h}_${i}`, kind: 'inspect', live: true, x: m.x, y: m.y, act: ['care', 'clean', h, String(i)], label: '치우기' }));
    }
    const objs = garden.objects, key = want.map(o => `${o.id}@${o.x},${o.y}|${o.label}`).join(';');
    if (sync.key === key && objs.some(mine) === !!want.length) return;
    for (let i = objs.length - 1; i >= 0; i--) if (mine(objs[i])) objs.splice(i, 1);
    objs.push(...want); sync.key = key;
  }

  function act(s, a, h, i) {
    const r = state(s); if (!HOUSES.includes(h) || !r[h]) return fail('아직 짓지 않았습니다.');
    if (s.mapId !== 'garden') return fail('뒤뜰의 목장에서 할 수 있습니다.');
    if (a === 'feed') {
      const list = hungry(s, r, h);
      if (!list.length) return fail(r.animals.some(x => home(x) === h) ? '먹이통이 가득합니다. 오늘은 모두 먹었습니다.' : '아직 동물이 없습니다.');
      const have = num(s.inventory.fiber); if (!have) return fail('먹이로 쓸 식물 섬유가 없습니다. 잡초를 뽑으면 얻습니다.');
      const fed = list.slice(0, have);
      F.removeItem(s, 'fiber', fed.length);
      for (const x of fed) { x.fedDay = s.day; x.full = Math.max(0, Math.min(100, num(x.full) + 50)); R.pop?.(x, '♪', '#4f7a2e'); }
      F.save(s); sync(s);
      return ok(fed.length < list.length ? `먹이통에 식물 섬유 ${fed.length}개를 부었습니다. ${list.length - fed.length}마리 몫이 모자랍니다.` : `먹이통에 식물 섬유 ${fed.length}개를 부었습니다. 동물들이 모여듭니다.`);
    }
    if (a === 'water') {
      if (watered(s, r, h)) return fail(r.waterer ? '자동 급수기가 채우고 있습니다.' : '오늘은 물통이 가득합니다.');
      if (num(s.can) < WATER_COST) return fail(`물뿌리개에 물이 ${WATER_COST} 필요합니다. 연못에서 길어 오세요. (지금 ${num(s.can)})`);
      s.can = num(s.can) - WATER_COST; r.water[h] = s.day; F.save(s); sync(s);
      return ok(`${NAME[h]} 물통을 채웠습니다. (남은 물 ${s.can})`);
    }
    if (a === 'pick') {
      const k = Math.floor(num(i)), id = r.loot[h][k]; if (!id) return fail('이미 주웠습니다.');
      if (!F.canStow(s, id, 1)) return fail('가방에 자리가 없습니다.');
      F.stow(s, id, 1); r.loot[h].splice(k, 1); F.save(s); sync(s);
      return ok(`${I[id]?.name || '산물'}${josa(I[id]?.name || '산물', '을', '를')} 주웠습니다.`);
    }
    if (a === 'clean') {
      const k = Math.floor(num(i)); if (!r.mess[h][k]) return fail('이미 치웠습니다.');
      if (!F.payRP(s)) return fail('기력이 부족합니다.');
      r.mess[h].splice(k, 1); r.clean[h] = r.mess[h].length ? Math.min(100, num(r.clean[h]) + MESS_STEP) : 100; F.save(s); sync(s);
      return ok(r.mess[h].length ? `치웠습니다. (청결 ${r.clean[h]}%)` : `${NAME[h]} 둘레를 말끔히 치웠습니다. 동물들이 더 건강하고 행복해집니다.`);
    }
    return fail('알 수 없는 동작입니다.');
  }

  // ---------- 그림 ----------
  const sheet = () => G.RANCH.img('ranch-care.webp');
  const art = (g, i, x, y, h, foot) => { const im = sheet(); if (!im) return false; g.imageSmoothingEnabled = false; G.RANCH.cell(g, im, 4, 2, i, x, y, h, foot); return true; };
  const bang = (g, x, y) => { g.save(); g.fillStyle = '#c0463a'; g.strokeStyle = '#fff9e8'; g.lineWidth = 3; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.strokeText('!', x, y); g.fillText('!', x, y); g.restore(); };
  // ---------- 임시 그림(시트를 못 읽었을 때) ----------
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const shade = (g, x, y, w) => { g.save(); g.globalAlpha = .2; g.fillStyle = '#2d3b22'; g.beginPath(); g.ellipse(x, y, w, w * .3, 0, 0, Math.PI * 2); g.fill(); g.restore(); };
  function trough(g, x, y, full, kind) {
    if (art(g, (kind === 'water' ? 2 : 0) + (full ? 1 : 0), x, y + 6, 80, .94)) { if (!full) bang(g, x, y - 40); return; }
    shade(g, x, y + 2, 26);
    const wood = kind === 'water' ? '#8d9096' : '#9a6a3c', dark = kind === 'water' ? '#5f6268' : '#6e4826';
    px(g, x - 22, y - 16, 44, 16, dark); px(g, x - 20, y - 14, 40, 12, wood); px(g, x - 18, y - 12, 36, 8, '#3a2a1c');
    if (full) px(g, x - 18, y - 12, 36, 8, kind === 'water' ? '#6fb6de' : '#b7c66a');
    if (full && kind === 'water') { px(g, x - 12, y - 11, 8, 2, '#c8ecff'); px(g, x + 4, y - 8, 6, 2, '#c8ecff'); }
    if (full && kind !== 'water') { px(g, x - 14, y - 14, 6, 3, '#d8e08a'); px(g, x + 2, y - 15, 8, 3, '#c9d37a'); }
    px(g, x - 20, y, 4, 4, dark); px(g, x + 16, y, 4, 4, dark);
    if (!full) { g.save(); g.fillStyle = '#c0463a'; g.strokeStyle = '#fff9e8'; g.lineWidth = 3; g.font = 'bold 16px sans-serif'; g.textAlign = 'center'; g.strokeText('!', x, y - 22); g.fillText('!', x, y - 22); g.restore(); }
  }
  function lootDot(g, x, y, id) {
    { const i = /feather/.test(id) ? 6 : /duck/.test(id) ? 5 : /egg/.test(id) ? 4 : -1; if (i >= 0 && art(g, i, x, y + 3, 34, .91)) return; }
    shade(g, x, y + 1, 8);
    if (/egg/.test(id)) { const c = /duck/.test(id) ? '#dfe8e6' : /fertile/.test(id) ? '#f2c98a' : '#fbf1dc'; g.fillStyle = '#8a6a44'; g.beginPath(); g.ellipse(x, y - 6, 6.5, 8.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x, y - 6, 5, 7, 0, 0, Math.PI * 2); g.fill(); px(g, x - 3, y - 11, 2, 3, '#ffffffaa'); }
    else if (/feather/.test(id)) { px(g, x - 6, y - 5, 12, 3, '#f4f1e8'); px(g, x - 2, y - 8, 8, 3, '#e2ddcf'); px(g, x - 7, y - 3, 3, 2, '#b9b3a2'); }
    else { px(g, x - 7, y - 10, 14, 10, '#8a6a44'); px(g, x - 5, y - 12, 10, 3, '#a8855a'); px(g, x - 2, y - 14, 4, 3, '#6e4826'); }
  }
  function messDot(g, x, y) { if (art(g, 7, x, y + 4, 40, .94)) return; shade(g, x, y + 1, 9); px(g, x - 7, y - 4, 8, 5, '#6b4a2c'); px(g, x - 1, y - 7, 8, 8, '#7a5634'); px(g, x + 3, y - 3, 6, 4, '#5a3d24'); px(g, x - 5, y - 6, 3, 2, '#8a6642'); }

  G.extend({
    ensure(c, s) { if (s && !sync.busy) { sync.busy = true; try { sync(s); } catch (_) {} sync.busy = false; } },
    actions: { care: (s, a, h, i) => act(s, a, h, i) },
    sleep(s) { try { sync(s); } catch (_) {} },
    layers(s, map) {
      if (map.id !== 'garden' || !s.content?.ranch) return [];
      const r = state(s), out = [];
      for (const h of HOUSES) {
        if (!r[h]) continue;
        const fedAll = !hungry(s, r, h).length && r.animals.some(a => home(a) === h), wet = watered(s, r, h);
        const [fx, fy] = SPOT[h].feed, [wx, wy] = SPOT[h].water;
        out.push({ x: fx * T, y: fy * T, draw: g => trough(g, fx * T, fy * T, fedAll, 'feed') });
        out.push({ x: wx * T, y: wy * T, draw: g => trough(g, wx * T, wy * T, wet, 'water') });
        r.loot[h].slice(0, LOOT_SHOWN).forEach((id, i) => { const [x, y] = inPen(h, `l${i}:${id}`); out.push({ x: x * T, y: y * T, draw: g => lootDot(g, x * T, y * T, id) }); });
        for (const m of r.mess[h]) out.push({ x: m.x * T, y: m.y * T, draw: g => messDot(g, m.x * T, m.y * T) });
      }
      return out;
    }
  });
  window.GardenRanchCare = { act, sync, PEN, SPOT, WATER_COST };
})();
