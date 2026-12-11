// 오래 하는 재미: 일상 인사의 변화, 밤사이 일, 전투의 변화(정예·전리품·현상금·도둑 추적), 엔딩 뒤의 왕실 주문.
// depth.js 뒤에 불러야 한다(편지 목록에 뒤이야기 편지를 더한다).
(() => {
  const F = window.FarmModel, G = window.GardenContent, H = window.Household; if (!F || !G) return;
  const { I, C, num, rec, ok, fail, ensure, josa, hash, season, has, spend, costText } = G._;
  const ended = s => !!ensure(s).saga?.ended;
  const add = (s, id, n = 1) => !!I[id] && F.addItem(s, id, n);

  /* ================= 1. 일상 인사 ================= */
  // 계절·비·친밀도·엔딩 여부에 따라 인사가 달라진다. 하루의 시간대마다 절반쯤은 원래 인사가 나온다.
  const GREET = {
    sebastian: {
      season: ['피니, 봄에는 싹이 하루가 다르게 자랍니다. 물 주는 순서를 정해 두면 빠뜨리지 않습니다.', '피니, 한낮에는 그늘에서 잠깐 쉬십시오. 당신은 멀쩡해도 작물은 더위를 탑니다.', '피니, 가을걷이는 서두를수록 손해입니다. 다 익은 것부터 거두십시오.', '피니, 겨울 밭은 쉬게 두는 것도 일입니다. 온실 쪽은 평소대로 부탁드립니다.'],
      rain: '피니, 비가 오니 물뿌리개는 내려놓으셔도 됩니다. 대신 장화의 흙은 현관에서 털어 주십시오.',
      close: '피니, 요즘 밭이 눈에 띄게 정돈됐습니다. 도련님께서도 창밖을 보시는 일이 늘었습니다.',
      after: '피니, 왕실 납품 이후로 문의가 늘었습니다. 밭은 평소대로만 해 주시면 됩니다.' },
    bard: {
      season: ['봄나물이 나올 때지. 피니, 숲에서 뭐 보이면 주방으로 가져와라.', '한여름 주방은 지옥이다. 피니, 차갑게 먹을 만한 재료 좀 없냐?', '가을엔 뭘 넣어도 맛이 난다. 호박이든 고구마든 익는 대로 가져와.', '겨울엔 스튜지. 피니, 뿌리채소 남은 거 있으면 다 내놔 봐.'],
      rain: '비 오는 날은 화덕 불이 잘 안 붙는다. ……화염방사기는 안 쓴다니까. 아마도.',
      close: '어이 피니, 너 요즘 채소 고르는 눈이 생겼다. 요리사 다 됐네.',
      after: '여왕님 식탁에 오른 채소로 저녁을 차린다니, 나도 출세했지. 안 그러냐, 피니?' },
    meyrin: {
      season: ['봄맞이 대청소 중입니다요! 피니 씨, 창밖 화단이 보여서 자꾸 손이 멈춥니다요.', '여름 이불로 다 바꿨습니다요! 한 채는 지붕에 널려 있는데…… 어떻게 올라갔는지는 묻지 말아 주십시오.', '낙엽이 현관으로 자꾸 들어옵니다요. 피니 씨, 쓸어도 쓸어도 끝이 없습니다요!', '유리창에 성에가 껴서 닦아도 닦아도 뿌옇습니다요. ……아, 제 안경이었습니다요.'],
      rain: '비 오는 날은 빨래가 안 말라서 큰일입니다요. 복도에 널면 세바스찬 씨께 혼납니다요…….',
      close: '피니 씨가 꽃을 가져다주신 뒤로 응접실이 환해졌습니다요. 손님들도 칭찬하셨습니다요!',
      after: '여왕 폐하께 올라간 딸기를 피니 씨가 길렀다니, 저도 어깨가 으쓱합니다요!' },
    tanaka: {
      season: ['호호호. 봄볕이 좋습니다. 이런 날은 차가 더 답니다.', '호호호. 여름에는 찬물에 우린 차도 좋지요.', '호호호. 가을 정원은 색이 깊어서 보기 좋습니다.', '호호호. 겨울에는 온실이 제일 따뜻한 자리입니다.'],
      rain: '호호호. 빗소리를 들으며 마시는 차도 좋습니다.',
      close: '호호호. 피니안 씨가 온 뒤로 정원이 젊어졌습니다. 선대 때가 생각나는군요.',
      after: '호호호. 왕실에 올린 정원이라니, 오래 살고 볼 일입니다.' },
    ciel: {
      season: ['꽃가루가 날려. 창문은 네 화단 반대쪽만 열어 두라고 해.', '더워. ……밭일은 오전에 끝내. 쓰러지면 세바스찬 일이 늘어나.', '수확량 보고는 주 단위로 해. 가을엔 숫자가 커지니까.', '겨울엔 온실만 돌아가는 거지? 난방비는 장부에 따로 적어.'],
      rain: '비 오는 날까지 보고하러 온 거야? ……흙은 털고 들어와.',
      close: '네 밭 장부, 요즘은 고칠 데가 없더라. 그대로 해.',
      after: '인증서 하나 받았다고 느슨해지지 마. ……다음 분기 물량도 맡길 테니까.' },
  };
  function greeting(s, id) {
    const g = GREET[id]; if (!g || !s.quests?.firstHarvest) return null;
    if (id === 'sebastian' && Object.keys(F.QUESTS).some(q => { const st = F.getQuestStatus(s, q); return st.ready && !st.claimed; })) return null;   // 보고 안내가 먼저다
    const block = Math.floor(s.minutes / 180), pick = hash(s.day, id, block, 'greet');
    if (pick % 100 >= 55) return null;
    const pool = [g.season[season(s).index]];
    if (s.weather === 'rain') pool.push(g.rain, g.rain);
    if (num(s.relationships?.[id]) >= 30) pool.push(g.close);
    if (ended(s)) pool.push(g.after);
    return pool[(pick >> 8) % pool.length];
  }
  if (H?.hello) { const hello = H.hello; H.hello = (s, id) => greeting(s, id) || hello(s, id); }

  /* ================= 2. 밤사이 일 ================= */
  const ready = s => s.plots.map((p, i) => [p, i]).filter(([p]) => p.crop && C[p.crop] && p.growth >= C[p.crop].days && !p.boxTrial);
  function night(s, notes) {
    if (!s.quests?.firstHarvest) return;
    const c = ensure(s), r = hash(s.day, 'night') % 100;
    if (r < 5 && s.day > 14) {                                  // 작물 도둑
      const list = ready(s);
      if (!list.length) return;
      if (c.snakeGuard) { add(s, 'fiber', 2); notes.push('밤사이 누가 밭에 들었지만, 스네이크의 뱀들이 쫓아냈습니다. 덫에 쓰던 끈만 떨어져 있었습니다.'); return; }
      const [p] = list[hash(s.day, 'thief') % list.length], crop = p.crop;
      p.crop = null; p.growth = 0; p.quality = 1; c.thief = { day: s.day, crop };
      notes.push(`밤사이 누가 ${I[crop].name} 한 포기를 뽑아 갔습니다. 발자국이 뒷숲으로 이어집니다. 오늘 안에 뒷숲의 침입자를 제압하면 되찾을 수 있습니다.`);
    } else if (r < 15) {                                        // 누가 두고 간 것
      const pick = ['jam', 'tea', 'bread', 'fertilizer'].filter(k => I[k])[hash(s.day, 'gift') % 4];
      if (pick && add(s, pick)) notes.push(`현관 앞에 ${I[pick].name}${josa(I[pick].name, '이', '가')} 놓여 있었습니다. 쪽지는 없습니다.`);
    } else if (r < 23) {                                        // 밤이슬
      if (s.weather === 'rain') return; let n = 0;
      for (const p of s.plots) if (p.tilled && !p.watered) { p.watered = true; n++; }
      if (n) notes.push('밤이슬이 흠뻑 내렸습니다. 오늘 아침에는 밭에 물을 주지 않아도 됩니다.');
    } else if (r < 29) {                                        // 낙과
      if (add(s, 'apple', 2)) notes.push('밤바람에 사과 두 알이 떨어져 있었습니다. 상하기 전에 주웠습니다.');
    } else if (r < 33) {                                        // 별똥별
      c.luckStar = s.day; notes.push('새벽에 별똥별이 정원 위로 떨어졌습니다. 오늘은 운이 아주 좋을 것 같습니다.');
    } else if (r < 37 && c.cat?.adopted) {                      // 고양이의 선물
      const fish = Object.keys(I).filter(k => I[k].type === 'fish'), pick = fish[hash(s.day, 'cat') % Math.max(1, fish.length)];
      if (pick && add(s, pick)) notes.push(`${c.cat.name}${josa(c.cat.name, '이', '가')} 머리맡에 ${I[pick].name}${josa(I[pick].name, '을', '를')} 물어다 놓았습니다.`);
    }
  }

  /* ================= 3. 전투의 변화 ================= */
  // 정예: 그날그날 일부 침입자가 더 세고(★), 쓰러뜨리면 더 많이 떨어뜨린다.
  function spawnTweak(s, e) {
    if (e.boss || hash(s.day, e.id, 'elite') % 5) return;
    e.elite = true; e.hp = e.maxHp = Math.round(e.hp * 1.7); e.attack = Math.round(e.attack * 1.25); e.name = '노련한 ' + (e.name || '침입자');
  }
  const BOUNTY = 3;
  function defeated(s, e) {
    const c = ensure(s), out = [];
    if (e.elite) { const gold = 40 + hash(s.day, e.id) % 30; s.gold += gold; add(s, 'iron', 1); if (hash(s.day, e.id, 'amber') % 3 === 0 && add(s, 'amber', 1)) out.push('호박 조각을 떨어뜨렸습니다.'); out.push(`노련한 침입자 제압 · ${gold} G`); }
    else if (hash(s.day, e.id, s.stats.enemiesDefeated) % 100 < 30) { const pick = ['timber', 'stone', 'herb'].filter(k => I[k])[hash(s.day, e.id, 'drop') % 3]; if (pick && add(s, pick)) out.push(`${I[pick].name}${josa(I[pick].name, '을', '를')} 떨어뜨렸습니다.`); }
    if (c.thief?.day === s.day && !c.thief.caught && s.mapId === 'woods') {     // 작물 도둑 추적
      c.thief.caught = true; add(s, c.thief.crop, 2); out.push(`도둑맞은 ${I[c.thief.crop].name}${josa(I[c.thief.crop].name, '을', '를')} 되찾았습니다. 덤으로 하나가 더 나왔습니다.`);
    }
    if (c.patrol.day !== s.day) c.patrol = { day: s.day, n: 0, paid: false };
    c.patrol.n++;
    if (!c.patrol.paid && c.patrol.n >= BOUNTY) { c.patrol.paid = true; const pay = 90 + 10 * Math.min(6, num(s.skills?.combat)); s.gold += pay; out.push(`오늘의 순찰 완료 (${BOUNTY}명) · 세바스찬의 수당 ${pay} G`); }
    F.save(s);
    return out.join(' ');
  }

  /* ================= 4. 엔딩 뒤: 왕실 주문 ================= */
  // 주마다 특상품 주문이 한 건 온다. 세바스찬에게 건네면 문장(紋章)이 쌓이고, 3·6·10개에서 편지와 포상이 온다.
  const week = s => Math.floor((s.day - 1) / 7);
  const TIERS = [[3, '청동 문장'], [6, '은 문장'], [10, '금 문장']];
  const tierOf = n => TIERS.filter(t => n >= t[0]).length;
  function order(s) {
    const c = ensure(s), w = week(s), d = season(s);
    let crops = Object.keys(C).filter(k => I[k + '_prime'] && (!C[k].seasons || C[k].seasons.includes(d.index)));   // 계절 표시가 없는 작물은 사철 작물
    if (crops.length < 2) crops = Object.keys(C).filter(k => I[k + '_prime']);
    const a = crops[hash(w, 'royal-a') % crops.length], rest = crops.filter(k => k !== a), b = rest[hash(w, 'royal-b') % rest.length];
    const qty = 2 + Math.min(2, tierOf(c.royal.seals));
    return { week: w, cost: { [a + '_prime']: qty, [b + '_prime']: qty }, pay: 500 + 150 * tierOf(c.royal.seals) + 60 * Math.min(4, d.year - 1) };
  }
  const orderOpen = s => ended(s) && ensure(s).royal.done !== week(s);
  function royalCard(s) {
    if (!ended(s)) return '';
    const c = ensure(s), o = order(s), open = orderOpen(s), next = TIERS.find(t => c.royal.seals < t[0]);
    const rows = Object.entries(o.cost).map(([k, n]) => { const have = num(s.inventory[k]); return `<li class="${have >= n ? 'ok' : ''}"><i>${have >= n ? '✓' : ''}</i>${I[k].name} ${Math.min(have, n)}/${n}</li>`; }).join('');
    return `<article class="q-card royal ${open && has(s, o.cost) ? 'ready' : ''}"><header><h3>왕실 주문</h3><span class="q-state">${open ? `이번 주 · ${7 - (s.day - 1) % 7}일 남음` : '이번 주 납품 완료'}</span></header>
      <p>${open ? '특상품을 모아 세바스찬에게 건네세요. 주마다 한 건씩 새 주문이 옵니다.' : '다음 주에 새 주문이 옵니다.'}</p>${open ? `<ul class="q-steps">${rows}</ul>` : ''}
      <footer><span class="q-giver">세바스찬</span><div class="q-reward">${open ? `<span>${o.pay} G</span>` : ''}<span>문장 ${c.royal.seals}개${next ? ` · 다음 ${next[1]}까지 ${next[0] - c.royal.seals}개` : ' · 금 문장'}</span></div></footer></article>`;
  }
  function royalScene(s) {
    const c = ensure(s), o = order(s);
    if (!has(s, o.cost)) return fail(`${costText(o.cost)}${josa(costText(o.cost), '이', '가')} 필요합니다.`);
    spend(s, o.cost); s.gold += o.pay; c.royal.done = o.week; c.royal.seals++; F.save(s);
    const n = c.royal.seals, tier = TIERS.find(t => t[0] === n);
    return ok(`왕실 주문 납품 · ${o.pay} G · 문장 ${n}개${tier ? ` · ${tier[1]} 달성` : ''}`, { sceneTitle: '왕실 주문', lines: [
      n === 1 ? '피니, 왕실의 첫 정기 주문분입니다. ……흠잡을 데가 없군요. 마차에 싣겠습니다.' : ['피니, 이번 주 주문분을 확인했습니다. 지난주보다 알이 고르군요.', '피니, 수고하셨습니다. 왕실 주방에서 당신의 이름을 묻더군요.', '피니, 확인했습니다. 포장은 제가 하지요. 당신이 하면 상자가 부서지니까요.'][n % 3],
      ['피니안|다음 주에도 맡겨 주세요! 더 큰 걸로 기를게요!', '피니안|제 이름을요? ……팬텀하이브의 정원사라고 전해 주세요!', '피니안|상자는 살살 들면 안 부서져요! ……아마도요.'][n === 1 ? 0 : n % 3]] });
  }
  // 문장이 쌓이면 오는 편지(동봉품은 depth.js의 편지함에서 받는다).
  const seals = s => num(ensure(s).royal?.seals);
  (G.LETTERS || []).push(
    { id: 'royal_bronze', from: '찰스 핍스', title: '청동 문장', when: s => seals(s) >= 3, gold: 300,
      body: '……여왕 폐하께서 지난번 딸기를 다시 찾으셨다. 팬텀하이브의 정원사에게 청동 문장을 내린다.' },
    { id: 'royal_silver', from: '찰스 그레이', title: '은 문장', when: s => seals(s) >= 6, gold: 600,
      body: '정원사 군, 폐하의 간식 시간이 길어졌어. 네 탓이야. 은 문장을 보낸다. 다음 상자에는 내 몫의 파이도 넣어 줘.' },
    { id: 'royal_gold', from: '찰스 핍스', title: '금 문장', when: s => seals(s) >= 10, gold: 1500,
      body: '폐하께서 전하라 하셨다. “네 밭의 맛은 해마다 깊어지는구나. 팬텀하이브의 정원이 오래 푸르기를.” 금 문장을 내린다.' });

  G.extend({
    ensure(c) {
      if (!rec(c.royal)) c.royal = {}; c.royal.seals = num(c.royal.seals);
      if (!rec(c.patrol)) c.patrol = { day: 0, n: 0, paid: false };
      if (!rec(c.thief)) c.thief = null;
    },
    scenes(s, npc) {
      if (npc !== 'sebastian' || !orderOpen(s)) return [];
      const o = order(s);
      return [{ title: `왕실 주문 · ${costText(o.cost)}`, start: () => royalScene(s) }];
    },
    sleep(s, notes) {
      night(s, notes);
      if (ended(s) && (s.day - 1) % 7 === 0) notes.push(`이번 주 왕실 주문 · ${costText(order(s).cost)}. 일지의 의뢰에서 볼 수 있습니다.`);
      F.save(s);
    },
  });
  Object.assign(G, { spawnTweak, defeated, royalCard, royalOrder: order, greetingFor: greeting, GREET, nightEvent: night });
})();
