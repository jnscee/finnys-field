/* 1-1 빈 땅 개간 — 뒤뜰 남쪽 담장 문 너머의 '남쪽 개간지'.
 * 잡초·돌·잔가지·통나무가 덮인 빈 땅을 치우고, 괭이로 원하는 칸을 골라 밭을 만든다.
 * 밭 칸은 s.landPlots에 둔다(뒤뜰 s.plots와 분리: 비료·스프링클러가 배열 번호로 밭을
 * 기억하므로 뒤뜰 번호는 그대로 둔다). 잔디로 되돌린 칸은 경작 전 상태로 남겨 두고
 * 다음 개간 때 다시 쓴다. 경작 전 칸은 그리지 않으므로 잔디로 보인다. */
(function () {
  'use strict';
  const F = window.FarmModel, T = F.TILE, MAP = 'farmland';
  const MAX_TILLED = 300;
  const point = (x, y) => ({ x: x * T, y: y * T });
  const rect = (x, y, w, h, kind) => ({ x, y, w, h, kind });
  const W = 34, H = 26, GATE = 17;
  // 맵: 북쪽은 뒤뜰과 같은 돌 담장(가운데 문), 나머지는 나무 울타리.
  F.MAPS.farmland = {
    id: MAP, name: '팬텀하이브 저택 · 남쪽 개간지', shortName: '남쪽 개간지', w: W, h: H, ground: 'grass', farm: true,
    trails: [[[[GATE, 0], [GATE, 3.2]], 1.4]],
    solids: [
      rect(0, 0, GATE - 1.6, 1.25, 'wall'), rect(GATE + 1.6, 0, W - GATE - 1.6, 1.25, 'wall'),
      rect(.55, 1.25, .15, H - 2.05, 'fence'), rect(W - .7, 1.25, .15, H - 2.05, 'fence'),
      rect(.7, H - .8, W - 1.4, .15, 'fence')
    ],
    objects: [],
    portals: [{ id: 'fieldBack', x: GATE - 1.25, y: .05, w: 2.5, h: 1.05, to: 'garden', spawn: point(20.05, 39.2), label: '뒤뜰로 돌아가기' }],
    spawns: []
  };
  F.MAPS.garden.portals.push({ id: 'fieldGate', x: 18.9, y: 40.35, w: 2.3, h: 1.4, to: MAP, spawn: { ...point(GATE, 2.3), face: 'down' },
    label: '남쪽 개간지', requiredFlag: 'fieldOpen', lockedText: '남쪽 개간지는 텃밭을 맡은 지 일주일이 지나면 열립니다.' });

  const plots = s => (Array.isArray(s.landPlots) ? s.landPlots : (s.landPlots = []));
  const tilledCount = s => plots(s).filter(p => p.tilled || p.crop).length;
  function debrisAt(s, tx, ty) {
    return (s.content?.debris?.list || []).some(d => d.m === MAP && Math.floor(d.x) === tx && Math.floor(d.y) === ty);
  }
  // 이 칸을 새로 갈 수 있는지. {ok, why}
  function tillable(s, tx, ty) {
    const no = why => ({ ok: false, why });
    if (s.mapId !== MAP) return no('남쪽 개간지에서만 땅을 새로 갈 수 있습니다.');
    if (!Number.isInteger(tx) || !Number.isInteger(ty) || tx < 1 || ty < 2 || tx >= W - 1 || ty >= H - 1) return no('울타리 바로 곁은 갈 수 없습니다.');
    if (Math.abs(tx + .5 - GATE) < 1.6 && ty < 4) return no('문 앞 길은 비워 둡니다.');
    if (plots(s).some(p => p.x === tx && p.y === ty && (p.tilled || p.crop))) return no('이미 갈아 둔 땅입니다.');
    if (debrisAt(s, tx, ty)) return no('먼저 잡초나 돌, 나뭇가지를 치워야 합니다.');
    const cx = (tx + .5) * T, cy = (ty + .5) * T;
    for (const [dx, dy] of [[0, 0], [-16, -16], [16, -16], [-16, 16], [16, 16]]) if (!F.canStand(MAP, cx + dx, cy + dy, 0)) return no('여기는 갈 수 없습니다.');
    if ((window.GardenLand.blockers || []).some(fn => { try { return fn(s, tx, ty); } catch (_) { return false; } })) return no('설치한 시설이 있는 자리입니다.');
    if (tilledCount(s) >= MAX_TILLED) return no(`개간지 밭은 ${MAX_TILLED}칸까지 둘 수 있습니다. 쓰지 않는 칸을 잔디로 되돌려 주세요.`);
    return { ok: true };
  }
  // 칸 번호에 묶인 비료·스프링클러 기록을 비운다.
  function clearEquipment(s, i) {
    const c = window.GardenContent?.ensure?.(s), key = 'ld:' + i;
    for (const k of ['fert', 'sprinklers']) if (c?.[k] && typeof c[k] === 'object') delete c[k][key];
  }
  // 경작 전 칸을 만든다(그 자리에 있으면 그 칸). 번호를 돌려주고, 괭이질은 F.farmAction이 한다.
  function claim(s, tx, ty) {
    const list = plots(s), here = list.findIndex(p => p.x === tx && p.y === ty);
    if (here >= 0 && (list[here].tilled || list[here].crop)) return { index: here, fresh: false };
    if (!tillable(s, tx, ty).ok) return null;
    if (here >= 0) return { index: here, fresh: false };
    const blank = { x: tx, y: ty, zone: 'vegetables', land: true, tilled: false, crop: null, watered: false, growth: 0, quality: 1 };
    const sprinklers = window.GardenContent?.ensure?.(s)?.sprinklers || {};
    const spare = list.findIndex((p, i) => !p.tilled && !p.crop && !sprinklers['ld:' + i]);   // 스프링클러 자리는 다시 쓰지 않는다
    if (spare >= 0) { clearEquipment(s, spare); list[spare] = blank; return { index: spare, fresh: false }; }
    list.push(blank); return { index: list.length - 1, fresh: true };
  }
  function unclaim(s, claimed) {
    const list = plots(s), p = list[claimed?.index];
    if (claimed?.fresh && p && !p.tilled && !p.crop && claimed.index === list.length - 1) list.pop();
  }
  // 잔디로 되돌리기: 작물·스프링클러가 없는 칸만.
  function restore(s, i) {
    const p = plots(s)[i];
    if (!p) return { ok: false, text: '되돌릴 밭이 없습니다.' };
    if (p.crop) return { ok: false, text: '작물을 거둔 뒤에 되돌릴 수 있습니다.' };
    const c = window.GardenContent?.ensure?.(s);
    if (c?.sprinklers?.['ld:' + i]) return { ok: false, text: '스프링클러를 먼저 거둬 주세요.' };
    if (!p.tilled) return { ok: false, text: '이미 잔디입니다.' };
    Object.assign(p, { tilled: false, watered: false, growth: 0, quality: 1 });
    clearEquipment(s, i); F.save(s);
    return { ok: true, text: '밭을 잔디로 되돌렸습니다.' };
  }
  function normalize(s) {
    const list = Array.isArray(s.landPlots) ? s.landPlots : [];
    s.landPlots = list.filter(p => p && Number.isInteger(p.x) && Number.isInteger(p.y)).map(p => {
      const crop = F.CROPS[p.crop] ? p.crop : null, tilled = !!(crop || p.tilled);
      return { ...p, zone: 'vegetables', land: true, tilled, crop, watered: tilled && !!p.watered,
        growth: crop ? Math.max(0, Math.min(F.CROPS[crop].days, Math.floor(+p.growth || 0))) : 0, quality: crop ? (p.quality === 2 ? 2 : 1) : 1 };
    });
  }
  window.GardenLand = { MAP, tillable, claim, unclaim, restore, normalize, tilledCount, MAX_TILLED, blockers: [] };

  // 첫 주가 지나면 열린다. 튜토리얼 없이 시작한 예전 저장도 같은 기준.
  const G = window.GardenContent;
  // 비워 둔 밭은 사흘 밤이 지나면 잔디로 돌아간다. 퇴비를 준 칸·스프링클러 칸은 그대로 둔다.
  const IDLE_NIGHTS = 3;
  function overgrow(s, notes) {
    const c = window.GardenContent?.ensure?.(s) || {}, list = plots(s);
    let back = 0;
    list.forEach((p, i) => {
      if (!p.tilled || p.crop || c.fert?.['ld:' + i] || c.sprinklers?.['ld:' + i]) { p.idle = 0; return; }
      p.idle = (+p.idle || 0) + 1;
      if (p.idle >= IDLE_NIGHTS) { Object.assign(p, { tilled: false, watered: false, growth: 0, quality: 1, idle: 0 }); back++; }
    });
    if (back && Array.isArray(notes)) notes.push(`남쪽 개간지에 비워 둔 밭 ${back}칸이 잔디로 돌아갔습니다.`);
    return back;
  }
  window.GardenLand.overgrow = overgrow;
  window.GardenLand.IDLE_NIGHTS = IDLE_NIGHTS;
  G?.extend?.({ sleep(s, notes) { overgrow(s, notes); }, ensure(c, s) { if (s?.flags && !s.flags.fieldOpen && (+s.day || 1) >= 8) s.flags.fieldOpen = true; if (!Array.isArray(s?.landPlots) || s.landPlots.some(p => !p?.land)) normalize(s); } });
})();
