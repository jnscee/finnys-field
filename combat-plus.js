/* 전투 심화.
   1. 무기 기술: 3연타의 세 번째 타격에 무기마다 다른 기술이 나간다(새 조작 없음).
   2. 장비: 작업대에서 만드는 옷 한 벌 + 장신구 하나. 가방에 넣지 않고 「착용」으로 고른다.
   3. 특수 침입자(미궁): 돌팔매꾼 · 방패잡이 · 화약꾼 · 독침잡이. 기절 · 둔화 · 출혈 · 중독.
   4. 미궁 보상: 층을 정리하면 숨 돌리기(셋 중 하나를 고름, 미궁을 나갈 때까지 유지), 그림자 비단, 귀한 상자.
   game.js가 부르는 곳: G.weaponArt · G.foeGuard · G.foeTick · G.guardRate · G.onHurt · G.combatTick
   저장: content.combat { gear: { own: {id:1}, body, charm, hp }, run: { day, power, guard, haste, rest: 층, poison } } */
(() => {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent, C = window.GardenCombat;
  if (!F || !G?.extend || !C) return;
  const { rec, ok, fail, josa, hash } = G._, I = F.ITEMS, T = F.TILE;
  const num = (v, d = 0) => Number.isFinite(+v) && v !== null && v !== '' ? +v : d;
  const st = s => { const b = C.st(s); if (!rec(b.gear)) b.gear = {}; if (!rec(b.gear.own)) b.gear.own = {}; return b; };
  const held = s => s.content?.weapon || null;

  if (!I.shade_silk) I.shade_silk = { id: 'shade_silk', name: '그림자 비단', icon: '🕸️', color: '#4a4358', type: 'goods', sell: 90, description: '옛 수도원 폐허의 침입자들이 두르고 다니는 검은 천입니다. 질기고 가볍습니다. 장비를 만드는 데 씁니다.' };

  /* ================= 1. 무기 기술 ================= */
  // [이름, 설명, 색]
  const ARTS = {
    w_rake: ['긁어모으기', '앞의 침입자를 끌어당기고 느리게 합니다.', '#c9d98a'],
    w_club: ['풀스윙', '맞은 침입자를 멀리 날리고 잠깐 기절시킵니다.', '#f0c27a'],
    w_spade: ['흙 뿌리기', '앞쪽 넓게 흙을 뿌려 느리게 합니다.', '#b99468'],
    w_pestle: ['내려찍기', '앞쪽 땅을 찍어 둘레의 침입자를 모두 칩니다.', '#d9d3c4'],
    w_cane: ['찌르기', '곧게 찔러 한 줄의 침입자를 꿰뚫습니다.', '#e8d59a'],
    w_shears: ['가위질', '벤 자리에서 한동안 피해가 이어집니다.', '#ff9d8a'],
    w_scythe: ['휘돌려베기', '둘레를 한 바퀴 벱니다.', '#bfe3c8']
  };
  for (const w of G.WEAPONS || []) { const a = ARTS[w[0]]; if (!a || / · 3연타 /.test(w[6])) continue; w[6] += ` · 3연타 「${a[0]}」: ${a[1]}`; if (I[w[0]]) I[w[0]].description = w[6]; }
  const artBonus = s => st(s).gear.charm === 'c_whet' ? 1.25 : 1;
  G.weaponArt = ctx => {
    const { S, enemies, dir, strike, addEffect, moveEntity, base } = ctx, id = held(S), art = ARTS[id]; if (!art) return;
    const P = S.player, k = artBonus(S), live = enemies.filter(e => !e.dead);
    const rel = e => { const dx = e.x - P.x, dy = e.y - P.y, dist = Math.hypot(dx, dy) || 1; return { dx, dy, dist, dot: (dx * dir.x + dy * dir.y) / dist, side: Math.abs(dx * dir.y - dy * dir.x) }; };
    addEffect('text', P.x, P.y - 92, { text: art[0], color: art[2], maxAge: .9 });
    if (id === 'w_rake') { for (const e of live) { const r = rel(e); if (r.dist < 170 && r.dot > .1) { const pull = Math.min(70, Math.max(0, r.dist - 50)) * (e.boss ? .25 : 1); moveEntity(e, -r.dx / r.dist * pull, -r.dy / r.dist * pull); e.slowT = Math.max(num(e.slowT), 2); strike(e, base * .4 * k, { color: art[2], lift: 18 }); } } }
    else if (id === 'w_club') { for (const e of live) { const r = rel(e); if (r.dist < 96 && r.dot > -.1) { if (!e.boss) e.stunT = Math.max(num(e.stunT), 1.2); strike(e, base * .5 * k, { push: 60, color: art[2], lift: 18 }); } } }
    else if (id === 'w_spade') { addEffect('dust', P.x + dir.x * 70, P.y + dir.y * 70 - 10, { maxAge: .5 }); for (const e of live) { const r = rel(e); if (r.dist < 150 && r.dot > .3) { e.slowT = Math.max(num(e.slowT), 3); strike(e, base * .6 * k, { color: art[2], lift: 18 }); } } }
    else if (id === 'w_pestle') { const cx = P.x + dir.x * 55, cy = P.y + dir.y * 55; addEffect('shockwave', cx, cy, { maxAge: .45, color: art[2], radius: 125 }); for (const e of live) if (Math.hypot(e.x - cx, e.y - cy) < 125) { if (!e.boss) e.stunT = Math.max(num(e.stunT), .6); strike(e, base * k, { push: 26, color: art[2], lift: 18 }); } }
    else if (id === 'w_cane') { for (let i = 1; i <= 4; i++) addEffect('hit', P.x + dir.x * i * 52, P.y + dir.y * i * 52 - 16, { maxAge: .25 }); for (const e of live) { const r = rel(e); if (r.dist < 230 && r.dot > .5 && r.side < 34) strike(e, base * 1.6 * k, { push: 18, color: art[2], lift: 18 }); } }
    else if (id === 'w_shears') { for (const e of live) { const r = rel(e); if (r.dist < 100 && r.dot > -.1) { e.bleedT = 4; e.bleedDmg = Math.max(1, base * .25 * k); e.bleedTick = .5; addEffect('text', e.x, e.y - 52, { text: '출혈', color: art[2], maxAge: .7 }); } } }
    else if (id === 'w_scythe') { addEffect('shockwave', P.x, P.y, { maxAge: .4, color: art[2], radius: 140 }); for (const e of live) if (rel(e).dist < 140) strike(e, base * 1.2 * k, { push: 40, color: art[2], lift: 18 }); }
  };

  /* ================= 2. 장비 ================= */
  // [id, 이름, 자리, 값, 재료, 설명]
  const GEAR = [
    ['g_apron', '두꺼운 가죽 앞치마', 'body', 500, { fiber: 20, iron: 4 }, '받는 피해 −10%', { guard: .10 }],
    ['g_vest', '흑철 누빔 조끼', 'body', 2400, { dark_iron: 6, shade_silk: 4 }, '받는 피해 −20%', { guard: .20 }],
    ['g_coat', '그림자 비단 외투', 'body', 6000, { shade_silk: 12, dark_iron: 10, amber: 2 }, '받는 피해 −28% · 중독되지 않음', { guard: .28, antidote: true }],
    ['c_straw', '새 밀짚모자 끈', 'charm', 600, { fiber: 15, amber: 1 }, '최대 체력 +20', { hp: 20 }],
    ['c_whet', '숫돌 주머니', 'charm', 1500, { stone: 20, iron: 6 }, '3연타 기술의 피해 +25%', {}],
    ['c_bell', '방울 달린 장화', 'charm', 2000, { iron: 8, shade_silk: 3 }, '이동 속도 +6%', { haste: .06 }],
    ['c_amber', '호박 부적', 'charm', 3000, { amber: 4, old_coin: 2 }, '수도원 폐허의 층을 정리할 때마다 체력 +15', { rest: 15 }]
  ].filter(g => Object.keys(g[4]).every(k => I[k]));
  const GM = Object.fromEntries(GEAR.map(g => [g[0], g]));
  const worn = s => { const g = st(s).gear; return [GM[g.body], GM[g.charm]].filter(Boolean); };
  const gearSum = (s, k) => worn(s).reduce((n, g) => n + num(g[6][k]), 0);
  // 최대 체력 장신구: 낀 만큼만 더해 두고, 벗으면 되돌린다.
  function syncHp(s) { const g = st(s).gear, want = gearSum(s, 'hp'), had = num(g.hp); if (want === had) return; s.player.maxHp += want - had; s.player.hp = Math.max(1, Math.min(s.player.maxHp, s.player.hp + Math.max(0, want - had))); g.hp = want; }
  function gearAct(s, a, id) {
    const g = GM[id], b = st(s).gear; if (!g) return fail('장비를 다시 골라 주세요.');
    if (a === 'make') {
      if (b.own[id]) return fail('이미 가지고 있습니다.');
      const short = Object.entries(g[4]).filter(([k, n]) => num(s.inventory[k]) < n);
      if (short.length) return fail('재료가 모자랍니다 · ' + short.map(([k, n]) => `${I[k].name} ${num(s.inventory[k])}/${n}`).join(', '));
      if (s.gold < g[3]) return fail(`${window.coin(g[3])}${josa(window.coin(g[3]), '이', '가')} 필요합니다.`);
      for (const [k, n] of Object.entries(g[4])) F.removeItem(s, k, n);
      s.gold -= g[3]; b.own[id] = 1; b[g[2]] = id; syncHp(s); F.save(s);
      return ok(`${g[1]}${josa(g[1], '을', '를')} 만들어 착용했습니다.`);
    }
    if (a === 'wear') { if (!b.own[id]) return fail('아직 만들지 않았습니다.'); b[g[2]] = b[g[2]] === id ? null : id; syncHp(s); F.save(s); return ok(b[g[2]] === id ? `${g[1]} 착용` : `${g[1]}${josa(g[1], '을', '를')} 벗었습니다.`); }
    return fail('알 수 없는 동작입니다.');
  }
  const baseBench = G.weaponBench;
  G.weaponBench = (s, icon) => {
    const b = st(s).gear;
    const row = g => { const own = !!b.own[g[0]], on = b[g[2]] === g[0];
      const cost = own ? '' : `<small>${window.priceTag(g[3])} · ${Object.entries(g[4]).map(([k, n]) => `<span class="${num(s.inventory[k]) < n ? 'missing' : ''}">${I[k].name} ${num(s.inventory[k])}/${n}</span>`).join(' · ')}</small>`;
      const btn = own ? `<button class="${on ? '' : 'primary'}" data-content="gear:wear:${g[0]}">${on ? '벗기' : '착용'}</button>` : `<button class="primary" data-content="gear:make:${g[0]}" ${s.gold < g[3] || Object.entries(g[4]).some(([k, n]) => num(s.inventory[k]) < n) ? 'disabled' : ''}>만들기</button>`;
      return `<article class="${on ? 'on' : own ? 'own' : ''}">${icon(G.ART?.[g[0]] ? g[0] : Object.keys(g[4])[0])}<div><h4>${g[1]} <em>${g[5]}</em></h4><p>${g[2] === 'body' ? '옷' : '장신구'}${on ? ' · 착용 중' : ''}</p>${cost}</div>${btn}</article>`; };
    return (baseBench?.(s, icon) || '') + `<section class="weapon-bench gear-bench"><h3>장비 <small>옷 한 벌과 장신구 하나를 착용합니다 · 그림자 비단은 수도원 폐허의 침입자와 상자에서</small></h3><div class="wb-list">${GEAR.map(row).join('')}</div></section>`;
  };

  // 가방 화면에 보이는 착용 장비: 만든 장비를 여기서도 입고 벗는다(작업대에서만 바꿀 수 있어 '입을 곳이 없다'는 말이 나왔다).
  G.gearBag = (s, icon) => {
    const b = st(s).gear, mine = GEAR.filter(g => b.own[g[0]]); if (!mine.length) return '';
    const row = g => { const on = b[g[2]] === g[0];
      return `<li class="${on ? 'on' : ''}">${icon(G.ART?.[g[0]] ? g[0] : Object.keys(g[4])[0])}<div><b>${g[1]}</b><small>${g[2] === 'body' ? '옷' : '장신구'} · ${g[5]}</small></div><button class="${on ? '' : 'primary'}" data-content="gear:wear:${g[0]}">${on ? '벗기' : '착용'}</button></li>`; };
    return `<section class="gear-worn"><h4>장비 <small>옷 한 벌 · 장신구 하나</small></h4><ul>${mine.map(row).join('')}</ul></section>`;
  };

  /* ================= 3. 특수 침입자 ================= */
  const TRAITS = {
    slinger: { from: 2, rate: 14, name: '돌팔매꾼', hp: .8, speed: 1 },
    shield: { from: 4, rate: 12, name: '방패잡이', hp: 1.25, speed: .85 },
    bomber: { from: 6, rate: 10, name: '화약꾼', hp: .6, speed: 1.35 },
    venom: { from: 8, rate: 10, name: '독침잡이', hp: 1, speed: 1.05 }
  };
  function dress(m) {
    if (!m || m.dressed === m.mazeFloor) return; const f = m.mazeFloor; m.dressed = f;
    for (const e of m.spawns || []) {
      if (e.boss || e.bossFlag || e.trait) continue;
      const roll = hash('trait', f, e.id) % 100; let acc = 0;
      for (const [k, t] of Object.entries(TRAITS)) { if (f < t.from) continue; acc += t.rate; if (roll < acc) { e.trait = k; e.name = `폐허의 ${t.name}`; e.hp = Math.round(e.hp * t.hp); e.speed = Math.round(e.speed * t.speed); break; } }
    }
    // 상자: 3층부터 그림자 비단, 다섯 층에 한 번꼴로 귀한 상자(전리품이 더 많다).
    for (const o of m.objects || []) if (o.kind === 'chest' && o.loot && !o.plus) {
      o.plus = true; o.loot = { ...o.loot }; if (f >= 3) o.loot.shade_silk = 1 + Math.floor(f / 6);
      if (hash('rare-chest', f) % 5 === 0) { o.rare = true; o.label = `수도원 폐허 ${f}층의 귀한 상자`; for (const k of Object.keys(o.loot)) o.loot[k] += 1; o.loot.shade_silk = num(o.loot.shade_silk) + 2; }
    }
  }
  const baseBefore = G.beforeMap;
  G.beforeMap = (s, id, spawn) => {
    if (id === 'maze' && spawn?.mazeGate) st(s).run = { day: s.day };   // 입구로 새로 들어오면 숨 돌리기가 처음부터
    const r = baseBefore?.(s, id, spawn); if (id === 'maze') dress(F.MAPS.maze); return r;
  };
  G.foeGuard = e => e.trait === 'shield' && e.phase !== 1 && !(e.stunT > 0) ? .3 : 1;
  G.foeTick = (e, dt, ctx) => {
    const { S, dist, damagePlayer, addEffect, moveEntity, foeSay, strike } = ctx, P = S.player;
    if (e.baseSpeed == null) e.baseSpeed = e.speed;
    if (e.slowT > 0) { e.slowT -= dt; e.speed = e.baseSpeed * .5; if (e.slowT <= 0) e.speed = e.baseSpeed; }
    if (e.bleedT > 0) { e.bleedT -= dt; e.bleedTick -= dt; if (e.bleedTick <= 0) { e.bleedTick = .5; strike(e, e.bleedDmg, { quiet: true, color: '#ff9d8a' }); if (e.dead) return true; } }
    if (e.stunT > 0) { e.stunT -= dt; e.moving = false; e.phase = 0; e.attackT = 0; e.shot = null; e.fuse = null; return true; }
    if (!e.trait) return false;
    if (e.trait === 'slinger') {
      if (e.shot) { e.shot.t -= dt; e.moving = false; if (e.shot.t <= 0) { if (Math.hypot(P.x - e.shot.x, P.y - e.shot.y) < 60) damagePlayer(Math.round(e.attack * .8), { x: e.shot.x, y: e.shot.y, trait: 'slinger' }); addEffect('dust', e.shot.x, e.shot.y - 8, { maxAge: .35 }); e.shot = null; } return true; }
      if (dist > 430 || dist < 62) return false;   // 멀면 평소대로 서 있고, 코앞이면 주먹질
      if (!e.spotted) { e.spotted = true; foeSay(e, 'spot'); }
      e.shotCD = num(e.shotCD, 1.2) - dt;
      const dx = P.x - e.x, dy = P.y - e.y;
      if (dist < 180) { moveEntity(e, -dx / dist * e.speed * .8 * dt, -dy / dist * e.speed * .8 * dt); e.moving = true; }
      else if (dist > 310) { moveEntity(e, dx / dist * e.speed * dt, dy / dist * e.speed * dt); e.moving = true; }
      else e.moving = false;
      if (e.shotCD <= 0) { e.shotCD = 2.6; e.shot = { x: P.x, y: P.y, t: .85 }; addEffect('warning', P.x, P.y, { maxAge: .85, radius: 60, color: '#d8c79a' }); if (Math.random() < .4) foeSay(e, 'attack'); }
      return true;
    }
    if (e.trait === 'bomber') {
      if (e.fuse != null) { e.fuse -= dt; e.moving = false; if (e.fuse <= 0) { e.fuse = null; if (Math.hypot(P.x - e.x, P.y - e.y) < 118) damagePlayer(Math.round(e.attack * 1.8), e); addEffect('shockwave', e.x, e.y, { maxAge: .5, color: '#ff9a5c', radius: 118 }); strike(e, e.hp + 1, { quiet: true, color: '#ff9a5c' }); } return true; }
      if (dist < 78) { e.fuse = 1.05; e.spotted = true; addEffect('warning', e.x, e.y, { maxAge: 1.05, radius: 118, color: '#ff8a4a' }); foeSay(e, 'attack', true); return true; }
      return false;
    }
    return false;
  };
  // 받는 피해: 옷 + 숨 돌리기(어깨)
  G.guardRate = s => Math.max(.35, (1 - gearSum(s, 'guard')) * (1 - .08 * Math.min(5, num(st(s).run?.guard))));
  G.onHurt = (s, from) => { if (from?.trait === 'venom' && !worn(s).some(g => g[6].antidote)) { const r = st(s).run || (st(s).run = { day: s.day }); r.poison = 4; } };
  const baseHit = G.weaponHit;
  G.weaponHit = s => (baseHit?.(s) || 1) * (1 + .1 * Math.min(5, num(st(s).run?.power)));
  const baseBuff = G.buffValue;
  G.buffValue = (s, k) => { const v = baseBuff?.(s, k); return k === 'speed' ? (v || 1) * (1 + gearSum(s, 'haste') + .06 * Math.min(3, num(st(s).run?.haste))) : v; };
  const baseDefeated = G.defeated;
  G.defeated = (s, e) => {
    const out = [baseDefeated?.(s, e)].filter(Boolean);
    if (s.mapId === 'maze' && (e.trait ? hash(s.day, e.id, 'silk') % 100 < 45 : hash(s.day, e.id, 'silk') % 100 < 12) && F.addItem(s, 'shade_silk', 1)) out.push('그림자 비단을 떨어뜨렸습니다.');
    return out.join(' ');
  };

  /* ================= 4. 숨 돌리기 ================= */
  const RESTS = [
    ['power', '주먹을 푼다 · 공격 +10%', r => num(r.power) < 3, (s, r) => { r.power = num(r.power) + 1; return `공격 +${r.power * 10}%`; }],
    ['guard', '어깨를 편다 · 받는 피해 −8%', r => num(r.guard) < 3, (s, r) => { r.guard = num(r.guard) + 1; return `받는 피해 −${r.guard * 8}%`; }],
    ['water', '물을 마신다 · 체력 +25', () => true, s => { s.player.hp = Math.min(s.player.maxHp, s.player.hp + 25); return '체력 +25'; }],
    ['haste', '신발 끈을 고쳐 맨다 · 이동 +6%', r => num(r.haste) < 3, (s, r) => { r.haste = num(r.haste) + 1; return `이동 +${r.haste * 6}%`; }]
  ];
  const REST_LINES = ['이 층은 조용해졌네. 잠깐 숨 좀 돌릴까?', '다 됐다! 내려가기 전에 뭐 하나만 하고 가자.', '후우. 계단이 보이네. 그 전에…….'];
  let poisonTick = 0;
  G.combatTick = (dt, ctx) => {
    const { S, enemies, addEffect, toast, updateHUD, say, busy } = ctx, b = st(S), inMaze = S.mapId === 'maze';
    if (b.run && (b.run.day !== S.day || !inMaze)) b.run = null;
    if (!b.run && inMaze) b.run = { day: S.day };
    const r = b.run; if (!r) return;
    if (r.poison > 0) { r.poison -= dt; poisonTick -= dt; if (poisonTick <= 0) { poisonTick = 1; if (S.player.hp > 1) { S.player.hp = Math.max(1, S.player.hp - 3); addEffect('text', S.player.x, S.player.y - 36, { text: '−3 중독', color: '#9bd86a', maxAge: .7 }); updateHUD(); } } }
    const f = num(F.MAPS.maze?.mazeFloor, 1);
    if (!inMaze || r.rest === f || busy() || !enemies.length || enemies.some(e => !e.dead)) return;
    r.rest = f;
    const heal = gearSum(S, 'rest'); if (heal) S.player.hp = Math.min(S.player.maxHp, S.player.hp + heal);
    const picks = RESTS.filter(x => x[2](r)).sort((a, c) => hash(S.day, f, 'rest', a[0]) - hash(S.day, f, 'rest', c[0])).slice(0, 3);
    say('finnian', [REST_LINES[hash(S.day, f, 'rl') % REST_LINES.length]], picks.map(x => ({ text: x[1], run: () => { const t = x[3](S, r); F.save(S); toast(`숨 돌리기 · ${t}`, 'good'); updateHUD(true); } })));
  };

  G.extend({
    ensure(c, s) { if (!s) return; const b = st(s); if (b.run && !rec(b.run)) b.run = null; if (s.mapId === 'maze') dress(F.MAPS.maze); },
    actions: { gear: (s, a, id) => gearAct(s, a, id) }
  });
  Object.assign(G, { GEAR, ARTS, gearAct, mazeDress: dress, TRAITS });
})();
