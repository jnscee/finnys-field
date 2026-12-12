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
