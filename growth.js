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
  P.combat.push([10, ['quake', '대지 울림', '괴력 충격의 기력이 5로 줄고 다시 쓰기까지 절반만 기다립니다.'], ['rally', '다시 일어서기', '침입자를 제압할 때마다 체력이 10 회복됩니다.']]);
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
  const xpFor = l => 90 * (l - 1) ** 2;
  function skillCards(s) {
    return `<div class="j-skillgrid">${Object.entries(SKILLS).map(([k, [name, how, eff]]) => {
      const l = lv(s, k), xp = num(s.skillXP?.[k]), from = xpFor(l), to = xpFor(l + 1);
      const pct = l >= MAX ? 100 : Math.max(0, Math.min(100, (xp - from) / (to - from) * 100));
      return `<article><header><h3>${name}</h3><b>Lv. ${l}</b></header><div class="journal-meter"><i style="width:${pct}%"></i></div><small>${l >= MAX ? '최고 숙련' : `다음 레벨까지 ${Math.max(0, Math.ceil(to - xp))}`} · ${how}</small><small class="skill-eff">${l > 1 ? eff(l) : '레벨이 오르면 효과가 붙습니다.'}</small></article>`;
    }).join('')}</div>`;
  }
  // 퍼크 패널이 낚시 이름을 모르는 문제: depth.js의 이름표는 바꿀 수 없으니 화면 글자만 고친다.
  const panel = G.perkPanel;
  G.perkPanel = s => panel(s).replace(/<h3>undefined (\d+)<\/h3>/g, '<h3>낚시 $1</h3>').replace(/>전투 (\d+)</g, '>전투 $1<');

  /* ================= 2. 최상품(금별) ================= */
  // 등급: 일반 · 특상품(은별, 기존 _prime) · 최상품(금별, _gold). 최상품은 특상품이 나온 뒤 한 번 더 굴려 올린다.
  for (const c of Object.values(C)) {
    const pr = I[c.id + '_prime']; if (!pr || !I[c.id]) continue;
    I[c.id + '_gold'] = { ...pr, id: c.id + '_gold', name: '최상 ' + I[c.id].name, prime: c.id, gold: true, sell: Math.round(I[c.id].sell * 1.5),
      description: `${I[c.id].name} 가운데 가장 좋은 것입니다. 보통보다 50% 비싸게 팔립니다.` };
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
    heavyCost: s => has(s, 'quake') ? 5 : 10,
    heavyWait: s => has(s, 'quake') ? 2 : 4,
    onDefeat: s => { if (has(s, 'rally')) s.player.hp = Math.min(s.player.maxHp, s.player.hp + 10); },
    cookMinutes: (s, m) => has(s, 'quick') ? Math.max(5, Math.round(m / 2 / 5) * 5) : m,
    fishBar: s => (lv(s, 'fishing') - 1) * 2 + (has(s, 'steady') ? 10 : 0),
    fishFill: s => has(s, 'master') ? 1.5 : 1,
    fishRp: s => has(s, 'bait') ? 0 : 4,
    fishWeight: (s, diff) => has(s, 'bigfish') && diff >= 3 ? 2 : 1,
  };
})();

/* ================= 무기 ================= */
// 피니안의 무기는 정원 도구와 둔기. 가방 칸을 차지하지 않고, 작업대에서 만들고 하나를 손에 든다.
(() => {
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G || !G.growth) return;
  const { I, num, ok, fail, ensure, josa, esc } = G._;
  // [id, 이름, 공격력, 필요 전투 숙련, 비용(£), 재료, 설명, 특수]
  const WEAPONS = [
    ['w_rake', '정원 갈퀴', 4, 1, 350, { timber: 6 }, '낙엽을 긁던 갈퀴입니다. 맨손보다는 낫습니다.', ''],
    ['w_club', '참나무 몽둥이', 9, 2, 600, { timber: 15, iron: 3 }, '쓰러진 참나무 가지를 깎았습니다. 맞은 상대가 더 멀리 밀려납니다.', 'push'],
    ['w_spade', '무쇠 삽', 15, 4, 1200, { iron: 8, timber: 6, stone: 10 }, '땅도 파고 침입자도 쫓습니다. 제압하면 식물 섬유를 하나 더 얻습니다.', 'loot'],
    ['w_pestle', '돌절구 공이', 22, 6, 2400, { stone: 30, iron: 12 }, '바르도가 버린 돌절구 공이입니다. 괴력 충격의 범위가 넓어집니다.', 'wide'],
    ['w_cane', '팬텀하이브 문장 지팡이', 32, 8, 4800, { iron: 20, old_coin: 3, amber: 2 }, '세바스찬이 맡긴 지팡이입니다. 15% 확률로 두 배 피해를 줍니다.', 'crit'],
  ];
  const W = Object.fromEntries(WEAPONS.map(w => [w[0], w]));
  const st = s => { const c = ensure(s); if (!c.weapons || typeof c.weapons !== 'object') c.weapons = {}; if (c.weapon && !c.weapons[c.weapon]) c.weapon = null; return c; };
  const held = s => W[st(s).weapon] || null;
  const lvC = s => G.growth.lv(s, 'combat');
  function make(s, id) {
    const w = W[id]; if (!w) return fail('없는 무기입니다.');
    const c = st(s); if (c.weapons[id]) return fail('이미 가지고 있습니다.');
    if (lvC(s) < w[3]) return fail(`전투 숙련 ${w[3]}이 필요합니다.`);
    if (num(s.gold) < w[4]) return fail('예산이 모자랍니다.');
    const short = Object.entries(w[5]).filter(([k, n]) => num(s.inventory[k]) < n);
    if (short.length) return fail(`재료가 모자랍니다: ${short.map(([k, n]) => `${I[k]?.name || k} ${num(s.inventory[k])}/${n}`).join(', ')}`);
    for (const [k, n] of Object.entries(w[5])) F.removeItem(s, k, n);
    s.gold -= w[4]; c.weapons[id] = s.day; c.weapon = id; F.save(s);
    return ok(`${w[1]}${josa(w[1], '을', '를')} 만들어 손에 들었습니다. 공격력 +${w[2]}`);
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
  // 무쇠 삽: 제압하면 식물 섬유 하나 더
  const onDefeat = G.growth.onDefeat;
  G.growth.onDefeat = s => { onDefeat(s); if (held(s)?.[7] === 'loot') F.addItem(s, 'fiber', 1); };
  G.weaponBench = (s, icon) => {
    const c = st(s), cur = c.weapon, afford = w => num(s.gold) >= w[4] && Object.entries(w[5]).every(([k, n]) => num(s.inventory[k]) >= n);
    return `<section class="weapon-bench"><h3>무기 <small>지금 손에 든 것 · ${esc(held(s)?.[1] || '맨손')}</small></h3><div class="wb-list">${WEAPONS.map(w => {
      const own = !!c.weapons[w[0]], on = cur === w[0], lock = lvC(s) < w[3];
      const cost = `${w[4] ? '£' + w[4].toLocaleString() : ''}${Object.entries(w[5]).map(([k, n]) => ` · ${I[k]?.name || k} <b class="${num(s.inventory[k]) >= n ? 'ok' : 'no'}">${num(s.inventory[k])}/${n}</b>`).join('')}`;
      const btn = own ? (on ? `<button data-content="weapon:equip:none">내려놓기</button>` : `<button class="primary" data-content="weapon:equip:${w[0]}">손에 들기</button>`)
        : `<button class="primary" data-content="weapon:make:${w[0]}" ${lock || !afford(w) ? 'disabled' : ''}>${lock ? `전투 ${w[3]} 필요` : afford(w) ? '만들기' : '재료 부족'}</button>`;
      return `<article class="${on ? 'on' : own ? 'own' : lock ? 'locked' : ''}">${icon(w[0])}<div><h4>${w[1]} <em>공격력 +${w[2]}</em></h4><p>${w[6]}</p>${own ? '' : `<small>${cost}</small>`}</div>${btn}</article>`;
    }).join('')}</div></section>`;
  };
  G.WEAPONS = WEAPONS;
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
  add('goods', [['goat_cheese', '염소 치즈', '🧀', '#f4eedd', 400, null, '염소젖을 굳혀 만든 하얀 치즈입니다.']]);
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
      const h = hearts(a.love), heartRow = `<span class="animal-hearts" aria-label="애정 하트 ${h}/5">${'♥'.repeat(h)}<i>${'♥'.repeat(5 - h)}</i></span>`;
      const btn = ` <button class="small-btn" data-content="animal:treat:${i}" ${a.treatDay === s.day ? 'disabled' : ''}>${a.treatDay === s.day ? '오늘 간식 줌' : '간식 주기'}</button>${heartRow}`;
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
        '……보라색이라. 나쁘지 않네. 엘리자베스는 분홍이 아니라고 투덜대겠지만.'] },
    { id: 'pondDerby', name: '연못 낚시 대회', season: 1, day: 24, host: 'tanaka', cost: { crucian: 2 }, reward: { gold: 300, items: { carp: 1 } },
      lines: ['호호호. 오늘은 연못 낚시 대회입니다. 해마다 이맘때 사용인들끼리 누가 큰 고기를 낚나 겨루지요.',
        '피니안|붕어 두 마리 낚아 왔어요! 하나는 진짜 커요, 손바닥보다 커요!',
        '호호호, 훌륭합니다. 올해 우승 깃발은 피니안 씨 차지겠군요. 잉어 한 마리는 제가 드리는 상입니다.'] },
    { id: 'grapeStomp', name: '포도 밟기 잔치', season: 2, day: 22, host: 'bard', cost: { grape: 3 }, reward: { gold: 280, items: { grape_seed: 4 } },
      lines: ['어이 피니! 오늘은 포도 밟는 날이야. 통에 포도 붓고 맨발로 들어가서 박자 맞춰 밟으면 돼.',
        '피니안|포도 세 송이 가져왔어요! 발 씻고 올까요?',
        '당연하지! ……근데 너는 살살 밟아. 지난번처럼 통 바닥까지 뚫으면 세바스찬한테 또 혼나잖아.'] },
    { id: 'snowman', name: '눈사람 대회', season: 3, day: 8, host: 'meyrin', cost: { pinecone: 2 }, reward: { gold: 320, items: { holly: 2 } },
      lines: ['피니 씨! 오늘은 눈사람 대회입니다요! 앞뜰에 저마다 눈사람을 하나씩 세웁니다요!',
        '피니안|솔방울 두 개 주워 왔어요! 눈사람 눈으로 쓰면 딱이에요!',
        '와아, 반짝반짝한 솔방울입니다요! 제 눈사람은 안경을 씌워 줄 생각입니다요. 피니 씨 눈사람은 밀짚모자를 씌워 줍시다요!'] },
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
  const { I, num, ok, fail, ensure, josa, add, hash } = G._;
  const FISH = G._.FISH, sky = s => F.hooks.sky?.(s.day, s);
  add('fish', [
    ['tench', '텐치', '🐟', '#5e7a3a', 90, null, '여름 연못 바닥 진흙 속에 사는 초록빛 물고기입니다.'],
    ['bream', '브림', '🐟', '#b8a070', 55, null, '넓적한 몸으로 봄·가을 연못을 떼 지어 다닙니다.'],
    ['pike', '강꼬치고기', '🐟', '#6a8a4a', 260, null, '숲 연못의 사나운 사냥꾼입니다. 가을과 겨울에 낚입니다.'],
    ['grayling', '그레일링', '🐟', '#8a90a0', 140, null, '겨울 개울에 사는 보랏빛 지느러미의 물고기입니다.'],
    ['minnow', '송사리', '🐟', '#a0a890', 15, null, '연못가에 사는 작은 물고기입니다. 통발에도 자주 들어옵니다.'],
    ['sea_trout', '바다송어', '🐟', '#9aa8b8', 300, null, '폭풍이 부는 날 깊은 숲 개울까지 거슬러 올라오는 송어입니다.'],
    ['sturgeon', '철갑상어', '🐟', '#6a6a62', 450, null, '안개 낀 여름날 숲 연못에 모습을 드러내는 귀한 물고기입니다.'],
    ['rainbow_trout', '무지개송어', '🐟', '#8aa070', 120, null, '여름 개울에서 무지갯빛으로 빛나는 송어입니다.'],
    ['burbot', '모캐', '🐟', '#7a6a3a', 220, null, '겨울밤에만 나오는 수염 달린 물고기입니다.'],
    ['chub', '처브', '🐟', '#7a8a8a', 70, null, '어디서나 잘 무는 통통한 물고기입니다.'],
  ]);
  add('forage', [['snail', '다슬기', '🐚', '#5a6a4a', 35, null, '통발에 붙어 올라온 다슬기입니다.'], ['mussel', '민물조개', '🦪', '#3a3e58', 50, null, '연못 바닥에서 통발에 걸린 민물조개입니다.']]);
  // [id, 장소, 계절, 조건, 가중치, 난이도]
  FISH.push(
    ['tench', 'garden', [1], null, 24, 2], ['bream', 'garden', [0, 2], null, 30, 1], ['minnow', 'garden', null, null, 26, 1],
    ['pike', 'woods', [2, 3], null, 14, 3], ['chub', 'woods', null, null, 28, 1], ['sturgeon', 'woods', [1], s => sky(s) === 'fog', 6, 3],
    ['burbot', 'woods', [3], s => s.minutes >= 1080, 14, 3],
    ['grayling', 'deep', [3], null, 24, 2], ['rainbow_trout', 'deep', [1], null, 24, 2], ['sea_trout', 'deep', null, s => sky(s) === 'storm', 12, 3]);

  // 통발: 낚시터마다 하나. 매일 아침 보관함으로 하나둘씩 들어온다(가방이 차면 보관함으로).
  const SPOTS = { garden: ['뒤뜰 연못', ['minnow', 'shrimp', 'snail', 'mussel', 'crucian']], woods: ['뒷숲 연못', ['crayfish', 'snail', 'mussel', 'minnow', 'loach']], deep: ['깊은 숲 개울', ['crayfish', 'snail', 'loach', 'mussel', 'char']] };
  const COST = { timber: 10, iron: 2 }, PRICE = 400;
  const traps = s => { const c = ensure(s); if (!c.traps || typeof c.traps !== 'object') c.traps = {}; return c.traps; };
  const open = (s, id) => id !== 'deep' || !!s.flags?.deepOpen;   // 깊은 숲은 덤불을 치운 뒤(deepOpen)
  function build(s, id) {
    if (!SPOTS[id]) return fail('알 수 없는 곳입니다.');
    const t = traps(s); if (t[id]) return fail('이미 통발을 놓았습니다.');
    if (!open(s, id)) return fail('아직 갈 수 없는 곳입니다.');
    if (!ensure(s).rod) return fail('먼저 타나카 씨에게 낚싯대를 받아 오세요.');
    if (num(s.gold) < PRICE) return fail('예산이 모자랍니다.');
    const short = Object.entries(COST).filter(([k, n]) => num(s.inventory[k]) < n); if (short.length) return fail(`재료가 모자랍니다: ${short.map(([k, n]) => `${I[k].name} ${num(s.inventory[k])}/${n}`).join(', ')}`);
    for (const [k, n] of Object.entries(COST)) F.removeItem(s, k, n);
    s.gold -= PRICE; t[id] = s.day; F.save(s); return ok(`${SPOTS[id][0]}에 통발을 놓았습니다. 내일 아침부터 걸린 것을 거둡니다.`);
  }
  G.extend({ actions: { trap: (s, a, id) => a === 'build' ? build(s, id) : fail('알 수 없는 동작입니다.') } });
  G.extend({ sleep(s, notes) {
    const got = {};
    for (const id of Object.keys(traps(s))) { const list = SPOTS[id]?.[1]; if (!list) continue; const n = 1 + (hash('trap', id, s.day) % 3 === 0 ? 1 : 0);
      for (let k = 0; k < n; k++) { const pick = list[hash('trap', id, s.day, k) % list.length]; if (I[pick]) got[pick] = num(got[pick]) + 1; } }
    if (Object.keys(got).length) { const d = F.receiveItems(s, got); notes.push(`통발을 걷었습니다 · ${F.inventoryText(got)}.${d.text ? ' ' + d.text : ''}`); }
  } });
  G.trapBench = (s, icon) => `<section class="weapon-bench trap-bench"><h3>통발 <small>낚시터마다 하나 · 매일 아침 걸린 것을 거둡니다</small></h3><div class="wb-list">${Object.entries(SPOTS).map(([id, [name, list]]) => {
    const has = !!traps(s)[id], can = open(s, id), afford = num(s.gold) >= PRICE && Object.entries(COST).every(([k, n]) => num(s.inventory[k]) >= n);
    return `<article class="${has ? 'on' : can ? '' : 'locked'}">${icon('fish_trap')}<div><h4>${name}</h4><p>${list.map(k => I[k]?.name).filter(Boolean).join(' · ')}</p>${has ? '' : `<small>£${PRICE} · 목재 <b class="${num(s.inventory.timber) >= 10 ? 'ok' : 'no'}">${num(s.inventory.timber)}/10</b> · 철 <b class="${num(s.inventory.iron) >= 2 ? 'ok' : 'no'}">${num(s.inventory.iron)}/2</b></small>`}</div>${has ? '<button disabled>설치함</button>' : `<button class="primary" data-content="trap:build:${id}" ${!can || !afford ? 'disabled' : ''}>${!can ? '아직 못 감' : afford ? '놓기' : '재료 부족'}</button>`}</article>`;
  }).join('')}</div></section>`;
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
      [20, '장갑 끝의 흙', '세바스찬 씨가 흙은 일한 사람의 손에 묻는 법이라고 했다. 털고만 오라고 했다.', ['피니, 장갑에 흙이 그대로군요. 저택 안으로 들어오기 전에는 털고 오세요.', P + '아차! 밭에서 바로 왔더니…… 죄송해요, 세바스찬 씨!', '……뭐, 오늘 순무는 잘 자랐더군요. 흙은 일한 사람의 손에 묻는 법입니다. 털고만 오세요.']],
      [100, '같은 정원', '세바스찬 씨가 이 정원은 내가 아니면 이렇게 되지 않았을 거라고 도련님께 말씀드렸다고 한다.', ['피니, 잠시 걷지요. 이 정원을 처음 맡겼을 때가 생각나는군요.', P + '그땐 제가 나무를 세 그루나 뽑아 버렸죠……. 지금은 안 그래요!', '압니다. 지금 이 정원은 피니가 아니면 이렇게 되지 않았을 겁니다. ……도련님께도 그렇게 말씀드렸습니다.', P + '세바스찬 씨가요? 우와…… 내일은 더 일찍 나올게요!']]],
    ciel: [
      [20, '창밖의 정원', '도련님이 요즘 서재 창밖이 덜 지루하다고 하셨다.', ['……피니안. 서재 창문으로 보니까 너 아침부터 계속 쭈그려 앉아 있던데.', P + '잡초 뽑고 있었어요! 도련님 창문 아래 화단이 제일 잘 보이니까요.', '……그래. 어쩐지 요즘 창밖이 덜 지루하더라. 계속해.']],
      [100, '팬텀하이브의 정원사', '도련님이 손님들에게 나를 원래 우리 집 사람이라고 하셨다.', ['피니안. 손님들이 다들 우리 정원 얘기를 해. 어디서 정원사를 구했냐고.', P + '헤헤, 뭐라고 대답하셨어요?', '……구한 게 아니라 원래 우리 집 사람이라고 했어. 틀린 말 아니잖아.', P + '도련님……! 저, 평생 이 정원 지킬게요!']]],
    bard: [
      [20, '탄 냄비', '바르도 씨의 새까만 냄비를 같이 닦았다. 세바스찬 씨한테는 비밀이다.', ['어이 피니, 이 냄비 좀 들어 줄래? 바닥이 좀…… 아니, 많이 탔어.', P + '냄비 바닥이 새까매요! 또 화염 방사기 쓰셨어요?', '쉿! 세바스찬한테는 비밀이야. 대신 저녁에 네 접시엔 고기 한 점 더 얹어 줄게.']],
      [100, '주방의 자리', '바르도 씨가 주방 벽의 국자를 내 것이라고 했다. 나도 주방 식구라고.', ['피니, 주방 벽에 걸린 이 국자 봐. 이제 네 거야.', P + '제 거요? 저 요리 못하잖아요!', '요리 말고. 네가 키운 재료로 만든 요리가 이 주방 절반이야. 그럼 너도 주방 식구지, 안 그래?', P + '헤헤…… 그럼 매일 제일 좋은 채소 갖고 올게요!']]],
    meyrin: [
      [20, '깨진 찻잔', '메이린 씨의 깨진 찻잔 조각을 화분 밑에 깔았다. 물이 잘 빠진다.', ['피, 피니 씨…… 이 찻잔 조각 좀 정원에 묻어 주실 수 있습니까요? 세바스찬 씨가 보시기 전에요…….', P + '묻으면 아까워요! 화분 밑에 깔면 물이 잘 빠져요. 제가 쓸게요!', '정말입니까요? 깨진 것도 쓸모가 있다니…… 피니 씨는 대단합니다요!']],
      [100, '안경 너머', '메이린 씨가 내가 있는 저택이라서 여기가 좋다고 했다.', ['피니 씨, 오늘은 안경을 벗고 정원을 봤습니다요. 흐릿한데도 꽃 색깔이 다 보였습니다요.', P + '그만큼 꽃이 많아졌다는 거죠! 메이린 씨가 좋아하는 제비꽃도 잔뜩 심었어요.', '알고 있습니다요. ……피니 씨가 있는 저택이라서, 저는 여기가 좋습니다요.']]],
    tanaka: [
      [20, '찻물 온도', '타나카 씨가 차도 풀도 기다려 줄 줄 알아야 한다고 했다.', ['호호호. 피니안 씨, 찻물은 끓자마자 붓는 게 아닙니다. 한 김 식혀야 하지요.', P + '정원에 물 줄 때랑 비슷하네요! 너무 뜨거운 물은 뿌리가 놀라요.', '호호호. 그렇습니다. 차도 풀도, 기다려 줄 줄 알아야 하지요.']],
      [100, '오래된 정원 일지', '타나카 씨에게 선대 백작님 시절의 정원 일지를 받았다. 뒷장은 내가 채운다.', ['호호호. 피니안 씨, 이건 선대 백작님 시절 정원사가 쓰던 일지입니다.', P + '우와, 엄청 오래됐어요! 이걸 저한테 주시는 거예요?', '호호호. 이 정원을 그 시절보다 더 푸르게 만든 사람이 가져야 맞지요. 뒷장은 피니안 씨가 채우세요.']]],
    snake: [
      [20, '해 드는 돌', '연못가 따뜻한 돌을 스네이크와 뱀들의 자리로 정했다.', ['snake|피니. 연못가 저 돌이 따뜻해…… 라고 오스카가 말했어.', P + '거기 해가 제일 오래 들어요! 낮잠 자기 딱 좋아요.', 'snake|……저 돌은 우리 자리로 해도 돼? 라고 키츠가 물었어. 나도 묻고 싶었어.']],
      [100, '같은 저택', '스네이크가 여기는 집 같다고 했다. 뱀들이 아니라 자기가 한 말이라고 했다.', ['snake|피니. 처음 왔을 때는 다들 우리를 무서워했어…… 라고 에밀리가 말했어.', P + '이젠 아무도 안 무서워해요! 메이린 씨도 에밀리한테 리본 달아 줬잖아요.', 'snake|……응. 여긴 집 같아. 이건 내가 말한 거야.']]],
    edward: [
      [20, '검술 연습', '에드워드 님이 잔디에서 검술 연습을 했다. 화단 쪽으로는 안 휘두르기로 했다.', ['edward|정원사! 연습할 데가 마땅치 않은데, 저쪽 잔디 써도 되겠지?', P + '네! 근데 화단 쪽으로는 휘두르지 마세요. 장미 다 잘려요!', 'edward|흥, 내 검은 그렇게 엉망이 아니야. ……그래도 조심은 할게.']],
      [100, '리지의 정원', '에드워드 님이 리지를 그렇게 웃게 하는 정원은 처음 봤다며 고맙다고 했다.', ['edward|정원사. 리지가 너희 정원 얘기만 해. 우리 저택 정원보다 예쁘다나.', P + '헤헤, 엘리자베스 님이 장미를 좋아하시니까 많이 심었어요!', 'edward|……인정하지. 리지를 그렇게 웃게 하는 정원은 처음 봤어. 고맙다, 피니안.']]],
    lizzy: [
      [20, '리본 단 화분', '엘리자베스 님이 화분에 분홍 리본을 달아 도련님 창가에 두었다.', ['lizzy|피니! 이 화분에 리본 달아도 돼? 그럼 훨씬 귀여워질 거야!', P + '달아도 돼요! 분홍 리본이면 장미랑 잘 어울려요.', 'lizzy|그치? 시엘 방 창가에 둘 거야. 시엘이 싫다고 해도!']],
      [100, '정원의 무도회', '언젠가 정원에서 무도회를 열면 정원 전체에 꽃을 피우기로 엘리자베스 님과 약속했다.', ['lizzy|피니! 언젠가 이 정원에서 무도회 하고 싶어. 꽃 사이에서 춤추는 거야!', P + '그럼 그날은 정원 전체에 꽃 피워 놓을게요! 약속해요!', 'lizzy|정말? 피니가 약속하면 꼭 지켜질 것 같아. 고마워, 피니!']]],
    frances: [
      [20, '곧은 줄', '후작부인께서 화단 줄이 곧다고 칭찬하셨다.', ['frances|정원사. 이 화단의 줄은 누가 맞췄지?', P + '제가요! ……삐뚤어졌어요?', 'frances|아니. 곧다. 곧은 것은 칭찬받아야 한다. 계속 그렇게 해라.']],
      [100, '미드포드의 초대', '후작부인께서 미드포드 저택 정원을 봐 달라고 하셨다.', ['frances|정원사. 우리 저택 정원도 한번 봐 주겠나. 그쪽 정원사가 손을 놓았다.', P + '저요? 제가 가도 돼요?', 'frances|팬텀하이브의 정원을 이렇게 만든 손이다. 다른 누구를 부르겠나. ……백작에게는 내가 말해 두지.']]],
    soma: [
      [20, '왕자의 산책', '소마 님께 정원 꽃 이름을 알려 드렸다. 아그니 씨한테 알려 줄 거라고 하셨다.', ['soma|피니! 정원 구경시켜 줘! 아그니가 이 꽃 이름을 하나도 몰라서 내가 알려 줘야 해!', P + '그럼 이건 장미, 저건 제비꽃이에요. 왕자님 나라에도 이런 꽃 있어요?', 'soma|있지! 근데 이렇게 줄 맞춰 심은 건 처음 봐. 피니 대단하다!']],
      [100, '친구의 정원', '소마 님이 나를 친구라고 하셨다. 벵골에 이런 정원을 만들 거라고 한다.', ['soma|피니. 나 벵골에 돌아가면 이런 정원 만들 거야. 너 같은 정원사도 찾을 거고.', P + '헤헤, 그럼 제가 씨앗 잔뜩 싸 드릴게요!', 'soma|씨앗 말고 너도 오면 좋겠는데! ……농담이야. 시엘이 화낼 테니까. 그래도 너는 내 친구야, 피니.']]],
    agni: [
      [20, '정원의 기도', '아그니 씨가 흙을 살피는 내 손도 하나의 기도라고 했다.', ['agni|피니안 님, 아침마다 밭에 손을 대고 계시더군요. 기도하시는 것입니까?', P + '기도요? 아니요, 흙이 얼마나 젖었나 보는 거예요!', 'agni|그렇군요. 그것도 하나의 기도입니다. 정성이 담긴 손은 언제나 그렇습니다.']],
      [100, '같은 손', '아그니 씨가 이 저택에서 나라는 벗을 얻어 감사하다고 했다.', ['agni|피니안 님, 기르는 손과 만드는 손은 서로를 닮아 간다고 합니다.', P + '그럼 아그니 씨랑 저도 닮아 가는 거예요?', 'agni|그렇습니다. 이 저택에서 그런 벗을 얻은 것을 감사히 여깁니다, 피니안 님.']]],
    phipps: [
      [20, '가위 손질', '핍스 씨가 내 가위를 숫돌에 갈아 주었다. 도구는 손의 일부라고 했다.', ['phipps|소년. 그 가위, 날이 상했다. 이리 줘 봐라.', P + '아, 가지 자르다가 돌을 쳤어요…….', 'phipps|……됐다. 숫돌에 몇 번 갈았다. 도구는 손의 일부다, 소년.']],
      [100, '폐하의 꽃다발', '여왕 폐하께서 내가 묶은 꽃다발을 기억하고 계셨다고 한다.', ['phipps|소년. 폐하께서 지난번 꽃다발을 기억하고 계셨다.', P + '진짜요? 제가 묶은 거요?', 'phipps|그래. ……다음에 궁에 갈 일이 있으면 또 부탁하지. 소년의 꽃이면 된다.']]],
    grey: [
      [20, '장미 한 송이', '그레이 백작이 장미를 꺾으려고 해서 가시를 떼고 잘라 드렸다.', ['grey|어이, 정원사 군~ 이 장미 하나 꺾어 가도 돼? 백작한테 꽂아 주게~', P + '꺾지 마세요! 대신 제가 잘라 드릴게요. 가시도 떼고요.', 'grey|오, 친절하네~ 백작 얼굴 볼 만하겠어~']],
      [100, '그늘 아래 낮잠', '그레이 백작이 정원 그늘에서 낮잠을 잤다. 여기선 칼을 안 차도 되겠다고 했다.', ['grey|정원사 군~ 나 여기서 낮잠 자도 돼? 궁에선 이렇게 조용한 데가 없거든~', P + '저 나무 그늘이 제일 시원해요! 깨워 드릴까요?', 'grey|아니~ 그냥 두라고. ……여기선 칼 안 차고 있어도 되겠다 싶어서 말이야~']]],
    nina: [
      [20, '치수 재기', '니나 씨가 내 어깨 치수를 쟀다. 정원사 옷은 팔이 잘 올라가야 한다고 했다.', ['nina|피니안 군, 거기 서 봐요! 어깨 치수 좀 재게. 움직이지 마요!', P + '가, 간지러워요!', 'nina|참아요! 정원사 옷은 팔이 잘 올라가야 한다고요. 대충 만든 옷은 내 자존심이 허락 안 해요!']],
      [100, '정원 색 원단', '니나 씨가 우리 정원 색으로 원단을 물들였다. 내 옷도 한 벌 지어 준다고 했다.', ['nina|피니안 군, 이 원단 봐요. 피니안 군네 정원 색깔로 물들인 거예요.', P + '우와, 장미색이랑 잎사귀색이에요!', 'nina|그렇죠? 이번 철 옷은 이걸로 갈 거예요. 영감을 준 값으로 피니안 군 것도 한 벌 지어 줄게요.']]],
    lau: [
      [20, '정체 모를 씨앗', '라우 씨가 정체 모를 씨앗을 줬다. 안 나면 없던 일로 하자고 했다.', ['lau|정원사 군, 이 씨앗 좀 심어 볼래? 뭔지는 나도 몰라~', P + '모르는 씨앗이요? 일단 심어 볼게요! 싹 나면 알려 드릴게요.', 'lau|응응, 나면 말해 줘. 안 나면…… 없던 일로 하자~']],
      [100, '찻잎 한 봉지', '라우 씨가 이번엔 진짜 귀한 차라며 찻잎을 줬다.', ['lau|정원사 군, 이건 정말 귀한 차야. ……이번엔 진짜라고~', P + '이번엔 보리차 맛 아니에요?', 'lau|하하, 마셔 보면 알 거야. 백작네 정원사한테 주는 거니까 제일 좋은 걸로 골랐단 말야.']]],
  };
  const REWARD = { 20: { gold: 48 }, 100: { gold: 480, items: { old_coin: 1 } } };
  const done = s => { const c = ensure(s); if (!c.heartEv || typeof c.heartEv !== 'object') c.heartEv = {}; return c.heartEv; };
  G.extend({ scenes(s, npc) {
    const list = EV[npc]; if (!list) return [];
    const d = done(s), r = rel(s, npc);
    const ev = list.find(([lv]) => !d[npc + lv] && r >= lv); if (!ev) return [];
    const [lv, title, memory, lines] = ev;
    return [{ title: `친밀도 이야기 · ${title}`, start: () => {
      if (done(s)[npc + lv]) return ok('', { lines: [] });
      done(s)[npc + lv] = s.day;
      const got = grant ? grant(s, REWARD[lv]) : '';
      remember(s, title, memory); F.save(s);
      return ok(`친밀도 ${lv} 이야기 「${title}」${got ? ' · ' + got : ''}`, { lines, sceneTitle: title });
    } }];
  } });
  G.HEART_EVENTS = EV;
})();

/* ================= 정원 꾸미기 ================= */
// 장식을 사서(한 번 사면 계속 가짐) 뒤뜰에 놓고 치운다. 그림·부딪힘은 지도의 바깥 물건(solids)을 그대로 본떠 쓴다.
// 저장: ensure(s).deco = { owned: {종류: 개수}, placed: [[종류, x, y], ...] } (x·y는 칸 단위, 발밑 가운데)
(() => {
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G) return;
  const { num, ok, fail, ensure, josa } = G._;
  const CATALOG = [
    ['lamp', '가스등', 400, '밤에 불이 켜집니다.'], ['birdbath', '새 물통', 350, '돌로 된 작은 물통입니다.'],
    ['gardenBench', '정원 벤치', 600, '쉬어 가기 좋은 나무 벤치입니다.'], ['pennant', '문장 깃발', 700, '팬텀하이브 문장 깃발입니다.'],
    ['teaTable', '티 테이블', 800, '정원에서 차를 마시는 탁자입니다.'], ['griffin', '그리핀 석상', 1500, '앞뜰에 있는 것과 같은 그리핀 석상입니다.'],
  ];
  const INFO = Object.fromEntries(CATALOG.map(c => [c[0], c]));
  const TEMPLATE = {};
  for (const [id, m] of Object.entries(F.MAPS)) if (!m.interior) for (const o of m.solids || []) if (INFO[o.kind] && !TEMPLATE[o.kind]) TEMPLATE[o.kind] = JSON.parse(JSON.stringify(o));
  const st = s => { const c = ensure(s); if (!c.deco || typeof c.deco !== 'object') c.deco = {}; const d = c.deco;
    if (!d.owned || typeof d.owned !== 'object') d.owned = {}; if (!Array.isArray(d.placed)) d.placed = [];
    d.placed = d.placed.filter(p => Array.isArray(p) && INFO[p[0]] && TEMPLATE[p[0]] && Number.isFinite(+p[1]) && Number.isFinite(+p[2])); return d; };
  const placedOf = (s, k) => st(s).placed.filter(p => p[0] === k).length;
  // 발밑 가운데(x, y)에 놓인 물건의 solid를 만든다.
  function solidAt(kind, x, y) {
    const t = TEMPLATE[kind]; if (!t) return null;
    const c = JSON.parse(JSON.stringify(t)), base = c.outdoorBase || c;
    const dx = x - (base.x + base.w / 2), dy = y - (base.y + base.h);
    c.x += dx; c.y += dy; if (c.outdoorBase) { c.outdoorBase.x += dx; c.outdoorBase.y += dy; }
    c.playerDeco = true; return c;
  }
  const garden = () => F.MAPS.garden;
  function sync(s) {
    const m = garden(); if (!m) return;
    m.solids = m.solids.filter(o => !o.playerDeco);
    for (const [k, x, y] of st(s).placed) { const o = solidAt(k, +x, +y); if (o) m.solids.push(o); }
  }
  const boxOf = o => o.outdoorBase || o;
  const hit = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
  // 놓을 수 있는지: 지도 안, 다른 물건·밭·출입구·조사 지점과 겹치지 않고, 놓은 뒤에도 모든 조사 지점과 출입구에 걸어갈 수 있어야 한다.
  function check(s, kind, x, y) {
    const m = garden(), o = solidAt(kind, x, y); if (!m || !o) return '놓을 수 없는 물건입니다.';
    const b = boxOf(o);
    if (b.x < 1 || b.y < 1 || b.x + b.w > m.w - 1 || b.y + b.h > m.h - 1) return '정원 밖입니다.';
    if (m.solids.some(q => hit(b, boxOf(q), .05))) return '다른 물건과 겹칩니다.';
    if (F.activePlots(s).some(p => !p.greenhouse && hit(b, { x: p.x, y: p.y, w: 1, h: 1 }, .1))) return '밭 위에는 놓을 수 없습니다.';
    if ((m.portals || []).some(p => hit(b, p, .3))) return '출입구를 막습니다.';
    if ((m.objects || []).some(q => !q.live && Number.isFinite(q.x) && Math.hypot(q.x - (b.x + b.w / 2), q.y - (b.y + b.h / 2)) < .9)) return '조사하는 곳을 가립니다.';
    if (Math.hypot(s.player.x / F.TILE - (b.x + b.w / 2), s.player.y / F.TILE - (b.y + b.h / 2)) < .8) return '피니안이 서 있는 자리입니다.';
    // 길 검사: 잠깐 놓아 보고 반 칸 단위로 걸어서 닿는지 본다.
    m.solids.push(o);
    try { if (!reachAll(s, m)) return '길을 막습니다.'; } finally { m.solids.pop(); }
    return '';
  }
  function reachAll(s, m) {
    const T = F.TILE, step = .5, W = Math.ceil(m.w / step), H = Math.ceil(m.h / step), seen = new Uint8Array(W * H);
    const ok = (i, j) => i >= 0 && j >= 0 && i < W && j < H && F.canStand('garden', (i + .5) * step * T, (j + .5) * step * T, 10);
    let si = Math.floor(s.player.x / T / step), sj = Math.floor(s.player.y / T / step);
    if (!ok(si, sj)) { const start = F.newGame(); si = Math.floor(start.player.x / T / step); sj = Math.floor(start.player.y / T / step); }
    const q = [[si, sj]]; seen[sj * W + si] = 1;
    while (q.length) { const [i, j] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + a, nj = j + b; if (ok(ni, nj) && !seen[nj * W + ni]) { seen[nj * W + ni] = 1; q.push([ni, nj]); } } }
    const near = (x, y) => { const ci = Math.floor(x / step), cj = Math.floor(y / step);
      for (let r = 0; r <= 3; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const i = ci + a, j = cj + b; if (i >= 0 && j >= 0 && i < W && j < H && seen[j * W + i]) return true; } return false; };
    const targets = [...(m.objects || []).filter(o => !o.live && Number.isFinite(o.x)).map(o => [o.x, o.y]), ...(m.portals || []).map(p => [p.x + p.w / 2, p.y + p.h / 2])];
    return targets.every(([x, y]) => near(x, y));
  }
  function buy(s, kind) {
    const c = INFO[kind]; if (!c) return fail('없는 장식입니다.');
    if (num(s.gold) < c[2]) return fail('예산이 모자랍니다.');
    s.gold -= c[2]; const d = st(s); d.owned[kind] = num(d.owned[kind]) + 1; F.save(s);
    return ok(`${c[1]}${josa(c[1], '을', '를')} 샀습니다. 정원에 놓을 수 있습니다.`);
  }
  function put(s, kind, x, y) {
    const c = INFO[kind], d = st(s); if (!c) return fail('없는 장식입니다.');
    if (s.mapId !== 'garden') return fail('뒤뜰 정원에서만 꾸밀 수 있습니다.');
    if (placedOf(s, kind) >= num(d.owned[kind])) return fail(`놓을 ${c[1]}${josa(c[1], '이', '가')} 없습니다. 먼저 사세요.`);
    x = Math.round(x * 20) / 20; y = Math.round(y * 20) / 20;
    const why = check(s, kind, x, y); if (why) return fail(why);
    d.placed.push([kind, x, y]); sync(s); F.save(s); return ok(`${c[1]}${josa(c[1], '을', '를')} 놓았습니다.`);
  }
  // 칸 좌표 가까이에 놓인 장식을 치운다(가진 개수는 그대로라 다시 놓을 수 있다).
  function take(s, x, y) {
    const d = st(s); let best = -1, dist = 1.2;
    d.placed.forEach(([k, px, py], i) => { const r = Math.hypot(px - x, py - .3 - y); if (r < dist) { dist = r; best = i; } });
    if (best < 0) return fail('치울 장식이 없습니다. 내가 놓은 장식 위를 누르세요.');
    const [k] = d.placed.splice(best, 1)[0]; sync(s); F.save(s);
    return ok(`${INFO[k][1]}${josa(INFO[k][1], '을', '를')} 치웠습니다.`);
  }
  G.gardenDeco = { CATALOG, TEMPLATE, st, sync, check, buy, put, take, solidAt, boxOf, placedOf };
})();
