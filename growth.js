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
