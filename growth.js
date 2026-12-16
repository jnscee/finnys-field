// 성장 더하기: 낚시 스킬, 숙련 10 특기, 레벨마다 붙는 작은 효과, 최상품(금별) 등급.
// depth.js(숙련 특기)·fields.js(특상품)·content.js(낚시) 뒤, game.js 앞에 불러야 한다.
(() => {
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G || !G.PERKS) return;
  const { I, C, num, ensure, josa, hash } = G._;
  const MAX = 10;
  const has = (s, id) => !!ensure(s).perks?.[id];
  const lv = (s, k) => Math.min(MAX, num(s.skills?.[k]) || 1);
  const chance = (s, key, p) => (hash(s.day, s.minutes, key, s.stats?.harvested, s.stats?.gathered, s.stats?.cooked, Math.floor(Math.random() * 1e6)) % 1000) / 1000 < p;

  /* ================= 1. 스킬: 낚시 추가 · 숙련 10 특기 ================= */
  const SKILLS = {
    farming: ['농사', '밭을 갈고 심고 거두면 오릅니다.', l => `특상품 확률 +${(l - 1) * 2}% · 특상품 중 최상품 비율 ${12 + (l - 1) * 4}%`],
    foraging: ['채집', '숲과 풀숲에서 모으면 오릅니다.', l => `채집할 때 ${(l - 1) * 2}% 확률로 하나 더`],
    fishing: ['낚시', '물고기를 낚으면 오릅니다.', l => `낚시 초록 칸 +${(l - 1) * 2}`],
    cooking: ['요리', '주방에서 요리하면 오릅니다.', l => `음식 회복량 +${(l - 1) * 3}%`],
    combat: ['전투', '침입자를 제압하면 오릅니다.', l => `공격력 +${l - 1}`],
  };
  const P = G.PERKS;
  P.fishing = [
    [5, ['steady', '차분한 손', '낚시 초록 칸이 크게 넓어집니다.'], ['fishmonger', '생선 장수', '물고기 판매가가 25% 오릅니다.']],
    [8, ['bait', '넉넉한 미끼', '낚시에 기력이 들지 않습니다.'], ['bigfish', '대어 감각', '잡기 어려운 물고기가 두 배 자주 물립니다.']],
    [10, ['treasure', '보물 낚시', '낚을 때 10% 확률로 호박석이나 옛 동전을 함께 건집니다.'], ['master', '낚시 명인', '낚시 게이지가 1.5배 빨리 찹니다.']]];
  P.farming.push([10, ['golden', '황금 손', '최상품이 나올 확률이 두 배가 됩니다.'], ['seedkeep', '씨앗 갈무리', '수확할 때 20% 확률로 씨앗을 하나 돌려받습니다.']]);
  P.foraging.push([10, ['forestgift', '숲의 선물', '채집할 때 10% 확률로 꿀·송로버섯·호박석 중 하나를 더 얻습니다.'], ['botanist', '식물학자', '채집물 판매가가 30% 오릅니다.']]);
  P.cooking.push([10, ['chef', '주방장', '요리와 가공품 판매가가 25% 오릅니다.'], ['quick', '빠른 손', '요리 시간이 절반으로 줄어듭니다.']]);
  P.combat.push([10, ['quake', '대지 울림', '괴력 충격에 기력이 들지 않고 재사용 대기 시간이 절반으로 줄어듭니다.'], ['rally', '다시 일어서기', '침입자를 제압할 때마다 체력이 10 회복됩니다.']]);
  // 퍼크 표 순서: 농사 · 채집 · 낚시 · 요리 · 전투
  { const order = ['farming', 'foraging', 'fishing', 'cooking', 'combat'], rows = Object.fromEntries(order.map(k => [k, P[k]])); for (const k of Object.keys(P)) delete P[k]; Object.assign(P, rows); }

  // 레벨: 1 + √(경험치/90), 최대 10. 새 레벨·새 특기는 알림 대기열에 넣는다.
  const notes = [];
  const gain = F.gainSkill;
  F.gainSkill = (s, key, amount) => {
    if (!s.skillXP) s.skillXP = {}; if (!s.skills) s.skills = {};
    const before = lv(s, key);
    gain(s, key, amount);
    s.skills[key] = Math.min(MAX, s.skills[key]);
    const after = lv(s, key);
    if (after > before && SKILLS[key]) {
      notes.push(`${SKILLS[key][0]} 숙련 ${after}! ${SKILLS[key][2](after)}`);
      if (P[key]?.some(r => r[0] === after)) notes.push(`${SKILLS[key][0]} ${after} 특기를 고를 수 있습니다. 일지 → 숙련에서 고르세요.`);
    }
  };
  const xpFor = l => F.SKILL_XP?.[Math.min(10, l)] ?? 90 * (l - 1) ** 2;   // 스타듀밸리와 같은 경험치 표(model.js)
  function skillCards(s,icon=()=>'') {
    const symbols={farming:'turnip',foraging:'mushroom',fishing:'crucian',cooking:'bread',combat:'hand'};
    return `<nav class="fp-training">${Object.entries(SKILLS).map(([k, [name, how, eff]]) => {
      const l = lv(s, k), xp = num(s.skillXP?.[k]), from = xpFor(l), to = xpFor(l + 1);
      const pct = l >= MAX ? 100 : Math.max(0, Math.min(100, (xp - from) / (to - from) * 100));
      const ready=P[k]?.some(([lv,a,b])=>l>=lv&&!has(s,a[0])&&!has(s,b[0]));
      return `<button data-leaf-tab="${k}" aria-pressed="${k==='farming'}" title="${how}">${icon(symbols[k])}<span><b>${name}${ready?'<i class="fp-dot" aria-label="특기 선택 가능"></i>':''}</b><strong>Lv. ${l}</strong><span class="fp-line"><i style="width:${pct}%"></i></span><small>${l>=MAX?'최고 숙련':`다음 레벨까지 ${Math.max(0,Math.ceil(to-xp))} XP`}</small></span></button>`;
    }).join('')}</nav>`;
  }
  // 퍼크 패널이 낚시 이름을 모르는 문제: depth.js의 이름표는 바꿀 수 없으니 화면 글자만 고친다.
  G.skillEffect=(s,k)=>lv(s,k)>1?SKILLS[k]?.[2](lv(s,k)):SKILLS[k]?.[1];
  const panel = G.perkPanel;
  G.perkPanel = s => panel(s).replace(/<h3>undefined (\d+)<\/h3>/g, '<h3>낚시 $1</h3>').replace(/>전투 (\d+)</g, '>전투 $1<');

  /* ================= 2. 최상품(금별) ================= */
  // 등급: 일반 · 특상품(은별, 기존 _prime) · 최상품(금별, _gold). 최상품은 특상품이 나온 뒤 한 번 더 굴려 올린다.
  for (const c of Object.values(C)) {
    const pr = I[c.id + '_prime']; if (!pr || !I[c.id]) continue;
    I[c.id + '_gold'] = { ...pr, id: c.id + '_gold', name: '최상 ' + I[c.id].name, prime: c.id, gold: true, sell: Math.max(Math.round(I[c.id].sell * 1.5), Math.round(num(pr.sell) * 1.2)),   // 늘 특상품보다 비싸게
      description: `${I[c.id].name} 가운데 가장 좋은 것입니다. 특상품보다도 비싸게 팔립니다.` };
  }
  const goldChance = s => Math.min(.75, (.12 + (lv(s, 'farming') - 1) * .04) * (has(s, 'golden') ? 2 : 1));
  const farm = F.farmAction;
  F.farmAction = (s, i, tool, seedId) => {
    const p = F.activePlots(s)[i], crop = p?.crop, ready = crop && C[crop] && p.growth >= C[crop].days;
    const before = crop ? num(s.inventory[crop + '_prime']) : 0;
    const r = farm(s, i, tool, seedId);
    if (!r.ok || !ready || !['harvest', 'hand', 'interact'].includes(tool)) return r;
    let text = r.text;
    if (num(s.inventory[crop + '_prime']) > before && I[crop + '_gold'] && chance(s, 'gold' + i, goldChance(s))) {
      F.removeItem(s, crop + '_prime', 1); if (F.addItem(s, crop + '_gold')) text = text.replace('특상품입니다!', '최상품입니다!'); else F.addItem(s, crop + '_prime');
    }
    if (has(s, 'seedkeep') && I[crop + '_seed'] && chance(s, 'seed' + i, .2) && F.addItem(s, crop + '_seed')) text += ' 씨앗을 하나 갈무리했습니다.';
    F.save(s);
    return { ...r, text };
  };
  // 최상품도 요리 재료가 모자랄 때 보통 작물 대신 쓴다(특상품과 같은 규칙).
  const craft = F.craft;
  F.craft = (s, id) => {
    const r0 = F.RECIPES[id], moved = [];
    if (r0) for (const [k, n] of Object.entries(r0.ingredients)) {
      const short = n - num(s.inventory[k]) - num(s.inventory[k + '_prime']);
      const take = Math.min(Math.max(0, short), num(s.inventory[k + '_gold']));
      if (take > 0) { F.removeItem(s, k + '_gold', take); F.addItem(s, k + '_prime', take); moved.push([k, take]); }
    }
    const r = craft(s, id);
    if (!r.ok) for (const [k, n] of moved) { F.removeItem(s, k + '_prime', n); F.addItem(s, k + '_gold', n); }
    return r;
  };

  /* ================= 3. 레벨·특기 효과 ================= */
  // 판매가
  const price = F.hooks.price;
  F.hooks.price = (s, id, base) => {
    let v = price ? price(s, id, base) : base; const it = I[id] || {};
    if (it.type === 'fish' && has(s, 'fishmonger')) v *= 1.25;
    if (it.type === 'forage' && has(s, 'botanist')) v *= 1.3;
    if ((it.type === 'food' || it.type === 'goods') && has(s, 'chef')) v *= 1.25;
    return v;
  };
  // 음식 회복량: 요리 레벨마다 3%
  const consume = F.consume;
  F.consume = (s, id) => {
    const p = s.player, hp = p.hp, rp = p.rp, r = consume(s, id);
    if (r.ok) {
      const m = (lv(s, 'cooking') - 1) * .03, dh = Math.round((p.hp - hp) * m), dr = Math.round((p.rp - rp) * m);
      if (dh || dr) { p.hp = Math.min(p.maxHp, p.hp + dh); p.rp = Math.min(p.maxRp, p.rp + dr); F.save(s); }
    }
    return r;
  };
  // 채집: 레벨마다 2% 확률로 하나 더, 숙련 10 '숲의 선물'
  const gather = F.gather;
  F.gather = (s, objectId, mapId = s.mapId) => {
    const r = gather(s, objectId, mapId); if (!r.ok) return r;
    const obj = F.MAPS[mapId]?.objects.find(o => o.id === objectId); let extra = '';
    if (obj?.resource && chance(s, 'fx' + objectId, (lv(s, 'foraging') - 1) * .02) && F.addItem(s, obj.resource, 1)) extra += ' 하나를 더 찾았습니다.';
    if (has(s, 'forestgift') && chance(s, 'gift' + objectId, .1)) { const pick = ['honey', 'truffle', 'amber'][hash(s.day, objectId) % 3]; if (I[pick] && F.addItem(s, pick)) extra += ` 숲의 선물로 ${I[pick].name}${josa(I[pick].name, '을', '를')} 얻었습니다.`; }
    if (extra) F.save(s);
    return extra ? { ...r, text: (r.text || '') + extra } : r;
  };
  // 낚시: 숙련은 낚시로 쌓는다(예전엔 채집으로 셌다). 보물 낚시.
  G.extend({ caught: (s, fish) => {
    F.gainSkill(s, 'fishing', 8 + (I[fish]?.sell > 150 ? 6 : 0));
    if (has(s, 'treasure') && chance(s, 'treasure' + fish, .1)) { const t = hash(s.day, fish) % 2 ? 'amber' : 'old_coin'; if (I[t] && F.addItem(s, t)) return ` ${I[t].name}도 함께 건졌습니다!`; }
    return '';
  } });

  /* ================= 4. game.js·content.js가 묻는 값 ================= */
  G.growth = {
    has, lv, MAX, SKILLS, skillCards, goldChance,
    notices: () => notes.splice(0),
    attackBonus: s => lv(s, 'combat') - 1,                      // 전투 레벨마다 공격력 +1
    heavyCost: s => has(s, 'quake') ? 0 : F.ACTION_RP,
    heavyWait: s => has(s, 'quake') ? 2 : 4,
    onDefeat: s => { if (has(s, 'rally')) s.player.hp = Math.min(s.player.maxHp, s.player.hp + 10); },
    cookMinutes: (s, m) => has(s, 'quick') ? Math.max(5, Math.round(m / 2 / 5) * 5) : m,
    fishBar: s => (lv(s, 'fishing') - 1) * 2 + (has(s, 'steady') ? 10 : 0),
    fishFill: s => has(s, 'master') ? 1.5 : 1,
    fishRp: s => has(s, 'bait') ? 0 : F.FISH_RP,
    fishWeight: (s, diff) => has(s, 'bigfish') && diff >= 3 ? 2 : 1,
  };
})();

/* ================= 작업대 제작비 ================= */
(() => {
  const G = window.GardenContent; if (!G) return;
  const { I, num } = G._;
  G._.benchCost = (s, price, materials) => {
    const parts = [`<b class="${num(s.gold) >= price ? 'ok' : 'no'}">${window.priceTag(price)}</b>`];
    for (const [key, need] of Object.entries(materials)) {
      const have = num(s.inventory[key]);
      parts.push(`${I[key]?.name || key} <b class="${have >= need ? 'ok' : 'no'}">${have}/${need}</b>`);
    }
    return parts.join(' · ');
  };
  G._.benchShortage = (s, price, materials) => {
    if (num(s.gold) < price) return { label: '예산 부족', text: '예산이 모자랍니다.' };
    const short = Object.entries(materials).filter(([key, need]) => num(s.inventory[key]) < need);
    if (!short.length) return null;
    const details = short.map(([key, need]) => `${I[key]?.name || key} ${num(s.inventory[key])}/${need}`);
    return { label: '재료 부족', text: '재료가 모자랍니다: ' + details.join(', ') };
  };
})();

/* ================= 무기 ================= */
// 피니안의 무기는 정원 도구와 둔기. 작업대에서 만들면 가방에 들어가고(한 칸 하나·출하 가능), 단축칸에서 골라 든다.
(() => {
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G || !G.growth) return;
  const { ok, fail, ensure, josa, esc, benchCost, benchShortage, num } = G._;
  // [id, 이름, 공격력, 필요 전투 숙련, 비용(내부 단위), 재료, 설명, 특수]
  const WEAPONS = [
    ['w_rake', '정원 갈퀴', 4, 1, 350, { timber: 6 }, '낙엽을 긁던 갈퀴입니다. 맨손보다는 낫습니다.', ''],
    ['w_club', '참나무 몽둥이', 9, 2, 600, { timber: 15, iron: 3 }, '쓰러진 참나무 가지를 깎았습니다. 맞은 상대가 더 멀리 밀려납니다.', 'push'],
    ['w_spade', '무쇠 삽', 15, 4, 1200, { iron: 8, timber: 6, stone: 10 }, '땅도 파고 침입자도 쫓습니다. 제압하면 식물 섬유를 하나 더 얻습니다.', 'loot'],
    ['w_pestle', '돌절구 공이', 22, 6, 2400, { stone: 30, iron: 12 }, '바르도가 버린 돌절구 공이입니다. 괴력 충격의 범위가 넓어집니다.', 'wide'],
    ['w_cane', '팬텀하이브 문장 지팡이', 32, 8, 4800, { iron: 20, old_coin: 3, amber: 2 }, '세바스찬이 맡긴 지팡이입니다. 15% 확률로 두 배 피해를 줍니다.', 'crit'],
  ];
  const W = Object.fromEntries(WEAPONS.map(w => [w[0], w]));
  // 무기도 가방 물건이다(한 칸에 하나). 단축칸에 올려 그 칸을 고르면 그 무기로 공격한다.
  const asItem = w => { F.ITEMS[w[0]] = { id: w[0], name: w[1], icon: '🗡️', color: '#8a6a4a', type: 'weapon', sell: Math.round(w[4] / 2), attack: w[2], description: `${w[6]} 단축칸에 올려 그 칸을 고르면 이 무기로 공격합니다.` }; };
  WEAPONS.forEach(asItem);
  const st = s => {
    const c = ensure(s); if (!c.weapons || typeof c.weapons !== 'object') c.weapons = {};
    // 예전 세이브: 만들어 둔 무기를 한 번만 실물로 넣어 준다(가방이 차면 보관함으로).
    if (!c.weaponItems && s.inventory) {
      c.weaponItems = 1;
      for (const id of Object.keys(c.weapons)) if (W[id] && !s.inventory[id] && !s.storage?.[id]) F.receiveItems(s, { [id]: 1 });
    }
    if (c.weapon && !c.weapons[c.weapon]) c.weapon = null; return c;
  };
  const held = s => W[st(s).weapon] || null;
  function weaponBlock(s, c, w) {
    if (num(s.inventory?.[w[0]]) + num(s.storage?.[w[0]]) > 0) return { owned: true, text: '이미 가지고 있습니다.' };   // 출하해서 없으면 다시 만들 수 있다
    if (G.growth.lv(s, 'combat') < w[3]) {
      return { locked: true, label: `전투 ${w[3]} 필요`, text: `전투 숙련 ${w[3]}이 필요합니다.` };
    }
    return benchShortage(s, w[4], w[5]);
  }
  function make(s, id) {
    if (!Object.hasOwn(W, id)) return fail('없는 무기입니다.');
    const w = W[id], c = st(s), block = weaponBlock(s, c, w);
    if (block) return fail(block.text);
    for (const [k, n] of Object.entries(w[5])) F.removeItem(s, k, n);
    s.gold -= w[4]; c.weapons[id] = s.day; const got = F.receiveItems(s, { [id]: 1 }); F.autoQuick?.(s, id); F.save(s);
    return ok(`${w[1]}${josa(w[1], '을', '를')} 만들었습니다. 공격력 +${w[2]} · ${got?.text ? '가방이 가득 차 보관함에 넣었습니다' : '단축칸에서 고르면 이 무기로 공격합니다'}.`);
  }
  function equip(s, id) {
    const c = st(s);
    if (id === 'none') { c.weapon = null; F.save(s); return ok('무기를 내려놓았습니다. 맨손으로 싸웁니다.'); }
    if (!c.weapons[id]) return fail('아직 만들지 않은 무기입니다.');
    c.weapon = id; F.save(s); return ok(`${W[id][1]}${josa(W[id][1], '을', '를')} 손에 들었습니다.`);
  }
  G.extend({ actions: { weapon: (s, a, id) => a === 'make' ? make(s, id) : a === 'equip' ? equip(s, id) : fail('알 수 없는 동작입니다.') } });
  G.weaponPower = s => held(s)?.[2] || 0;
  G.weaponHit = s => held(s)?.[7] === 'crit' && Math.random() < .15 ? 2 : 1;
  G.weaponPush = s => held(s)?.[7] === 'push' ? 1.6 : 1;
  G.weaponWide = s => held(s)?.[7] === 'wide' ? 1.3 : 1;
  G.weaponName = s => held(s)?.[1] || '맨손';
  G.weaponId = s => (held(s) ? st(s).weapon : null);
  // 주먹을 낼 때 든 무기를 손에서 휘두르는 그림(무기 그림 weapons.webp 3×3 칸). 피니안 공격 그림이 따로 생겨도 무기는 이 층에서 그린다.
  const WORDER = ['w_rake', 'w_club', 'w_spade', 'w_pestle', 'w_cane'];
  let wImg = null;
  G.extend({ layers(s) {
    const P = s?.player, id = G.weaponId?.(s);
    if (!P || !id || P.actionKind !== 'punch' || P.actionSub === 'pull' || !(P.attackT > 0) || s !== window.GardenScene?.state?.()) return [];
    if (window.GardenScene?.renderer?.art?.['attack_finnian_' + id]) return [];   // 무기 전용 공격 그림이 있으면 겹쳐 그리지 않는다
    if (!wImg) { wImg = new Image(); wImg.src = 'assets/weapons.webp?v=5'; }
    if (!wImg.complete || !wImg.naturalWidth) return [];
    const i = WORDER.indexOf(id); if (i < 0) return [];
    const u = Math.max(0, Math.min(1, 1 - P.attackT / (P.attackDur || .2))), face = P.face || 'down';
    const d = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[face] || [0, 1];
    const base = { down: Math.PI / 2, up: -Math.PI / 2, left: Math.PI, right: 0 }[face];
    const ang = base + (-1.6 + 2.2 * u) * (face === 'left' ? -1 : 1), reach = 18 + 14 * Math.sin(u * Math.PI);
    const cw = wImg.naturalWidth / 3, ch = wImg.naturalHeight / 3, size = P.attackHeavy ? 64 : 54;
    const hx = P.x + d[0] * reach, hy = P.y - 34 + d[1] * reach * .6;
    return [{ x: P.x, y: P.y + (face === 'up' ? -6 : 6), draw: g => {
      g.save(); g.translate(hx, hy); g.rotate(ang + Math.PI / 4);
      g.drawImage(wImg, (i % 3) * cw, Math.floor(i / 3) * ch, cw, ch, -size * .25, -size * .75, size, size);
      g.restore(); } }];
  } });
  // 무쇠 삽: 제압하면 식물 섬유 하나 더
  const onDefeat = G.growth.onDefeat;
  G.growth.onDefeat = s => { onDefeat(s); if (held(s)?.[7] === 'loot') F.addItem(s, 'fiber', 1); };
  G.weaponBench = (s, icon) => {
    const c = st(s), cur = c.weapon;
    return `<section class="weapon-bench"><h3>무기 <small>만든 무기는 가방에 들어갑니다 · 단축칸에서 고르면 그 무기로 공격</small></h3><div class="wb-list">${WEAPONS.map(w => {
      const block = weaponBlock(s, c, w), own = block?.owned, on = cur === w[0];
      const cost = own ? '' : `<small>${benchCost(s, w[4], w[5])}</small>`;
      const btn = own ? `<button disabled>가지고 있음</button>`
        : `<button class="primary" data-content="weapon:make:${w[0]}" ${block ? 'disabled' : ''}>${block?.label || '만들기'}</button>`;
      return `<article class="${on ? 'on' : own ? 'own' : block?.locked ? 'locked' : ''}">${icon(w[0])}<div><h4>${w[1]} <em>공격력 +${w[2]}</em></h4><p>${w[6]}</p>${cost}</div>${btn}</article>`;
    }).join('')}</div></section>`;
  };
  G.WEAPONS = WEAPONS;
  G.addWeapon = w => { if (W[w[0]]) return; WEAPONS.push(w); W[w[0]] = w; asItem(w); };   // combat.js의 새 무기
})();

/* ================= 목장: 새 동물 · 애정도 ================= */
(() => {
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G || !G.ANIMALS) return;
  const { I, num, ok, fail, ensure, josa, add } = G._;
  const A = G.ANIMALS;
  add('animal', [
    ['duck_egg', '오리알', '🥚', '#d8e8e0', 95, null, '연못가 오리가 낳은 푸르스름한 알입니다.'],
    ['duck_feather', '오리 깃털', '🪶', '#f4f1e6', 250, null, '아끼는 오리가 떨어뜨린 매끈한 깃털입니다. 메이린이 모자 장식으로 탐냅니다.'],
    ['rabbit_wool', '토끼털', '🐇', '#f6f2ec', 340, null, '빗질하다 모은 보드라운 토끼털입니다.'],
    ['rabbit_foot', '토끼 발 부적', '🍀', '#e8ddd0', 565, null, '정말 아끼는 토끼가 남긴 행운의 부적입니다.'],
    ['goat_milk', '염소젖', '🥛', '#fbf8f0', 225, null, '진하고 고소한 염소젖입니다.'],
    ['large_goat_milk', '진한 염소젖', '🥛', '#fff6e0', 345, null, '정성껏 돌본 염소에게서 짠 진한 젖입니다.'],
  ]);
  add('goods', [['goat_cheese', '염소 치즈', '🧀', '#f4eedd', 560, null, '염소젖을 굳혀 만든 하얀 치즈입니다.']]);
  G.PROCESS.push(['goat_cheese', '염소 치즈 만들기', 2, { goat_milk: 2 }, { goat_cheese: 1 }]);
  // h: 화면 키(px). every: 며칠마다 산물을 내는지.
  Object.assign(A, {
    duck: { name: '오리', home: 'coop', price: 1200, max: 3, product: 'duck_egg', large: 'duck_feather', every: 2, h: 34, names: ['물방울', '노랑이', '꽥꽥'] },
    rabbit: { name: '토끼', home: 'coop', price: 8000, max: 2, product: 'rabbit_wool', large: 'rabbit_foot', every: 4, h: 32, names: ['솜사탕', '단추코'] },
    goat: { name: '염소', home: 'barn', price: 4000, max: 2, product: 'goat_milk', large: 'large_goat_milk', every: 2, h: 52, names: ['수염', '구름이'] },
    pig: { name: '돼지', home: 'barn', price: 16000, max: 2, product: 'truffle', large: 'truffle', every: 1, h: 48, names: ['도토리', '분홍이'] },
  });
  for (const k of ['hen', 'cow', 'sheep']) if (A[k] && !A[k].h) A[k].h = k === 'cow' ? 74 : k === 'sheep' ? 46 : 34;

  // 애정도: 하트 다섯 칸(20마다 한 칸). 간식(작물 하나, 하루 한 번)은 애정 +4.
  // 애정 90 이상이면 산물을 낼 때 15% 확률로 하나 더.
  const hearts = love => Math.min(5, Math.floor(num(love) / 20));
  const TREAT = ['carrot', 'turnip', 'potato', 'pumpkin', 'kale', 'beet', 'corn'];
  function treat(s, idx) {
    const r = ensure(s).ranch, a = r.animals[num(idx)]; if (!a) return fail('알 수 없는 동물입니다.');
    if (a.treatDay === s.day) return fail(`오늘은 이미 ‘${a.name}’에게 간식을 줬습니다.`);
    const food = TREAT.find(k => num(s.inventory[k]) > 0); if (!food) return fail('간식으로 줄 채소(당근·순무·감자 등)가 없습니다.');
    F.removeItem(s, food, 1); a.treatDay = s.day; a.love = Math.min(100, num(a.love) + 4); F.save(s);
    return ok(`‘${a.name}’에게 ${I[food].name}${josa(I[food].name, '을', '를')} 줬습니다. 애정 +4`);
  }
  G.extend({ actions: { animal: (s, a, idx) => a === 'treat' ? treat(s, idx) : fail('알 수 없는 동작입니다.') } });
  // 아침 산물: 애정 90 이상이면 15% 확률로 하나 더(앞 단계가 준 산물을 보고 더한다).
  G.extend({ sleep(s, notes, yesterday) {
    if (window.GardenRanch) return;   // 3단계(ranch-plus.js)가 애정 보너스를 품질·생산에 함께 반영한다
    const r = ensure(s).ranch; let extra = 0;
    for (const a of r.animals) if (num(a.love) >= 90 && a.fedDay === yesterday && num(a.fedN) % (A[a.kind]?.every || 1) === 0 && Math.random() < .15) { const id = A[a.kind]?.product; if (id && F.addItem(s, id)) extra++; }
    if (extra) notes.push(`애정이 깊은 동물들이 산물을 ${extra}개 더 냈습니다.`);
  } });
  G.animalHearts = hearts;
  // 목장 탭: 하트와 간식 버튼을 덧붙인다.
  const tab = G.ranchTab;
  G.ranchTab = (s, icon) => {
    let html = tab(s, icon);
    const r = ensure(s).ranch;
    r.animals.forEach((a, i) => {
      const mark = `data-content="ranch:pet:${i}"`, at = html.indexOf(mark); if (at < 0) return;
      const end = html.indexOf('</button>', at) + 9;
      const btn = ` <button class="small-btn" data-content="animal:treat:${i}" ${a.treatDay === s.day ? 'disabled' : ''}>${a.treatDay === s.day ? '간식 완료' : '간식 주기'}</button>`;
      html = html.slice(0, end) + btn + html.slice(end);
    });
    return html.replace('애정이 60 이상이면 큰 산물을 냅니다.', '애정이 60 이상이면 큰 산물을 내고, 90 이상이면 가끔 하나를 더 냅니다. 쓰다듬기(+5)와 간식(+4, 채소 하나)은 하루 한 번씩입니다.');
  };
})();

/* ================= 축제: 계절마다 하나씩 더 ================= */
// 생일(봄20·여름5·가을8·가을25·겨울14)과 기존 축제(봄9·여름11·가을16·겨울24)를 피했다. 새 축제: 봄23·여름24·가을22·겨울8.
(() => {
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G || !G.FESTIVALS) return;
  const FEST = [
    { id: 'eggRoll', name: '봄 달걀 굴리기', season: 0, day: 23, host: 'ciel', cost: { violet: 2 }, reward: { gold: 250, items: { strawberry_seed: 5 } },
      lines: ['……피니안. 엘리자베스가 오늘은 꼭 달걀을 굴려야 한대. 달걀은 바르도가 삶아 놨는데, 물들일 게 없어.',
        '피니안|제비꽃 두 송이 따 왔어요! 이걸로 물들이면 보라색 달걀이 돼요!',
        '보라색도 괜찮네. 리지 건 분홍색으로 해 줄까?'] },
    { id: 'pondDerby', name: '연못 낚시 대회', season: 1, day: 24, host: 'tanaka', cost: { crucian: 2 }, reward: { gold: 300, items: { carp: 1 } },
      lines: ['호호호. 오늘은 연못 낚시 대회입니다. 해마다 이맘때 사용인들끼리 누가 큰 고기를 낚나 겨루지요.',
        '피니안|붕어 두 마리 낚아 왔어요! 하나는 진짜 커요, 손바닥보다 커요!',
        '호호호, 훌륭합니다. 올해 우승 깃발은 피니 군 차지겠군요. 잉어 한 마리는 제가 드리는 상입니다.'] },
    { id: 'grapeStomp', name: '포도 밟기 잔치', season: 2, day: 22, host: 'bard', cost: { grape: 3 }, reward: { gold: 280, items: { grape_seed: 4 } },
      lines: ['어이 피니! 오늘은 포도 밟는 날이야. 통에 포도 붓고 맨발로 들어가서 박자 맞춰 밟으면 돼.',
        '피니안|포도 세 송이 가져왔어요! 발 씻고 올까요?',
        '당연하지! 천천히 박자 맞춰서 밟아 봐. 내가 옆에서 잡아 줄게.'] },
    { id: 'snowman', name: '눈사람 대회', season: 3, day: 8, host: 'meyrin', cost: { pinecone: 2 }, reward: { gold: 320, items: { holly: 2 } },
      lines: ['피니! 오늘은 눈사람 대회입니다요! 앞뜰에 저마다 눈사람을 하나씩 세웁니다요!',
        '피니안|솔방울 두 개 주워 왔어요! 눈사람 눈으로 쓰면 딱이에요!',
        '와아, 반짝반짝한 솔방울입니다요! 제 눈사람은 안경을 씌워 줄 생각입니다요. 피니 눈사람은 밀짚모자를 씌워 줍시다요!'] },
  ];
  for (const f of FEST) if (!G.FESTIVALS.some(x => x.id === f.id)) G.FESTIVALS.push(f);
  // 축제 놀이(life.js의 GAMES 형식: [종류, 이름, 설명, 기억 그림, 횟수, 상품])
  if (G.GAMES) Object.assign(G.GAMES, {
    eggRoll: ['memory', '달걀 굴리는 순서', '시엘이 굴린 달걀의 순서를 보여 줍니다. 같은 순서로 골라 주세요.', ['🥚', '🐣', '🐰', '🌷'], 5, 'egg_basket'],
    pondDerby: ['timing', '낚싯대 들기', '찌가 초록 구간에 들어오면 낚싯대를 들어 올리세요.', null, 3, 'derby_trophy'],
    grapeStomp: ['timing', '포도 밟기 박자', '바르도의 박자에 맞춰 발을 구르세요. 표시가 초록 구간에 들어오면 누르세요.', null, 3, 'wine_cask'],
    snowman: ['memory', '눈사람 꾸미기', '메이린이 눈사람에 다는 순서를 보여 줍니다. 같은 순서로 골라 주세요.', ['⛄', '🧣', '🎩', '🥕'], 5, 'snow_globe'],
  });
  // 상품 장식(life.js DECO 형식: [이름, 그림, 가격, 바깥에 둠, 얻는 곳])
  if (G.DECO) Object.assign(G.DECO, {
    egg_basket: ['달걀 바구니', '🧺', 0, false, '봄 달걀 굴리기'], derby_trophy: ['낚시 대회 트로피', '🏆', 0, false, '연못 낚시 대회'],
    wine_cask: ['포도주 통', '🛢️', 0, true, '포도 밟기 잔치'], snow_globe: ['눈송이 유리구슬', '❄️', 0, false, '눈사람 대회'],
  });
})();

/* ================= 낚시: 새 물고기 · 통발 ================= */
(() => {
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G || !G._.FISH) return;
  const { I, num, ok, fail, ensure, add, hash, benchCost, benchShortage } = G._;
  const FISH = G._.FISH, sky = s => F.hooks.sky?.(s.day, s);
  add('fish', [
    ['tench', '텐치', '🐟', '#5e7a3a', 90, null, '여름 연못 바닥 진흙 속에 사는 초록빛 물고기입니다.'],
    ['bream', '브림', '🐟', '#b8a070', 55, null, '넓적한 몸으로 봄·가을 연못을 떼 지어 다닙니다.'],
    ['pike', '강꼬치고기', '🐟', '#6a8a4a', 260, null, '숲 연못의 사나운 사냥꾼입니다. 가을과 겨울에 낚입니다.'],
    ['grayling', '그레일링', '🐟', '#8a90a0', 140, null, '겨울 개울에 사는 보랏빛 지느러미의 물고기입니다.'],
    ['minnow', '송사리', '🐟', '#a0a890', 15, null, '뒷숲 연못가에 사는 작은 물고기입니다. 통발에도 자주 들어옵니다.'],
    ['sea_trout', '바다송어', '🐟', '#9aa8b8', 300, null, '폭풍이 부는 날 깊은 숲 개울까지 거슬러 올라오는 송어입니다.'],
    ['sturgeon', '철갑상어', '🐟', '#6a6a62', 450, null, '안개 낀 여름날 숲 연못에 모습을 드러내는 귀한 물고기입니다.'],
    ['rainbow_trout', '무지개송어', '🐟', '#8aa070', 120, null, '여름 개울에서 무지갯빛으로 빛나는 송어입니다.'],
    ['burbot', '모캐', '🐟', '#7a6a3a', 220, null, '겨울밤에만 나오는 수염 달린 물고기입니다.'],
    ['chub', '처브', '🐟', '#7a8a8a', 70, null, '어디서나 잘 무는 통통한 물고기입니다.'],
  ]);
  add('forage', [['snail', '다슬기', '🐚', '#5a6a4a', 35, null, '통발에 붙어 올라온 다슬기입니다.'], ['mussel', '민물조개', '🦪', '#3a3e58', 50, null, '연못 바닥에서 통발에 걸린 민물조개입니다.']]);
  // [id, 장소, 계절, 조건, 가중치, 난이도]
  FISH.push(
    ['tench', 'garden', [1], null, 24, 2], ['bream', 'garden', [0, 2], null, 30, 1], ['minnow', 'woods', null, null, 26, 1],
    ['pike', 'woods', [2, 3], null, 14, 3], ['chub', 'woods', null, null, 28, 1], ['sturgeon', 'woods', [1], s => sky(s) === 'fog', 6, 3],
    ['burbot', 'woods', [3], s => s.minutes >= 1080, 14, 3],
    ['grayling', 'deep', [3], null, 24, 2], ['rainbow_trout', 'deep', [1], null, 24, 2], ['sea_trout', 'deep', null, s => sky(s) === 'storm', 12, 3]);

  // 통발: 낚시터마다 하나. 작업대에서 만들고, 그 낚시터에 가서 직접 놓는다. 밤사이 걸린 것은 가서 걷어야 하고,
  // 걷지 않으면 다음 것이 걸리지 않는다(저절로 놓이거나 저절로 들어오지 않는다).
  const SPOTS = { garden: ['뒤뜰 연못', ['snail', 'mussel', 'crucian', 'goldfish']], woods: ['뒷숲 연못', ['crayfish', 'snail', 'mussel', 'minnow', 'loach']], deep: ['깊은 숲 개울', ['shrimp', 'crayfish', 'snail', 'loach', 'char']] };
  const COST = { timber: 10, iron: 2 }, PRICE = 400;
  function trapState(s) {
    const c = ensure(s); // fields.js에서 누적 제압 수에 따라 deepOpen을 갱신한다.
    if (!c.traps || typeof c.traps !== 'object') c.traps = {};
    if (!c.trapSet || typeof c.trapSet !== 'object') c.trapSet = Object.fromEntries(Object.keys(c.traps).map(k => [k, true]));   // 예전 저장의 통발은 이미 놓인 것으로
    if (!c.trapCatch || typeof c.trapCatch !== 'object') c.trapCatch = {};
    return c;
  }
  function trapBlock(s, c, id) {
    if (c.traps[id]) return { installed: true, label: c.trapSet?.[id] ? '놓아 둠' : '만듦 · 가서 놓기', text: '이미 통발을 만들었습니다.' };
    if (id === 'deep' && !s.flags?.deepOpen) {
      return { locked: true, label: '깊은 숲 잠김', text: '아직 갈 수 없는 곳입니다.' };
    }
    if (!c.rod) return { locked: true, label: '낚싯대 필요', text: '먼저 타나카 씨에게 낚싯대를 받아 오세요.' };
    return benchShortage(s, PRICE, COST);
  }
  function build(s, id) {
    if (!Object.hasOwn(SPOTS, id)) return fail('알 수 없는 곳입니다.');
    const c = trapState(s), block = trapBlock(s, c, id);
    if (block) return fail(block.text);
    for (const [k, n] of Object.entries(COST)) F.removeItem(s, k, n);
    s.gold -= PRICE; c.traps[id] = s.day; F.save(s); syncTraps(s); return ok(`${SPOTS[id][0]}에 놓을 통발을 만들었습니다. 그 낚시터에 가서 직접 놓아 주세요.`);
  }
  // 낚시터 옆의 통발 자리(지도 물건). 만든 통발이 있을 때만 보인다.
  const TRAP_AT = { garden: ['garden', 'pondFishing'], woods: ['woods', 'woodsFishing'], deep: ['deepwoods', 'deepFishing'] };
  const trapObj = {};
  function trapPlace(id) {
    if (trapObj[id]) return trapObj[id];
    const [mapId, anchor] = TRAP_AT[id], m = F.MAPS[mapId], a = m?.objects?.find(o => o.id === anchor); if (!a) return null;
    const T = F.TILE; let at = { x: a.x + 1.6, y: a.y };
    search: for (let d = 1.4; d < 5; d += .3) for (let k = 0; k < 16; k++) { const x = a.x + Math.cos(k * Math.PI / 8) * d, y = a.y + Math.sin(k * Math.PI / 8) * d; if (F.canStand(mapId, x * T, y * T, 12) && F.canStand(mapId, x * T, (y + .8) * T, 10)) { at = { x, y }; break search; } }
    return (trapObj[id] = { id: 'trap_' + id, kind: 'roomSpot', live: true, x: at.x, y: at.y, label: '통발', act: ['trap', 'use', id] });
  }
  let syncing = false;
  function syncTraps(s) {
    if (syncing) return; syncing = true;
    try { syncTrapsNow(s); } finally { syncing = false; }
  }
  function syncTrapsNow(s) {
    const c = trapState(s);
    for (const id of Object.keys(TRAP_AT)) {
      const o = trapPlace(id); if (!o) continue;
      const list = F.MAPS[TRAP_AT[id][0]].objects, at = list.indexOf(o), want = !!c.traps[id];
      o.label = !c.trapSet[id] ? '통발 놓기' : c.trapCatch[id] ? '통발 걷기' : '통발 · 아직 비어 있습니다';
      if (want && at < 0) list.push(o); else if (!want && at >= 0) list.splice(at, 1);
    }
  }
  function useTrap(s, id) {
    const c = trapState(s); if (!c.traps[id]) return fail('놓을 통발이 없습니다. 작업대에서 먼저 만들어 주세요.');
    if (!c.trapSet[id]) { c.trapSet[id] = true; syncTraps(s); F.save(s); return ok(`${SPOTS[id][0]}에 통발을 놓았습니다. 내일 아침에 와서 걷어 보세요.`); }
    const got = c.trapCatch[id]; if (!got) return fail('통발이 아직 비어 있습니다. 하룻밤은 지나야 합니다.');
    // addItem은 단축칸과 도감도 갱신하므로 첫 획득 전에 통발 전체를 확인한다.
    const items = Object.entries(got);
    if (!items.length || items.some(([, n]) => !Number.isSafeInteger(n) || n <= 0)) return fail('통발에 든 수량을 확인할 수 없습니다.');
    if (!F.canFit(s, got)) return fail('가방에 자리가 없습니다. 비우고 다시 걷어 주세요.');
    for (const [k, n] of items) F.addItem(s, k, n);
    delete c.trapCatch[id]; syncTraps(s); F.save(s);
    return ok(`통발을 걷었습니다 · ${F.inventoryText(got)}. 다시 물에 넣어 두었습니다.`);
  }
  G.extend({ ensure(c, s) { if (s) { try { syncTraps(s); } catch (_) {} } }, actions: { trap: (s, a, id) => a === 'build' ? build(s, id) : a === 'use' ? useTrap(s, id) : fail('알 수 없는 동작입니다.') } });
  G.extend({ sleep(s, notes) {
    const c = trapState(s);
    for (const id of Object.keys(c.traps)) {
      const list = SPOTS[id]?.[1]; if (!list || !c.trapSet[id] || c.trapCatch[id]) continue;   // 놓지 않았거나, 어제 것을 안 걷었으면 새로 걸리지 않는다
      const n = 1 + (hash('trap', id, s.day) % 3 === 0 ? 1 : 0), got = {};
      for (let k = 0; k < n; k++) { const pick = list[hash('trap', id, s.day, k) % list.length]; if (I[pick]) got[pick] = num(got[pick]) + 1; }
      if (Object.keys(got).length) c.trapCatch[id] = got;
    }
    syncTraps(s);
    // 걸렸다는 아침 알림은 띄우지 않는다. 직접 가서 들여다봐야 안다.
  } });
  G.trapBench = (s, icon) => {
    const c = trapState(s);
    const hint = c.rod ? '낚시터마다 하나 · 만든 뒤 가서 직접 놓고, 걸린 것도 가서 걷습니다' : '타나카 씨에게 낚싯대를 받아 오세요.';
    return `<section class="weapon-bench trap-bench"><h3>통발 <small>${hint}</small></h3><div class="wb-list">${Object.entries(SPOTS).map(([id, [name, list]]) => {
      const block = trapBlock(s, c, id);
      const cost = block?.installed ? '' : `<small>${benchCost(s, PRICE, COST)}</small>`;
      const btn = block?.installed ? `<button disabled>${block.label}</button>`
        : `<button class="primary" data-content="trap:build:${id}" ${block ? 'disabled' : ''}>${block?.label || '만들기'}</button>`;
      return `<article class="${block?.installed ? 'on' : block?.locked ? 'locked' : ''}">${icon('fish_trap')}<div><h4>${name}</h4><p>${list.map(k => I[k]?.name).filter(Boolean).join(' · ')}</p>${cost}</div>${btn}</article>`;
    }).join('')}</div></section>`;
  };
})();

/* ================= 친밀도 단계 이야기: 20·100 ================= */
// 사용인은 40·60·85(BONDS), 손님은 40·70(guests·guest-bonds)에 이야기가 있다. 여기서 20(처음 가까워질 때)과 100(가장 깊을 때)을 채운다.
// 기존 목록은 순서로 진행을 세므로 끼워 넣지 않고 따로 센다(ensure(s).heartEv).
(() => {
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G) return;
  const { num, ok, ensure, remember, grant } = G._;
  const P = '피니안|';
  const SERVANT = new Set(['sebastian', 'ciel', 'bard', 'meyrin', 'tanaka']);
  const rel = (s, id) => SERVANT.has(id) ? num(s.relationships?.[id]) : num(ensure(s).guests?.[id]?.rel);
  // [레벨, 제목, 기억, 대사]  사용인 대사는 앞에 이름이 없으면 그 사람 말, 손님은 'id|'를 붙인다.
  const EV = {
    sebastian: [
      [20, '장갑 끝의 흙', '밭에서 돌아와서 장갑을 낀 채로 문을 열었다. 손잡이에 손가락 자국이 다섯 개나 났다.', ['피니, 장갑에 흙이 그대로군요. 저택 안으로 들어오기 전에는 털고 오세요.', P + '앗, 또 흙 묻었어요? 장화는 털고 들어왔는데요!', '다음엔 장갑도 벗고 들어오세요.']],
      [100, '같은 정원', '세바스찬 씨가 도련님한테 정원사를 잘 뽑으셨다고 했단다. 나도 그 자리에 있었으면 좋았을 텐데!', ['피니, 잠시 걷지요. 이 정원을 처음 맡겼을 때가 생각나는군요.', P + '그땐 제가 나무를 세 그루나 뽑아 버렸죠……. 지금은 안 그래요!', '압니다. 오늘은 도련님께 정원사를 잘 뽑으셨다고 말씀드렸습니다.', P + '정말요? 아, 저도 그때 옆에 있었으면 좋았을 텐데!']]],
    ciel: [
      [20, '창밖의 정원', '요즘 서재 창밖을 보는 재미가 있다고 도련님이 말씀하셨다. 오늘은 잡초를 뽑는 걸 보고 계셨다.', ['피니안, 아침부터 줄곧 거기 쭈그리고 앉아서 뭘 하는 거야?', P + '잡초 뽑고 있었어요! 도련님 창문 아래 화단이 제일 잘 보이니까요.', '어쩐지 요즘 창밖을 보는 재미가 있더라. 계속해.']],
      [100, '팬텀하이브의 정원사', '나를 데려가고 싶다는 손님한테 도련님이 한발 늦었다고 하셨다. 도련님이 먼저 날 고용하셨으니까!', ['피니안, 어제 손님 중에 널 자기 집 정원사로 쓰고 싶다는 사람이 있었어.', P + '헤헤, 뭐라고 대답하셨어요?', '늦었다고 했어. 내가 먼저 고용했잖아.', P + '그럼 잘됐어요! 벌써 내년 봄에 심을 꽃도 골라 놨거든요!']]],
    bard: [
      [20, '탄 냄비', '바르도 씨와 냄비 바닥을 같이 닦았다. 조금만 더 힘을 줬으면 바닥까지 뚫을 뻔했다.', ['어이 피니, 이 냄비 좀 들어 줄래? 바닥이 좀…… 아니, 많이 탔어.', P + '바닥이 새까매요! 제가 힘껏 문질러 볼까요?', '살살, 살살. 네가 바닥까지 뚫어 놓으면 내가 어디다 스튜를 끓이겠어? 자, 같이 닦자.']],
      [100, '주방의 자리', '주방 벽에 내 국자가 생겼다! 이제 저녁 당번 때 바르도 씨 국자를 안 빌려도 된다.', ['피니, 주방 벽에 걸린 이 국자 봐. 이제 네 거야.', P + '저도 이걸로 수프 떠 봐도 돼요?', '그래. 네가 저녁 당번일 때마다 내 국자 찾으러 다닐 순 없잖아.', P + '그럼 여기다 제 이름 써 놔도 돼요?']]],
    meyrin: [
      [20, '깨진 찻잔', '메이린 씨의 깨진 찻잔 조각을 화분 밑에 깔았다. 물이 잘 빠진다.', ['피, 피니…… 이 찻잔 조각 좀 정원에 묻어 주실 수 있습니까요? 세바스찬 씨가 보시기 전에 말입니다요…….', P + '묻으면 아까워요! 화분 밑에 깔면 물이 잘 빠져요. 제가 쓸게요!', '정말입니까요? 깨진 것도 쓸모가 있다니…… 피니는 대단합니다요!']],
      [100, '안경 너머', '메이린 씨는 저 멀리 있는 제비꽃도 보이는데 벗어 놓은 안경은 못 찾으신다.', ['피니, 저기 제비꽃 한 송이만 꺾어 주시겠습니까요? 왼쪽에서 세 번째 말입니다요.', P + '여기서 그게 보여요? 저도 가까이 가야 보이는데!', '안경을 벗으면 잘 보입니다요. ……어라? 피니, 혹시 제 안경도 보입니까요?']]],
    tanaka: [
      [20, '찻물 온도', '타나카 씨가 차도 풀도 기다려 줄 줄 알아야 한다고 했다.', ['호호호. 피니 군, 찻물은 끓자마자 붓는 게 아닙니다. 한 김 식혀야 하지요.', P + '정원에 물 줄 때랑 비슷하네요! 너무 뜨거운 물은 뿌리가 놀라요.', '호호호. 그렇습니다. 차도 풀도, 기다려 줄 줄 알아야 하지요.']],
      [100, '오래된 정원 일지', '타나카 씨에게 선대 백작님 시절의 정원 일지를 받았다. 뒷장은 내가 채운다.', ['호호호. 피니 군, 이건 선대 백작님 시절 정원사가 쓰던 일지입니다.', P + '우와, 엄청 오래됐어요! 이걸 저한테 주시는 거예요?', '호호호. 이 정원을 그 시절보다 더 푸르게 만든 사람이 가져야 맞지요. 뒷장은 피니 군이 채우세요.']]],
    snake: [
      [20, '해 드는 돌', '연못가의 따뜻한 돌을 스네이크 씨와 뱀들의 자리로 정했다.', ['snake|피니, 연못가에 있는 저 돌이 따뜻해, 라고 오스카가 말했어.', P + '거기 해가 제일 오래 들어요! 낮잠 자기 딱 좋아요.', 'snake|……저 돌을 우리 자리로 써도 돼, 라고 키츠가 물었어.']],
      [100, '같은 저택', '스네이크 씨가 여기는 집 같다고 했다. 뱀들도 전부 고개를 끄덕였다.', ['snake|처음 여기 왔을 때는 다들 우리를 무서워했어, 라고 에밀리가 말했어.', P + '이젠 아무도 안 무서워해요! 메이린 씨도 에밀리한테 리본 달아 줬잖아요.', 'snake|……응. 여기는 집 같아, 라고 브론테가 말했어.']]],
    edward: [
      [20, '검술 연습', '에드워드 님께 잔디밭에서 연습하셔도 된다고 말씀드렸다. 장미 쪽으로는 휘두르지 말아 달라고 부탁드렸다.', ['edward|정원사, 저쪽 잔디밭에서 연습 좀 해도 될까?', P + '네! 근데 화단 쪽으로는 휘두르지 마세요. 장미 다 잘려요!', 'edward|화단은 한참 저쪽이잖아. ……전에 여기서 연습한 사람이 누구야?']],
      [100, '리지의 정원', '에드워드 님이 엘리자베스 님께서 좋아하시는 장미를 댁에도 심고 싶다고 하셨다. 모종을 좀 나눠 드려야겠다.', ['edward|리지가 여기 정원 얘기만 하더라고. 우리 집보다 예쁘다나.', P + '헤헤, 엘리자베스 님이 장미를 좋아하시니까 많이 심었어요!', 'edward|우리 집에도 같은 걸 심어 볼까 하는데, 모종 좀 나눠 주겠어?']]],
    lizzy: [
      [20, '리본 단 화분', '엘리자베스 님이 화분에 분홍 리본을 달아 도련님 창가에 두었다.', ['lizzy|피니! 이 화분에 리본 달아도 돼? 그럼 훨씬 귀여워질 거야!', P + '달아도 돼요! 분홍 리본이면 장미랑 잘 어울려요.', 'lizzy|그치? 시엘 방 창가에 둘 거야. 시엘이 싫다고 해도!']],
      [100, '정원의 무도회', '언젠가 정원에서 무도회를 열면 정원 전체에 꽃을 피우기로 엘리자베스 님과 약속했다.', ['lizzy|피니! 언젠가 이 정원에서 무도회 하고 싶어. 꽃 사이에서 춤추는 거야!', P + '그럼 그날은 정원 전체에 꽃 피워 놓을게요! 약속해요!', 'lizzy|정말? 피니가 약속하면 꼭 지켜질 것 같아. 고마워, 피니!']]],
    frances: [
      [20, '곧은 줄', '후작부인께서 화단 줄이 곧다고 칭찬하셨다.', ['frances|정원사. 이 화단의 줄은 누가 맞췄지?', P + '제가요! ……삐뚤어졌어요?', 'frances|아니. 곧아. 곧은 건 칭찬받아야지. 계속 그렇게 해라.']],
      [100, '미드포드의 초대', '후작부인께서 미드포드 저택 정원을 봐 달라고 하셨다.', ['frances|정원사. 우리 저택 정원도 한번 봐 주겠나. 그쪽 정원사가 손을 놓아 버렸어.', P + '저요? 제가 가도 돼요?', 'frances|팬텀하이브의 정원을 이렇게 만든 손이야. 다른 누구를 부르겠나. ……백작에게는 내가 말해 두지.']]],
    soma: [
      [20, '왕자의 산책', '소마 님께 정원 꽃 이름을 알려 드렸다. 아그니 씨한테 알려 줄 거라고 하셨다.', ['soma|피니! 정원 구경시켜 줘! 아그니가 이 꽃 이름을 하나도 몰라서 내가 알려 줘야 해!', P + '그럼 이건 장미, 저건 제비꽃이에요. 왕자님 나라에도 이런 꽃 있어요?', 'soma|있지! 근데 이렇게 줄 맞춰 심은 건 처음 봐. 피니 대단하다!']],
      [100, '친구의 정원', '소마 님이 나를 친구라고 하셨다. 벵골에 이런 정원을 만들 거라고 한다.', ['soma|피니. 나 벵골에 돌아가면 이런 정원 만들 거야. 너 같은 정원사도 찾을 거고.', P + '헤헤, 그럼 제가 씨앗 잔뜩 싸 드릴게요!', 'soma|씨앗 말고 너도 오면 좋겠는데! ……농담이야. 시엘이 화낼 테니까. 그래도 너는 내 친구야, 피니.']]],
    agni: [
      [20, '정원의 기도', '아침마다 내가 흙에 손을 대면 아그니 씨가 옆에서 기도를 하신다. 나도 같이 기도하는 줄 아셨단다.', ['agni|피니안 님, 아침마다 밭에 손을 대고 계시더군요. 기도하시는 것입니까?', P + '기도요? 아니요, 흙이 얼마나 젖었나 보는 거예요!', 'agni|아, 그럼 여태 저 혼자 기도를 드리고 있었던 겁니까?']],
      [100, '같은 손', '아그니 씨랑 나랑 같은 자리에 굳은살이 있다. 나는 괭이를 들어서, 아그니 씨는 냄비를 들어서.', ['agni|피니안 님, 손 좀 펴 보시겠습니까? 저와 똑같은 자리에 굳은살이 있군요.', P + '정말이네요! 아그니 씨도 밭을 가세요?', 'agni|저는 주로 냄비를 듭니다. 내일은 같이 밭에 나가 볼까요?']]],
    phipps: [
      [20, '가위 손질', '핍스 씨가 내 가위를 숫돌에 갈아 주었다. 도구는 손의 일부라고 했다.', ['phipps|소년. 그 가위, 날이 상했다. 이리 줘 봐라.', P + '아, 가지 자르다가 돌을 쳤어요…….', 'phipps|……됐다. 숫돌에 몇 번 갈았다. 도구는 손의 일부다, 소년.']],
      [100, '폐하의 꽃다발', '여왕 폐하께서 내가 묶은 꽃다발을 기억하고 계셨다고 한다.', ['phipps|소년. 폐하께서 지난번 꽃다발을 기억하고 계셨다.', P + '진짜요? 제가 묶은 거요?', 'phipps|그래. ……다음에 궁에 갈 일이 있으면 또 부탁하지. 소년의 꽃이면 된다.']]],
    grey: [
      [20, '장미 한 송이', '그레이 백작이 장미를 꺾으려고 해서 가시를 떼고 잘라 드렸다.', ['grey|어이, 정원사 군~ 이 장미 하나 꺾어 가도 돼? 백작한테 꽂아 주게~', P + '꺾지 마세요! 대신 제가 잘라 드릴게요. 가시도 떼고요.', 'grey|오, 친절하네~ 백작 얼굴 볼 만하겠어~']],
      [100, '그늘 아래 낮잠', '그레이 백작이 정원 그늘에서 낮잠을 잤다. 여기선 칼을 안 차도 되겠다고 했다.', ['grey|정원사 군~ 나 여기서 낮잠 자도 돼? 궁에선 이렇게 조용한 데가 없거든~', P + '저 나무 그늘이 제일 시원해요! 깨워 드릴까요?', 'grey|아니~ 그냥 두라고. ……여기선 칼 안 차고 있어도 되겠다 싶어서 말이야~']]],
    nina: [
      [20, '치수 재기', '니나 씨가 내 어깨 치수를 쟀다. 정원사 옷은 팔이 잘 올라가야 한다고 했다.', ['nina|정원사 소년, 잠깐! 어깨 좀 보자. 팔을 쭉 뻗고, 그대로!', P + '가, 간지러워요!', 'nina|조금만 참아! 팔을 들 때마다 옷자락이 따라 올라오잖아. 이래서야 정원사 옷이라고 할 수 없지!']],
      [100, '정원 색 원단', '니나 씨가 우리 정원 색으로 원단을 물들였다. 내 옷도 한 벌 지어 준다고 했다.', ['nina|정원사 소년, 이 원단 좀 봐! 어디서 많이 본 빛깔이지?', P + '우와, 장미색이랑 잎사귀색이에요!', 'nina|맞아! 네 정원에서 빌려 왔어. 자, 그럼 주인한테도 한 벌 지어 줘야겠지?']]],
    lau: [
      [20, '정체 모를 씨앗', '라우 씨가 정체 모를 씨앗을 줬다. 안 나면 없던 일로 하자고 했다.', ['lau|정원사 군, 이 씨앗 좀 심어 볼래? 뭔지는 나도 몰라~', P + '모르는 씨앗이요? 일단 심어 볼게요! 싹 나면 알려 드릴게요.', 'lau|응응, 나면 말해 줘. 안 나면…… 없던 일로 하자~']],
      [100, '찻잎 한 봉지', '라우 씨가 이번엔 진짜 귀한 차라며 찻잎을 줬다.', ['lau|정원사 군, 이건 정말 귀한 차야. ……이번엔 진짜라고~', P + '이번엔 보리차 맛 아니에요?', 'lau|하하, 마셔 보면 알 거야. 백작네 정원사한테 주는 거니까 제일 좋은 걸로 골랐단 말야.']]],
  };
  const REWARD = { 20: { gold: 300 }, 100: { gold: 1500, items: { old_coin: 1 } } };
  const done = s => { const c = ensure(s); if (!c.heartEv || typeof c.heartEv !== 'object') c.heartEv = {}; return c.heartEv; };
  G.extend({ scenes(s, npc) {
    const list = EV[npc]; if (!list) return [];
    const d = done(s), r = rel(s, npc);
    const ev = list.find(([lv]) => !d[npc + lv] && r >= lv); if (!ev) return [];
    const [lv, title, memory, lines] = ev;
    return [{ title, bond: true, start: () => {   // 친밀도로 열린 이야기라는 것은 화면에 드러내지 않는다(bond 표시로만 구분)
      if (done(s)[npc + lv]) return ok('', { lines: [] });
      done(s)[npc + lv] = s.day;
      const got = grant ? grant(s, REWARD[lv]) : '';
      remember(s, title, memory); F.save(s);
      return ok(`이야기 「${title}」${got ? ' · ' + got : ''}`, { lines, sceneTitle: title });
    } }];
  } });
  G.HEART_EVENTS = EV;
})();
