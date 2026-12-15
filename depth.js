// 깊이 더하기: 숙련 특기, 음식 효과, 찻잎 점(오늘의 운), 편지, 업적.
// 모든 진행은 s.content 아래(perks, buff, mail, feats)에 둔다. 다른 파일보다 뒤에 불러야 한다.
(() => {
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G) return;
  const { I, num, rec, ok, fail, ensure, josa, hash, esc, season, count } = G._;
  const SKILL_NAME = { farming: '농사', foraging: '채집', fishing: '낚시', cooking: '요리', combat: '전투' };

  /* ================= 1. 숙련 특기 ================= */
  // 숙련 5, 8에서 둘 중 하나를 고른다. 한 번 고르면 바꿀 수 없다.
  // (숙련 3은 수확 13번이면 닿아서 너무 일렀다. 5는 수확 약 50번, 8은 약 150번이다.)
  const PERKS = {
    farming: [
      [5, ['bounty', '덤 수확', '수확할 때 15% 확률로 하나를 더 얻습니다.'], ['eye', '좋은 눈', '수확한 작물이 10% 확률로 특상품이 됩니다.']],
      [8, ['strong', '괴력 농법', '괭이질과 물 주기의 기력 소모가 1 줄어듭니다.'], ['plenty', '풍년', '수확할 때 20% 확률로 하나를 더 얻습니다. 덤 수확과 따로 셉니다.']]],
    foraging: [
      [5, ['hands', '꼼꼼한 손', '채집할 때마다 하나를 더 얻습니다.'], ['friend', '숲 친구', '채집할 때 30% 확률로 제철 채집물을 하나 더 찾습니다.']],
      [8, ['angler', '낚시 감각', '물고기를 낚을 때 25% 확률로 한 마리를 더 얻습니다.'], ['stride', '가벼운 걸음', '걸음이 항상 10% 빨라지고, 채집에 기력이 들지 않습니다.']]],
    cooking: [
      [5, ['generous', '넉넉한 손', '요리할 때 20% 확률로 한 접시가 더 나옵니다.'], ['hearty', '든든한 맛', '음식의 체력·기력 회복량이 30% 늘어납니다.']],
      [8, ['linger', '맛의 여운', '음식 효과가 두 배로 세집니다.'], ['thrift', '알뜰 주방', '요리에 기력이 들지 않습니다.']]],
    combat: [
      [5, ['body', '단단한 몸', '최대 체력이 30 늘어납니다.'], ['fist', '센 주먹', '공격력이 6 늘어납니다.']],
      [8, ['vigor', '넘치는 기운', '최대 기력이 30 늘어납니다.'], ['iron', '무쇠 주먹', '공격력이 10 늘어납니다.']]],
  };
  const has = (s, id) => !!ensure(s).perks?.[id];
  function pickPerk(s, skill, tier, id) {
    const c = ensure(s), row = PERKS[skill]?.find(r => String(r[0]) === String(tier)), choice = row?.slice(1).find(p => p[0] === id);
    if (!row || !choice) return fail('고를 수 없습니다.');
    if (num(s.skills?.[skill]) < row[0]) return fail(`${SKILL_NAME[skill]} 숙련 ${row[0]}이 필요합니다.`);
    if (row.slice(1).some(p => c.perks[p[0]])) return fail('이미 골랐습니다.');
    c.perks[id] = s.day; const p = s.player;
    if (id === 'body') { p.maxHp += 30; p.hp += 30; } if (id === 'vigor') { p.maxRp += 30; p.rp += 30; }
    if (id === 'fist') p.attack = num(p.attack, 25) + 6; if (id === 'iron') p.attack = num(p.attack, 25) + 10;
    F.save(s);
    return ok(`특기 「${choice[1]}」${josa(choice[1], '을', '를')} 익혔습니다.`, { tab: 'skills' });
  }
  function perkPanel(s) {
    const c = ensure(s);
    return `<div class="fp-traits">${Object.entries(PERKS).map(([skill,rows])=>
      `<section data-leaf-body="${skill}" ${skill==='farming'?'':'hidden'}><div class="fp-row"><h3>${SKILL_NAME[skill]} 특기</h3><small>${G.skillEffect?.(s,skill)||''}</small></div>${rows.map(([lv,a,b])=>{
        const chosen=[a,b].find(p=>c.perks[p[0]]),open=num(s.skills?.[skill])>=lv;
        const card=p=>`<button class="${chosen===p?'picked':''}" ${!open||chosen?'disabled':''} data-content="perk:${skill}:${lv}:${p[0]}"><b>${chosen===p?'✓ ':''}${p[1]}</b><small>${p[2]}</small></button>`;
        return `<article class="${open&&!chosen?'ready':''}"><header>Lv. ${lv}<small>${chosen?'습득':open?'택 1':'잠김'}</small></header>${card(a)}${card(b)}</article>`;
      }).join('')}</section>`).join('')}</div>`;
  }

  /* ================= 2. 오늘의 운 (타나카의 찻잎 점) ================= */
  const LUCK = [[-.04, '호호호. 찻잎이 가라앉았습니다. 오늘은 욕심내지 않는 편이 좋겠습니다.'], [-.02, '호호호. 찻잎이 조금 흩어졌습니다. 차분히 일하면 됩니다.'], [0, '호호호. 찻잎이 고르게 떴습니다. 평소 같은 하루입니다.'], [.03, '호호호. 찻잎이 한쪽으로 모였습니다. 좋은 일이 있을 듯합니다.'], [.06, '호호호. 찻잎이 똑바로 섰습니다. 오늘은 운이 아주 좋습니다.']];
  // 찻잎 점은 저장마다 다르게 나온다(예전에는 날짜만으로 정해져 누구나 이틀째 운이 나빴다). 하루 안에서는 바뀌지 않는다.
  const luckSeed = s => { const c = s?.content; if (!c) return 0; if (!Number.isFinite(c.luckSeed)) c.luckSeed = Math.floor(Math.random() * 1e9); return c.luckSeed; };
  const luckToday = s => s?.content?.luckStar === s.day ? LUCK[4] : LUCK[[0, 1, 1, 2, 2, 2, 2, 3, 3, 4][hash(s.day, 'tea-leaf', luckSeed(s)) % 10]]; // 별똥별이 떨어진 다음 날은 운이 가장 좋다
  const roll = (s, key, chance) => (hash(s.day, s.minutes, key, s.stats?.harvested, s.stats?.gathered, s.stats?.cooked) % 1000) / 1000 < chance + luckToday(s)[0] + buffValue(s, 'luck');

  /* ================= 3. 음식 효과 ================= */
  // 먹은 날 잠들 때까지 이어진다. 한 번에 하나만(새로 먹은 것이 덮어쓴다).
  const BUFFS = {
    speed: ['가벼운 발', '걸음이 15% 빨라집니다', ['tea', 'rose_tea', 'chai', 'rosewater']],
    power: ['불끈', '공격력이 8 늘어납니다', ['lunch', 'curry', 'curry_bun', 'winter_stew', 'grilled_fish', 'fish_pie']],
    luck: ['달콤한 운', '덤 수확과 특상품 운이 좋아집니다', ['jam', 'white_tart', 'carrot_cake', 'apple_pie', 'blueberry_jam']],
    calm: ['든든한 속', '밭일의 기력 소모가 1 줄어듭니다', ['soup', 'pumpkin_soup', 'baked_sweet_potato', 'bread']],
  };
  const buffOf = id => Object.entries(BUFFS).find(([, b]) => b[2].includes(id))?.[0] || null;
  const buffNow = s => { const b = ensure(s).buff; return b && b.day === s.day && BUFFS[b.kind] ? b.kind : null; };
  function buffValue(s, kind) {
    const stride = kind === 'speed' && s && has(s, 'stride') ? 1.1 : 1;
    if (!s || buffNow(s) !== kind) return kind === 'speed' ? stride : 0;
    const twice = has(s, 'linger') ? 2 : 1;
    return kind === 'speed' ? (1 + .15 * twice) * stride : kind === 'power' ? 8 * twice : kind === 'luck' ? .08 * twice : twice;
  }
  // HUD에 붙이는 작은 표시: 오늘의 운과 음식 효과.
  function statusChips(s) {
    const luck = luckToday(s)[0], kind = buffNow(s), unread = ensure(s).mail.filter(m => !m.read).length;
    return `${luck ? `<span class="chip ${luck > 0 ? 'good' : 'low'}" title="타나카의 찻잎 점">${luck > 0 ? '운 좋음' : '운 낮음'}</span>` : ''}${kind ? `<span class="chip buff" title="${BUFFS[kind][1]}">${BUFFS[kind][0]}</span>` : ''}${unread ? `<span class="chip mail" title="일지의 기록에서 읽을 수 있습니다">편지 ${unread}</span>` : ''}`;
  }

  /* ================= 4. 편지 ================= */
  const rel = (s, id) => num(s.relationships?.[id]), grel = (s, id) => num(ensure(s).guests?.[id]?.rel);
  const LETTERS = [
    { id: 'seb_first', from: '세바스찬', title: '첫 납품 장부', when: s => !!s.quests?.firstHarvest, gift: { turnip_seed: 5 },
      body: '피니, 첫 납품 장부를 정리했습니다. 수고한 몫으로 순무 씨앗을 조금 넣어 둡니다. 물은 해가 높아지기 전에 주는 편이 좋습니다.' },
    { id: 'bard_soup', from: '바르도', title: '남은 빵', when: s => rel(s, 'bard') >= 20, gift: { bread: 2 },
      body: '피니, 네 채소로 끓인 수프가 인기였어. 빵은 네 몫으로 두 개 남겨 뒀어. 굳기 전에 먹어.' },
    { id: 'meyrin_seed', from: '메이린', title: '린넨실에서 찾은 것', when: s => rel(s, 'meyrin') >= 20, gift: { rose_seed: 2 },
      body: '피니! 지난번에 도와주신 덕분에 린넨을 한 장도 안 떨어뜨렸습니다요. 서랍에서 장미 씨앗을 찾아서 넣어 둡니다요!' },
    { id: 'tanaka_tea', from: '타나카', title: '좋은 찻잎', when: s => rel(s, 'tanaka') >= 20, gift: { tea: 2 },
      body: '호호호. 좋은 찻잎이 들어와서 조금 나눕니다. 일하다가 쉴 때 드시지요.' },
    { id: 'ciel_budget', from: '시엘', title: '지난주 장부', when: s => rel(s, 'ciel') >= 20, gold: 300,
      body: '지난주 장부를 봤어. 잘했어, 피니. 예산을 조금 더 넣어 뒀으니 확인해 봐.' },
    { id: 'lizzy_violet', from: '엘리자베스', title: '꽃 답례', when: s => grel(s, 'lizzy') >= 12, gift: { violet: 2 },
      body: '피니! 지난번 꽃 정말 고마웠어! 시엘 방에도 하나 꽂아 뒀어. 답례로 제비꽃을 보낼게. 귀여운 화단으로 만들어 줘!' },
    { id: 'soma_bun', from: '소마', title: '왕자의 하사품', when: s => grel(s, 'soma') >= 12, gift: { curry_bun: 1 },
      body: '피니! 벵골 향신료로 만든 카레빵이야! 맛있게 먹어! ……사실 아그니가 만들었어.' },
    { id: 'tanaka_book', from: '타나카', title: '두꺼워진 도감', when: s => count(s) >= 20, gift: { fertilizer: 3 },
      body: '호호호. 피니 군의 도감이 꽤 두꺼워졌군요. 옛 정원사가 쓰던 퇴비를 조금 드리지요.' },
    { id: 'ciel_ending', from: '시엘', title: '가든파티 건', when: s => !!ensure(s).saga?.ended, gold: 1000,
      body: '가든파티 건은 끝났어. 인증서는 서재에 걸어 뒀다. 상여금을 보냈으니 밭에 쓰도록 해.' },
  ];
  // 계절이 바뀌는 날마다 세바스찬이 보내는 편지(해마다 계절마다 한 통).
  const seasonLetter = s => { const d = season(s); return { id: `seb_season_${d.year}_${d.index}`, from: '세바스찬', title: `${d.name}의 밭`, gold: 72,
    body: `피니, 계절이 ${d.name}${josa(d.name, '으로', '로')} 바뀌었습니다. 달력에서 이번 계절의 작물을 확인해 두세요. 새 씨앗 값에 보태십시오.` }; };
  const letterById = (s, id) => LETTERS.find(l => l.id === id) || (id.startsWith('seb_season_') ? (() => { const [y, i] = id.slice(11).split('_').map(Number), n = ['봄', '여름', '가을', '겨울'][i] || '새 계절'; return { id, from: '세바스찬', title: `${n}의 밭`, gold: 72, body: `피니, 계절이 ${n}${josa(n, '으로', '로')} 바뀌었습니다. 달력에서 이번 계절의 작물을 확인해 두세요. 새 씨앗 값에 보태십시오.` }; })() : null);
  function deliver(s) {
    const c = ensure(s), got = [];
    const push = l => { if (!c.mail.some(m => m.id === l.id)) { c.mail.unshift({ id: l.id, day: s.day, read: false, claimed: false }); got.push(l); } };
    for (const l of LETTERS) if (l.when(s) && (!l.gift || Object.keys(l.gift).every(k => I[k]))) push(l);
    const d = season(s); if (d.day === 1 && s.day > 1) push(seasonLetter(s));
    return got;
  }
  // 내용이 그때그때 정해지는 편지(예: 연말 결산)는 글을 함께 저장한다.
  function sendLetter(s, l) { const c = ensure(s); if (c.mail.some(m => m.id === l.id)) return false; c.mail.unshift({ id: l.id, day: s.day, read: false, claimed: false, data: { from: l.from, title: l.title, body: l.body, gold: l.gold || 0, gift: l.gift || null } }); return true; }
  function mailAct(s, a, id) {
    const c = ensure(s), m = c.mail.find(x => x.id === id), l = m && (m.data || letterById(s, m.id));
    if (!m || !l) return fail('편지를 찾지 못했습니다.');
    if (a === 'read') { m.read = true; F.save(s); return ok('', { tab: 'mail' }); }
    if (a === 'claim') {
      if (m.claimed) return fail('이미 받았습니다.');
      if (l.gift) for (const [k, n] of Object.entries(l.gift)) if (F.roomFor && F.roomFor(s, k) < n) return fail('가방이 가득 찼습니다.');
      if (l.gift) for (const [k, n] of Object.entries(l.gift)) F.addItem(s, k, n);
      if (l.gold) s.gold += l.gold;
      m.claimed = true; m.read = true; F.save(s);
      const what = [l.gold ? `${coin(l.gold)}` : '', ...Object.entries(l.gift || {}).map(([k, n]) => `${I[k].name} ${n}개`)].filter(Boolean).join(', ');
      return ok(`${l.from}의 편지에 든 것을 받았습니다 · ${what}`, { tab: 'mail' });
    }
    return fail('할 수 없습니다.');
  }
  function mailTab(s, icon=()=>'') {
    const letters=ensure(s).mail.map(m=>({m,l:m.data||letterById(s,m.id)})).filter(x=>x.l);
    const unread=letters.filter(({m})=>!m.read).length;
    const inbox=[],pages=[];
    for(const {m,l} of letters){
      const active=!pages.length, id=esc(String(m.id)), date=F.getSeason({day:m.day||1});
      const gift=[l.gold?coin(l.gold):'',...Object.entries(l.gift||{}).map(([k,n])=>`${icon(k)}${esc(I[k]?.name||k)} × ${n}`)].filter(Boolean).join(' · ');
      inbox.push(`<button data-leaf-tab="${id}" aria-pressed="${active}"><b>${!m.read?'<i class="fp-dot"></i>':''}${esc(l.title)}</b><small>${esc(l.from)} · ${date.name} ${date.day}일</small></button>`);
      pages.push(`<article data-leaf-body="${id}" ${active?'':'hidden'}><header><small>${date.year}년 ${date.name} ${date.day}일</small><h3>${esc(l.title)}</h3><i class="fp-stamp"></i></header>
        <p>${esc(l.body)}</p><div class="fp-from">${esc(l.from)}</div>
        ${gift?`<footer><span>${gift}</span><button class="fp-btn" data-content="mail:claim:${id}" ${m.claimed?'disabled':''}>${m.claimed?'받음':'받기'}</button></footer>`
          :m.read?'':`<footer><button class="fp-btn" data-content="mail:read:${id}">읽음</button></footer>`}</article>`);
    }
    return `<div class="fp fp-mail" data-folio><nav><h3>편지함 <small>새 편지 ${unread}</small></h3>${inbox.join('')}</nav><div>${pages.join('')||'<article class="fp-empty"><i class="fp-stamp"></i>아직 도착한 편지가 없습니다.</article>'}</div></div>`;
  }

  /* ================= 5. 업적 ================= */
  const fishTotal = s => Object.values(ensure(s).fishLog || {}).reduce((a, b) => a + num(b), 0);
  // [id, 칭호, 조건 글, 현재 값, 목표, 보상 {아이템:개수}, 최대 기력 보상]
  // 첫 주에 절반이 풀리지 않도록 목표를 높게 잡는다. 가장 쉬운 것도 한 계절의 절반쯤은 걸린다.
  const FEATS = [
    ['harvest50', '첫 수레', '작물 150개 수확', s => num(s.stats.harvested), 150, { fertilizer: 10 }], ['harvest300', '밭의 주인', '작물 600개 수확', s => num(s.stats.harvested), 600, { sprinkler: 2 }],
    ['water200', '물뿌리개 장인', '물 주기 500번', s => num(s.stats.watered), 500, { sprinkler: 1 }],
    ['cook20', '주방 보조', '요리 40번', s => num(s.stats.cooked), 40, { butter: 3, flour: 5 }], ['gather60', '숲을 아는 손', '채집 200번', s => num(s.stats.gathered), 200, { honey: 2 }],
    ['fish20', '연못의 단골', '물고기 50마리', fishTotal, 50, { smoked_fish: 3 }],
    ['guard10', '저택의 방패', '침입자 30명 제압', s => num(s.stats.enemiesDefeated), 30, { iron: 10 }], ['guard40', '괴력의 정원사', '침입자 100명 제압', s => num(s.stats.enemiesDefeated), 100, { shade_silk: 4 }],
    ['earn5k', '장부에 남는 이름', `출하 수익 ${window.coin(30000)}`, s => num(s.stats.earned), 30000, { white_strawberry_seed: 6 }], ['earn30k', '팬텀 사의 효자 상품', `출하 수익 ${window.coin(150000)}`, s => num(s.stats.earned), 150000, { kunlun_peach_seed: 3 }],
    ['book30', '두꺼운 도감', '도감 40종 기록', s => count(s), 40, { fertilizer: 15 }],
    ['friends', '저택의 식구', '저택 다섯 사람 모두 친밀도 40', s => Math.min(...['sebastian', 'bard', 'meyrin', 'tanaka', 'ciel'].map(id => rel(s, id))), 40, { rose_tea: 3 }],
    ['rooms20', '저택을 누비는 발', '방에서 하는 일 60번', s => num(ensure(s).roomCount), 60, { lunch: 2 }],
    ['perks4', '다재다능', '숙련 특기 6개 익히기', s => Object.keys(ensure(s).perks).length, 6, { amber: 1 }],
    // ── 추가 업적 ──
    ['till100', '흙투성이 장화', '밭 갈기 300번', s => num(s.stats.tilled), 300, { fertilizer: 10 }],
    ['plant100', '씨앗 주머니가 가벼워', '씨앗 300번 심기', s => num(s.stats.planted), 300, { strawberry_seed: 6 }], ['plant500', '온 정원이 밭', '씨앗 1,000번 심기', s => num(s.stats.planted), 1000, { blue_rose_seed: 3 }],
    ['water1000', '비구름 피니안', '물 주기 2,500번', s => num(s.stats.watered), 2500, { sprinkler: 3 }],
    ['harvest1000', '수레가 모자라', '작물 2,000개 수확', s => num(s.stats.harvested), 2000, { black_rose_seed: 3 }, 5],
    ['cook100', '바르도보다 잘해요', '요리 200번', s => num(s.stats.cooked), 200, { truffle: 2 }],
    ['gather300', '숲의 단골', '채집 800번', s => num(s.stats.gathered), 800, { truffle: 2 }],
    ['clean100', '맨손 청소부', '잡초·돌·통나무 300개 치우기', s => num(ensure(s).debris?.cleared), 300, { timber: 20, stone: 20 }],
    ['fish5kinds', '낚시꾼의 수첩', '물고기 10종류 낚기', s => Object.values(ensure(s).fishLog || {}).filter(n => num(n) > 0).length, 10, { fish_pie: 2 }], ['fish100', '연못의 주인', '물고기 250마리', fishTotal, 250, { amber: 1 }],
    ['guard100', '여왕의 번견의 번견', '침입자 300명 제압', s => num(s.stats.enemiesDefeated), 300, { shade_silk: 8 }],
    ['maze5', '폐허 첫걸음', '옛 수도원 폐허 5층 도달', s => num(ensure(s).combat?.maze?.best), 5, { iron: 10 }], ['maze20', '폐허의 끝', '옛 수도원 폐허 20층 도달', s => num(ensure(s).combat?.maze?.best), 20, { amber: 2 }, 5],
    ['days28', '한 계절', '저택에서 28일 보내기', s => num(s.stats.daysPlayed), 28, { apple_sapling: 1 }], ['days112', '사계절', '저택에서 112일 보내기', s => num(s.stats.daysPlayed), 112, { cherry_sapling: 1 }, 5],
    ['book80', '걸어 다니는 도감', '도감 80종 기록', s => count(s), 80, { amber: 1 }],
    ['fest4', '축제의 단골', '축제 4번 참가', s => Object.keys(ensure(s).festivals || {}).length, 4, { honey: 3 }],
    ['trees6', '과수원지기', '과일나무 6그루 심기', s => (s.orchard || []).filter(t => t.tree).length, 6, { fertilizer: 20 }],
    ['animals5', '목장의 친구', '동물 5마리 기르기', s => (ensure(s).ranch?.animals || []).length, 5, { wheat: 20 }],
    ['bestfriend', '둘도 없는 사이', '누구든 한 사람과 친밀도 80', s => Math.max(0, ...Object.values(s.relationships || {}).map(v => num(v))), 80, { rose_tea: 5 }],
    ['everyone60', '팬텀하이브의 가족', '저택 여섯 사람 모두 친밀도 60', s => Math.min(...['sebastian', 'bard', 'meyrin', 'tanaka', 'ciel', 'snake'].map(id => rel(s, id))), 60, { cloth: 1 }, 5],
    ['guests5', '손님맞이 정원사', '방문 손님 다섯 명과 친밀도 20', s => Object.values(ensure(s).guests || {}).filter(g => num(g?.rel) >= 20).length, 5, { chai: 3 }],
    ['rich', '부자 정원사', `예산 ${window.coin(50000)} 모으기`, s => num(s.gold), 50000, { old_coin: 2 }],
    ['weapons3', '연장도 무기', '무기 5개 만들기', s => Object.keys(ensure(s).weapons || {}).length, 5, { iron: 15 }],
  ];
  // 목표를 올린 날(2026-12-15) 이전에 받은 업적 가운데 새 목표에 못 미치는 것은 한 번만 되돌린다.
  // 다시 이루면 보상과 함께 받는다(예전에는 보상이 없었다). 저장마다 한 번만 한다.
  function featMigrate(s) {
    const c = ensure(s); if (c.featsV >= 2) return;
    c.featsV = 2;
    for (const f of FEATS) { if (!c.feats[f[0]]) continue; let v = 0; try { v = f[3](s); } catch (_) {} if (v < f[4]) delete c.feats[f[0]]; }
    if (c.title && !c.feats[c.title]) c.title = Object.keys(c.feats)[0] || '';
  }
  const featPrize = f => [...Object.entries(f[5] || {}).filter(([id]) => F.ITEMS[id]).map(([id, n]) => `${F.ITEMS[id].name} ${n}개`), ...(f[6] ? [`최대 기력 +${f[6]}`] : [])].join(', ');
  // 새로 이룬 업적 하나를 알려 준다(한 번만). game.js가 상태가 바뀔 때마다 묻는다.
  function featNotice(s) {
    featMigrate(s);
    const c = ensure(s); if (!rec(c.featSeen)) c.featSeen = {};
    for (const f of FEATS) { if (c.feats[f[0]] || c.featSeen[f[0]]) continue; let v = 0; try { v = f[3](s); } catch (_) {} if (v >= f[4]) { c.featSeen[f[0]] = s.day; return { id: f[0], name: f[1], goal: f[2], prize: featPrize(f) }; } }
    return null;
  }
  function featAct(s, id) {
    const c = ensure(s), f = FEATS.find(x => x[0] === id); if (!f) return fail('없는 업적입니다.');
    if (c.feats[id]) return fail('이미 받았습니다.'); if (f[3](s) < f[4]) return fail('아직 이루지 못했습니다.');
    // 업적은 돈 대신 칭호와 물건을 준다. 가방에 자리가 없으면 받지 않고 그대로 둔다.
    const gifts = Object.entries(f[5] || {}).filter(([k]) => F.ITEMS[k]);
    const snap = JSON.stringify(s.inventory);
    for (const [k, n] of gifts) if (!F.addItem(s, k, n)) { s.inventory = JSON.parse(snap); return fail('가방에 자리가 모자랍니다. 비우고 다시 받으세요.'); }
    if (f[6]) { s.player.maxRp += f[6]; s.player.rp = Math.min(s.player.maxRp, s.player.rp + f[6]); }
    c.feats[id] = s.day; if (!c.title) c.title = id; F.save(s);
    return ok(`업적 「${f[1]}」 달성! 칭호와 보상(${featPrize(f)})을 받았습니다.`, { tab: 'feats' });
  }
  function titleAct(s, id) {
    const c = ensure(s), f = FEATS.find(x => x[0] === id); if (!f || !c.feats[id]) return fail('아직 얻지 못한 칭호입니다.');
    c.title = id; F.save(s); return ok(`칭호를 「${f[1]}」${josa(f[1], '으로', '로')} 바꿨습니다.`, { tab: 'feats' });
  }
  const featTitle = s => { const id = ensure(s).title, f = id && FEATS.find(x => x[0] === id); return f ? f[1] : ''; };
  function featsTab(s) {
    featMigrate(s);
    const c = ensure(s), done = FEATS.filter(f => c.feats[f[0]]).length;
    const title = featTitle(s);
    return `<p class="feat-title">수첩 칭호 <b>${title ? `「${title}」` : '아직 없음'}</b><small>업적을 이루면 칭호와 보상을 받습니다. 얻은 칭호 중 하나를 골라 달 수 있습니다.</small></p><div class="j-stats"><span><b>${done}</b>달성</span><span><b>${FEATS.length - done}</b>남음</span><span><b>${FEATS.filter(f => !c.feats[f[0]] && f[3](s) >= f[4]).length}</b>받을 수 있음</span></div>
      <div class="feat-list feat-grid">${[...FEATS].sort((a, b) => { const r = f => { let v = 0; try { v = f[3](s); } catch (_) {} return c.feats[f[0]] ? 2 : v >= f[4] ? 0 : 1; }; return r(a) - r(b); }).map(f => { const now = Math.min(f[4], Math.max(0, f[3](s))), got = !!c.feats[f[0]], ready = !got && now >= f[4];
        const display = ['earn5k', 'earn30k', 'rich'].includes(f[0]) ? window.coin : n => n.toLocaleString();
        return `<article class="${got ? 'done' : ready ? 'ready' : ''}"><header><h3><i class="feat-medal">${got ? '🏅' : ready ? '🎁' : '🔒'}</i>${f[1]}</h3><em>${got ? '달성' : `${display(now)} / ${display(f[4])}`}</em></header><small>${f[2]}</small><small class="feat-prize">보상 · ${featPrize(f)}</small><div class="journal-meter"><i style="width:${100 * now / f[4]}%"></i></div>${ready ? `<button class="small-btn" data-content="feat:${f[0]}">보상 받기</button>` : got ? (c.title === f[0] ? '<span class="feat-on">달고 있는 칭호</span>' : `<button class="small-btn" data-content="title:${f[0]}">칭호로 달기</button>`) : ''}</article>`; }).join('')}</div>`;
  }

  /* ================= 연결: 기존 동작에 특기·효과를 얹는다 ================= */
  const farm = F.farmAction;
  F.farmAction = (s, i, tool, seedId) => {
    const p = F.activePlots(s)[i], crop = p?.crop, rp = s.player.rp, harvested = num(s.stats.harvested), before = crop ? [num(s.inventory[crop]), num(s.inventory[crop + '_prime'])] : null;
    const r = farm(s, i, tool, seedId);
    if (!r.ok) return r;
    const spent = rp - s.player.rp; let extra = '';
    if (spent > 0 && ['hoe', 'water'].includes(tool) && has(s, 'strong')) s.player.rp = Math.min(rp, s.player.rp + 1);
    if (spent > 0 && ['hoe', 'water', 'seed'].includes(tool) && buffNow(s) === 'calm') s.player.rp = Math.min(rp, s.player.rp + buffValue(s, 'calm'));
    if (crop && num(s.stats.harvested) > harvested && I[crop]) {       // 수확이 일어났다
      const prime = crop + '_prime', gotPrime = num(s.inventory[prime]) > before[1];
      if (has(s, 'eye') && !gotPrime && I[prime] && num(s.inventory[crop]) > before[0] && roll(s, 'eye' + i, .10)) { F.removeItem(s, crop, 1); F.addItem(s, prime, 1); extra += ' 좋은 눈으로 특상품을 골라냈습니다.'; }
      let more = 0; if (has(s, 'bounty') && roll(s, 'bounty' + i, .15)) more++; if (has(s, 'plenty') && roll(s, 'plenty' + i, .20)) more++;
      if (more && F.addItem(s, crop, more)) extra += ` 덤으로 ${more}개를 더 거뒀습니다.`;
    }
    if (extra || s.player.rp !== rp - spent) F.save(s);
    return extra ? { ...r, text: (r.text || '') + extra } : r;
  };
  const gather = F.gather;
  F.gather = (s, objectId, mapId = s.mapId) => {
    const rp = s.player.rp, r = gather(s, objectId, mapId);
    if (!r.ok) return r;
    const obj = F.MAPS[mapId]?.objects.find(o => o.id === objectId); let extra = '';
    if (has(s, 'stride')) s.player.rp = rp;
    if (has(s, 'hands') && obj?.resource && F.addItem(s, obj.resource, 1)) extra += ' 꼼꼼한 손으로 하나를 더 챙겼습니다.';
    if (has(s, 'friend') && roll(s, 'friend' + objectId, .30)) { const pick = G._.FORAGE?.[season(s).index]?.[hash(s.day, objectId) % 2]; if (pick && I[pick] && F.addItem(s, pick, 1)) extra += ` 숲 친구 덕에 ${I[pick].name}${josa(I[pick].name, '을', '를')} 찾았습니다.`; }
    F.save(s);
    return extra ? { ...r, text: (r.text || '') + extra } : r;
  };
  const craft = F.craft;
  F.craft = (s, id) => {
    const rp = s.player.rp, r = craft(s, id);
    if (!r.ok) return r;
    let extra = ''; const out = Object.keys(F.RECIPES[id]?.output || {})[0];
    if (has(s, 'thrift')) s.player.rp = rp;
    if (has(s, 'generous') && out && roll(s, 'generous' + id, .20) && F.addItem(s, out, 1)) extra = ' 넉넉한 손으로 한 접시가 더 나왔습니다.';
    F.save(s);
    return extra ? { ...r, text: (r.text || '') + extra } : r;
  };
  const consume = F.consume;
  F.consume = (s, id) => {
    const r = consume(s, id);
    if (!r.ok) return r;
    const item = I[id], p = s.player, c = ensure(s); let extra = '';
    if (has(s, 'hearty') && item) { p.hp = Math.min(p.maxHp, p.hp + num(item.hp) * .3); p.rp = Math.min(p.maxRp, p.rp + num(item.rp) * .3); }
    const kind = buffOf(id);
    if (kind) { c.buff = { kind, day: s.day }; extra = ` ${BUFFS[kind][0]} · 오늘 하루 ${BUFFS[kind][1]}.`; }
    F.save(s);
    return extra ? { ...r, text: (r.text || '') + extra } : r;
  };

  G.extend({
    ensure(c) {
      for (const key of ['perks', 'feats']) if (!rec(c[key])) c[key] = {};
      if (!Array.isArray(c.mail)) c.mail = [];
      c.mail = c.mail.filter(m => rec(m) && typeof m.id === 'string');
      if (!rec(c.buff)) c.buff = null;
      c.roomCount = num(c.roomCount);
    },
    tabs: { mail: mailTab, feats: featsTab },
    actions: { perk: pickPerk, mail: mailAct, feat: featAct, title: titleAct },
    caught(s, fish) { if (has(s, 'angler') && roll(s, 'angler' + fish, .25) && F.addItem(s, fish, 1)) { F.save(s); return ' 낚시 감각으로 한 마리를 더 낚았습니다.'; } return ''; },
    sleep(s, notes) {
      const got = deliver(s), luck = luckToday(s);
      if (got.length) notes.push(`편지 ${got.length}통이 왔습니다 (${got.map(l => l.from).join(', ')}). 일지의 기록에서 읽을 수 있습니다.`);
      notes.push(`타나카의 찻잎 점 · ${luck[1]}`);   // 운이 보통인 날도 매일 아침 알려 준다
      F.save(s);
    },
  });
  // 방에서 하는 일을 센다(업적용).
  const action = G.action;
  G.action = (s, key, a, b, d) => { const r = action(s, key, a, b, d); if (key === 'room' && r?.ok) { ensure(s).roomCount++; F.save(s); } return r; };

  Object.assign(G, { featTitle, featNotice, featsReady: s => { try { featMigrate(s); } catch (_) {} return FEATS.filter(f => { try { return !ensure(s).feats[f[0]] && f[3](s) >= f[4]; } catch (_) { return false; } }).length; }, sendLetter, perkPanel, statusChips, buffValue, luckToday, deliverMail: deliver, PERKS, BUFFS, LETTERS, FEATS });
})();
