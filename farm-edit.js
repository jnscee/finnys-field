/* 1-2 농장 편집 모드 (B). 뒤뜰과 남쪽 개간지에서 시설을 설치·이동·철거한다.
 * - 편집 중에는 게임 시간이 멈춘다(game.js 시계가 FarmEdit.on을 본다). 걸어서 둘러볼 수는 있다.
 * - 마우스 위치에 반투명 미리보기: 놓을 수 있으면 초록, 없으면 붉은색과 이유.
 * - 좌클릭 설치·선택, 우클릭/Esc 취소, R 회전(회전 가능한 시설만), Ctrl+Z 실행 취소, 연속 설치.
 * - 터치: 화면을 눌러 설치·선택, 아래 버튼으로 도구 전환.
 * 시설 종류는 register(type, def)로 등록한다(보관 상자는 storage.js, 가공 기계는 이후 단계).
 * 철거 도구는 개간지의 빈 밭을 잔디로 되돌리는 데도 쓴다. */
(function () {
  'use strict';
  const F = window.FarmModel, T = F.TILE, $ = id => document.getElementById(id);
  const MAPS_OK = ['garden', 'farmland'];
  const inRect = ([rx, ry, rw, rh], x, y, pad = 0) => x > rx - pad && x < rx + rw + pad && y > ry - pad && y < ry + rh + pad;
  const near = (def, it, x, y, pad) => def.rect ? inRect(def.rect(it), x, y, pad) : Math.hypot(it.x - x, it.y - y) < pad;
  const E = { on: false, opt: {}, tool: 'place', type: 'chest', hover: null, moving: null, undo: [], rot: 0, msg: '' };
  const types = {};
  const state = () => window.GardenScene?.state?.();
  const renderer = () => window.GardenScene?.renderer;
  const toast = (t, k) => window.GardenScene?.toast?.(t, k);
  const eun = w => { const c = (w || '').charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c <= 11171 && c % 28 ? '은' : '는'); };
  const eul = w => { const c = (w || '').charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c <= 11171 && c % 28 ? '을' : '를'); };

  // ---------- 설치 자리 판정 ----------
  const segDist = (px, py, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)); return Math.hypot(px - (ax + t * dx), py - (ay + t * dy)); };
  function onGardenPath(x, y) {
    const { routes, plaza } = F.gardenPaths(F.MAPS.garden);
    if (plaza && x > plaza.x - .3 && x < plaza.right + .3 && y > plaza.y - .3 && y < plaza.bottom + .3) return true;
    return routes.some(([pts, w]) => pts.some((p, i) => i > 0 && segDist(x, y, pts[i - 1], p) < w / 2 + .35));
  }
  // 공통 규칙: 맵 안, 서 있을 수 있는 땅, 밭·화단·돌길(NPC 동선)·출입구·다른 시설·사람 자리를 피한다.
  function freeSpot(s, mapId, x, y, ignoreId) {
    const m = F.MAPS[mapId]; if (!m || !MAPS_OK.includes(mapId)) return '뒤뜰과 남쪽 개간지에서만 배치할 수 있습니다.';
    if (x < 1 || y < (mapId === 'garden' ? 9 : 2) || x > m.w - 1 || y > m.h - 1) return '여기에는 놓을 수 없습니다.';
    E.ignore = ignoreId;
    try { if (!F.canStand(mapId, x * T, y * T, 16) || !F.canStand(mapId, x * T, (y - .5) * T, 14)) return '땅이 아니거나 무언가 놓여 있습니다.'; } finally { E.ignore = null; }
    const plots = mapId === 'garden' ? s.plots : mapId === 'greenhouse' ? [] : (s.landPlots || []).filter(p => p.tilled || p.crop);
    if (plots.some(p => x > p.x - .45 && x < p.x + 1.45 && y > p.y - .4 && y < p.y + 1.45)) return '밭 위나 바로 곁에는 놓을 수 없습니다.';
    if (mapId === 'garden') {
      const { starter, extension, flowers } = F.GARDEN_BEDS;
      if ([starter, extension, flowers].some(([bx, by, w, h]) => x > bx - .5 && x < bx + w + .5 && y > by - .5 && y < by + h + .5)) return '밭 자리에는 놓을 수 없습니다.';
      if (onGardenPath(x, y)) return '돌길은 사람들이 다니는 길이라 비워 둡니다.';
    }
    if (mapId === 'farmland' && Math.abs(x - 17) < 1.8 && y < 4.2) return '문 앞 길은 비워 둡니다.';
    if ((s.content?.debris?.list || []).some(d => (d.m || 'garden') === mapId && Math.hypot(d.x - x, d.y - y) < .8)) return '먼저 잔해를 치워야 합니다.';
    if (m.portals.some(p => x > p.x - 1.2 && x < p.x + p.w + 1.2 && y > p.y - 1.2 && y < p.y + p.h + 1.2)) return '출입구 앞은 비워 둡니다.';
    const tree = (E.moving?.type || E.type) === 'tree';   // 나무 사이 간격은 과수원 모듈이 따로 본다
    if (m.objects.some(o => o.kind !== 'npc' && o.id !== ignoreId && !(tree && o.kind === 'orchard') && !/^storeChest/.test(o.id) && Math.hypot(o.x - x, o.y - y) < 1.25)) return '다른 시설 바로 곁입니다.';
    for (const [id, def] of Object.entries(types)) for (const it of def.list(s)) if (it.id !== ignoreId && it.map === mapId && near(def, it, x, y, def.rect ? .45 : .95)) return '다른 시설과 겹칩니다.';
    if (s.mapId === mapId && Math.hypot(s.player.x / T - x, s.player.y / T - y) < .85) return '피니가 서 있는 자리입니다.';
    if (m.objects.some(o => o.kind === 'npc' && Math.hypot(o.x - x, o.y - y) < 1)) return '사람이 서 있는 자리입니다.';
    return '';
  }
  // 편집 중 옮기는 시설은 충돌에서 뺀다.
  const ignoring = id => E.ignore === id || E.moving?.id === id;

  // ---------- 등록 ----------
  function register(id, def) { types[id] = def; }
  const findAt = (s, mapId, x, y) => {
    for (const [type, def] of Object.entries(types)) for (const it of def.list(s)) if (it.map === mapId && (def.rect ? inRect(def.rect(it), x, y, .05) : Math.abs(it.x - x) < .6 && Math.abs(it.y - .25 - y) < .75)) return { type, it };
    return null;
  };

  // ---------- 동작 ----------
  function tileAt(clientX, clientY) {
    const r = renderer(), s = state(); if (!r || !s) return null;
    const p = r.screenToWorld?.(clientX, clientY); if (!p || !Number.isFinite(p.x)) return null;
    const tx = Math.floor(p.x / T), ty = Math.floor(p.y / T);
    return { tx, ty, x: tx + .5, y: ty + .6, wx: p.x / T, wy: p.y / T };
  }
  function evaluate(s, pt) {
    if (!pt) return null;
    const mapId = s.mapId;
    if (E.tool === 'remove') {
      const hit = findAt(s, mapId, pt.wx, pt.wy);
      if (hit) { const why = types[hit.type].canRemove?.(s, hit.it) || ''; return { ...pt, ok: !why, why: why || `${types[hit.type].name} 거두기`, hit }; }
      if (MAPS_OK.includes(mapId) && F.MAPS[mapId]?.farm) {
        const i = (s.landPlots || []).findIndex(p => p.x === pt.tx && p.y === pt.ty && p.tilled);
        if (i >= 0) { const p = s.landPlots[i]; return { ...pt, ok: !p.crop, why: p.crop ? '작물을 거둔 뒤에 되돌릴 수 있습니다.' : '잔디로 되돌리기', plot: i }; }
      }
      return { ...pt, ok: false, why: '거둘 시설이나 밭을 눌러 주세요.' };
    }
    if (E.tool === 'move' && !E.moving) {
      const hit = findAt(s, mapId, pt.wx, pt.wy);
      if (hit && types[hit.type].movable === false) return { ...pt, ok: false, why: `${eun(types[hit.type].name)} 옮길 수 없습니다. 철거한 뒤 새로 만들어 주세요.` };
      return hit ? { ...pt, ok: true, why: `${types[hit.type].name} 옮기기`, hit } : { ...pt, ok: false, why: '옮길 시설을 눌러 주세요.' };
    }
    const def = types[E.moving?.type || E.type]; if (!def) return { ...pt, ok: false, why: '놓을 시설을 골라 주세요.' };
    if (!E.moving && def.available(s) <= 0) return { ...pt, ok: false, why: def.none || '놓을 수 있는 것이 없습니다.' };
    const why = (def.area ? def.area(s, mapId, pt.tx, pt.ty, E.opt) : freeSpot(s, mapId, pt.x, pt.y, E.moving?.it?.id)) || def.canPlace?.(s, mapId, pt.x, pt.y, E.opt) || '';
    return { ...pt, ok: !why, why: why || (E.moving ? '여기로 옮기기' : `${def.name} 놓기`) };
  }
  function act(s, h) {
    if (!h) return;
    if (!h.ok) { toast(h.why, 'error'); return; }
    if (E.tool === 'remove') {
      if (h.hit) { const def = types[h.hit.type], snap = def.snapshot(s, h.hit.it); if (def.remove(s, h.hit.it)) { E.undo.push({ op: 'remove', type: h.hit.type, snap }); toast(`${eul(def.name)} 거뒀습니다.`, 'good'); } }
      else if (h.plot != null) { const r = window.GardenLand?.restore(s, h.plot); if (r?.ok) E.undo.push({ op: 'unplot', index: h.plot }); toast(r?.text || '', r?.ok ? 'good' : 'error'); }
    } else if (E.tool === 'move' && !E.moving) {
      E.moving = { type: h.hit.type, it: h.hit.it, from: { map: h.hit.it.map, x: h.hit.it.x, y: h.hit.it.y } };
      toast(window.GardenTutorial?.touch?.() ? '놓을 자리를 누르세요. 그만두려면 다른 도구를 고르세요.' : '놓을 자리를 누르세요. 우클릭·Esc로 취소합니다.');
    } else if (E.moving) {
      const def = types[E.moving.type], nid = def.move(s, E.moving.it, s.mapId, h.x, h.y, E.rot);
      E.undo.push({ op: 'move', type: E.moving.type, id: nid || E.moving.it.id, from: E.moving.from });
      E.moving = null; toast('옮겼습니다.', 'good');
    } else {
      const def = types[E.type], it = def.place(s, s.mapId, h.x, h.y, E.rot, h, E.opt);
      if (it) { E.undo.push({ op: 'place', type: E.type, id: it.id }); toast(`${eul(def.name)} 놓았습니다.${def.available(s) > 0 ? ' 계속 놓을 수 있습니다.' : ''}`, 'good'); }
    }
    F.save(s); refresh();
  }
  function undo() {
    const s = state(), u = E.undo.pop(); if (!s || !u) { toast('되돌릴 작업이 없습니다.'); return; }
    const def = types[u.type];
    if (u.op === 'place') def.unplace(s, u.id);
    if (u.op === 'move') def.move(s, def.list(s).find(i => i.id === u.id), u.from.map, u.from.x, u.from.y);
    if (u.op === 'remove') def.restore(s, u.snap);
    if (u.op === 'unplot') { const p = s.landPlots?.[u.index]; if (p) p.tilled = true; }
    F.save(s); toast('되돌렸습니다.'); refresh();
  }

  // ---------- 켜고 끄기 ----------
  function canEdit(s) { return !!s && MAPS_OK.includes(s.mapId); }
  function toggle(force) {
    const s = state(), next = force ?? !E.on;
    if (next && !canEdit(s)) { toast('편집 모드는 뒤뜰과 남쪽 개간지에서 쓸 수 있습니다.', 'error'); return; }
    if (next && window.GardenScene?.busy?.()) return;
    E.on = next; E.moving = null; E.hover = null; if (!next) E.undo = [];
    document.body.classList.toggle('farm-editing', E.on);
    refresh();
    if (E.on) toast('편집 모드 · 시간이 멈춥니다. 끝내기를 누르면 돌아갑니다.');
  }
  function refresh() {
    let box = $('farmEdit');
    const s = state();
    if (!E.on || !s) { box?.remove(); return; }
    if (!box) { box = document.createElement('div'); box.id = 'farmEdit'; box.className = 'farm-edit'; document.body.append(box); box.addEventListener('pointerdown', e => e.stopPropagation()); box.addEventListener('click', onPanel); }
    const pal = Object.entries(types).filter(([id, d]) => !d.hideEmpty || d.available(s) > 0 || E.type === id).map(([id, d]) => { const n = d.available(s); return `<button class="fe-type${E.type === id && E.tool === 'place' ? ' on' : ''}" data-fe-type="${id}" ${n > 0 ? '' : 'aria-disabled="true"'}>${d.icon?.() || ''}<span>${d.name}</span><em>${n}</em></button>`; }).join('');
    const tool = (id, t, k) => `<button class="fe-tool${E.tool === id ? ' on' : ''}" data-fe-tool="${id}">${t}${k ? ` <kbd>${k}</kbd>` : ''}</button>`;
    box.innerHTML = `<div class="fe-head"><b>편집 모드</b><small>${window.GardenTutorial?.touch?.()?'원하는 자리를 누르세요.':'시간이 멈춰 있습니다 · 좌클릭 놓기 · 우클릭 취소'}</small></div>
      <div class="fe-types">${pal || '<span class="fe-none">놓을 시설이 없습니다. 작업대에서 만들어 보세요.</span>'}</div>
      ${E.tool === 'place' && types[E.type]?.options ? `<div class="fe-opts">${types[E.type].options(s, E.opt)}</div>` : ''}
      <div class="fe-tools">${tool('place', '설치', '1')}${tool('move', '이동', '2')}${tool('remove', '철거', '3')}<button class="fe-tool" data-fe-act="rotate" ${types[E.type]?.rotates ? '' : 'disabled'}>회전 <kbd>R</kbd></button><button class="fe-tool" data-fe-act="undo" ${E.undo.length ? '' : 'disabled'}>실행 취소 <kbd>Ctrl+Z</kbd></button><button class="fe-tool fe-done" data-fe-act="done">끝내기 <kbd>B</kbd></button></div>
      <div class="fe-msg${E.hover && !E.hover.ok ? ' bad' : ''}">${E.hover?.why || (E.moving ? '놓을 자리를 누르세요.' : '')}</div>`;
  }
  function onPanel(e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.feType) { E.type = b.dataset.feType; E.tool = 'place'; E.moving = null; }
    if (b.dataset.feOpt) { const [k, v] = b.dataset.feOpt.split(':'); E.opt[k] = v; }
    if (b.dataset.feTool) { E.tool = b.dataset.feTool; E.moving = null; }
    const a = b.dataset.feAct;
    if (a === 'undo') undo();
    if (a === 'rotate') E.rot = (E.rot + 1) % 4;
    if (a === 'done') toggle(false);
    refresh();
  }

  // ---------- 입력 ----------
  const world = () => document.getElementById('world');
  window.addEventListener('pointermove', e => {
    if (!E.on || e.target !== world()) return;
    const s = state(); E.hover = evaluate(s, tileAt(e.clientX, e.clientY));
    const msg = document.querySelector('#farmEdit .fe-msg'); if (msg) { msg.textContent = E.hover?.why || ''; msg.classList.toggle('bad', !!E.hover && !E.hover.ok); }
  }, true);
  window.addEventListener('pointerdown', e => {
    if (!E.on || e.target !== world()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const s = state();
    if (e.button === 2) { if (E.moving) { E.moving = null; toast('옮기기를 취소했습니다.'); refresh(); } return; }
    E.hover = evaluate(s, tileAt(e.clientX, e.clientY)); act(s, E.hover);
  }, true);
  window.addEventListener('contextmenu', e => { if (E.on && e.target === world()) e.preventDefault(); }, true);
  window.addEventListener('keydown', e => {
    if (e.target?.matches?.('input,textarea,select')) return;
    if (e.code === 'KeyB' && !e.repeat && !e.ctrlKey && !e.metaKey) { if (E.on || canEdit(state())) { e.preventDefault(); e.stopImmediatePropagation(); toggle(); } return; }
    if (!E.on) return;
    const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (e.code === 'Escape') { stop(); if (E.moving) { E.moving = null; refresh(); } else toggle(false); return; }
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') { stop(); undo(); return; }
    if (e.code === 'KeyR') { stop(); if (types[E.type]?.rotates) E.rot = (E.rot + 1) % 4; return; }
    if (['Digit1', 'Digit2', 'Digit3'].includes(e.code)) { stop(); E.tool = ['place', 'move', 'remove'][+e.code.slice(5) - 1]; E.moving = null; refresh(); return; }
    // 편집 중에는 도구·상호작용 키를 막는다(이동은 그대로).
    if (['KeyC', 'KeyX', 'Space', 'Enter', 'KeyE', 'KeyF', 'KeyM'].includes(e.code)) stop();
  }, true);

  // 맵을 옮기면 끝낸다(편집 가능한 맵이 아니면).
  setInterval(() => { if (E.on && !canEdit(state())) toggle(false); }, 500);

  // ---------- 미리보기 그리기 ----------
  window.GardenContent?.extend?.({
    layers(s, map) {
      if (!E.on || !E.hover || s.mapId !== map.id) return [];
      const h = E.hover, col = h.ok ? 'rgba(90,190,110,' : 'rgba(220,80,70,';
      return [{ x: h.x * T, y: h.y * T + 40, draw: (g, r) => {
        g.save();
        const tx = (h.tx ?? Math.floor(h.x)) * T, ty = (h.ty ?? Math.floor(h.y)) * T;
        const pd = types[E.type], [sw, sh] = E.tool === 'place' && !E.moving && pd?.size ? pd.size(E.opt) : h.hit && types[h.hit.type].rect ? types[h.hit.type].rect(h.hit.it).slice(2) : [1, 1];
        const ox = h.hit && types[h.hit.type].rect ? types[h.hit.type].rect(h.hit.it)[0] * T : tx, oy = h.hit && types[h.hit.type].rect ? types[h.hit.type].rect(h.hit.it)[1] * T : ty;
        g.fillStyle = col + '.28)'; g.fillRect(ox + 2, oy + 2, sw * T - 4, sh * T - 4);
        g.strokeStyle = col + '.9)'; g.lineWidth = 3; g.strokeRect(ox + 2, oy + 2, sw * T - 4, sh * T - 4);
        g.restore();
        const def = types[E.moving?.type || E.type];
        if ((E.tool === 'place' || E.moving) && def?.ghost) def.ghost(g, h.x, h.y, r, h.ok, E.rot, h, E.opt);
      } }];
    }
  });

  window.FarmEdit = {
    register, toggle, refresh, undo,
    get on() { return E.on; },
    hidden: id => E.on && E.moving?.it?.id === id,
    ignoring, freeSpot, evaluate: (s, pt) => evaluate(s, pt), act: (s, h) => act(s, h),
    _state: E
  };

  // ---------- 보관 상자 등록 ----------
  const C = window.GardenContent?.chests;
  if (C) {
    // 개간지에서 상자 자리는 괭이로 갈 수 없다.
    window.GardenLand?.blockers?.push((s, tx, ty) => C.st(s).list.some(b => b.map === 'farmland' && b.x > tx - .6 && b.x < tx + 1.6 && b.y > ty - .5 && b.y < ty + 1.7));
    register('chest', {
      name: '보관 상자', rotates: false,
      none: '놓지 않은 상자가 없습니다. 작업대나 상자 창에서 만들어 보세요.',
      icon: () => window.GardenScene?.itemIcon?.('timber') || '',
      list: s => C.st(s).list,
      available: s => C.st(s).pending,
      place(s, map, x, y) { const ch = C.st(s); if (ch.pending <= 0) return null; const b = C.addBox(s, map, x, y); if (b) { ch.pending--; C.sync(s); } return b; },
      unplace(s, id) { const ch = C.st(s), i = ch.list.findIndex(b => b.id === id); if (i >= 0 && C.empty(s, ch.list[i])) { ch.list.splice(i, 1); ch.pending++; ch.n = ch.list.length; C.sync(s); } },
      move(s, b, map, x, y) { if (!b) return; b.map = map; b.x = +x.toFixed(2); b.y = +y.toFixed(2); C.sync(s); },
      canRemove: (s, b) => b.id === 'c0' ? '첫 번째 보관 상자는 저택 보관함이라 거둘 수 없습니다. 옮길 수는 있습니다.' : C.empty(s, b) ? '' : '상자를 비운 뒤에 거둘 수 있습니다.',
      snapshot: (s, b) => JSON.parse(JSON.stringify(b)),
      remove(s, b) { const ch = C.st(s), i = ch.list.indexOf(b); if (i < 0) return false; ch.list.splice(i, 1); ch.pending++; ch.n = ch.list.length; C.sync(s); return true; },
      restore(s, snap) { const ch = C.st(s); if (ch.pending > 0) ch.pending--; ch.list.push(snap); ch.n = ch.list.length; C.sync(s); },
      ghost(g, x, y, r, ok) { C.drawChest(g, { x, y, color: 'oak' }, r, .55, ok ? '' : 'rgba(220,70,60,.45)'); }
    });
  }
})();
