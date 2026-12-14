/* 시각이 정해진 일.
   1. 아침 주방 납품: 9시 전까지 바르도에게 그날의 채소를 건넨다.
   2. 오후 차 준비: 15시 전까지 세바스찬에게 그날의 차 재료를 건넨다.
   3. 출하 수거(17시)는 model.js의 ship / sleep이 맡고, 여기서는 수첩에 보여 주기만 한다.
   둘 다 5일째부터. 무엇을 찾는지는 전날부터 알 수 있다(다음 날 계획을 미리 정해 둔다).
   저장: s.content.timed { plans: { 날짜: { kitchen:[id,n], tea:[id,n] } }, kitchen: 건넨 날, tea: 건넨 날 } */
(function () {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G?.extend) return;
  const { I, num, rec, ok, fail, josa, ensure, hash, seen, FORAGE } = G._;
  const OPEN_DAY = 5, KITCHEN_END = 540, TEA_END = 900;
  const open = s => s.day >= OPEN_DAY;
  const st = s => { const c = ensure(s); if (!rec(c.timed)) c.timed = {}; if (!rec(c.timed.plans)) c.timed.plans = {}; return c.timed; };
  const seasonOf = day => F.getSeason({ day }).index;
  const inSeason = (id, se) => { const c = F.CROPS[id]; if (c) return !c.seasons || c.seasons.includes(se); const all = FORAGE.flat(); return !all.includes(id) || FORAGE[se].includes(id); };
  const NOT_FOOD = ['tulip', 'sunflower', 'rose', 'black_rose', 'blue_rose', 'hops', 'herb', 'white_strawberry', 'kunlun_peach'];
  const TEA = ['herb', 'mint', 'strawberry', 'raspberry', 'blackberry', 'blueberry', 'violet', 'honey', 'apple', 'milk', 'rose'];
  const qty = (id, cheap) => { const v = num(I[id]?.sell); return v <= 60 ? cheap : v <= 130 ? cheap - 1 : 1; };
  // 길러 봤거나 주워 본 것 가운데에서 고른다. 아직 없으면 금방 구할 수 있는 것으로.
  function pick(s, day, kind) {
    const se = seasonOf(day);
    if (kind === 'kitchen') {
      const all = Object.values(F.CROPS).filter(c => I[c.id] && !NOT_FOOD.includes(c.id) && inSeason(c.id, se) && num(I[c.id].sell) <= 180).map(c => c.id);
      const known = all.filter(id => seen(s, id)), pool = known.length >= 2 ? known : all.filter(id => F.CROPS[id].days <= 4 && !F.CROPS[id].seasons);
      const id = (pool.length ? pool : ['turnip'])[hash(day, 'kitchen') % (pool.length || 1)];
      return [id, qty(id, 3)];
    }
    const all = TEA.filter(id => I[id] && inSeason(id, se)), known = all.filter(id => seen(s, id)), pool = known.length >= 2 ? known : ['herb'];
    const id = pool[hash(day, 'tea') % pool.length];
    return [id, qty(id, 2)];
  }
  function plan(s, day) {
    const t = st(s);
    if (!rec(t.plans[day])) t.plans[day] = { kitchen: pick(s, day, 'kitchen'), tea: pick(s, day, 'tea') };
    for (const k of Object.keys(t.plans)) if (+k < s.day) delete t.plans[k];
    return t.plans[day];
  }
  const JOBS = {
    kitchen: { npc: 'bard', end: KITCHEN_END, name: '아침 주방 납품', until: '9시까지', friends: { bard: 1 } },
    tea: { npc: 'sebastian', end: TEA_END, name: '오후 차 준비', until: '15시까지', friends: { ciel: 1, sebastian: .5 } }
  };
  const LINES = {
    kitchen: [
      ['오, 제때 왔네! 이걸로 아침은 안 태우고 끝낼 수 있겠어.', '피니안|바르도 씨, 냄비에서 벌써 연기 나요!'],
      ['좋아, 딱 맞췄군. 화염방사기는 오늘 쉬게 해 주지.', '피니안|쉬게 해 준다면서 왜 메고 계세요?'],
      ['아홉 시 전이라니, 정원사가 요리사보다 부지런하네. 받아 둘게.', '피니안|해가 뜨면 눈이 떠져요!']
    ],
    tea: [
      ['세 시 전이군요, 피니. 도련님의 차에 올리겠습니다. 손은 씻고 오셨겠지요.', '피니안|씻었어요! ……한 손은요!'],
      ['받았습니다, 피니. 상한 데가 없군요. 이번에는 쥐지 않고 들고 오신 모양입니다.', '피니안|바구니에 담아 왔어요! 바구니 손잡이는 좀 휘었지만요.'],
      ['시간 안에 오셨군요, 피니. 도련님께서는 차가 일 분 늦는 것도 세고 계십니다.', '피니안|그럼 내일은 이 분 일찍 올게요!']
    ]
  };
  const state = (s, k) => { const t = st(s); return t[k] === s.day ? 'done' : s.minutes >= JOBS[k].end ? 'late' : 'open'; };
  const label = ([id, n]) => `${I[id].name} ${n}개`;
  function hand(s, k) {
    const j = JOBS[k], [id, n] = plan(s, s.day)[k];
    if (state(s, k) === 'done') return fail('오늘은 이미 건넸습니다.');
    if (state(s, k) === 'late') return fail(`${j.name}${josa(j.name, '은', '는')} ${j.until}입니다.`);
    if (num(s.inventory[id]) < n) return fail(`${label([id, n])}${josa(label([id, n]), '이', '가')} 필요합니다.`);
    if (!F.removeItem(s, id, n)) return fail('가방을 확인해 주세요.');
    const pay = Math.round(num(F.shippingPrice?.(s, id) ?? I[id].sell) * n * 1.5);
    s.gold += pay; if (s.stats) s.stats.earned = num(s.stats.earned) + pay;
    for (const [who, v] of Object.entries(j.friends)) if (who in (s.relationships || {})) { G.relBonus?.(s, who, v); s.relationships[who] = Math.min(100, Math.round((+s.relationships[who] + v) * 100) / 100); }
    const t = st(s); t[k] = s.day; t[k + 'Count'] = num(t[k + 'Count']) + 1; F.save(s);
    return ok(`${j.name} · ${window.coin(pay)}`, { sceneTitle: j.name, lines: LINES[k][hash(s.day, k, 'line') % LINES[k].length] });
  }
  function card(s) {
    if (!open(s)) return '';
    const p = plan(s, s.day), next = plan(s, s.day + 1);
    const row = k => { const j = JOBS[k], [id, n] = p[k], z = state(s, k), have = Math.min(n, num(s.inventory[id]));
      return `<li class="${z === 'done' ? 'done' : z === 'late' ? 'late' : ''}"><span>${z === 'done' ? '✓ ' : ''}${j.name} · ${label([id, n])}</span><b>${z === 'done' ? '건넴' : z === 'late' ? '마감' : `${j.until} · ${have} / ${n}`}</b></li>`; };
    const shipDone = s.minutes >= F.SHIP_END;
    return `<section class="list-card daily-card timed-card"><div class="row"><h3>오늘의 시간 약속</h3></div>
      <ul class="daily-list">${row('kitchen')}${row('tea')}<li class="${shipDone ? 'late' : ''}"><span>출하 상자 수거</span><b>${shipDone ? '수거 끝' : '17시'}</b></li></ul>
      <p class="timed-next">내일 · 주방 ${label(next.kitchen)} · 차 ${label(next.tea)}</p></section>`;
  }
  G.extend({
    ensure(c) { if (!rec(c.timed)) c.timed = {}; if (!rec(c.timed.plans)) c.timed.plans = {}; },
    scenes(s, npc) {
      if (!open(s)) return [];
      return Object.keys(JOBS).filter(k => JOBS[k].npc === npc && state(s, k) === 'open').map(k => {
        const want = plan(s, s.day)[k];
        return { title: `${JOBS[k].name} · ${label(want)} · ${JOBS[k].until}`, mark: num(s.inventory[want[0]]) >= want[1] ? '!' : '', start: () => hand(s, k) };
      });
    },
    sleep(s, notes) {
      if (s.day === OPEN_DAY) notes.push('오늘부터 주방은 아침 9시까지, 도련님의 차는 15시까지 재료를 받습니다. 출하 상자는 17시에 수거합니다.');
      if (open(s)) { const p = plan(s, s.day); plan(s, s.day + 1); notes.push(`오늘 아침 주방 · ${label(p.kitchen)} · 오후 차 · ${label(p.tea)}`); }
      F.save(s);
    }
  });
  G.timedCard = card; G.timedPlan = plan; G.timedHand = hand; G.timedState = state;
})();
